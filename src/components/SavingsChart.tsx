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
      color: "bg-[#00D4FF]",
      dot: "bg-[#00D4FF]",
    },
    {
      key: "caching",
      label: "2. Prompt Caching",
      hint: "Discount repeated system prompts on the chosen model",
      amount: report.leverBreakdown.caching,
      color: "bg-sky-500",
      dot: "bg-sky-400",
    },
    {
      key: "batch",
      label: "3. 24h Async Batch API",
      hint: "50% off list rates for non-instant background jobs",
      amount: report.leverBreakdown.batch,
      color: "bg-indigo-500",
      dot: "bg-indigo-400",
    },
    {
      key: "routing",
      label: "4. Intelligent Real-Time Routing",
      hint: "Send easy live queries to small models, hard ones to flagship",
      amount: report.leverBreakdown.routing,
      color: "bg-[#8B5CF6]",
      dot: "bg-[#8B5CF6]",
    },
    {
      key: "meterline",
      label: "5. Meterline Committed Capacity (20%)",
      hint: "Flat 20% discount off remaining eligible spend",
      amount: report.leverBreakdown.meterline,
      color: "bg-emerald-500",
      dot: "bg-emerald-400",
    },
  ];

  const maxSpend = Math.max(report.currentMonthlySpend, 1);
  const totalSaved = Math.max(report.monthlySavings, 0.01);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card-3d rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[var(--text-main)]">
            Before vs. After Monthly Bill
          </h3>
          <span className="rounded-md border border-[var(--border-card)] bg-[var(--bg-inset)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
            USD / month
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Compares what you pay today against self-serve optimizations and Meterline committed capacity.
        </p>

        <div className="mt-5 space-y-4">
          {[
            {
              label: "Current Spend (Unoptimized)",
              value: report.currentMonthlySpend,
              barClass: "bg-gradient-to-r from-orange-500 to-rose-500",
              textClass: "text-orange-400",
            },
            {
              label: "After Self-Serve Levers (1–4)",
              value: report.selfServeOptimizedSpend,
              barClass: "bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]",
              textClass: "text-[var(--accent-primary)]",
            },
            {
              label: "Final Spend with Meterline (+20% off)",
              value: report.optimizedMonthlySpend,
              barClass: "bg-gradient-to-r from-emerald-500 to-[#00D4FF]",
              textClass: "text-emerald-400",
            },
          ].map((row) => {
            const widthPct = Math.max(
              row.value > 0 ? 3 : 0,
              Math.min(100, (row.value / maxSpend) * 100)
            );
            return (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[var(--text-main)] font-medium">
                    {row.label}
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${row.textClass}`}
                  >
                    {formatUsd(row.value)}
                  </span>
                </div>
                <div className="inset-3d h-3.5 w-full overflow-hidden rounded-full">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${row.barClass}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="inset-3d mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs">
          <span className="text-[var(--text-muted)]">
            Zero Double-Counting Check
          </span>
          <span className="font-mono text-[var(--text-main)] tabular-nums">
            {formatUsd(report.currentMonthlySpend)} −{" "}
            {formatUsd(report.monthlySavings)} ={" "}
            <strong className="text-emerald-400">
              {formatUsd(report.optimizedMonthlySpend)}
            </strong>
          </span>
        </div>
      </div>

      <div className="card-3d rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[var(--text-main)]">
            Where Your Savings Come From
          </h3>
          <span className="font-mono text-xs font-bold text-[var(--accent-primary)] tabular-nums">
            +{formatUsd(report.monthlySavings)}/mo
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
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
                    <span className="flex items-center gap-2 text-[var(--text-main)] font-medium">
                      <span
                        className={`h-2 w-2 rounded-full ${lever.dot}`}
                        aria-hidden="true"
                      />
                      {lever.label}
                    </span>
                    <span className="block pl-4 text-[11px] text-[var(--text-muted)]">
                      {lever.hint}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-[var(--text-main)] tabular-nums shrink-0 ml-2">
                    {formatUsd(lever.amount)}{" "}
                    <span className="text-[var(--text-muted)]">
                      ({Math.round(sharePct)}%)
                    </span>
                  </span>
                </div>
                <div className="inset-3d h-2.5 w-full overflow-hidden rounded-full">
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
