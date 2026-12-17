import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  TrendingDown,
} from "lucide-react";
import { TASK_TYPE_LABELS } from "@/lib/pricing/catalog";
import { AggregateOptimizationReport } from "@/lib/pricing/types";
import { DownloadPdfButton } from "./DownloadPdfButton";
import { SavingsChart } from "./SavingsChart";

function formatUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: val >= 100 ? 0 : 2,
  }).format(val);
}

function formatCompactTokens(tokens: number): string {
  if (tokens >= 1_000_000_000) return `${(tokens / 1_000_000_000).toFixed(2)}B`;
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(0)}K`;
  return String(tokens);
}

function CapabilityBadge({ cap }: { cap: string }) {
  const styles =
    cap === "frontier"
      ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
      : cap === "good_enough"
        ? "border-cyan-500/35 bg-cyan-500/15 text-cyan-300"
        : "border-slate-700 bg-slate-800 text-slate-300";

  const label =
    cap === "frontier"
      ? "Frontier"
      : cap === "good_enough"
        ? "Balanced"
        : "Economy";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${styles}`}
    >
      {label}
    </span>
  );
}

export function ResultsDashboard({
  report,
  publicId,
}: {
  report: AggregateOptimizationReport;
  publicId?: string | null;
}) {
  return (
    <section aria-label="Optimization Results" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-emerald-300">
            3
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Your Optimization Report &amp; Recommended Changes
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-400">
            Verified list pricing · Updated Dec 17, 2026
          </span>
          <DownloadPdfButton report={report} publicId={publicId} />
        </div>
      </div>

      {/* Headline Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-700/70 bg-[#0d1422]/95 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Current Monthly Spend
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-orange-300 tabular-nums">
            {formatUsd(report.currentMonthlySpend)}
          </div>
          <div className="mt-1.5 text-xs text-slate-400">
            Unoptimized list cost across {report.lines.length} workload
            {report.lines.length === 1 ? "" : "s"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/70 bg-[#0d1422]/95 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Optimized Monthly Spend
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-cyan-300 tabular-nums">
            {formatUsd(report.optimizedMonthlySpend)}
          </div>
          <div className="mt-1.5 text-xs text-slate-400 tabular-nums">
            Self-serve only:{" "}
            <span className="text-slate-200 font-semibold">
              {formatUsd(report.selfServeOptimizedSpend)}/mo
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950/45 to-[#0d1422] p-5 shadow-lg shadow-emerald-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Monthly Savings
            </span>
            <TrendingDown
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-400 tabular-nums">
            {formatUsd(report.monthlySavings)}
          </div>
          <div className="mt-1.5 text-xs text-emerald-200/90 tabular-nums">
            {report.savingsPercentage}% total bill reduction
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950/45 to-[#0d1422] p-5 shadow-lg shadow-emerald-950/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            Projected Annual Savings
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-white tabular-nums">
            {formatUsd(report.annualSavings)}
          </div>
          <div className="mt-1.5 text-xs text-emerald-200/90 tabular-nums">
            Includes Meterline 20% committed discount
          </div>
        </div>
      </div>

      {/* Charts */}
      <SavingsChart report={report} />

      {/* Per-Line Breakdowns & Top 3 Models */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">
            Action Plan per Workload Line
          </h3>
          <span className="text-xs text-slate-400">
            Every recommendation links directly to its official provider pricing page
          </span>
        </div>

        {report.lines.map((line) => (
          <article
            key={line.lineId}
            className="rounded-2xl border border-slate-700/70 bg-[#0d1422]/95 p-5 sm:p-6 space-y-5"
          >
            {/* Line Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-white">
                    {line.lineName}
                  </h4>
                  <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                    {TASK_TYPE_LABELS[line.taskType].label}
                  </span>
                  <span className="rounded-md border border-slate-700/80 bg-[#060a13] px-2 py-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                    {line.monthlyRequests.toLocaleString()} req/mo ·{" "}
                    {formatCompactTokens(line.monthlyInputTokens)} in /{" "}
                    {formatCompactTokens(line.monthlyOutputTokens)} out
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {line.reason}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#060a13] px-4 py-2.5">
                <div>
                  <div className="text-[11px] text-slate-400">Current</div>
                  <div className="font-mono text-sm font-semibold text-orange-300 tabular-nums">
                    {line.currentModel.name} ({formatUsd(line.currentMonthlyCost)})
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-[11px] text-slate-400">
                    Recommended
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                    {line.recommendedModel.name} (
                    {formatUsd(line.optimizedWithMeterlineCost)})
                  </div>
                </div>
              </div>
            </div>

            {/* Non-overlapping Lever Pills */}
            <div className="grid gap-3 sm:grid-cols-5">
              {[
                { label: "Model Switch", val: line.downgradeSavings },
                { label: "Prompt Caching", val: line.cachingSavings },
                { label: "Batch API", val: line.batchSavings },
                { label: "Smart Routing", val: line.routingSavings },
                { label: "Meterline (20%)", val: line.meterlineSavings },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className="rounded-xl border border-slate-800 bg-[#060a13] px-3 py-2.5"
                >
                  <div className="text-[11px] text-slate-400">{pill.label}</div>
                  <div
                    className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                      pill.val > 0 ? "text-emerald-400" : "text-slate-500"
                    }`}
                  >
                    {pill.val > 0 ? `−${formatUsd(pill.val)}` : "$0"}
                  </div>
                </div>
              ))}
            </div>

            {line.routingSplit && (
              <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 text-xs text-violet-100">
                <Layers
                  className="mt-0.5 h-4 w-4 shrink-0 text-violet-300"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-semibold text-white">
                    Real-Time Routing Split ({line.routingSplit.easyModelName} /{" "}
                    {line.routingSplit.mediumModelName} /{" "}
                    {line.routingSplit.hardModelName}):{" "}
                  </span>
                  {line.routingSplit.justification} Applied strictly to non-batch traffic to prevent double-counting.
                </div>
              </div>
            )}

            {/* Top 3 Model Options Comparison */}
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
                Top 3 Quality-Matched Model Alternatives for{" "}
                {TASK_TYPE_LABELS[line.taskType].label}
              </h5>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#060a13] text-slate-300 border-b border-slate-800">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Model</th>
                      <th className="px-3.5 py-2.5 font-semibold">Quality Tier</th>
                      <th className="px-3.5 py-2.5 font-semibold text-right">
                        List Cost/mo
                      </th>
                      <th className="px-3.5 py-2.5 font-semibold text-right">
                        Savings vs Current
                      </th>
                      <th className="px-3.5 py-2.5 font-semibold">Trade-off &amp; Notes</th>
                      <th className="px-3.5 py-2.5 font-semibold text-right">
                        Official Source
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-[#0d1422]">
                    {line.topAlternatives.map((opt) => (
                      <tr
                        key={opt.model.id}
                        className={
                          opt.isRecommended ? "bg-emerald-500/5" : undefined
                        }
                      >
                        <td className="px-3.5 py-3 font-medium text-white whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {opt.isRecommended && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-emerald-400 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>{opt.model.name}</span>
                            {opt.isCurrent && (
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                                Current
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {opt.model.providerLabel} · ${opt.model.inputPricePerM}/$
                            {opt.model.outputPricePerM} per 1M
                          </div>
                        </td>
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <CapabilityBadge cap={opt.taskCapability} />
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                          {formatUsd(opt.monthlyCost)}
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                          {opt.monthlySavingsVsCurrent > 0.01 ? (
                            <span className="text-emerald-400 font-bold">
                              −{formatUsd(opt.monthlySavingsVsCurrent)} (
                              {opt.savingsPercentVsCurrent}%)
                            </span>
                          ) : (
                            <span className="text-slate-400">Baseline</span>
                          )}
                        </td>
                        <td className="px-3.5 py-3 text-slate-300 max-w-xs">
                          {opt.tradeoffNote}
                        </td>
                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <a
                            href={opt.model.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                          >
                            Pricing
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
