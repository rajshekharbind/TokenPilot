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
          ? "inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition-colors"
          : "inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-[#060a13] px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-emerald-400/60 hover:text-white disabled:opacity-60 transition-colors"
      }
    >
      {downloading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Preparing PDF...
        </>
      ) : (
        <>
          <Download className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          Download PDF Report
        </>
      )}
    </button>
  );
}
