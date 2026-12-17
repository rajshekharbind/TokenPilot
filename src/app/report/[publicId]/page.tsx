import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { getPublicReportByPublicId } from "@/lib/db/reports";

function formatUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(val);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicId: string }>;
}): Promise<Metadata> {
  const { publicId } = await params;
  const record = await getPublicReportByPublicId(publicId);
  if (!record) {
    return { title: "Report Not Found" };
  }

  const { report } = record;
  const title = `Save ${formatUsd(report.monthlySavings)}/mo (${formatUsd(
    report.annualSavings
  )}/yr) on LLM APIs`;
  const description = `Current spend ${formatUsd(
    report.currentMonthlySpend
  )}/mo → Optimized ${formatUsd(
    report.optimizedMonthlySpend
  )}/mo (${report.savingsPercentage}% reduction) across ${
    report.lines.length
  } workload(s).`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function PublicReportContent({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  const { publicId } = await params;
  const record = await getPublicReportByPublicId(publicId);

  if (!record) {
    notFound();
  }

  const createdLabel = new Date(record.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Public Optimization Report · ID #{record.publicId}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{createdLabel}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            LLM Cost Optimization Breakdown
          </h1>
          <p className="text-xs text-slate-400">
            Email, company name, and contact metadata are strictly excluded from public report URLs.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Analyze Your Own Workload
        </Link>
      </div>

      <ResultsDashboard report={record.report} publicId={record.publicId} />
    </main>
  );
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ publicId: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col text-slate-100">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-7xl px-4 py-12 text-sm text-slate-400">
            Loading optimization report...
          </div>
        }
      >
        <PublicReportContent params={params} />
      </Suspense>
    </div>
  );
}
