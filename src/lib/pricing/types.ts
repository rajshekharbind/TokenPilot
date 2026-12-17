export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelSizeTier = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarization"
  | "code_generation"
  | "rag_qa"
  | "agentic_multi_step";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export type TaskCapability =
  | "frontier"
  | "good_enough"
  | "cheapest_viable"
  | "not_recommended";

export interface ModelPricingSpec {
  id: string;
  provider: ProviderId;
  providerLabel: string;
  name: string;
  sizeTier: ModelSizeTier;
  /** USD per 1M input tokens */
  inputPricePerM: number;
  /** USD per 1M output tokens */
  outputPricePerM: number;
  /** USD per 1M cached input tokens read (equal to inputPricePerM if caching unsupported) */
  cacheReadPricePerM: number;
  /** USD per 1M tokens written to cache (equal to inputPricePerM if caching unsupported or free write) */
  cacheWritePricePerM: number;
  supportsPromptCaching: boolean;
  /** Fractional discount for async batch API (e.g. 0.50 = 50% off list price, 0 = none) */
  batchDiscount: number;
  contextWindow: number;
  intelligenceIndex: number;
  latencyTokensPerSec: number;
  sourceUrl: string;
  benchmarkNote: string;
  benchmarkUrl: string;
  checkedAt: string;
  qualityByTask: Record<TaskType, TaskCapability>;
}

export interface WorkloadLineInput {
  id: string;
  name: string;
  provider: ProviderId;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** 0..1 share of input tokens that form a repeated prefix (system prompt / shared context) */
  cacheShare: number;
  /** 0..1 share of requests that can tolerate up to 24h async batch processing */
  batchShare: number;
  /** Metadata flagging fields inferred by AI intake so the UI can highlight them */
  inferredFields?: string[];
}

export interface ModelOptionComparison {
  model: ModelPricingSpec;
  monthlyCost: number;
  monthlySavingsVsCurrent: number;
  savingsPercentVsCurrent: number;
  taskCapability: TaskCapability;
  tradeoffNote: string;
  isCurrent: boolean;
  isRecommended: boolean;
}

export interface RoutingSplitSpec {
  easyShare: number;
  mediumShare: number;
  hardShare: number;
  easyModelName: string;
  mediumModelName: string;
  hardModelName: string;
  justification: string;
}

export interface LineOptimizationResult {
  lineId: string;
  lineName: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  currentModel: ModelPricingSpec;
  recommendedModel: ModelPricingSpec;
  currentMonthlyCost: number;
  /** Cost after quality-appropriate model downgrade */
  postDowngradeCost: number;
  /** Cost after prompt caching applied to recommendedModel */
  postCachingCost: number;
  /** Cost after batch API applied to batchShare of postCachingCost */
  postBatchCost: number;
  /** Cost after intelligent routing applied to real-time (1 - batchShare) traffic */
  postRoutingCost: number;
  /** Cost after Meterline 20% committed capacity discount */
  optimizedWithMeterlineCost: number;
  /** Individual non-overlapping lever savings in USD/month */
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  meterlineSavings: number;
  /** Self-serve savings (Downgrade + Caching + Batch + Routing) */
  selfServeOptimizedCost: number;
  selfServeMonthlySavings: number;
  /** Total savings including Meterline 20% committed capacity */
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsPercentage: number;
  reason: string;
  routingSplit: RoutingSplitSpec | null;
  topAlternatives: ModelOptionComparison[];
}

export interface AggregateOptimizationReport {
  lines: LineOptimizationResult[];
  currentMonthlySpend: number;
  selfServeOptimizedSpend: number;
  selfServeMonthlySavings: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  leverBreakdown: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    meterline: number;
  };
  /** CTA tier driven strictly by deterministic monthly savings */
  ctaMode: "high_savings_meterline" | "standard" | "low_savings_price_alerts";
  generatedAt: string;
}
