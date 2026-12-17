import { resolveModelIdFromAlias } from "@/lib/pricing/catalog";
import { TaskType, WorkloadLineInput } from "@/lib/pricing/types";

export interface CsvImportResult {
  lines: WorkloadLineInput[];
  detectedFormat: "openai" | "anthropic" | "generic";
  warnings: string[];
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function inferTaskTypeFromModelOrName(model: string): TaskType {
  const s = model.toLowerCase();
  if (s.includes("mini") || s.includes("haiku") || s.includes("8b") || s.includes("flash-lite")) {
    return "classification_extraction";
  }
  if (s.includes("codestral") || s.includes("code")) {
    return "code_generation";
  }
  return "chat";
}

/**
 * Parses OpenAI or Anthropic console usage CSV exports into normalized WorkloadLineInput[].
 * Supports headers such as:
 * - OpenAI: model, n_requests, n_context_tokens_total, n_generated_tokens_total
 * - Anthropic: model_name/model, input_tokens, output_tokens, cache_read_input_tokens, request_count/requests
 */
export function parseUsageCsv(csvContent: string): CsvImportResult {
  const rawLines = csvContent
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length < 2) {
    throw new Error("CSV must include a header row and at least one usage row.");
  }

  const headers = splitCsvLine(rawLines[0]).map((h) => h.toLowerCase());
  const findCol = (candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

  const modelIdx = findCol(["model_name", "model", "snapshot"]);
  const reqIdx = findCol(["n_requests", "request_count", "requests", "num_requests"]);
  const inputIdx = findCol([
    "n_context_tokens_total",
    "input_tokens",
    "prompt_tokens",
    "uncached_input_tokens",
  ]);
  const outputIdx = findCol([
    "n_generated_tokens_total",
    "output_tokens",
    "completion_tokens",
  ]);
  const cacheReadIdx = findCol(["cache_read_input_tokens", "cached_tokens"]);

  if (modelIdx === -1 || inputIdx === -1 || outputIdx === -1) {
    throw new Error(
      "Could not find required columns (model, input tokens, output tokens). Export CSV from OpenAI or Anthropic usage console."
    );
  }

  const detectedFormat: CsvImportResult["detectedFormat"] = headers.some((h) =>
    h.includes("n_context_tokens")
  )
    ? "openai"
    : headers.some((h) => h.includes("cache_read_input_tokens") || h.includes("model_name"))
      ? "anthropic"
      : "generic";

  const grouped = new Map<
    string,
    { requests: number; inputTokens: number; outputTokens: number; cacheReadTokens: number; days: number }
  >();

  for (let i = 1; i < rawLines.length; i += 1) {
    const cols = splitCsvLine(rawLines[i]);
    const rawModel = cols[modelIdx];
    if (!rawModel) continue;

    const inputTokens = Math.max(0, Number(cols[inputIdx]) || 0);
    const outputTokens = Math.max(0, Number(cols[outputIdx]) || 0);
    const requests =
      reqIdx !== -1 ? Math.max(1, Number(cols[reqIdx]) || 1) : Math.max(1, Math.round(inputTokens / 800));
    const cacheReadTokens =
      cacheReadIdx !== -1 ? Math.max(0, Number(cols[cacheReadIdx]) || 0) : 0;

    const prev = grouped.get(rawModel) ?? {
      requests: 0,
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 0,
      days: 0,
    };
    prev.requests += requests;
    prev.inputTokens += inputTokens;
    prev.outputTokens += outputTokens;
    prev.cacheReadTokens += cacheReadTokens;
    prev.days += 1;
    grouped.set(rawModel, prev);
  }

  if (grouped.size === 0) {
    throw new Error("No valid usage rows found in CSV.");
  }

  const warnings: string[] = [];
  if (reqIdx === -1) {
    warnings.push(
      "Request count column missing; request counts were estimated at ~800 input tokens/request."
    );
  }

  const lines: WorkloadLineInput[] = [];
  let idx = 0;
  for (const [rawModel, agg] of grouped.entries()) {
    idx += 1;
    const resolved = resolveModelIdFromAlias(rawModel);
    const totalInput = agg.inputTokens + agg.cacheReadTokens;
    const avgIn = Math.max(50, Math.round(totalInput / Math.max(1, agg.requests)));
    const avgOut = Math.max(20, Math.round(agg.outputTokens / Math.max(1, agg.requests)));
    const cacheShare =
      totalInput > 0
        ? Math.min(0.95, Math.round((agg.cacheReadTokens / totalInput) * 100) / 100)
        : 0;

    if (resolved.wasMapped) {
      warnings.push(`Mapped CSV model "${rawModel}" to catalog model "${resolved.modelId}".`);
    }

    lines.push({
      id: `csv-${Date.now()}-${idx}`,
      name: `Imported: ${rawModel}`,
      provider: resolved.provider,
      modelId: resolved.modelId,
      monthlyRequests: Math.round(agg.requests),
      avgInputTokens: avgIn,
      avgOutputTokens: avgOut,
      taskType: inferTaskTypeFromModelOrName(rawModel),
      qualityRequirement: "good_enough",
      cacheShare,
      batchShare: 0,
      inferredFields: ["taskType", "qualityRequirement", ...(reqIdx === -1 ? ["monthlyRequests"] : [])],
    });
  }

  return { lines, detectedFormat, warnings };
}
