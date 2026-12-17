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
      ? "border-[#00D4FF]/35 bg-[#00D4FF]/15 text-[var(--accent-primary)]"
      : cap === "good_enough"
        ? "border-[#8B5CF6]/35 bg-[#8B5CF6]/15 text-[#8B5CF6]"
        : "border-[var(--border-card)] bg-[var(--bg-inset)] text-[var(--text-muted)]";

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
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-emerald-400">
            3
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text-main)]">
            Your Optimization Report &amp; Recommended Changes
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[var(--text-muted)]">
            Verified list pricing · Updated Dec 17, 2026
          </span>
          <DownloadPdfButton report={report} publicId={publicId} />
        </div>
      </div>

      {/* Headline Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-3d rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Current Monthly Spend
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-orange-400 tabular-nums">
            {formatUsd(report.currentMonthlySpend)}
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)]">
            Unoptimized list cost across {report.lines.length} workload
            {report.lines.length === 1 ? "" : "s"}
          </div>
        </div>

        <div className="card-3d rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Optimized Monthly Spend
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-[var(--accent-primary)] tabular-nums">
            {formatUsd(report.optimizedMonthlySpend)}
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)] tabular-nums">
            Self-serve only:{" "}
            <span className="text-[var(--text-main)] font-semibold">
              {formatUsd(report.selfServeOptimizedSpend)}/mo
            </span>
          </div>
        </div>

        <div className="card-3d rounded-2xl border-[#00D4FF]/35 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              Monthly Savings
            </span>
            <TrendingDown
              className="h-4 w-4 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-400 tabular-nums">
            {formatUsd(report.monthlySavings)}
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)] tabular-nums">
            {report.savingsPercentage}% total bill reduction
          </div>
        </div>

        <div className="card-3d rounded-2xl border-[#8B5CF6]/35 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
            Projected Annual Savings
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-[var(--text-main)] tabular-nums">
            {formatUsd(report.annualSavings)}
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)] tabular-nums">
            Includes Meterline 20% committed discount
          </div>
        </div>
      </div>

      {/* Charts */}
      <SavingsChart report={report} />

      {/* Per-Line Breakdowns & Top 3 Models */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--text-main)]">
            Action Plan per Workload Line
          </h3>
          <span className="text-xs text-[var(--text-muted)]">
            Every recommendation links directly to its official provider pricing page
          </span>
        </div>

        {report.lines.map((line) => (
          <article
            key={line.lineId}
            className="card-3d rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-card)] pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-[var(--text-main)]">
                    {line.lineName}
                  </h4>
                  <span className="rounded-md border border-[var(--border-card)] bg-[var(--bg-inset)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)]">
                    {TASK_TYPE_LABELS[line.taskType].label}
                  </span>
                  <span className="rounded-md border border-[var(--border-card)] bg-[var(--bg-inset)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {line.monthlyRequests.toLocaleString()} req/mo ·{" "}
                    {formatCompactTokens(line.monthlyInputTokens)} in /{" "}
                    {formatCompactTokens(line.monthlyOutputTokens)} out
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {line.reason}
                </p>
              </div>

              <div className="inset-3d flex items-center gap-3 rounded-xl px-4 py-2.5">
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Current</div>
                  <div className="font-mono text-sm font-semibold text-orange-400 tabular-nums">
                    {line.currentModel.name} ({formatUsd(line.currentMonthlyCost)})
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-[var(--text-muted)] shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Recommended
                  </div>
                  <div className="font-mono text-sm font-bold text-[var(--accent-primary)] tabular-nums">
                    {line.recommendedModel.name} (
                    {formatUsd(line.optimizedWithMeterlineCost)})
                  </div>
                </div>
              </div>
            </div>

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
                  className="inset-3d rounded-xl px-3 py-2.5"
                >
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {pill.label}
                  </div>
                  <div
                    className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                      pill.val > 0 ? "text-emerald-400" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {pill.val > 0 ? `−${formatUsd(pill.val)}` : "$0"}
                  </div>
                </div>
              ))}
            </div>

            {line.routingSplit && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 p-3.5 text-xs text-[var(--text-main)]">
                <Layers
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-semibold">
                    Real-Time Routing Split ({line.routingSplit.easyModelName} /{" "}
                    {line.routingSplit.mediumModelName} /{" "}
                    {line.routingSplit.hardModelName}):{" "}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {line.routingSplit.justification} Applied strictly to non-batch traffic to prevent double-counting.
                  </span>
                </div>
              </div>
            )}

            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                Top 3 Quality-Matched Model Alternatives for{" "}
                {TASK_TYPE_LABELS[line.taskType].label}
              </h5>
              <div className="overflow-x-auto rounded-xl border border-[var(--border-card)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-inset)] text-[var(--text-muted)] border-b border-[var(--border-card)]">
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
                  <tbody className="divide-y divide-[var(--border-card)] bg-[var(--bg-secondary)]">
                    {line.topAlternatives.map((opt) => (
                      <tr
                        key={opt.model.id}
                        className={
                          opt.isRecommended ? "bg-[#00D4FF]/5" : undefined
                        }
                      >
                        <td className="px-3.5 py-3 font-medium text-[var(--text-main)] whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {opt.isRecommended && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>{opt.model.name}</span>
                            {opt.isCurrent && (
                              <span className="rounded bg-[var(--bg-inset)] border border-[var(--border-card)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                                Current
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {opt.model.providerLabel} · ${opt.model.inputPricePerM}/$
                            {opt.model.outputPricePerM} per 1M
                          </div>
                        </td>
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <CapabilityBadge cap={opt.taskCapability} />
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono font-semibold text-[var(--text-main)] tabular-nums whitespace-nowrap">
                          {formatUsd(opt.monthlyCost)}
                        </td>
                        <td className="px-3.5 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                          {opt.monthlySavingsVsCurrent > 0.01 ? (
                            <span className="text-emerald-400 font-bold">
                              −{formatUsd(opt.monthlySavingsVsCurrent)} (
                              {opt.savingsPercentVsCurrent}%)
                            </span>
                          ) : (
                            <span className="text-[var(--text-muted)]">Baseline</span>
                          )}
                        </td>
                        <td className="px-3.5 py-3 text-[var(--text-muted)] max-w-xs">
                          {opt.tradeoffNote}
                        </td>
                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <a
                            href={opt.model.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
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
