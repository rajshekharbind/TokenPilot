# LLM Prompts & Output Schema (`PROMPTS.md`)

TokenPilot uses an LLM in **one place only**: `/api/intake` (`src/lib/intake/geminiIntake.ts`), which turns a visitor's plain-English workload description into structured JSON workload lines for review. All pricing, quality matching, and savings math run deterministically in TypeScript (`src/lib/pricing/engine.ts`).

## Exact System Prompt (`INTAKE_SYSTEM_PROMPT`)

```text
You are a strict structured-data extractor for TokenPilot, an LLM workload cost analyzer.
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
7. Return ONLY valid JSON matching the required schema.
```

## User Prompt Template

```text
Extract structured LLM workload lines from this description:

"""
<user_description (trimmed, max 2000 chars)>
"""
```

## Structured Output Schema (Gemini `responseSchema` + Zod `IntakeLLMResponseSchema`)

- `lines`: array (1–8 items), each with:
  - `name`: string
  - `rawModelMention`: string (mapped to catalog IDs via deterministic `resolveModelIdFromAlias`)
  - `monthlyRequests`: number (1 .. 1,000,000,000)
  - `avgInputTokens`: number (1 .. 2,000,000)
  - `avgOutputTokens`: number (1 .. 500,000)
  - `taskType`: enum (`chat | classification_extraction | summarization | code_generation | rag_qa | agentic_multi_step`)
  - `qualityRequirement`: enum (`must_stay_frontier | good_enough | cheapest_that_works`)
  - `cacheShare`: number (0 .. 0.95)
  - `batchShare`: number (0 .. 1)
  - `inferredFields`: string[] (highlighted in amber on the review UI)
  - `confidenceNote`?: string
- `flaggedMissing`: string[] (human-readable review callouts)

## Why We Wrote It This Way & What Didn't Work
1. **Separating `rawModelMention` from canonical catalog IDs**: An early version asked the LLM to emit exact internal IDs like `gpt-6-3-astra`. When users typed `"GPT-4-class models"` or `"Claude Sonnet"`, the LLM either hallucinated legacy slugs (`gpt-4-0613`) or failed enum validation. Moving model resolution into deterministic TypeScript (`resolveModelIdFromAlias`) while letting the LLM output `rawModelMention` made extraction reliable and flags mapped models as `inferred`.
2. **Explicit `inferredFields` + numeric heuristic bounds**: Without heuristic hints for `"long system prompt"` vs `"tagging tickets"`, early tests produced wildly inconsistent token estimates (e.g. 500 output tokens for ticket tagging) or omitted `inferredFields` completely. Explicit token anchors plus Zod range clamping eliminated silent bad defaults.
3. **Strict `responseMimeType: "application/json"` + Markdown fence stripping**: Even with JSON mode enabled, defensive fence stripping (`stripMarkdownFences`) + Zod validation ensures malformed output never reaches the cost engine and falls back cleanly to the manual form.
