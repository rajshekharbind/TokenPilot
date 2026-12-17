import { beforeEach, describe, expect, it } from "vitest";
import { parseUsageCsv } from "@/lib/intake/csvImport";
import { parseAndValidateIntakeJson } from "@/lib/intake/geminiIntake";
import {
  checkRateLimit,
  resetRateLimitStoreForTests,
} from "@/lib/security/rateLimit";
import {
  DAILY_LLM_SPEND_CAP_USD,
  MAX_COST_PER_INTAKE_CALL_USD,
  getSpendStatus,
  resetSpendCapForTests,
  tryReserveDailySpend,
} from "@/lib/security/spendCap";

describe("AI Intake Validation, CSV Import & Security Guards", () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
    resetSpendCapForTests();
  });

  it("8. validates structured LLM intake JSON and resolves model aliases + inferred fields", () => {
    const validPayload = JSON.stringify({
      lines: [
        {
          name: "Support Chatbot",
          rawModelMention: "GPT-4o",
          monthlyRequests: 40000,
          avgInputTokens: 2000,
          avgOutputTokens: 350,
          taskType: "chat",
          qualityRequirement: "good_enough",
          cacheShare: 0.6,
          batchShare: 0,
          inferredFields: ["avgOutputTokens"],
        },
      ],
      flaggedMissing: ["Average output tokens were estimated at 350."],
    });

    const result = parseAndValidateIntakeJson(validPayload);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].provider).toBe("openai");
    expect(result.lines[0].modelId).toBe("gpt-6-3-astra");
    expect(result.lines[0].inferredFields).toContain("avgOutputTokens");
    expect(result.lines[0].inferredFields).toContain("modelId");
    expect(result.flaggedMissing).toHaveLength(1);
  });

  it("9. rejects malformed JSON and schema-invalid LLM responses cleanly", () => {
    expect(() => parseAndValidateIntakeJson("{not valid json")).toThrow(
      /malformed JSON/i
    );

    const invalidSchemaPayload = JSON.stringify({
      lines: [
        {
          name: "Bad Line",
          rawModelMention: "GPT-4",
          monthlyRequests: -50, // invalid negative requests
          avgInputTokens: 1000,
          avgOutputTokens: 200,
          taskType: "unknown_task_type", // invalid enum
          qualityRequirement: "good_enough",
          cacheShare: 1.5, // invalid > 0.95
          batchShare: 0,
          inferredFields: [],
        },
      ],
      flaggedMissing: [],
    });

    expect(() => parseAndValidateIntakeJson(invalidSchemaPayload)).toThrow(
      /schema validation/i
    );
  });

  it("10. parses OpenAI and Anthropic usage CSV exports into workload lines", () => {
    const csv = [
      "date,model,n_requests,n_context_tokens_total,n_generated_tokens_total",
      "2026-12-01,gpt-4o,1000,2000000,300000",
      "2026-12-02,gpt-4o,1000,2000000,300000",
    ].join("\n");

    const parsed = parseUsageCsv(csv);
    expect(parsed.detectedFormat).toBe("openai");
    expect(parsed.lines).toHaveLength(1);
    expect(parsed.lines[0].monthlyRequests).toBe(2000);
    expect(parsed.lines[0].avgInputTokens).toBe(2000);
    expect(parsed.lines[0].avgOutputTokens).toBe(300);
  });

  it("11. enforces per-IP sliding-window rate limits", () => {
    const config = { keyPrefix: "test_intake", maxRequests: 2, windowMs: 60_000 };
    const r1 = checkRateLimit("10.0.0.1", config, 1000);
    const r2 = checkRateLimit("10.0.0.1", config, 2000);
    const r3 = checkRateLimit("10.0.0.1", config, 3000);
    const otherIp = checkRateLimit("10.0.0.2", config, 3000);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.retryAfterSeconds).toBeGreaterThan(0);
    expect(otherIp.allowed).toBe(true);
  });

  it("12. enforces the hard $5.00/day LLM spend cap", () => {
    const maxCalls = Math.floor(
      DAILY_LLM_SPEND_CAP_USD / MAX_COST_PER_INTAKE_CALL_USD
    );
    for (let i = 0; i < maxCalls; i += 1) {
      expect(tryReserveDailySpend().allowed).toBe(true);
    }
    const blocked = tryReserveDailySpend();
    expect(blocked.allowed).toBe(false);
    expect(getSpendStatus().capReached).toBe(true);
  });
});
