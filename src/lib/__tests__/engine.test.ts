import { describe, expect, it } from "vitest";
import { generateReportPdfBytes } from "@/lib/pdf/generateReportPdf";
import { getModelById } from "@/lib/pricing/catalog";
import {
  analyzeWorkload,
  computeMonthlyBaseCost,
  optimizeWorkloadLine,
} from "@/lib/pricing/engine";
import { WorkloadLineInput } from "@/lib/pricing/types";

describe("Cost Optimization Engine", () => {
  it("1. computes exact baseline monthly cost from R, I, O, Pi, Po", () => {
    const astra = getModelById("gpt-6-3-astra")!;
    // 40,000 * 2,000 = 80M input ($8/M = $640); 40,000 * 500 = 20M output ($40/M = $800) => $1,440
    const cost = computeMonthlyBaseCost(astra, 40_000, 2_000, 500);
    expect(cost).toBeCloseTo(1440, 6);
  });

  it("2. enforces quality requirements and never recommends an inadequate model for code generation", () => {
    const line: WorkloadLineInput = {
      id: "code-frontier",
      name: "Complex Code Gen",
      provider: "openai",
      modelId: "gpt-6-3-astra",
      monthlyRequests: 50_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 600,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      cacheShare: 0,
      batchShare: 0,
    };

    const result = optimizeWorkloadLine(line);
    expect(result.recommendedModel.qualityByTask.code_generation).toBe("frontier");
    // Must not recommend ultra-small non-frontier models like llama-3-1-8b-instant or ministral-3-3b
    expect(result.recommendedModel.id).not.toBe("llama-3-1-8b-instant");
    expect(result.recommendedModel.id).not.toBe("ministral-3-3b");
  });

  it("3. prevents double-counting: sum of all levers equals total savings and caching applies to recommended model", () => {
    const line: WorkloadLineInput = {
      id: "no-double-count",
      name: "Support Chat",
      provider: "openai",
      modelId: "gpt-6-3-astra",
      monthlyRequests: 100_000,
      avgInputTokens: 2_500,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cacheShare: 0.7,
      batchShare: 0.4,
    };

    const res = optimizeWorkloadLine(line);

    // Waterfall identity: Current - Sum(5 levers) == Optimized (within $0.05 rounding tolerance)
    const leverSum =
      res.downgradeSavings +
      res.cachingSavings +
      res.batchSavings +
      res.routingSavings +
      res.meterlineSavings;

    expect(Math.abs(leverSum - res.totalMonthlySavings)).toBeLessThanOrEqual(0.05);
    expect(
      Math.abs(res.currentMonthlyCost - leverSum - res.optimizedWithMeterlineCost)
    ).toBeLessThanOrEqual(0.05);

    // Caching savings must NEVER exceed post-downgrade input cost on the recommended model
    const postDowngradeInputCost =
      (res.monthlyInputTokens * res.recommendedModel.inputPricePerM) / 1_000_000;
    expect(res.cachingSavings).toBeLessThanOrEqual(postDowngradeInputCost + 0.01);
  });

  it("4. applies batch and intelligent routing to mutually exclusive traffic shares (100% batch => $0 routing savings)", () => {
    const allBatchLine: WorkloadLineInput = {
      id: "nightly-batch",
      name: "Nightly Summaries",
      provider: "anthropic",
      modelId: "claude-opus-5-5",
      monthlyRequests: 120_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 400,
      taskType: "summarization",
      qualityRequirement: "must_stay_frontier",
      cacheShare: 0.5,
      batchShare: 1.0,
    };

    const res = optimizeWorkloadLine(allBatchLine);
    expect(res.batchSavings).toBeGreaterThan(0);
    expect(res.routingSavings).toBe(0);
    expect(res.routingSplit).toBeNull();
  });

  it("5. skips prompt caching savings when selected model does not support prompt caching (Groq)", () => {
    const groqLine: WorkloadLineInput = {
      id: "groq-chat",
      name: "Groq Fast Chat",
      provider: "groq",
      modelId: "llama-3-3-70b-versatile",
      monthlyRequests: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      cacheShare: 0.8,
      batchShare: 0,
    };

    const res = optimizeWorkloadLine(groqLine);
    // If recommended model doesn't support caching (or if it stayed on Groq), cachingSavings is 0
    if (!res.recommendedModel.supportsPromptCaching) {
      expect(res.cachingSavings).toBe(0);
    } else {
      expect(res.cachingSavings).toBeGreaterThanOrEqual(0);
    }
  });

  it("6. triggers high-savings Meterline CTA when aggregate monthly savings exceed $1,000/mo", () => {
    const report = analyzeWorkload([
      {
        id: "big-line",
        name: "Enterprise Chatbot",
        provider: "openai",
        modelId: "gpt-6-3-astra",
        monthlyRequests: 150_000,
        avgInputTokens: 2_000,
        avgOutputTokens: 400,
        taskType: "chat",
        qualityRequirement: "good_enough",
        cacheShare: 0.6,
        batchShare: 0,
      },
    ]);

    expect(report.monthlySavings).toBeGreaterThan(1000);
    expect(report.ctaMode).toBe("high_savings_meterline");
  });

  it("7. triggers honest low-savings price-alert CTA when monthly savings are under $50/mo", () => {
    const report = analyzeWorkload([
      {
        id: "lean-line",
        name: "Tiny Classifier",
        provider: "groq",
        modelId: "llama-3-1-8b-instant",
        monthlyRequests: 50_000,
        avgInputTokens: 300,
        avgOutputTokens: 30,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        cacheShare: 0,
        batchShare: 0,
      },
    ]);

    expect(report.monthlySavings).toBeLessThan(50);
    expect(report.ctaMode).toBe("low_savings_price_alerts");
  });

  it("8b. generates a valid downloadable PDF binary from an optimization report", async () => {
    const report = analyzeWorkload([
      {
        id: "pdf-line",
        name: "Support Bot",
        provider: "openai",
        modelId: "gpt-6-3-astra",
        monthlyRequests: 40_000,
        avgInputTokens: 2_400,
        avgOutputTokens: 350,
        taskType: "chat",
        qualityRequirement: "good_enough",
        cacheShare: 0.65,
        batchShare: 0,
      },
    ]);

    const bytes = await generateReportPdfBytes(report, "abc123xy");
    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
    expect(bytes.byteLength).toBeGreaterThan(1500);
  });
});
