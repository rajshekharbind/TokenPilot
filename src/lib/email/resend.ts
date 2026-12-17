import { AggregateOptimizationReport } from "@/lib/pricing/types";

export interface SendReportEmailResult {
  sent: boolean;
  providerId?: string;
  reason?: string;
}

function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export async function sendReportEmail(params: {
  to: string;
  reportUrl: string;
  report: AggregateOptimizationReport;
}): Promise<SendReportEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY_NOT_CONFIGURED" };
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "TokenPilot <reports@resend.dev>";

  const { report, reportUrl, to } = params;
  const subject =
    report.monthlySavings >= 50
      ? `Your TokenPilot LLM Cost Report: Save ${formatUsd(report.monthlySavings)}/mo (${formatUsd(report.annualSavings)}/yr)`
      : `Your TokenPilot LLM Cost Report (${formatUsd(report.currentMonthlySpend)}/mo baseline)`;

  const meterlineBlock =
    report.ctaMode === "high_savings_meterline"
      ? `<div style="margin:20px 0;padding:16px;border-radius:10px;background:#0f2922;border:1px solid #10b981;">
          <p style="margin:0 0 6px;color:#34d399;font-weight:700;font-size:14px;">High-Savings Opportunity (${formatUsd(report.monthlySavings)}/mo)</p>
          <p style="margin:0;color:#d1fae5;font-size:13px;line-height:1.5;">Your workload qualifies for Meterline committed-use capacity (flat 20% off list price) plus automated routing across models. Open your report to book a 15-minute architecture review.</p>
        </div>`
      : "";

  const html = `
  <div style="font-family:Inter,system-ui,-apple-system,sans-serif;background:#090b0f;color:#e5e7eb;padding:32px;max-width:600px;margin:0 auto;border-radius:12px;">
    <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#10b981;font-weight:700;">TokenPilot Cost Intelligence</p>
    <h1 style="margin:0 0 16px;font-size:24px;color:#ffffff;">Your LLM Optimization Report is Ready</h1>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#11151c;border-radius:10px;overflow:hidden;">
      <tr>
        <td style="padding:14px;border-bottom:1px solid #1f2937;color:#9ca3af;font-size:13px;">Current Monthly Spend</td>
        <td style="padding:14px;border-bottom:1px solid #1f2937;text-align:right;color:#ffffff;font-weight:700;">${formatUsd(report.currentMonthlySpend)}</td>
      </tr>
      <tr>
        <td style="padding:14px;border-bottom:1px solid #1f2937;color:#9ca3af;font-size:13px;">Optimized Monthly Spend</td>
        <td style="padding:14px;border-bottom:1px solid #1f2937;text-align:right;color:#34d399;font-weight:700;">${formatUsd(report.optimizedMonthlySpend)}</td>
      </tr>
      <tr>
        <td style="padding:14px;color:#9ca3af;font-size:13px;">Projected Annual Savings</td>
        <td style="padding:14px;text-align:right;color:#34d399;font-weight:800;font-size:18px;">${formatUsd(report.annualSavings)} (${report.savingsPercentage}%)</td>
      </tr>
    </table>
    ${meterlineBlock}
    <p style="margin:24px 0;">
      <a href="${reportUrl}" style="display:inline-block;background:#10b981;color:#042f2e;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;font-size:14px;">View Shareable Report →</a>
    </p>
    <p style="margin:16px 0 0;color:#6b7280;font-size:12px;">Public link: <a href="${reportUrl}" style="color:#60a5fa;">${reportUrl}</a><br/>Note: Your email and company name are never shown on the public report URL.</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from: fromEmail,
      to: [to],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return {
      sent: false,
      reason: `RESEND_ERROR_${res.status}: ${errText.slice(0, 120)}`,
    };
  }

  const data = (await res.json()) as { id?: string };
  return { sent: true, providerId: data.id };
}
