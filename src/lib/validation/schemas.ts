import { z } from "zod";

export const ProviderIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarization",
  "code_generation",
  "rag_qa",
  "agentic_multi_step",
]);

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().min(1).max(120),
  provider: ProviderIdSchema,
  modelId: z.string().trim().min(1).max(80),
  monthlyRequests: z.number().finite().min(1).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(1).max(2_000_000),
  avgOutputTokens: z.number().finite().min(1).max(500_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  cacheShare: z.number().finite().min(0).max(0.95),
  batchShare: z.number().finite().min(0).max(1),
  inferredFields: z.array(z.string()).optional(),
});

export const IntakeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters describing your LLM workload.")
    .max(2000, "Description must be 2,000 characters or fewer."),
});

export const ExtractedLineSchema = z.object({
  name: z.string().trim().min(1).max(120),
  rawModelMention: z.string().trim().min(1).max(120),
  monthlyRequests: z.number().finite().min(1).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(1).max(2_000_000),
  avgOutputTokens: z.number().finite().min(1).max(500_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  cacheShare: z.number().finite().min(0).max(0.95),
  batchShare: z.number().finite().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
  confidenceNote: z.string().max(240).optional(),
});

export const IntakeLLMResponseSchema = z.object({
  lines: z.array(ExtractedLineSchema).min(1).max(8),
  flaggedMissing: z.array(z.string()).default([]),
});

export const SaveReportRequestSchema = z.object({
  workloadLines: z.array(WorkloadLineSchema).min(1).max(12),
});

export const LeadCaptureRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid work or personal email."),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  role: z.string().trim().max(120).optional().or(z.literal("")),
  spendBand: z
    .enum([
      "under_500",
      "500_to_2500",
      "2500_to_10000",
      "10000_to_50000",
      "over_50000",
      "",
    ])
    .optional(),
  subscribePriceAlerts: z.boolean().optional().default(false),
  publicId: z.string().trim().max(32).optional(),
  workloadLines: z.array(WorkloadLineSchema).min(1).max(12),
});
