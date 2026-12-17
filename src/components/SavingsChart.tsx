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
      label: "Quality-Matched Model Downgrade",
      amount: report.leverBreakdown.downgrade,
      color: "bg-emerald-500",
      dot: "bg-emerald-400",
    },
    {
      key: "caching",
      label: "Prompt Caching (Repeated Prefix)",
      amount: report.leverBreakdown.caching,
      color: "bg-cyan-500",
      dot: "bg-cyan-400",
    },
    {
      key: "batch",
      label: "24h Async Batch Pricing",
      amount: report.leverBreakdown.batch,
      color: "bg-blue-500",
      dot: "bg-blue-400",
    },
    {
      key: "routing",
      label: "Intelligent Easy/Hard Routing",
      amount: report.leverBreakdown.routing,
      color: "bg-violet-500",
      dot: "bg-violet-400",
    },
    {
      key: "meterline",
      label: "Meterline Committed Capacity (20%)",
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
      <div className="rounded-2xl border border-slate-800 bg-[#11161f] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Monthly Spend Trajectory
          </h3>
          <span className="text-xs text-slate-400">USD / month</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Comparing unoptimized list spend, self-serve levers, and Meterline committed capacity.
        </p>

        <div className="mt-5 space-y-4">
          {[
            {
              label: "Current Spend (Baseline)",
              value: report.currentMonthlySpend,
              barClass: "bg-gradient-to-r from-orange-500 to-rose-500",
              textClass: "text-orange-300",
            },
            {
              label: "After Self-Serve Levers",
              value: report.selfServeOptimizedSpend,
              barClass: "bg-gradient-to-r from-cyan-500 to-blue-500",
              textClass: "text-cyan-300",
            },
            {
              label: "With Meterline (20% Committed)",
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
                  <span className="text-slate-300 font-medium">{row.label}</span>
                  <span className={`font-mono font-semibold tabular-nums ${row.textClass}`}>
                    {formatUsd(row.value)}
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${row.barClass}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-800 bg-[#090b0f] px-3.5 py-2.5 text-xs">
          <span className="text-slate-400">Zero Double-Counting Identity</span>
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
      <div className="rounded-2xl border border-slate-800 bg-[#11161f] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Savings Contribution by Optimization Lever
          </h3>
          <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
            +{formatUsd(report.monthlySavings)}/mo
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Each lever applies strictly to remaining non-overlapping traffic.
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
                  <span className="flex items-center gap-2 text-slate-300">
                    <span
                      className={`h-2 w-2 rounded-full ${lever.dot}`}
                      aria-hidden="true"
                    />
                    {lever.label}
                  </span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {formatUsd(lever.amount)}{" "}
                    <span className="text-slate-400">
                      ({Math.round(sharePct)}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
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
