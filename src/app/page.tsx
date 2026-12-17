import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  Layers,
  Lock,
  Share2,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { OptimizerApp } from "@/components/OptimizerApp";
import { MODEL_CATALOG, PROVIDERS } from "@/lib/pricing/catalog";

const FAQS = [
  {
    q: "Is my data stored?",
    a: "Your workload form lives in your browser's local storage by default. Nothing is stored in our database unless you explicitly click 'Generate Public Share Link' or submit your email to save a report. Even then, email and company name are never shown on public report URLs.",
  },
  {
    q: "How accurate is this?",
    a: "Every token price, cache read/write multiplier, and batch discount is sourced directly from official OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq pricing pages (verified Dec 17, 2026). Savings are computed with deterministic math that prevents double-counting across model downgrade, caching, batch, and routing.",
  },
  {
    q: "Does TokenPilot use AI to calculate prices or savings?",
    a: "No. AI (Gemini Flash) is used only as an optional parser for the plain-English intake box. You always review and edit extracted values first, and every dollar figure is computed deterministically in TypeScript.",
  },
  {
    q: "Why do you apply levers in a specific order?",
    a: "If you downgrade a workload from GPT-6.3 Astra to GPT-6 Luna, claiming prompt-caching savings on Astra's old price would invent phantom savings. We downgrade first, cache on the chosen model, apply batch pricing to async traffic, route only remaining real-time traffic, and finally apply Meterline's 20% committed discount.",
  },
  {
    q: "How do I use this without sharing my API keys?",
    a: "TokenPilot never asks for your provider API keys or production prompts. Enter rough request counts and token averages—or upload an exported usage CSV from your OpenAI or Anthropic billing console.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col text-[var(--text-main)]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:py-10 sm:px-6 lg:px-8 space-y-14">
        {/* Impact Hero with Before -> After Visual Preview */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center pt-2">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D6A84B]/45 bg-[#D6A84B]/10 px-3.5 py-1 text-xs font-semibold text-gold-bright">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Enterprise AI FinOps · 6 Providers · {MODEL_CATALOG.length} Models
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-main)] leading-[1.1]">
              Cut your <span className="text-gold">LLM API bill</span> without sacrificing output quality.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
              Most teams send every prompt—including simple classification and summaries—to expensive frontier models. Describe your AI workload in plain English or upload a CSV to uncover real, non-overlapping monthly savings in 30 seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#analyzer"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-[var(--accent-primary-ink)] shadow-lg shadow-[#D6A84B]/25 hover:opacity-90 transition-opacity"
              >
                Start Free Cost Audit
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#how-it-works"
                className="card-3d inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors"
              >
                How It Works (3 Steps)
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                Instant breakdown before email
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                No login or API keys
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
                Zero double-counting math
              </span>
            </div>
          </div>

          <aside
            aria-label="Example Audit Impact Preview"
            className="card-3d lg:col-span-5 rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-card)] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                What TokenPilot Shows You
              </span>
              <span className="rounded-full bg-[#D6A84B]/15 border border-[#D6A84B]/40 px-2.5 py-0.5 text-[11px] font-semibold text-gold-bright">
                Sample Output
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="inset-3d rounded-xl border-orange-500/30 p-3.5">
                <div className="text-[11px] text-[var(--text-muted)]">
                  Before (All Frontier)
                </div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-orange-400 tabular-nums">
                  $2,400/mo
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  No caching · No batch
                </div>
              </div>
              <div className="inset-3d rounded-xl border-[#D6A84B]/45 p-3.5">
                <div className="text-[11px] text-[var(--accent-primary)] font-semibold">
                  After Optimization
                </div>
                <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-400 tabular-nums">
                  $420/mo
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[var(--text-main)]">
                  Save ~82% ($23,760/yr)
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                4 Capabilities Built In
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="inset-3d flex items-center gap-2 rounded-lg px-3 py-2 text-[var(--text-main)]">
                  <Cpu className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  <span>Cheaper Quality Models</span>
                </div>
                <div className="inset-3d flex items-center gap-2 rounded-lg px-3 py-2 text-[var(--text-main)]">
                  <Sparkles className="h-3.5 w-3.5 text-gold-bright shrink-0" aria-hidden="true" />
                  <span>Plain-English AI Intake</span>
                </div>
                <div className="inset-3d flex items-center gap-2 rounded-lg px-3 py-2 text-[var(--text-main)]">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  <span>Console CSV Import</span>
                </div>
                <div className="inset-3d flex items-center gap-2 rounded-lg px-3 py-2 text-[var(--text-main)]">
                  <Share2 className="h-3.5 w-3.5 text-gold-bright shrink-0" aria-hidden="true" />
                  <span>Shareable URL &amp; PDF</span>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* Clear 3-Step How It Works Guide */}
        <section
          id="how-it-works"
          aria-label="How TokenPilot Works"
          className="grid gap-4 md:grid-cols-3"
        >
          {[
            {
              step: "Step 1",
              title: "Describe or Import Workload",
              desc: "Type your AI setup in plain English (e.g. '40k support chats/mo on GPT-4'), pick a preset, or upload an OpenAI / Anthropic CSV.",
              badge: "AI Optional · Manual Fallback",
              accent: "text-gold-bright border-[#D6A84B]/45 bg-[#D6A84B]/10",
            },
            {
              step: "Step 2",
              title: "Verify & Set Quality Bar",
              desc: "Review extracted token counts and set whether each task must stay frontier, balanced, or cheapest viable—your form auto-saves locally.",
              badge: "Editable Before Math Runs",
              accent: "text-gold-bright border-[#D6A84B]/45 bg-[#D6A84B]/10",
            },
            {
              step: "Step 3",
              title: "Compare Models, Export PDF & Share",
              desc: "See exact monthly & annual savings across 5 non-overlapping levers, top 3 alternative models, download a PDF, or share a public link.",
              badge: "Zero Double-Counting",
              accent: "text-emerald-400 border-emerald-500/35 bg-emerald-500/10",
            },
          ].map((item, idx) => (
            <div
              key={item.step}
              className="card-3d rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${item.accent}`}
                  >
                    {item.step}
                  </span>
                  {idx < 2 && (
                    <ArrowRight
                      className="hidden md:block h-4 w-4 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <div className="text-[11px] font-medium text-[var(--text-muted)] pt-2 border-t border-[var(--border-card)]">
                {item.badge}
              </div>
            </div>
          ))}
        </section>

        {/* Interactive Analyzer + Results + Lead Capture */}
        <OptimizerApp />

        {/* Methodology & Provider Coverage */}
        <section
          id="methodology"
          className="card-3d rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Transparent FinOps Engine</span>
            </div>
            <h2 className="text-xl font-bold text-[var(--text-main)]">
              How We Prevent Double-Counting Across 5 Levers
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Optimizations compound strictly on remaining spend in order—never stacked naively on old list prices.
            </p>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
            {[
              {
                step: "Step 1",
                title: "Model Downgrade",
                body: "Filter to models meeting your task's quality bar (Frontier / Balanced / Economy) and pick the lowest-cost match.",
              },
              {
                step: "Step 2",
                title: "Prompt Caching",
                body: "Applied only to the selected model using its real cache-read/write prices at a 92% steady-state prefix hit rate.",
              },
              {
                step: "Step 3",
                title: "24h Batch API",
                body: "Applied only to the async batch-eligible share using the model's published batch discount (typically 50% off).",
              },
              {
                step: "Step 4",
                title: "Smart Routing",
                body: "Applied strictly to remaining real-time (non-batch) requests using task-specific easy/medium/hard traffic splits.",
              },
              {
                step: "Step 5",
                title: "Meterline 20%",
                body: "Flat 20% committed-use capacity discount calculated on the remaining post-routing spend.",
              },
            ].map((item) => (
              <li
                key={item.step}
                className="inset-3d rounded-xl p-4 space-y-1.5"
              >
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  {item.step}
                </div>
                <div className="text-sm font-bold text-[var(--text-main)]">
                  {item.title}
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ol>

          <div className="border-t border-[var(--border-card)] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Supported Providers (Flagship, Mid-Tier &amp; Smallest Models)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROVIDERS.map((p) => (
                <div
                  key={p.id}
                  className="inset-3d rounded-xl px-4 py-3"
                >
                  <div className="text-sm font-bold text-[var(--text-main)]">
                    {p.label}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">{p.tagline}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Social Proof (explicitly labeled as illustrative/mocked) */}
        <section
          aria-label="Example Team Outcomes"
          className="card-3d rounded-2xl p-6 sm:p-8 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--text-main)]">
              How Engineering Teams Use TokenPilot
            </h2>
            <span className="rounded-full border border-[var(--border-card)] bg-[var(--bg-inset)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">
              Illustrative Scenarios (Mocked Social Proof)
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3 text-sm">
            {[
              {
                quote:
                  "We were sending 180k nightly webhook classifications to a frontier model. Moving those to batch + a small model cut our bill by 74% in one sprint.",
                author: "Head of Platform, B2B Support SaaS (Illustrative)",
              },
              {
                quote:
                  "Knowing that caching only saved money after picking the right base model stopped us from over-estimating ROI in our finance review.",
                author: "VP Engineering, Series A DevTools (Illustrative)",
              },
              {
                quote:
                  "The shareable report URL made it trivial to get sign-off from our founders without pasting raw billing CSVs into Slack.",
                author: "Staff AI Engineer, Fintech Ops (Illustrative)",
              },
            ].map((item, idx) => (
              <blockquote
                key={idx}
                className="inset-3d rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <p className="text-[var(--text-main)] leading-relaxed text-xs sm:text-sm">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="text-xs font-medium text-[var(--text-muted)]">
                  — {item.author}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="space-y-4">
          <h2 className="text-xl font-bold text-[var(--text-main)]">
            Frequently Asked Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="card-3d rounded-2xl p-5 space-y-2"
              >
                <h3 className="text-sm font-bold text-[var(--text-main)]">
                  {faq.q}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-card)] bg-[var(--bg-main)]/90 py-6 text-center text-xs text-[var(--text-muted)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <span>
            TokenPilot · Built for Meterline (fictional FinOps assignment)
          </span>
          <span>
            Pricing verified Dec 17, 2026 · Deterministic FinOps calculations
          </span>
        </div>
      </footer>
    </div>
  );
}
