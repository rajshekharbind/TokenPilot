import { resolveModelIdFromAlias } from "@/lib/pricing/catalog";
import { WorkloadLineInput } from "@/lib/pricing/types";
import { IntakeLLMResponseSchema } from "@/lib/validation/schemas";

export const INTAKE_SYSTEM_PROMPT = `You are a strict structured-data extractor for TokenPilot, an LLM workload cost analyzer.
Your ONLY job is to translate a user's plain-English description of their AI workload into structured workload lines.
CRITICAL RULES:
1. Do NOT calculate prices, estimate dollar savings, or recommend alternative cheaper models.
2. Extract each distinct workload mentioned by the user (e.g., a live support bot + a nightly ticket classifier = 2 lines).
3. Map taskType strictly to one of: "chat", "classification_extraction", "summarization", "code_generation", "rag_qa", "agentic_multi_step".
4. Map qualityRequirement strictly to one of: "must_stay_frontier", "good_enough", "cheapest_that_works".
5. When the user omits exact numbers (like avgInputTokens, avgOutputTokens, cacheShare, batchShare, or qualityRequirement), provide realistic conservative engineering defaults AND list every defaulted/guessed field name in "inferredFields" (using exact camelCase field names: "rawModelMention", "monthlyRequests", "avgInputTokens", "avgOutputTokens", "taskType", "qualityRequirement", "cacheShare", "batchShare").
   - Default heuristic hints if omitted:
     - Short chat/classification prompt: ~400 input tokens, "long system prompt": ~2000 input tokens, RAG: ~3500 input tokens.
     - Classification output: ~40 tokens, chat output: ~300 tokens, summary/code output: ~600 tokens.
     - "long system prompt" or "shared docs": cacheShare ~0.60, otherwise 0.
     - "nightly", "offline", "batch", "async": batchShare ~1.0, otherwise 0.
6. Also populate "flaggedMissing" with human-readable notes for any key details the user didn't specify (e.g. "Average output tokens were estimated because they were not stated").
7. Return ONLY valid JSON matching the required schema.`;

export interface IntakeExtractionOutput {
  lines: WorkloadLineInput[];
  flaggedMissing: string[];
  modelUsed: string;
  inputTokensUsed: number;
  outputTokensUsed: number;
}

export function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

/**
 * Parses and validates raw JSON text returned by an LLM against IntakeLLMResponseSchema,
 * then resolves model aliases to catalog IDs.
 * Throws descriptive errors on invalid JSON or schema mismatch so callers can trigger manual fallback.
 */
export function parseAndValidateIntakeJson(rawText: string): {
  lines: WorkloadLineInput[];
  flaggedMissing: string[];
} {
  const cleaned = stripMarkdownFences(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("LLM returned malformed JSON that could not be parsed.");
  }

  const result = IntakeLLMResponseSchema.safeParse(parsed);
  if (!result.success) {
    const issueSummary = result.error.issues
      .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
      .slice(0, 4)
      .join("; ");
    throw new Error(`LLM output failed schema validation (${issueSummary}).`);
  }

  const lines: WorkloadLineInput[] = result.data.lines.map((item, idx) => {
    const resolved = resolveModelIdFromAlias(item.rawModelMention);
    const inferred = new Set(item.inferredFields);
    if (resolved.wasMapped) {
      inferred.add("modelId");
    }
    return {
      id: `intake-${Date.now()}-${idx + 1}`,
      name: item.name,
      provider: resolved.provider,
      modelId: resolved.modelId,
      monthlyRequests: Math.round(item.monthlyRequests),
      avgInputTokens: Math.round(item.avgInputTokens),
      avgOutputTokens: Math.round(item.avgOutputTokens),
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      cacheShare: Math.round(item.cacheShare * 100) / 100,
      batchShare: Math.round(item.batchShare * 100) / 100,
      inferredFields: Array.from(inferred),
    };
  });

  return {
    lines,
    flaggedMissing: result.data.flaggedMissing,
  };
}

export async function extractWorkloadWithGemini(
  description: string
): Promise<IntakeExtractionOutput> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  const requestedModel =
    process.env.GEMINI_INTAKE_MODEL?.trim() || "gemini-3.5-flash-lite";
  // Google retired gemini-2.5-flash for new API projects in 2026; map automatically to gemini-3.5-flash-lite
  const primaryModel =
    requestedModel === "gemini-2.5-flash"
      ? "gemini-3.5-flash-lite"
      : requestedModel;
  const candidateModels =
    primaryModel === "gemini-3.5-flash-lite"
      ? ["gemini-3.5-flash-lite", "gemini-3.8-flash"]
      : [primaryModel, "gemini-3.5-flash-lite"];

  const responseSchema = {
    type: "OBJECT",
    properties: {
      lines: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            rawModelMention: { type: "STRING" },
            monthlyRequests: { type: "NUMBER" },
            avgInputTokens: { type: "NUMBER" },
            avgOutputTokens: { type: "NUMBER" },
            taskType: {
              type: "STRING",
              enum: [
                "chat",
                "classification_extraction",
                "summarization",
                "code_generation",
                "rag_qa",
                "agentic_multi_step",
              ],
            },
            qualityRequirement: {
              type: "STRING",
              enum: [
                "must_stay_frontier",
                "good_enough",
                "cheapest_that_works",
              ],
            },
            cacheShare: { type: "NUMBER" },
            batchShare: { type: "NUMBER" },
            inferredFields: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            confidenceNote: { type: "STRING" },
          },
          required: [
            "name",
            "rawModelMention",
            "monthlyRequests",
            "avgInputTokens",
            "avgOutputTokens",
            "taskType",
            "qualityRequirement",
            "cacheShare",
            "batchShare",
            "inferredFields",
          ],
        },
      },
      flaggedMissing: {
        type: "ARRAY",
        items: { type: "STRING" },
      },
    },
    required: ["lines", "flaggedMissing"],
  };

  let lastError = "Gemini API request failed.";
  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: INTAKE_SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Extract structured LLM workload lines from this description:\n\n"""\n${description}\n"""`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1200,
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      lastError = `Gemini API (${model}) returned ${res.status}: ${errText.slice(0, 200)}`;
      // Retry on fallback model only for transient 503/429 or retired 404 model errors
      if (res.status === 503 || res.status === 429 || res.status === 404) {
        continue;
      }
      throw new Error(lastError);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Gemini API returned an empty candidate response.");
    }

    const validated = parseAndValidateIntakeJson(rawText);

    return {
      ...validated,
      modelUsed: model,
      inputTokensUsed: data.usageMetadata?.promptTokenCount ?? 800,
      outputTokensUsed: data.usageMetadata?.candidatesTokenCount ?? 400,
    };
  }

  throw new Error(lastError);
}
