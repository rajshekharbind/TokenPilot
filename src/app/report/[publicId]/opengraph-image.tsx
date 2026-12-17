import { ImageResponse } from "next/og";
import { getPublicReportByPublicId } from "@/lib/db/reports";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

function formatUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(val);
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;
  const record = await getPublicReportByPublicId(publicId);

  const current = record ? formatUsd(record.report.currentMonthlySpend) : "$0";
  const optimized = record
    ? formatUsd(record.report.optimizedMonthlySpend)
    : "$0";
  const monthlySavings = record
    ? formatUsd(record.report.monthlySavings)
    : "$0";
  const annualSavings = record
    ? formatUsd(record.report.annualSavings)
    : "$0";
  const pct = record ? `${record.report.savingsPercentage}%` : "0%";
  const count = record ? record.report.lines.length : 0;
  const headlineLabel = `PROJECTED ANNUAL SAVINGS (${count} ${
    count === 1 ? "WORKLOAD" : "WORKLOADS"
  })`;
  const annualDisplay = `${annualSavings}/yr`;
  const pctDisplay = `(${pct} reduction)`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #090909 0%, #14120d 100%)",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          border: "2px solid rgba(214, 168, 75, 0.35)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                background: "rgba(214, 168, 75, 0.2)",
                border: "1px solid rgba(214, 168, 75, 0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#d6a84b",
                fontSize: "24px",
                fontWeight: 800,
              }}
            >
              T
            </div>
            <span style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff" }}>
              TokenPilot
            </span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(214, 168, 75, 0.16)",
              border: "1px solid rgba(214, 168, 75, 0.5)",
              color: "#f2cf7c",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            Enterprise LLM Cost Report
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              color: "#94a3b8",
              fontWeight: 600,
            }}
          >
            {headlineLabel}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "24px" }}>
            <span
              style={{
                fontSize: "86px",
                fontWeight: 800,
                color: "#d6a84b",
                lineHeight: 1,
              }}
            >
              {annualDisplay}
            </span>
            <span style={{ fontSize: "34px", fontWeight: 700, color: "#ffffff" }}>
              {pctDisplay}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "24px" }}>
          <div
            style={{
              flex: 1,
              background: "#12110e",
              border: "1px solid rgba(214, 168, 75, 0.25)",
              borderRadius: "16px",
              padding: "22px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "16px", color: "#a8a29e" }}>
              CURRENT MONTHLY
            </span>
            <span style={{ fontSize: "36px", fontWeight: 700, color: "#fb923c" }}>
              {current}
            </span>
          </div>
          <div
            style={{
              flex: 1,
              background: "#12110e",
              border: "1px solid rgba(214, 168, 75, 0.25)",
              borderRadius: "16px",
              padding: "22px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "16px", color: "#a8a29e" }}>
              OPTIMIZED MONTHLY
            </span>
            <span style={{ fontSize: "36px", fontWeight: 700, color: "#f2cf7c" }}>
              {optimized}
            </span>
          </div>
          <div
            style={{
              flex: 1,
              background: "rgba(214, 168, 75, 0.14)",
              border: "1px solid rgba(214, 168, 75, 0.45)",
              borderRadius: "16px",
              padding: "22px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "16px", color: "#f2cf7c" }}>
              MONTHLY SAVINGS
            </span>
            <span style={{ fontSize: "36px", fontWeight: 800, color: "#d6a84b" }}>
              {monthlySavings}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
