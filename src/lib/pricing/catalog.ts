import { ModelPricingSpec, ProviderId, TaskType } from "./types";

export const PRICING_CHECKED_DATE = "2026-12-17";

export const PROVIDERS: Array<{ id: ProviderId; label: string; tagline: string }> = [
  { id: "openai", label: "OpenAI", tagline: "GPT-6 Astra, Sol & Luna" },
  { id: "anthropic", label: "Anthropic", tagline: "Claude 5.5 Opus, Sonnet & Haiku" },
  { id: "google", label: "Google Gemini", tagline: "Gemini 3.1 Pro, 3.8 Flash & Flash-Lite" },
  { id: "mistral", label: "Mistral AI", tagline: "Medium 3.5, Large 3 & Small 4" },
  { id: "deepseek", label: "DeepSeek", tagline: "DeepSeek-V4-Pro & V4.1-Flash" },
  { id: "groq", label: "Groq (Open-Weight)", tagline: "Llama 3.3 70B, Llama 4 Maverick & 8B" },
];

export const TASK_TYPE_LABELS: Record<TaskType, { label: string; description: string }> = {
  chat: {
    label: "Chat & Support",
    description: "Interactive conversational assistants and customer support",
  },
  classification_extraction: {
    label: "Classification / Extraction",
    description: "Tagging, routing, entity extraction, and structured JSON parsing",
  },
  summarization: {
    label: "Summarization",
    description: "Ticket digests, meeting notes, and document condensation",
  },
  code_generation: {
    label: "Code Generation",
    description: "Multi-file edits, unit tests, refactoring, and SQL generation",
  },
  rag_qa: {
    label: "RAG / Q&A",
    description: "Grounded answers over retrieved knowledge base chunks",
  },
  agentic_multi_step: {
    label: "Agentic / Multi-step",
    description: "Tool-calling loops, planning, and autonomous workflows",
  },
};

export const MODEL_CATALOG: ModelPricingSpec[] = [
  // ========================
  // 1. OPENAI
  // ========================
  {
    id: "gpt-6-3-astra",
    provider: "openai",
    providerLabel: "OpenAI",
    name: "GPT-6.3 Astra",
    sizeTier: "flagship",
    inputPricePerM: 8.0,
    outputPricePerM: 40.0,
    cacheReadPricePerM: 0.4,
    cacheWritePricePerM: 10.0,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 96,
    latencyTokensPerSec: 72,
    sourceUrl: "https://openai.com/api/pricing",
    benchmarkNote: "Top-tier Intelligence Index v5 & Terminal-Bench leader",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic_multi_step: "frontier",
    },
  },
  {
    id: "gpt-6-2-sol",
    provider: "openai",
    providerLabel: "OpenAI",
    name: "GPT-6.2 Sol",
    sizeTier: "mid",
    inputPricePerM: 2.0,
    outputPricePerM: 10.0,
    cacheReadPricePerM: 0.1,
    cacheWritePricePerM: 2.5,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 400_000,
    intelligenceIndex: 88,
    latencyTokensPerSec: 118,
    sourceUrl: "https://openai.com/api/pricing",
    benchmarkNote: "Balanced workhorse for coding, RAG, and everyday tool calling",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "good_enough",
      rag_qa: "frontier",
      agentic_multi_step: "good_enough",
    },
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    providerLabel: "OpenAI",
    name: "GPT-6 Luna",
    sizeTier: "small",
    inputPricePerM: 0.1,
    outputPricePerM: 0.5,
    cacheReadPricePerM: 0.01,
    cacheWritePricePerM: 0.125,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 256_000,
    intelligenceIndex: 76,
    latencyTokensPerSec: 210,
    sourceUrl: "https://openai.com/api/pricing",
    benchmarkNote: "High-throughput nano/mini tier for extraction, tagging, and light chat",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "good_enough",
      code_generation: "cheapest_viable",
      rag_qa: "good_enough",
      agentic_multi_step: "cheapest_viable",
    },
  },

  // ========================
  // 2. ANTHROPIC
  // ========================
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Opus 5.5",
    sizeTier: "flagship",
    inputPricePerM: 4.0,
    outputPricePerM: 20.0,
    cacheReadPricePerM: 0.2,
    cacheWritePricePerM: 5.0,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 95,
    latencyTokensPerSec: 65,
    sourceUrl: "https://www.anthropic.com/pricing",
    benchmarkNote: "Co-leader on SWE-bench Verified & long-horizon agentic coding",
    benchmarkUrl: "https://www.swebench.com/",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic_multi_step: "frontier",
    },
  },
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Sonnet 5.5",
    sizeTier: "mid",
    inputPricePerM: 2.0,
    outputPricePerM: 10.0,
    cacheReadPricePerM: 0.1,
    cacheWritePricePerM: 2.5,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 90,
    latencyTokensPerSec: 105,
    sourceUrl: "https://www.anthropic.com/pricing",
    benchmarkNote: "Strong SWE-bench Verified & nuanced instruction adherence at mid-tier cost",
    benchmarkUrl: "https://www.swebench.com/",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic_multi_step: "good_enough",
    },
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    name: "Claude Haiku 5.5",
    sizeTier: "small",
    inputPricePerM: 0.1,
    outputPricePerM: 0.5,
    cacheReadPricePerM: 0.01,
    cacheWritePricePerM: 0.125,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 77,
    latencyTokensPerSec: 225,
    sourceUrl: "https://www.anthropic.com/pricing",
    benchmarkNote: "Fast 90% cache-discount small model ideal for high-volume structured jobs",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "good_enough",
      code_generation: "cheapest_viable",
      rag_qa: "good_enough",
      agentic_multi_step: "cheapest_viable",
    },
  },

  // ========================
  // 3. GOOGLE GEMINI
  // ========================
  {
    id: "gemini-3-1-pro",
    provider: "google",
    providerLabel: "Google Gemini",
    name: "Gemini 3.1 Pro",
    sizeTier: "flagship",
    inputPricePerM: 2.0,
    outputPricePerM: 12.0,
    cacheReadPricePerM: 0.2,
    cacheWritePricePerM: 2.0,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 2_000_000,
    intelligenceIndex: 92,
    latencyTokensPerSec: 92,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    benchmarkNote: "LMSYS Arena top-tier long-context reasoning & multimodal grounding",
    benchmarkUrl: "https://lmarena.ai/",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic_multi_step: "frontier",
    },
  },
  {
    id: "gemini-3-8-flash",
    provider: "google",
    providerLabel: "Google Gemini",
    name: "Gemini 3.8 Flash",
    sizeTier: "mid",
    inputPricePerM: 0.75,
    outputPricePerM: 3.75,
    cacheReadPricePerM: 0.075,
    cacheWritePricePerM: 0.9375,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 85,
    latencyTokensPerSec: 175,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    benchmarkNote: "Introductory $0.75/$3.75 rate through Dec 2026; high intelligence-per-dollar",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "good_enough",
      rag_qa: "frontier",
      agentic_multi_step: "good_enough",
    },
  },
  {
    id: "gemini-3-1-flash-lite",
    provider: "google",
    providerLabel: "Google Gemini",
    name: "Gemini 3.1 Flash-Lite",
    sizeTier: "small",
    inputPricePerM: 0.25,
    outputPricePerM: 1.5,
    cacheReadPricePerM: 0.025,
    cacheWritePricePerM: 0.3125,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 74,
    latencyTokensPerSec: 260,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    benchmarkNote: "Ultra-low-latency high-volume extraction and classification",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "good_enough",
      summarization: "good_enough",
      code_generation: "cheapest_viable",
      rag_qa: "good_enough",
      agentic_multi_step: "not_recommended",
    },
  },

  // ========================
  // 4. MISTRAL AI
  // ========================
  {
    id: "mistral-medium-3-5",
    provider: "mistral",
    providerLabel: "Mistral AI",
    name: "Mistral Medium 3.5",
    sizeTier: "flagship",
    inputPricePerM: 1.5,
    outputPricePerM: 7.5,
    cacheReadPricePerM: 0.15,
    cacheWritePricePerM: 1.5,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 256_000,
    intelligenceIndex: 86,
    latencyTokensPerSec: 95,
    sourceUrl: "https://mistral.ai/pricing",
    benchmarkNote: "Mistral commercial flagship for enterprise reasoning and European compliance",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "good_enough",
      rag_qa: "frontier",
      agentic_multi_step: "good_enough",
    },
  },
  {
    id: "mistral-large-3",
    provider: "mistral",
    providerLabel: "Mistral AI",
    name: "Mistral Large 3",
    sizeTier: "mid",
    inputPricePerM: 0.5,
    outputPricePerM: 1.5,
    cacheReadPricePerM: 0.05,
    cacheWritePricePerM: 0.5,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 256_000,
    intelligenceIndex: 82,
    latencyTokensPerSec: 120,
    sourceUrl: "https://mistral.ai/pricing",
    benchmarkNote: "High value open-weight/commercial bridge for multilingual RAG and summaries",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "good_enough",
      rag_qa: "good_enough",
      agentic_multi_step: "cheapest_viable",
    },
  },
  {
    id: "ministral-3-3b",
    provider: "mistral",
    providerLabel: "Mistral AI",
    name: "Ministral 3 3B",
    sizeTier: "small",
    inputPricePerM: 0.1,
    outputPricePerM: 0.1,
    cacheReadPricePerM: 0.01,
    cacheWritePricePerM: 0.1,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 128_000,
    intelligenceIndex: 66,
    latencyTokensPerSec: 310,
    sourceUrl: "https://mistral.ai/pricing",
    benchmarkNote: "Ultra-lean 3B edge-class model for high-volume tagging and simple JSON parsing",
    benchmarkUrl: "https://docs.mistral.ai/getting-started/models/models_overview/",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "cheapest_viable",
      classification_extraction: "good_enough",
      summarization: "cheapest_viable",
      code_generation: "not_recommended",
      rag_qa: "cheapest_viable",
      agentic_multi_step: "not_recommended",
    },
  },

  // ========================
  // 5. DEEPSEEK
  // ========================
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    name: "DeepSeek-V4-Pro (Peak)",
    sizeTier: "flagship",
    inputPricePerM: 1.32,
    outputPricePerM: 3.96,
    cacheReadPricePerM: 0.044,
    cacheWritePricePerM: 1.32,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 91,
    latencyTokensPerSec: 68,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    benchmarkNote: "Near-frontier open-weight reasoning and coding with automatic disk caching",
    benchmarkUrl: "https://artificialanalysis.ai/leaderboards/models",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "frontier",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "frontier",
      rag_qa: "frontier",
      agentic_multi_step: "frontier",
    },
  },
  {
    id: "deepseek-v4-pro-offpeak",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    name: "DeepSeek-V4-Pro (Off-Peak)",
    sizeTier: "mid",
    inputPricePerM: 0.66,
    outputPricePerM: 1.98,
    cacheReadPricePerM: 0.022,
    cacheWritePricePerM: 0.66,
    supportsPromptCaching: true,
    batchDiscount: 0,
    contextWindow: 1_000_000,
    intelligenceIndex: 91,
    latencyTokensPerSec: 68,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    benchmarkNote: "Scheduled off-peak window (50% off peak rates) for asynchronous reasoning jobs",
    benchmarkUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "frontier",
      rag_qa: "good_enough",
      agentic_multi_step: "good_enough",
    },
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    name: "DeepSeek-V4.1-Flash",
    sizeTier: "small",
    inputPricePerM: 0.3,
    outputPricePerM: 1.2,
    cacheReadPricePerM: 0.006,
    cacheWritePricePerM: 0.3,
    supportsPromptCaching: true,
    batchDiscount: 0.5,
    contextWindow: 1_000_000,
    intelligenceIndex: 81,
    latencyTokensPerSec: 155,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    benchmarkNote: "Fast 1M-context workhorse with $0.006/M cached reads (up to 98% cache discount)",
    benchmarkUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "good_enough",
      code_generation: "good_enough",
      rag_qa: "good_enough",
      agentic_multi_step: "cheapest_viable",
    },
  },

  // ========================
  // 6. GROQ (HOSTED OPEN-WEIGHT)
  // ========================
  {
    id: "llama-3-3-70b-versatile",
    provider: "groq",
    providerLabel: "Groq (Open-Weight)",
    name: "Llama 3.3 70B Versatile",
    sizeTier: "flagship",
    inputPricePerM: 0.59,
    outputPricePerM: 0.79,
    cacheReadPricePerM: 0.59,
    cacheWritePricePerM: 0.59,
    supportsPromptCaching: false,
    batchDiscount: 0.5,
    contextWindow: 128_000,
    intelligenceIndex: 80,
    latencyTokensPerSec: 390,
    sourceUrl: "https://groq.com/pricing",
    benchmarkNote: "LPU-accelerated 70B open-weight model for fast RAG, summaries, and chat",
    benchmarkUrl: "https://artificialanalysis.ai/providers/groq",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "frontier",
      code_generation: "good_enough",
      rag_qa: "good_enough",
      agentic_multi_step: "cheapest_viable",
    },
  },
  {
    id: "llama-4-maverick-17b",
    provider: "groq",
    providerLabel: "Groq (Open-Weight)",
    name: "Llama 4 Maverick 17B-128E",
    sizeTier: "mid",
    inputPricePerM: 0.2,
    outputPricePerM: 0.6,
    cacheReadPricePerM: 0.2,
    cacheWritePricePerM: 0.2,
    supportsPromptCaching: false,
    batchDiscount: 0.5,
    contextWindow: 131_000,
    intelligenceIndex: 79,
    latencyTokensPerSec: 520,
    sourceUrl: "https://groq.com/pricing",
    benchmarkNote: "MoE multimodal Llama 4 tier with 500+ tok/s throughput and strong price/perf",
    benchmarkUrl: "https://artificialanalysis.ai/providers/groq",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "good_enough",
      classification_extraction: "frontier",
      summarization: "good_enough",
      code_generation: "cheapest_viable",
      rag_qa: "good_enough",
      agentic_multi_step: "cheapest_viable",
    },
  },
  {
    id: "llama-3-1-8b-instant",
    provider: "groq",
    providerLabel: "Groq (Open-Weight)",
    name: "Llama 3.1 8B Instant",
    sizeTier: "small",
    inputPricePerM: 0.05,
    outputPricePerM: 0.08,
    cacheReadPricePerM: 0.05,
    cacheWritePricePerM: 0.05,
    supportsPromptCaching: false,
    batchDiscount: 0.5,
    contextWindow: 128_000,
    intelligenceIndex: 64,
    latencyTokensPerSec: 840,
    sourceUrl: "https://groq.com/pricing",
    benchmarkNote: "840+ tok/s ultra-low-cost classifier and extractor ($0.05/$0.08 per 1M)",
    benchmarkUrl: "https://artificialanalysis.ai/providers/groq",
    checkedAt: PRICING_CHECKED_DATE,
    qualityByTask: {
      chat: "cheapest_viable",
      classification_extraction: "good_enough",
      summarization: "cheapest_viable",
      code_generation: "not_recommended",
      rag_qa: "cheapest_viable",
      agentic_multi_step: "not_recommended",
    },
  },
];

export function getModelById(modelId: string): ModelPricingSpec | undefined {
  return MODEL_CATALOG.find((m) => m.id === modelId);
}

export function getModelsByProvider(provider: ProviderId): ModelPricingSpec[] {
  return MODEL_CATALOG.filter((m) => m.provider === provider);
}

/**
 * Normalizes fuzzy model names from AI intake or CSV exports (including legacy GPT-4/Claude 3.5 names)
 * onto the closest current catalog model ID.
 */
export function resolveModelIdFromAlias(rawName: string): {
  provider: ProviderId;
  modelId: string;
  wasMapped: boolean;
} {
  const s = rawName.toLowerCase().trim();
  const exact = MODEL_CATALOG.find(
    (m) => m.id === s || m.name.toLowerCase() === s
  );
  if (exact) {
    return { provider: exact.provider, modelId: exact.id, wasMapped: false };
  }

  // OpenAI aliases (GPT-4 / GPT-4o / GPT-5 / Astra / Sol / Luna)
  if (s.includes("gpt-6.3") || s.includes("astra") || s.includes("gpt-4-turbo") || s.includes("gpt-4o") || s === "gpt-4" || s.includes("gpt-5")) {
    if (s.includes("mini") || s.includes("nano") || s.includes("luna")) {
      return { provider: "openai", modelId: "gpt-6-luna", wasMapped: true };
    }
    if (s.includes("sol") || s.includes("4o-2024")) {
      return { provider: "openai", modelId: "gpt-6-2-sol", wasMapped: true };
    }
    return { provider: "openai", modelId: "gpt-6-3-astra", wasMapped: true };
  }
  if (s.includes("gpt") || s.includes("o1") || s.includes("o3")) {
    if (s.includes("mini") || s.includes("nano") || s.includes("luna")) {
      return { provider: "openai", modelId: "gpt-6-luna", wasMapped: true };
    }
    return { provider: "openai", modelId: "gpt-6-2-sol", wasMapped: true };
  }

  // Anthropic aliases
  if (s.includes("opus") || s.includes("fable") || s.includes("mythos")) {
    return { provider: "anthropic", modelId: "claude-opus-5-5", wasMapped: true };
  }
  if (s.includes("sonnet") || s.includes("claude")) {
    if (s.includes("haiku")) {
      return { provider: "anthropic", modelId: "claude-haiku-5-5", wasMapped: true };
    }
    return { provider: "anthropic", modelId: "claude-sonnet-5-5", wasMapped: true };
  }
  if (s.includes("haiku")) {
    return { provider: "anthropic", modelId: "claude-haiku-5-5", wasMapped: true };
  }

  // Google Gemini aliases
  if (s.includes("flash-lite") || s.includes("lite")) {
    return { provider: "google", modelId: "gemini-3-1-flash-lite", wasMapped: true };
  }
  if (s.includes("flash") || s.includes("hydrogen")) {
    return { provider: "google", modelId: "gemini-3-8-flash", wasMapped: true };
  }
  if (s.includes("gemini") || s.includes("pro") || s.includes("carbon")) {
    return { provider: "google", modelId: "gemini-3-1-pro", wasMapped: true };
  }

  // Mistral aliases
  if (s.includes("ministral") || s.includes("3b")) {
    return { provider: "mistral", modelId: "ministral-3-3b", wasMapped: true };
  }
  if (s.includes("mistral") && s.includes("small")) {
    return { provider: "mistral", modelId: "mistral-large-3", wasMapped: true };
  }
  if (s.includes("mistral") && s.includes("large")) {
    return { provider: "mistral", modelId: "mistral-large-3", wasMapped: true };
  }
  if (s.includes("mistral") || s.includes("mixtral")) {
    return { provider: "mistral", modelId: "mistral-medium-3-5", wasMapped: true };
  }

  // DeepSeek aliases
  if (s.includes("deepseek")) {
    if (s.includes("flash") || s.includes("chat") || s.includes("v3")) {
      return { provider: "deepseek", modelId: "deepseek-flash", wasMapped: true };
    }
    return { provider: "deepseek", modelId: "deepseek-v4-pro", wasMapped: true };
  }

  // Groq / Llama aliases
  if (s.includes("8b") || s.includes("instant")) {
    return { provider: "groq", modelId: "llama-3-1-8b-instant", wasMapped: true };
  }
  if (s.includes("maverick") || s.includes("scout") || s.includes("llama-4")) {
    return { provider: "groq", modelId: "llama-4-maverick-17b", wasMapped: true };
  }
  if (s.includes("llama") || s.includes("groq")) {
    return { provider: "groq", modelId: "llama-3-3-70b-versatile", wasMapped: true };
  }

  // Default fallback to OpenAI flagship if completely unrecognized frontier mention
  return { provider: "openai", modelId: "gpt-6-3-astra", wasMapped: true };
}
