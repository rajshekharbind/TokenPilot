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
  hint: string;
}> = [
  {
    value: "must_stay_frontier",
    label: "Must stay frontier",
    hint: "Only flagship-grade quality for this task",
  },
  {
    value: "good_enough",
    label: "Good enough is fine",
    hint: "Balanced mid-tier or strong small models",
  },
  {
    value: "cheapest_that_works",
    label: "Cheapest that works",
    hint: "Lowest-cost viable model for this task",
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
      className="rounded-2xl border border-slate-800 bg-[#11161f] p-5 sm:p-6 shadow-xl shadow-black/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            2. Review & Tune Workload Lines
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Changes save automatically in your browser. Add multiple pipelines (e.g. live chat + nightly batch).
          </p>
        </div>

        <button
          type="button"
          onClick={addLine}
          disabled={lines.length >= 10}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090b0f] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-white disabled:opacity-40 transition-colors"
        >
          <Plus className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          Add Workload Line
        </button>
      </div>

      {(needsReviewConfirmation || hasInferred || flaggedMissing.length > 0) && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs sm:text-sm text-amber-100">
              <p className="font-semibold text-amber-200">
                Review extracted & inferred values before running calculations
              </p>
              <p className="text-amber-200/80">
                Fields marked with an amber <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[11px] font-medium">Inferred</span> tag were estimated because they were omitted or mapped from legacy names. Adjust any value, then click &ldquo;Confirm &amp; Calculate Savings&rdquo;.
              </p>
              {flaggedMissing.length > 0 && (
                <ul className="mt-1.5 list-disc pl-4 text-xs text-amber-200/90 space-y-0.5">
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
              className="rounded-xl border border-slate-800 bg-[#090b0f] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 text-xs font-bold text-slate-300 tabular-nums">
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
                    className="w-full max-w-sm rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-white hover:border-slate-700 focus:border-emerald-500 focus:bg-[#11161f] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3">
                  {selectedModel && (
                    <span className="hidden sm:inline-block rounded-lg border border-slate-800 bg-[#11161f] px-2.5 py-1 font-mono text-[11px] text-slate-300 tabular-nums">
                      ${selectedModel.inputPricePerM}/M in · $
                      {selectedModel.outputPricePerM}/M out
                    </span>
                  )}
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      aria-label={`Remove ${line.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Provider */}
                <div>
                  <label
                    htmlFor={`provider-${line.id}`}
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    Current Provider
                  </label>
                  <select
                    id={`provider-${line.id}`}
                    value={line.provider}
                    onChange={(e) =>
                      handleProviderChange(line.id, e.target.value as ProviderId)
                    }
                    className="w-full rounded-lg border border-slate-700/80 bg-[#11161f] px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`model-${line.id}`}
                      className="text-xs font-medium text-slate-400"
                    >
                      Current Model
                    </label>
                    {isInferred("modelId") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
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
                    className={`w-full rounded-lg border bg-[#11161f] px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none ${
                      isInferred("modelId")
                        ? "border-amber-500/60"
                        : "border-slate-700/80"
                    }`}
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.sizeTier})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Task Type */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`task-${line.id}`}
                      className="text-xs font-medium text-slate-400"
                    >
                      Task Type
                    </label>
                    {isInferred("taskType") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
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
                    className="w-full rounded-lg border border-slate-700/80 bg-[#11161f] px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((t) => (
                      <option key={t} value={t}>
                        {TASK_TYPE_LABELS[t].label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quality Requirement */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`quality-${line.id}`}
                      className="text-xs font-medium text-slate-400"
                    >
                      Quality Bar
                    </label>
                    {isInferred("qualityRequirement") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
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
                    className="w-full rounded-lg border border-slate-700/80 bg-[#11161f] px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <option key={q.value} value={q.value}>
                        {q.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Monthly Requests */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`req-${line.id}`}
                      className="text-xs font-medium text-slate-400"
                    >
                      Requests / Month
                    </label>
                    {isInferred("monthlyRequests") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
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
                    className="w-full rounded-lg border border-slate-700/80 bg-[#11161f] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Avg Input Tokens */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`in-${line.id}`}
                      className="text-xs font-medium text-slate-400"
                    >
                      Avg Input Tokens
                    </label>
                    {isInferred("avgInputTokens") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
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
                    className={`w-full rounded-lg border bg-[#11161f] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none ${
                      isInferred("avgInputTokens")
                        ? "border-amber-500/60"
                        : "border-slate-700/80"
                    }`}
                  />
                </div>

                {/* Avg Output Tokens */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor={`out-${line.id}`}
                      className="text-xs font-medium text-slate-400"
                    >
                      Avg Output Tokens
                    </label>
                    {isInferred("avgOutputTokens") && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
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
                    className={`w-full rounded-lg border bg-[#11161f] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none ${
                      isInferred("avgOutputTokens")
                        ? "border-amber-500/60"
                        : "border-slate-700/80"
                    }`}
                  />
                </div>

                {/* Caching & Batch sliders */}
                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label
                        htmlFor={`cache-${line.id}`}
                        className="font-medium text-slate-400"
                      >
                        Repeated Prefix
                      </label>
                      <span className="font-mono text-cyan-300 tabular-nums">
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
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label
                        htmlFor={`batch-${line.id}`}
                        className="font-medium text-slate-400"
                      >
                        Can Wait 24h (Batch)
                      </label>
                      <span className="font-mono text-emerald-300 tabular-nums">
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
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
        <p className="text-xs text-slate-400">
          All calculations run deterministically using verified Dec 2026 provider pricing.
        </p>

        <button
          type="button"
          onClick={onConfirmAndCalculate}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all"
        >
          {needsReviewConfirmation ? (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm &amp; Calculate Savings
            </>
          ) : (
            <>
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Run Cost Optimization
            </>
          )}
        </button>
      </div>
    </section>
  );
}
