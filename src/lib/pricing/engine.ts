import {
  MODEL_CATALOG,
  PRICING_CHECKED_DATE,
  TASK_TYPE_LABELS,
  getModelById,
} from "./catalog";
import {
  AggregateOptimizationReport,
  LineOptimizationResult,
  ModelOptionComparison,
  ModelPricingSpec,
  QualityRequirement,
  RoutingSplitSpec,
  TaskCapability,
  TaskType,
  WorkloadLineInput,
} from "./types";

/**
 * Steady-state cache hit assumption on a repeated system-prompt/context prefix:
 * 92% of repeated prefix tokens hit cache (billed at cacheReadPricePerM),
 * while 8% incur cache-write/TTL-refresh overhead (billed at cacheWritePricePerM).
 */
export const STEADY_STATE_CACHE_HIT_RATE = 0.92;

/**
 * Meterline committed-capacity flat discount off list price (per assignment spec).
 */
export const METERLINE_COMMITTED_DISCOUNT = 0.2;

/**
 * Task-specific real-time routing traffic splits (easy / medium / hard).
 * Derived from typical production distributions: classification & RAG have high shares of
 * routine/template queries, whereas code generation & agentic workflows skew harder.
 */
export const ROUTING_SPLITS_BY_TASK: Record<
  TaskType,
  { easy: number; medium: number; hard: number; justification: string }
> = {
  chat: {
    easy: 0.35,
    medium: 0.35,
    hard: 0.3,
    justification:
      "35% easy (greetings, FAQ, status checks), 35% medium (multi-turn support), 30% hard (escalations & policy edge cases).",
  },
  classification_extraction: {
    easy: 0.55,
    medium: 0.3,
    hard: 0.15,
    justification:
      "55% easy (unambiguous tags/schemas), 30% medium (multi-label extraction), 15% hard (ambiguous/noisy inputs).",
  },
  summarization: {
    easy: 0.3,
    medium: 0.45,
    hard: 0.25,
    justification:
      "30% easy (short threads), 45% medium (standard digests), 25% hard (dense technical or legal docs).",
  },
  code_generation: {
    easy: 0.2,
    medium: 0.35,
    hard: 0.45,
    justification:
      "20% easy (boilerplate, docstrings, simple SQL), 35% medium (unit tests, single-function edits), 45% hard (multi-file architecture).",
  },
  rag_qa: {
    easy: 0.4,
    medium: 0.35,
    hard: 0.25,
    justification:
      "40% easy (single-chunk fact lookup), 35% medium (cross-chunk synthesis), 25% hard (conflicting sources or nuanced reasoning).",
  },
  agentic_multi_step: {
    easy: 0.15,
    medium: 0.3,
    hard: 0.55,
    justification:
      "15% easy (final formatting/routing steps), 30% medium (single-tool calls), 55% hard (planning, recovery, multi-step tool chains).",
  },
};

const CAPABILITY_RANK: Record<TaskCapability, number> = {
  frontier: 3,
  good_enough: 2,
  cheapest_viable: 1,
  not_recommended: 0,
};

export function meetsQualityRequirement(
  capability: TaskCapability,
  requirement: QualityRequirement
): boolean {
  if (capability === "not_recommended") return false;
  if (requirement === "must_stay_frontier") return capability === "frontier";
  if (requirement === "good_enough") {
    return capability === "frontier" || capability === "good_enough";
  }
  return true;
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeMonthlyBaseCost(
  model: ModelPricingSpec,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputTokens = monthlyRequests * avgInputTokens;
  const outputTokens = monthlyRequests * avgOutputTokens;
  return (
    (inputTokens * model.inputPricePerM) / 1_000_000 +
    (outputTokens * model.outputPricePerM) / 1_000_000
  );
}

/**
 * Computes effective input cost for a model when prompt caching is applied to `cacheShare`.
 * Never returns higher than uncached input cost (if caching would hurt due to write overhead,
 * a rational engineer disables caching on that line).
 */
export function computeInputCostWithCaching(
  model: ModelPricingSpec,
  monthlyInputTokens: number,
  cacheShare: number
): number {
  const uncachedCost = (monthlyInputTokens * model.inputPricePerM) / 1_000_000;
  const clampedShare = Math.max(0, Math.min(0.95, cacheShare));

  if (!model.supportsPromptCaching || clampedShare <= 0) {
    return uncachedCost;
  }

  const uncachedPrefixTokens = monthlyInputTokens * (1 - clampedShare);
  const repeatedTokens = monthlyInputTokens * clampedShare;
  const hitTokens = repeatedTokens * STEADY_STATE_CACHE_HIT_RATE;
  const writeTokens = repeatedTokens * (1 - STEADY_STATE_CACHE_HIT_RATE);

  const cachedCost =
    (uncachedPrefixTokens * model.inputPricePerM +
      hitTokens * model.cacheReadPricePerM +
      writeTokens * model.cacheWritePricePerM) /
    1_000_000;

  return Math.min(uncachedCost, cachedCost);
}

function buildTradeoffNote(
  candidate: ModelPricingSpec,
  current: ModelPricingSpec,
  taskType: TaskType
): string {
  const cap = candidate.qualityByTask[taskType];
  if (candidate.id === current.id) {
    return "Your current baseline model.";
  }
  const tierText =
    cap === "frontier"
      ? "Frontier-grade quality"
      : cap === "good_enough"
        ? "Balanced mid-tier quality"
        : "Economy viable tier";
  const speedDelta = Math.round(
    (candidate.latencyTokensPerSec / Math.max(1, current.latencyTokensPerSec)) * 10
  ) / 10;
  const speedText =
    speedDelta >= 1.2
      ? `${speedDelta}x faster (${candidate.latencyTokensPerSec} tok/s)`
      : `${candidate.latencyTokensPerSec} tok/s`;
  const cacheText = candidate.supportsPromptCaching
    ? "supports prompt caching"
    : "no universal prompt caching";

  return `${tierText} (II ${candidate.intelligenceIndex}), ${speedText}, ${cacheText}.`;
}

function findRoutingModel(
  taskType: TaskType,
  targetTier: "small" | "mid",
  fallbackModel: ModelPricingSpec,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): ModelPricingSpec {
  const desiredCaps: TaskCapability[] =
    targetTier === "small"
      ? ["cheapest_viable", "good_enough", "frontier"]
      : ["good_enough", "frontier"];

  const candidates = MODEL_CATALOG.filter((m) =>
    desiredCaps.includes(m.qualityByTask[taskType])
  ).sort(
    (a, b) =>
      computeMonthlyBaseCost(a, monthlyRequests, avgInputTokens, avgOutputTokens) -
      computeMonthlyBaseCost(b, monthlyRequests, avgInputTokens, avgOutputTokens)
  );

  const cheapest = candidates[0];
  if (!cheapest) return fallbackModel;
  const cheapestCost = computeMonthlyBaseCost(
    cheapest,
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens
  );
  const fallbackCost = computeMonthlyBaseCost(
    fallbackModel,
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens
  );
  return cheapestCost < fallbackCost ? cheapest : fallbackModel;
}

export function optimizeWorkloadLine(line: WorkloadLineInput): LineOptimizationResult {
  const currentModel =
    getModelById(line.modelId) ??
    MODEL_CATALOG.find((m) => m.provider === line.provider) ??
    MODEL_CATALOG[0];

  const requests = Math.max(0, Math.round(line.monthlyRequests));
  const avgIn = Math.max(0, Math.round(line.avgInputTokens));
  const avgOut = Math.max(0, Math.round(line.avgOutputTokens));
  const cacheShare = Math.max(0, Math.min(0.95, line.cacheShare));
  const batchShare = Math.max(0, Math.min(1, line.batchShare));

  const monthlyInputTokens = requests * avgIn;
  const monthlyOutputTokens = requests * avgOut;

  // Step 0: Baseline monthly spend on current model at list prices
  const currentCostRaw = computeMonthlyBaseCost(
    currentModel,
    requests,
    avgIn,
    avgOut
  );

  // Eligible models that satisfy quality requirement for this task
  const eligibleModels = MODEL_CATALOG.filter((m) =>
    meetsQualityRequirement(m.qualityByTask[line.taskType], line.qualityRequirement)
  );

  const scoredOptions = eligibleModels
    .map((model) => ({
      model,
      cost: computeMonthlyBaseCost(model, requests, avgIn, avgOut),
    }))
    .sort((a, b) => a.cost - b.cost);

  // Step 1: Quality-appropriate model downgrade
  const bestEligible = scoredOptions[0];
  const canDowngrade =
    bestEligible !== undefined &&
    bestEligible.model.id !== currentModel.id &&
    bestEligible.cost < currentCostRaw - 0.01;

  const recommendedModel = canDowngrade ? bestEligible.model : currentModel;
  const postDowngradeRaw = canDowngrade ? bestEligible.cost : currentCostRaw;
  const downgradeSavingsRaw = Math.max(0, currentCostRaw - postDowngradeRaw);

  // Step 2: Prompt caching applied ONLY to recommendedModel (never the replaced model)
  const outputCostOnRecommended =
    (monthlyOutputTokens * recommendedModel.outputPricePerM) / 1_000_000;
  const cachedInputCostOnRecommended = computeInputCostWithCaching(
    recommendedModel,
    monthlyInputTokens,
    cacheShare
  );
  const postCachingRaw = cachedInputCostOnRecommended + outputCostOnRecommended;
  const cachingSavingsRaw = Math.max(0, postDowngradeRaw - postCachingRaw);

  // Step 3: Batch processing applied ONLY to `batchShare` of postCachingRaw
  const effectiveBatchDiscount =
    batchShare > 0 && recommendedModel.batchDiscount > 0
      ? recommendedModel.batchDiscount
      : 0;
  const batchSavingsRaw = postCachingRaw * batchShare * effectiveBatchDiscount;
  const postBatchRaw = postCachingRaw - batchSavingsRaw;

  // Step 4: Intelligent routing applied ONLY to remaining real-time traffic `(1 - batchShare)`
  // Skip routing if recommendedModel is already in the small tier or cheaper than any routing target.
  let routingSavingsRaw = 0;
  let routingSplit: RoutingSplitSpec | null = null;
  const realTimeShare = 1 - batchShare;

  if (realTimeShare > 0.01 && recommendedModel.sizeTier !== "small") {
    const split = ROUTING_SPLITS_BY_TASK[line.taskType];
    const easyModel = findRoutingModel(
      line.taskType,
      "small",
      recommendedModel,
      requests,
      avgIn,
      avgOut
    );
    const mediumModel =
      recommendedModel.sizeTier === "flagship"
        ? findRoutingModel(
            line.taskType,
            "mid",
            recommendedModel,
            requests,
            avgIn,
            avgOut
          )
        : recommendedModel;

    const unitCostForModel = (m: ModelPricingSpec) =>
      computeInputCostWithCaching(m, monthlyInputTokens, cacheShare) +
      (monthlyOutputTokens * m.outputPricePerM) / 1_000_000;

    const easyCost = unitCostForModel(easyModel);
    const mediumCost = unitCostForModel(mediumModel);
    const hardCost = postCachingRaw;

    const unroutedRealTimeCost = postCachingRaw * realTimeShare;
    const routedRealTimeCost =
      realTimeShare *
      (split.easy * easyCost + split.medium * mediumCost + split.hard * hardCost);

    // Only credit routing if it genuinely lowers cost vs keeping all real-time traffic on recommendedModel
    if (routedRealTimeCost < unroutedRealTimeCost - 0.01) {
      routingSavingsRaw = unroutedRealTimeCost - routedRealTimeCost;
      routingSplit = {
        easyShare: split.easy,
        mediumShare: split.medium,
        hardShare: split.hard,
        easyModelName: easyModel.name,
        mediumModelName: mediumModel.name,
        hardModelName: recommendedModel.name,
        justification: split.justification,
      };
    }
  }

  const postRoutingRaw = Math.max(0, postBatchRaw - routingSavingsRaw);

  // Step 5: Meterline committed capacity (flat 20% off remaining eligible spend)
  const meterlineSavingsRaw = postRoutingRaw * METERLINE_COMMITTED_DISCOUNT;

  // Top 3 alternatives (always show top 3 distinct options alongside current context)
  const topCandidates = scoredOptions.slice(0, 3);
  if (!topCandidates.some((o) => o.model.id === currentModel.id) && topCandidates.length < 3) {
    topCandidates.push({ model: currentModel, cost: currentCostRaw });
  }

  const topAlternatives: ModelOptionComparison[] = topCandidates.map(({ model, cost }) => {
    const savingsVsCurrent = currentCostRaw - cost;
    const pct = currentCostRaw > 0 ? (savingsVsCurrent / currentCostRaw) * 100 : 0;
    return {
      model,
      monthlyCost: roundCurrency(cost),
      monthlySavingsVsCurrent: roundCurrency(savingsVsCurrent),
      savingsPercentVsCurrent: Math.round(pct * 10) / 10,
      taskCapability: model.qualityByTask[line.taskType],
      tradeoffNote: buildTradeoffNote(model, currentModel, line.taskType),
      isCurrent: model.id === currentModel.id,
      isRecommended: model.id === recommendedModel.id,
    };
  });

  // Concise one-sentence explanation
  const taskLabel = TASK_TYPE_LABELS[line.taskType].label.toLowerCase();
  const reasonParts: string[] = [];
  if (canDowngrade) {
    reasonParts.push(
      `Switch ${taskLabel} from ${currentModel.name} to ${recommendedModel.name} (meets ${line.qualityRequirement.replaceAll("_", " ")} tier at lower token cost)`
    );
  } else {
    reasonParts.push(
      `${currentModel.name} is already the lowest-cost model meeting your quality bar for ${taskLabel}`
    );
  }
  if (cachingSavingsRaw > 0.5) {
    reasonParts.push(
      `enable prompt caching on the ${Math.round(cacheShare * 100)}% repeated prefix`
    );
  }
  if (batchSavingsRaw > 0.5) {
    reasonParts.push(
      `move ${Math.round(batchShare * 100)}% async volume to 50%-off Batch API`
    );
  }
  if (routingSavingsRaw > 0.5 && routingSplit) {
    reasonParts.push(
      `route ${Math.round(routingSplit.easyShare * 100)}% easy real-time queries to ${routingSplit.easyModelName}`
    );
  }
  const reason = `${reasonParts.join(", ")}.`;

  // Round cleanly while maintaining waterfall consistency
  const currentMonthlyCost = roundCurrency(currentCostRaw);
  const downgradeSavings = roundCurrency(downgradeSavingsRaw);
  const cachingSavings = roundCurrency(cachingSavingsRaw);
  const batchSavings = roundCurrency(batchSavingsRaw);
  const routingSavings = roundCurrency(routingSavingsRaw);
  const meterlineSavings = roundCurrency(meterlineSavingsRaw);

  const selfServeMonthlySavings = roundCurrency(
    downgradeSavings + cachingSavings + batchSavings + routingSavings
  );
  const selfServeOptimizedCost = roundCurrency(
    Math.max(0, currentMonthlyCost - selfServeMonthlySavings)
  );
  const totalMonthlySavings = roundCurrency(
    selfServeMonthlySavings + meterlineSavings
  );
  const optimizedWithMeterlineCost = roundCurrency(
    Math.max(0, currentMonthlyCost - totalMonthlySavings)
  );
  const totalAnnualSavings = roundCurrency(totalMonthlySavings * 12);
  const savingsPercentage =
    currentMonthlyCost > 0
      ? Math.round((totalMonthlySavings / currentMonthlyCost) * 1000) / 10
      : 0;

  return {
    lineId: line.id,
    lineName: line.name,
    taskType: line.taskType,
    qualityRequirement: line.qualityRequirement,
    monthlyRequests: requests,
    monthlyInputTokens,
    monthlyOutputTokens,
    currentModel,
    recommendedModel,
    currentMonthlyCost,
    postDowngradeCost: roundCurrency(postDowngradeRaw),
    postCachingCost: roundCurrency(postCachingRaw),
    postBatchCost: roundCurrency(postBatchRaw),
    postRoutingCost: roundCurrency(postRoutingRaw),
    optimizedWithMeterlineCost,
    downgradeSavings,
    cachingSavings,
    batchSavings,
    routingSavings,
    meterlineSavings,
    selfServeOptimizedCost,
    selfServeMonthlySavings,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsPercentage,
    reason,
    routingSplit,
    topAlternatives,
  };
}

export function analyzeWorkload(
  lines: WorkloadLineInput[]
): AggregateOptimizationReport {
  const results = lines.map(optimizeWorkloadLine);

  const currentMonthlySpend = roundCurrency(
    results.reduce((acc, r) => acc + r.currentMonthlyCost, 0)
  );
  const downgrade = roundCurrency(
    results.reduce((acc, r) => acc + r.downgradeSavings, 0)
  );
  const caching = roundCurrency(
    results.reduce((acc, r) => acc + r.cachingSavings, 0)
  );
  const batch = roundCurrency(
    results.reduce((acc, r) => acc + r.batchSavings, 0)
  );
  const routing = roundCurrency(
    results.reduce((acc, r) => acc + r.routingSavings, 0)
  );
  const meterline = roundCurrency(
    results.reduce((acc, r) => acc + r.meterlineSavings, 0)
  );

  const selfServeMonthlySavings = roundCurrency(
    downgrade + caching + batch + routing
  );
  const selfServeOptimizedSpend = roundCurrency(
    Math.max(0, currentMonthlySpend - selfServeMonthlySavings)
  );
  const monthlySavings = roundCurrency(selfServeMonthlySavings + meterline);
  const optimizedMonthlySpend = roundCurrency(
    Math.max(0, currentMonthlySpend - monthlySavings)
  );
  const annualSavings = roundCurrency(monthlySavings * 12);
  const savingsPercentage =
    currentMonthlySpend > 0
      ? Math.round((monthlySavings / currentMonthlySpend) * 1000) / 10
      : 0;

  let ctaMode: AggregateOptimizationReport["ctaMode"] = "standard";
  if (monthlySavings > 1000) {
    ctaMode = "high_savings_meterline";
  } else if (monthlySavings < 50) {
    ctaMode = "low_savings_price_alerts";
  }

  // Keep highest capability rank exported cleanly if needed
  void CAPABILITY_RANK;

  return {
    lines: results,
    currentMonthlySpend,
    selfServeOptimizedSpend,
    selfServeMonthlySavings,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings,
    savingsPercentage,
    leverBreakdown: {
      downgrade,
      caching,
      batch,
      routing,
      meterline,
    },
    ctaMode,
    generatedAt: PRICING_CHECKED_DATE,
  };
}
