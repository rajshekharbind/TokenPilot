"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { generateReportPdfBytes } from "@/lib/pdf/generateReportPdf";
import { AggregateOptimizationReport } from "@/lib/pricing/types";

interface DownloadPdfButtonProps {
  report: AggregateOptimizationReport;
  publicId?: string | null;
  variant?: "primary" | "secondary";
}

export function DownloadPdfButton({
  report,
  publicId,
  variant = "secondary",
}: DownloadPdfButtonProps) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      const bytes = await generateReportPdfBytes(report, publicId);
      const blob = new Blob([new Uint8Array(bytes)], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = publicId
        ? `tokenpilot-report-${publicId}.pdf`
        : `tokenpilot-optimization-report-${new Date()
            .toISOString()
            .slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      className={
        variant === "primary"
          ? "inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs sm:text-sm font-bold text-[var(--accent-primary-ink)] shadow-lg shadow-[#00D4FF]/20 hover:opacity-90 disabled:opacity-60 transition-opacity"
          : "inline-flex items-center gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-inset)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] disabled:opacity-60 transition-colors"
      }
    >
      {downloading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Preparing PDF...
        </>
      ) : (
        <>
          <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          Download PDF Report
        </>
      )}
    </button>
  );
}
