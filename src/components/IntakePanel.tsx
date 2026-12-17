"use client";

import { useState } from "react";
import {
  AlertTriangle,
  FileSpreadsheet,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { parseUsageCsv } from "@/lib/intake/csvImport";
import { WorkloadLineInput } from "@/lib/pricing/types";

export const PRESET_WORKLOADS: Array<{
  label: string;
  tag: string;
  description: string;
  lines: WorkloadLineInput[];
}> = [
  {
    label: "Support Bot + Nightly Tagger",
    tag: "Most Popular",
    description: "40k chats/mo on GPT-6.3 Astra + 200k nightly ticket tags",
    lines: [
      {
        id: "preset-support-1",
        name: "Customer Support Chatbot",
        provider: "openai",
        modelId: "gpt-6-3-astra",
        monthlyRequests: 40_000,
        avgInputTokens: 2400,
        avgOutputTokens: 350,
        taskType: "chat",
        qualityRequirement: "good_enough",
        cacheShare: 0.65,
        batchShare: 0,
      },
      {
        id: "preset-support-2",
        name: "Nightly Ticket Classification",
        provider: "openai",
        modelId: "gpt-6-3-astra",
        monthlyRequests: 200_000,
        avgInputTokens: 600,
        avgOutputTokens: 45,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        cacheShare: 0.25,
        batchShare: 1.0,
      },
    ],
  },
  {
    label: "AI Coding & RAG Copilot",
    tag: "High Volume",
    description: "60k code edits on Claude Opus 5.5 + 120k RAG Q&A calls",
    lines: [
      {
        id: "preset-code-1",
        name: "PR Review & Code Assistant",
        provider: "anthropic",
        modelId: "claude-opus-5-5",
        monthlyRequests: 60_000,
        avgInputTokens: 4200,
        avgOutputTokens: 650,
        taskType: "code_generation",
        qualityRequirement: "must_stay_frontier",
        cacheShare: 0.55,
        batchShare: 0.15,
      },
      {
        id: "preset-rag-2",
        name: "Docs RAG Q&A",
        provider: "anthropic",
        modelId: "claude-sonnet-5-5",
        monthlyRequests: 120_000,
        avgInputTokens: 3000,
        avgOutputTokens: 280,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        cacheShare: 0.7,
        batchShare: 0,
      },
    ],
  },
  {
    label: "Already Lean Stack (<$50/mo)",
    tag: "Efficiency Test",
    description: "Small classification job already on Llama 3.1 8B",
    lines: [
      {
        id: "preset-lean-1",
        name: "Webhook Sentiment Classifier",
        provider: "groq",
        modelId: "llama-3-1-8b-instant",
        monthlyRequests: 80_000,
        avgInputTokens: 350,
        avgOutputTokens: 30,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        cacheShare: 0,
        batchShare: 0,
      },
    ],
  },
];

const SAMPLE_PROMPTS = [
  "We run a customer support bot on GPT-4-class models doing about 40k chats a month with a long 2,200-token system prompt, plus a nightly job that classifies 200k support tickets.",
  "Our SaaS uses Claude Opus for 65k code generation requests/month (around 4k input, 600 output tokens) and Gemini Pro to summarize 30k meeting transcripts overnight.",
  "We run a RAG Q&A assistant over internal docs using GPT-4o at 120k queries/month with a shared 3,000-token context prefix.",
];

const SAMPLE_OPENAI_CSV = `date,model,n_requests,n_context_tokens_total,n_generated_tokens_total
2026-12-01,gpt-4o,1800,3600000,630000
2026-12-02,gpt-4o,2100,4200000,735000
2026-12-01,gpt-4o-mini,6500,3900000,260000
2026-12-02,gpt-4o-mini,7200,4320000,288000`;

interface IntakePanelProps {
  onApplyExtractedLines: (
    lines: WorkloadLineInput[],
    flaggedMissing: string[],
    source: "ai" | "manual" | "csv"
  ) => void;
}

export function IntakePanel({ onApplyExtractedLines }: IntakePanelProps) {
  const [activeTab, setActiveTab] = useState<"ai" | "manual" | "csv">("ai");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "error" | "warning" | "info";
    text: string;
  } | null>(null);
  const [csvText, setCsvText] = useState("");

  async function handleAiExtract(e: React.FormEvent) {
    e.preventDefault();
    setStatusMessage(null);

    if (description.trim().length < 10) {
      setStatusMessage({
        type: "warning",
        text: "Please enter at least 10 characters describing your models, monthly volume, and tasks.",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const data = (await res.json()) as {
        lines?: WorkloadLineInput[];
        flaggedMissing?: string[];
        error?: string;
        fallbackToManual?: boolean;
      };

      if (!res.ok || !data.lines) {
        setStatusMessage({
          type: "warning",
          text:
            data.error ||
            "AI intake could not extract fields. Switched to manual workload controls below.",
        });
        if (data.fallbackToManual) {
          setActiveTab("manual");
        }
        return;
      }

      onApplyExtractedLines(data.lines, data.flaggedMissing ?? [], "ai");
      setStatusMessage({
        type: "info",
        text: `Extracted ${data.lines.length} workload line(s). Review the highlighted inferred fields below, then click "Confirm & Calculate Savings".`,
      });
    } catch {
      setStatusMessage({
        type: "warning",
        text: "Network or timeout error calling AI intake. Use the manual presets or form below — zero functionality is lost.",
      });
      setActiveTab("manual");
    } finally {
      setLoading(false);
    }
  }

  function handleCsvParse(raw: string) {
    setStatusMessage(null);
    try {
      const parsed = parseUsageCsv(raw);
      onApplyExtractedLines(parsed.lines, parsed.warnings, "csv");
      setStatusMessage({
        type: "info",
        text: `Imported ${parsed.lines.length} workload line(s) from ${parsed.detectedFormat.toUpperCase()} CSV. Review task types below and click "Confirm & Calculate Savings".`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to parse CSV. Check column headers.",
      });
    }
  }

  function handleCsvFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      setStatusMessage({
        type: "error",
        text: "CSV file must be under 1 MB.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      setCsvText(text);
      handleCsvParse(text);
    };
    reader.readAsText(file);
  }

  return (
    <section
      aria-label="Workload Intake Options"
      className="rounded-2xl border border-slate-700/70 bg-[#0d1422]/95 p-5 sm:p-7 shadow-2xl shadow-black/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-emerald-300">
              1
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Choose How to Enter Your LLM Workload
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Don&apos;t know your exact token counts? Describe your app in plain English, pick a starter preset, or import a billing CSV.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Input mode"
          className="inline-flex flex-wrap rounded-xl border border-slate-700/80 bg-[#060a13] p-1 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ai"}
            onClick={() => setActiveTab("ai")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
              activeTab === "ai"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white hover:bg-slate-800/70"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Plain-English AI
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "manual"}
            onClick={() => setActiveTab("manual")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
              activeTab === "manual"
                ? "bg-slate-200 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white hover:bg-slate-800/70"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Presets &amp; Manual
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "csv"}
            onClick={() => setActiveTab("csv")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
              activeTab === "csv"
                ? "bg-cyan-400 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white hover:bg-slate-800/70"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            CSV Import
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
            statusMessage.type === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : statusMessage.type === "warning"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{statusMessage.text}</span>
        </div>
      )}

      {activeTab === "ai" && (
        <form onSubmit={handleAiExtract} className="mt-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="plain-english-intake"
              className="text-xs font-semibold uppercase tracking-wider text-emerald-300"
            >
              Describe your models, monthly requests, and prompt style
            </label>
            <span className="text-xs tabular-nums text-slate-400">
              {description.length} / 2,000 chars
            </span>
          </div>
          <textarea
            id="plain-english-intake"
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder='Example: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."'
            className="w-full rounded-xl border border-slate-700 bg-[#060a13] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Quick fill:</span>
              {SAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDescription(sample)}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-white transition-colors"
                >
                  Example #{idx + 1}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 disabled:opacity-60 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Extracting fields...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Extract Workload Fields
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-400">
            AI only structures your text into editable fields below. All prices and savings are calculated with deterministic math after you review.
          </p>
        </form>
      )}

      {activeTab === "manual" && (
        <div className="mt-5 space-y-3">
          <p className="text-xs sm:text-sm text-slate-300">
            Load one of these realistic templates to populate the calculator instantly, or edit the rows directly below:
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {PRESET_WORKLOADS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onApplyExtractedLines(preset.lines, [], "manual")
                }
                className="rounded-xl border border-slate-700/80 bg-[#060a13] p-4 text-left hover:border-emerald-400/60 hover:bg-slate-900 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">
                    {preset.label}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {preset.tag}
                  </span>
                </div>
                <div className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === "csv" && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="csv-upload"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#060a13] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              Upload OpenAI / Anthropic Usage CSV
              <input
                id="csv-upload"
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setCsvText(SAMPLE_OPENAI_CSV);
                handleCsvParse(SAMPLE_OPENAI_CSV);
              }}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white"
            >
              Load Sample OpenAI CSV
            </button>
          </div>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            aria-label="Paste CSV usage data"
            placeholder="Paste CSV rows (columns: model, n_requests / requests, input_tokens / n_context_tokens_total, output_tokens / n_generated_tokens_total)..."
            className="w-full rounded-xl border border-slate-700 bg-[#060a13] px-3.5 py-2.5 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleCsvParse(csvText)}
              disabled={!csvText.trim()}
              className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
            >
              Import CSV Rows
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
