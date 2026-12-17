"use client";

import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  MODEL_CATALOG,
  PROVIDERS,
  TASK_TYPE_LABELS,
  getModelsByProvider,
} from "@/lib/pricing/catalog";
import {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLineInput,
} from "@/lib/pricing/types";

interface WorkloadBuilderProps {
  lines: WorkloadLineInput[];
  needsReviewConfirmation: boolean;
  flaggedMissing: string[];
  onChangeLines: (next: WorkloadLineInput[]) => void;
  onConfirmAndCalculate: () => void;
}

const QUALITY_OPTIONS: Array<{
  value: QualityRequirement;
  label: string;
}> = [
  {
    value: "must_stay_frontier",
    label: "Must stay frontier (highest accuracy)",
  },
  {
    value: "good_enough",
    label: "Good enough is fine (balanced)",
  },
  {
    value: "cheapest_that_works",
    label: "Cheapest that works (max savings)",
  },
];

export function WorkloadBuilder({
  lines,
  needsReviewConfirmation,
  flaggedMissing,
  onChangeLines,
  onConfirmAndCalculate,
}: WorkloadBuilderProps) {
  function updateLine(
    id: string,
    patch: Partial<WorkloadLineInput>,
    editedField?: string
  ) {
    onChangeLines(
      lines.map((line) => {
        if (line.id !== id) return line;
        const nextInferred = editedField
          ? (line.inferredFields ?? []).filter((f) => f !== editedField)
          : line.inferredFields;
        return { ...line, ...patch, inferredFields: nextInferred };
      })
    );
  }

  function handleProviderChange(id: string, provider: ProviderId) {
    const firstModel = getModelsByProvider(provider)[0];
    updateLine(
      id,
      {
        provider,
        modelId: firstModel?.id ?? MODEL_CATALOG[0].id,
      },
      "modelId"
    );
  }

  function addLine() {
    if (lines.length >= 10) return;
    const newLine: WorkloadLineInput = {
      id: `line-${Date.now()}`,
      name: `Workload #${lines.length + 1}`,
      provider: "openai",
      modelId: "gpt-6-2-sol",
      monthlyRequests: 25_000,
      avgInputTokens: 1200,
      avgOutputTokens: 250,
      taskType: "summarization",
      qualityRequirement: "good_enough",
      cacheShare: 0.3,
      batchShare: 0.25,
    };
    onChangeLines([...lines, newLine]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) return;
    onChangeLines(lines.filter((l) => l.id !== id));
  }

  const hasInferred = lines.some(
    (l) => (l.inferredFields?.length ?? 0) > 0
  );

  return (
    <section
      aria-label="Workload Configuration"
      className="card-3d rounded-2xl p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-card)] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#00D4FF]/20 border border-[#00D4FF]/45 text-xs font-bold text-[var(--accent-primary)]">
              2
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-main)]">
              Review &amp; Fine-Tune Each Workload Line
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Add each AI feature separately (e.g., live chat + nightly ticket classifier). Your entries persist across browser reloads.
          </p>
        </div>

        <button
          type="button"
          onClick={addLine}
          disabled={lines.length >= 10}
          className="inset-3d inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] disabled:opacity-40 transition-colors"
        >
          <Plus className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          Add Another Workload
        </button>
      </div>

      {(needsReviewConfirmation || hasInferred || flaggedMissing.length > 0) && (
        <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs sm:text-sm text-[var(--text-main)]">
              <p className="font-semibold text-amber-400">
                Verify extracted values before running the cost calculation
              </p>
              <p className="text-[var(--text-muted)]">
                Fields marked{" "}
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[11px] font-semibold text-amber-400">
                  Inferred
                </span>{" "}
                were estimated from your description. Edit any number if needed, then click{" "}
                <strong>Confirm &amp; Calculate Savings</strong>.
              </p>
              {flaggedMissing.length > 0 && (
                <ul className="mt-1.5 list-disc pl-4 text-xs text-[var(--text-muted)] space-y-0.5">
                  {flaggedMissing.map((note, i) => (
                    <li key={i}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 space-y-5">
        {lines.map((line, index) => {
          const providerModels = getModelsByProvider(line.provider);
          const selectedModel =
            providerModels.find((m) => m.id === line.modelId) ??
            providerModels[0];
          const isInferred = (field: string) =>
            line.inferredFields?.includes(field) ?? false;

          return (
            <div
              key={line.id}
              className="inset-3d rounded-xl p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-card)] pb-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#00D4FF]/15 text-xs font-bold text-[var(--accent-primary)] tabular-nums">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    aria-label={`Workload ${index + 1} name`}
                    value={line.name}
                    maxLength={120}
                    onChange={(e) =>
                      updateLine(line.id, { name: e.target.value })
                    }
                    className="w-full max-w-sm rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-bold text-[var(--text-main)] hover:border-[var(--border-card)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-secondary)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3">
                  {selectedModel && (
                    <span className="hidden sm:inline-block rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      List rate: ${selectedModel.inputPricePerM}/M in · $
                      {selectedModel.outputPricePerM}/M out
                    </span>
                  )}
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      aria-label={`Remove ${line.name}`}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor={`provider-${line.id}`}
                    className="block text-xs font-semibold text-[var(--text-main)] mb-1"
                  >
                    1. Current Provider
                  </label>
                  <select
                    id={`provider-${line.id}`}
                    value={line.provider}
                    onChange={(e) =>
                      handleProviderChange(line.id, e.target.value as ProviderId)
                    }
                    className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`model-${line.id}`}
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      2. Current Model
                    </label>
                    {isInferred("modelId") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Inferred
                      </span>
                    )}
                  </div>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) =>
                      updateLine(line.id, { modelId: e.target.value }, "modelId")
                    }
                    className={`w-full rounded-lg border bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-primary)] focus:outline-none ${
                      isInferred("modelId")
                        ? "border-amber-500/70"
                        : "border-[var(--border-card)]"
                    }`}
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.sizeTier})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`task-${line.id}`}
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      3. Task Type
                    </label>
                    {isInferred("taskType") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Inferred
                      </span>
                    )}
                  </div>
                  <select
                    id={`task-${line.id}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        { taskType: e.target.value as TaskType },
                        "taskType"
                      )
                    }
                    className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((t) => (
                      <option key={t} value={t}>
                        {TASK_TYPE_LABELS[t].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`quality-${line.id}`}
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      4. Quality Tolerance
                    </label>
                    {isInferred("qualityRequirement") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Inferred
                      </span>
                    )}
                  </div>
                  <select
                    id={`quality-${line.id}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        {
                          qualityRequirement: e.target
                            .value as QualityRequirement,
                        },
                        "qualityRequirement"
                      )
                    }
                    className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <option key={q.value} value={q.value}>
                        {q.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`req-${line.id}`}
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      5. Requests / Month
                    </label>
                    {isInferred("monthlyRequests") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Inferred
                      </span>
                    )}
                  </div>
                  <input
                    id={`req-${line.id}`}
                    type="number"
                    min={1}
                    max={1000000000}
                    value={line.monthlyRequests}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        {
                          monthlyRequests: Math.max(
                            1,
                            Number(e.target.value) || 0
                          ),
                        },
                        "monthlyRequests"
                      )
                    }
                    className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3 py-2 font-mono text-sm text-[var(--text-main)] tabular-nums focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                    Total API calls per 30-day month
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`in-${line.id}`}
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      6. Avg Input Tokens
                    </label>
                    {isInferred("avgInputTokens") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Inferred
                      </span>
                    )}
                  </div>
                  <input
                    id={`in-${line.id}`}
                    type="number"
                    min={1}
                    max={2000000}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        {
                          avgInputTokens: Math.max(
                            1,
                            Number(e.target.value) || 0
                          ),
                        },
                        "avgInputTokens"
                      )
                    }
                    className={`w-full rounded-lg border bg-[var(--bg-secondary)] px-3 py-2 font-mono text-sm text-[var(--text-main)] tabular-nums focus:border-[var(--accent-primary)] focus:outline-none ${
                      isInferred("avgInputTokens")
                        ? "border-amber-500/70"
                        : "border-[var(--border-card)]"
                    }`}
                  />
                  <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                    ~750 words ≈ 1,000 tokens
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`out-${line.id}`}
                      className="text-xs font-semibold text-[var(--text-main)]"
                    >
                      7. Avg Output Tokens
                    </label>
                    {isInferred("avgOutputTokens") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        Inferred
                      </span>
                    )}
                  </div>
                  <input
                    id={`out-${line.id}`}
                    type="number"
                    min={1}
                    max={500000}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(
                        line.id,
                        {
                          avgOutputTokens: Math.max(
                            1,
                            Number(e.target.value) || 0
                          ),
                        },
                        "avgOutputTokens"
                      )
                    }
                    className={`w-full rounded-lg border bg-[var(--bg-secondary)] px-3 py-2 font-mono text-sm text-[var(--text-main)] tabular-nums focus:border-[var(--accent-primary)] focus:outline-none ${
                      isInferred("avgOutputTokens")
                        ? "border-amber-500/70"
                        : "border-[var(--border-card)]"
                    }`}
                  />
                  <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                    Avg reply length per call
                  </span>
                </div>

                <div className="space-y-3 rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] p-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label
                        htmlFor={`cache-${line.id}`}
                        className="font-semibold text-[var(--text-main)]"
                      >
                        Repeated Prompt %
                      </label>
                      <span className="font-mono font-bold text-[var(--accent-primary)] tabular-nums">
                        {Math.round(line.cacheShare * 100)}%
                      </span>
                    </div>
                    <input
                      id={`cache-${line.id}`}
                      type="range"
                      min={0}
                      max={95}
                      step={5}
                      value={Math.round(line.cacheShare * 100)}
                      onChange={(e) =>
                        updateLine(
                          line.id,
                          { cacheShare: Number(e.target.value) / 100 },
                          "cacheShare"
                        )
                      }
                      className="w-full cursor-pointer"
                    />
                    <span className="block text-[10px] text-[var(--text-muted)]">
                      System prompt / shared RAG prefix for caching
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label
                        htmlFor={`batch-${line.id}`}
                        className="font-semibold text-[var(--text-main)]"
                      >
                        Async 24h Batch %
                      </label>
                      <span className="font-mono font-bold text-[#8B5CF6] tabular-nums">
                        {Math.round(line.batchShare * 100)}%
                      </span>
                    </div>
                    <input
                      id={`batch-${line.id}`}
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={Math.round(line.batchShare * 100)}
                      onChange={(e) =>
                        updateLine(
                          line.id,
                          { batchShare: Number(e.target.value) / 100 },
                          "batchShare"
                        )
                      }
                      className="w-full cursor-pointer"
                    />
                    <span className="block text-[10px] text-[var(--text-muted)]">
                      Nightly / background jobs (50% off Batch API)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-card)] pt-5">
        <p className="text-xs text-[var(--text-muted)]">
          Every number below is computed deterministically from verified Dec 2026 provider pricing.
        </p>

        <button
          type="button"
          onClick={onConfirmAndCalculate}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-[var(--accent-primary-ink)] shadow-lg shadow-[#00D4FF]/25 hover:opacity-90 transition-opacity"
        >
          {needsReviewConfirmation ? (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm &amp; Calculate Savings
            </>
          ) : (
            <>
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Recalculate Savings Report
            </>
          )}
        </button>
      </div>
    </section>
  );
}
