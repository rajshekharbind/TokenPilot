"use client";

import { useEffect, useState } from "react";
import { analyzeWorkload } from "@/lib/pricing/engine";
import {
  AggregateOptimizationReport,
  WorkloadLineInput,
} from "@/lib/pricing/types";
import { IntakePanel, PRESET_WORKLOADS } from "./IntakePanel";
import { LeadCaptureCard } from "./LeadCaptureCard";
import { ResultsDashboard } from "./ResultsDashboard";
import { WorkloadBuilder } from "./WorkloadBuilder";

const STORAGE_KEY = "tokenpilot:workloads:v1";

export function OptimizerApp() {
  const [lines, setLines] = useState<WorkloadLineInput[]>(
    PRESET_WORKLOADS[0].lines
  );
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [needsReviewConfirmation, setNeedsReviewConfirmation] = useState(false);
  const [flaggedMissing, setFlaggedMissing] = useState<string[]>([]);
  const [report, setReport] = useState<AggregateOptimizationReport | null>(() =>
    analyzeWorkload(PRESET_WORKLOADS[0].lines)
  );
  const [publicId, setPublicId] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  // Restore saved workload form state across reloads asynchronously after hydration
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as WorkloadLineInput[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLines(parsed);
            setReport(analyzeWorkload(parsed));
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setHasLoadedStorage(true);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, hasLoadedStorage]);

  function handleApplyExtractedLines(
    nextLines: WorkloadLineInput[],
    notes: string[],
    source: "ai" | "manual" | "csv"
  ) {
    setLines(nextLines);
    setPublicId(null);
    setShareUrl(null);
    setFlaggedMissing(notes);

    if (source === "ai" || source === "csv") {
      // Per spec: user reviews extracted/inferred values BEFORE cost engine runs
      setNeedsReviewConfirmation(true);
      setReport(null);
    } else {
      setNeedsReviewConfirmation(false);
      setReport(analyzeWorkload(nextLines));
    }
  }

  function handleChangeLines(next: WorkloadLineInput[]) {
    setLines(next);
    setPublicId(null);
    setShareUrl(null);
    if (!needsReviewConfirmation) {
      setReport(analyzeWorkload(next));
    }
  }

  function handleConfirmAndCalculate() {
    setNeedsReviewConfirmation(false);
    setFlaggedMissing([]);
    setPublicId(null);
    setShareUrl(null);
    const cleaned = lines.map((l) => ({ ...l, inferredFields: [] }));
    setLines(cleaned);
    setReport(analyzeWorkload(cleaned));
  }

  return (
    <div id="analyzer" className="space-y-6">
      <IntakePanel onApplyExtractedLines={handleApplyExtractedLines} />

      <WorkloadBuilder
        lines={lines}
        needsReviewConfirmation={needsReviewConfirmation}
        flaggedMissing={flaggedMissing}
        onChangeLines={handleChangeLines}
        onConfirmAndCalculate={handleConfirmAndCalculate}
      />

      {report && (
        <>
          <ResultsDashboard report={report} publicId={publicId} />
          <LeadCaptureCard
            workloadLines={lines}
            report={report}
            publicId={publicId}
            shareUrl={shareUrl}
            onReportPersisted={(id, url) => {
              setPublicId(id);
              setShareUrl(url);
            }}
          />
        </>
      )}
    </div>
  );
}
