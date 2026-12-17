import { AggregateOptimizationReport } from "@/lib/pricing/types";

function formatUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: val >= 100 ? 0 : 2,
  }).format(val);
}

export function SavingsChart({ report }: { report: AggregateOptimizationReport }) {
  const levers = [
    {
      key: "downgrade",
      label: "1. Quality-Matched Model Switch",
      hint: "Move routine work off overpriced frontier models",
      amount: report.leverBreakdown.downgrade,
      color: "bg-emerald-500",
      dot: "bg-emerald-400",
    },
    {
      key: "caching",
      label: "2. Prompt Caching",
      hint: "Discount repeated system prompts on the chosen model",
      amount: report.leverBreakdown.caching,
      color: "bg-cyan-500",
      dot: "bg-cyan-400",
    },
    {
      key: "batch",
      label: "3. 24h Async Batch API",
      hint: "50% off list rates for non-instant background jobs",
      amount: report.leverBreakdown.batch,
      color: "bg-blue-500",
      dot: "bg-blue-400",
    },
    {
      key: "routing",
      label: "4. Intelligent Real-Time Routing",
      hint: "Send easy live queries to small models, hard ones to flagship",
      amount: report.leverBreakdown.routing,
      color: "bg-violet-500",
      dot: "bg-violet-400",
    },
    {
      key: "meterline",
      label: "5. Meterline Committed Capacity (20%)",
      hint: "Flat 20% discount off remaining eligible spend",
      amount: report.leverBreakdown.meterline,
      color: "bg-amber-500",
      dot: "bg-amber-400",
    },
  ];

  const maxSpend = Math.max(report.currentMonthlySpend, 1);
  const totalSaved = Math.max(report.monthlySavings, 0.01);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Left: Monthly Spend Comparison */}
      <div className="rounded-2xl border border-slate-700/70 bg-[#0d1422]/95 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Before vs. After Monthly Bill
          </h3>
          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
            USD / month
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Compares what you pay today against self-serve optimizations and Meterline committed capacity.
        </p>

        <div className="mt-5 space-y-4">
          {[
            {
              label: "Current Spend (Unoptimized)",
              value: report.currentMonthlySpend,
              barClass: "bg-gradient-to-r from-orange-500 to-rose-500",
              textClass: "text-orange-300",
            },
            {
              label: "After Self-Serve Levers (1–4)",
              value: report.selfServeOptimizedSpend,
              barClass: "bg-gradient-to-r from-cyan-500 to-blue-500",
              textClass: "text-cyan-300",
            },
            {
              label: "Final Spend with Meterline (+20% off)",
              value: report.optimizedMonthlySpend,
              barClass: "bg-gradient-to-r from-emerald-500 to-teal-400",
              textClass: "text-emerald-300",
            },
          ].map((row) => {
            const widthPct = Math.max(
              row.value > 0 ? 3 : 0,
              Math.min(100, (row.value / maxSpend) * 100)
            );
            return (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-200 font-medium">{row.label}</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${row.textClass}`}
                  >
                    {formatUsd(row.value)}
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#060a13] border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${row.barClass}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#060a13] px-3.5 py-2.5 text-xs">
          <span className="text-slate-400">Zero Double-Counting Check</span>
          <span className="font-mono text-slate-200 tabular-nums">
            {formatUsd(report.currentMonthlySpend)} −{" "}
            {formatUsd(report.monthlySavings)} ={" "}
            <strong className="text-emerald-400">
              {formatUsd(report.optimizedMonthlySpend)}
            </strong>
          </span>
        </div>
      </div>

      {/* Right: Savings Contribution by Lever */}
      <div className="rounded-2xl border border-slate-700/70 bg-[#0d1422]/95 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Where Your Savings Come From
          </h3>
          <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
            +{formatUsd(report.monthlySavings)}/mo
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Each optimization applies only to remaining traffic—never counted twice.
        </p>

        <div className="mt-5 space-y-3.5">
          {levers.map((lever) => {
            const sharePct =
              report.monthlySavings > 0
                ? (lever.amount / totalSaved) * 100
                : 0;
            return (
              <div key={lever.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div>
                    <span className="flex items-center gap-2 text-slate-200 font-medium">
                      <span
                        className={`h-2 w-2 rounded-full ${lever.dot}`}
                        aria-hidden="true"
                      />
                      {lever.label}
                    </span>
                    <span className="block pl-4 text-[11px] text-slate-400">
                      {lever.hint}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-slate-100 tabular-nums shrink-0 ml-2">
                    {formatUsd(lever.amount)}{" "}
                    <span className="text-slate-400">
                      ({Math.round(sharePct)}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#060a13]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${lever.color}`}
                    style={{
                      width: `${Math.max(lever.amount > 0 ? 2 : 0, Math.min(100, sharePct))}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
