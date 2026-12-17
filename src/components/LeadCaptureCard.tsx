"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  PhoneCall,
  Share2,
} from "lucide-react";
import {
  AggregateOptimizationReport,
  WorkloadLineInput,
} from "@/lib/pricing/types";
import { DownloadPdfButton } from "./DownloadPdfButton";

interface LeadCaptureCardProps {
  workloadLines: WorkloadLineInput[];
  report: AggregateOptimizationReport;
  publicId: string | null;
  shareUrl: string | null;
  onReportPersisted: (publicId: string, shareUrl: string) => void;
}

export function LeadCaptureCard({
  workloadLines,
  report,
  publicId,
  shareUrl,
  onReportPersisted,
}: LeadCaptureCardProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [subscribePriceAlerts, setSubscribePriceAlerts] = useState(
    report.ctaMode === "low_savings_price_alerts"
  );
  const [savingLead, setSavingLead] = useState(false);
  const [sharingQuick, setSharingQuick] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleQuickShare() {
    setFeedback(null);
    if (shareUrl) {
      await copyUrl(shareUrl);
      return;
    }
    setSharingQuick(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloadLines }),
      });
      const data = (await res.json()) as {
        publicId?: string;
        shareUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.publicId || !data.shareUrl) {
        setFeedback({
          type: "error",
          text: data.error || "Could not create shareable URL.",
        });
        return;
      }
      onReportPersisted(data.publicId, data.shareUrl);
      await copyUrl(data.shareUrl);
    } catch {
      setFeedback({
        type: "error",
        text: "Network error creating shareable report.",
      });
    } finally {
      setSharingQuick(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked; URL is still displayed on screen
    }
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSavingLead(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand,
          subscribePriceAlerts,
          publicId: publicId ?? undefined,
          workloadLines,
        }),
      });
      const data = (await res.json()) as {
        publicId?: string;
        shareUrl?: string;
        emailSent?: boolean;
        emailReason?: string;
        storageNote?: string;
        error?: string;
      };
      if (!res.ok || !data.publicId || !data.shareUrl) {
        setFeedback({
          type: "error",
          text: data.error || "Could not save your report.",
        });
        return;
      }

      onReportPersisted(data.publicId, data.shareUrl);
      const emailNote = data.emailSent
        ? `Report saved and emailed to ${email}!`
        : data.emailReason
          ? `Report saved! Email not sent (${data.emailReason}).`
          : `Report saved!`;
      setFeedback({
        type: "success",
        text: data.storageNote
          ? `${emailNote} (${data.storageNote})`
          : `${emailNote} Your public link is ready below.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving report.",
      });
    } finally {
      setSavingLead(false);
    }
  }

  const isHighSavings = report.ctaMode === "high_savings_meterline";
  const isLowSavings = report.ctaMode === "low_savings_price_alerts";

  const xShareHref = shareUrl
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        `Just audited our LLM API stack on TokenPilot — found $${Math.round(
          report.monthlySavings
        ).toLocaleString()}/mo ($${Math.round(
          report.annualSavings
        ).toLocaleString()}/yr) in non-overlapping savings across model selection, caching, batch & routing.`
      )}&url=${encodeURIComponent(shareUrl)}`
    : "#";

  return (
    <section
      aria-label="Save and Share Report"
      className={`card-3d rounded-2xl p-5 sm:p-7 ${
        isHighSavings
          ? "border-[#00D4FF]/45"
          : isLowSavings
            ? "border-[#8B5CF6]/40"
            : ""
      }`}
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-3">
          {isHighSavings ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/40 px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                High-Savings Workload (&gt;$1,000/mo)
              </span>
              <h3 className="text-xl font-bold text-[var(--text-main)]">
                Capture ${Math.round(report.monthlySavings).toLocaleString()}/mo with Meterline
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                At your volume, Meterline&apos;s committed-use API capacity (20% flat off list) and drop-in OpenAI-compatible routing gateway can automate these savings in under an hour. Save your report and optionally request a 15-minute architecture review.
              </p>
            </>
          ) : isLowSavings ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 px-3 py-1 text-xs font-semibold text-[#8B5CF6]">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                Already Lean Stack (&lt;$50/mo savings)
              </span>
              <h3 className="text-xl font-bold text-[var(--text-main)]">
                Your stack is already efficient — no fake savings here
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                You&apos;re already using cost-effective models or low token volume. Leave your email and we&apos;ll notify you only when OpenAI, Anthropic, Gemini, DeepSeek, or Groq cut prices on models in your stack.
              </p>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/35 px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Save &amp; Share Results
              </span>
              <h3 className="text-xl font-bold text-[var(--text-main)]">
                Email this breakdown or share a public link
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Share a clean, PII-free link with your engineering team or founders. Your email and company name are strictly stripped from all public report URLs.
              </p>
            </>
          )}

          <div className="pt-2 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleQuickShare}
                disabled={sharingQuick}
                className="inset-3d inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors"
              >
                {sharingQuick ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Share2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                )}
                {copied
                  ? "Public link copied!"
                  : shareUrl
                    ? "Copy Public Share Link"
                    : "Generate Public Share Link"}
              </button>

              <DownloadPdfButton report={report} publicId={publicId} />
            </div>

            {shareUrl && (
              <div className="inset-3d rounded-xl border-[#00D4FF]/35 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs text-[var(--accent-primary)]">
                    {shareUrl}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyUrl(shareUrl)}
                      aria-label="Copy report URL"
                      className="rounded-md bg-[var(--bg-secondary)] border border-[var(--border-card)] p-1.5 text-[var(--text-main)]"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <a
                      href={`/report/${publicId}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open public report in new tab"
                      className="rounded-md bg-[var(--bg-secondary)] border border-[var(--border-card)] p-1.5 text-[var(--text-main)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                  <a
                    href={xShareHref}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--accent-primary)] hover:underline"
                  >
                    Share on X
                  </a>
                  <span>·</span>
                  <span>Email &amp; company stripped from public URL</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={handleLeadSubmit}
          className="inset-3d lg:col-span-3 rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="lead-email"
                className="block text-xs font-medium text-[var(--text-main)] mb-1"
              >
                Work or Personal Email <span className="text-[var(--accent-primary)]">*</span>
              </label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lead-company"
                className="block text-xs font-medium text-[var(--text-muted)] mb-1"
              >
                Company (optional)
              </label>
              <input
                id="lead-company"
                type="text"
                maxLength={120}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme AI"
                className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lead-role"
                className="block text-xs font-medium text-[var(--text-muted)] mb-1"
              >
                Role (optional)
              </label>
              <input
                id="lead-role"
                type="text"
                maxLength={120}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="CTO / Staff Engineer"
                className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="lead-spend-band"
                className="block text-xs font-medium text-[var(--text-muted)] mb-1"
              >
                Current Monthly LLM Spend Band (optional)
              </label>
              <select
                id="lead-spend-band"
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3.5 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="">Prefer not to say</option>
                <option value="under_500">Under $500 / mo</option>
                <option value="500_to_2500">$500 – $2,500 / mo</option>
                <option value="2500_to_10000">$2,500 – $10,000 / mo</option>
                <option value="10000_to_50000">$10,000 – $50,000 / mo</option>
                <option value="over_50000">$50,000+ / mo</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[var(--text-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={subscribePriceAlerts}
              onChange={(e) => setSubscribePriceAlerts(e.target.checked)}
              className="mt-0.5 rounded border-[var(--border-card)] bg-[var(--bg-secondary)]"
            />
            <span>
              Notify me when OpenAI, Anthropic, Google, Mistral, DeepSeek, or Groq drop prices for models in my stack.
            </span>
          </label>

          {feedback && (
            <div
              role="status"
              className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                feedback.type === "error"
                  ? "border-rose-500/35 bg-rose-500/10 text-rose-400"
                  : "border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[var(--accent-primary)]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={savingLead}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-bold text-[var(--accent-primary-ink)] shadow-lg shadow-[#00D4FF]/25 hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {savingLead ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving &amp; emailing report...
              </>
            ) : isLowSavings ? (
              "Notify Me When Prices Drop"
            ) : isHighSavings ? (
              "Save Report & Request Meterline Review"
            ) : (
              "Save & Email My Report"
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
