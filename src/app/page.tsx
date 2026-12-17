import { CheckCircle2, Lock, Shield, Zap } from "lucide-react";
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
    <div className="min-h-screen flex flex-col bg-[#090b0f] text-slate-100">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-14">
        {/* Hero */}
        <section className="space-y-5 pt-2">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              6 Providers · {MODEL_CATALOG.length} Models · Verified Dec 2026 Pricing
            </span>
          </div>

          <h1 className="max-w-3xl text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
            Cut your LLM API bill without sacrificing output quality.
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
            Describe your AI workload in plain English or import a usage CSV. Get a deterministic, zero-double-counting savings breakdown in 30 seconds.
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Instant results before email
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              No API keys required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Works 100% with AI turned off
            </span>
          </div>
        </section>

        {/* Interactive Analyzer + Results + Lead Capture */}
        <OptimizerApp />

        {/* Methodology & Provider Coverage */}
        <section
          id="methodology"
          className="rounded-2xl border border-slate-800 bg-[#11161f] p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-white">
              Defensible Math: How We Prevent Double-Counting
            </h2>
            <p className="text-sm text-slate-400">
              Optimizations compound on the remaining spend in strict order—never stacked naively on top of list prices.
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
                className="rounded-xl border border-slate-800 bg-[#090b0f] p-4 space-y-1.5"
              >
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  {item.step}
                </div>
                <div className="text-sm font-semibold text-white">
                  {item.title}
                </div>
                <p className="text-slate-400 leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ol>

          <div className="border-t border-slate-800 pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Supported Providers (Flagship, Mid-Tier &amp; Smallest)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROVIDERS.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-800/80 bg-[#090b0f] px-4 py-3"
                >
                  <div className="text-sm font-semibold text-white">
                    {p.label}
                  </div>
                  <div className="text-xs text-slate-400">{p.tagline}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Social Proof (explicitly labeled as illustrative/mocked) */}
        <section
          aria-label="Example Team Outcomes"
          className="rounded-2xl border border-slate-800 bg-[#11161f] p-6 sm:p-8 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              How Engineering Teams Use TokenPilot
            </h2>
            <span className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-[11px] text-slate-400">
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
                className="rounded-xl border border-slate-800 bg-[#090b0f] p-4 flex flex-col justify-between gap-3"
              >
                <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="text-xs font-medium text-slate-400">
                  — {item.author}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="space-y-4">
          <h2 className="text-xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-slate-800 bg-[#11161f] p-5 space-y-2"
              >
                <h3 className="text-sm font-semibold text-white">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#090b0f] py-6 text-center text-xs text-slate-500">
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
