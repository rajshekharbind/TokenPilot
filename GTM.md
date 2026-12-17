# Go-To-Market Plan (`GTM.md`)

## Exact Target User
**Staff/Lead AI Engineer or Engineering Manager at a Seed-to-Series B SaaS company (10–80 employees)** spending **$2,500–$30,000/month** on OpenAI or Anthropic APIs. They shipped AI features (support copilot, ticket tagging, document summarization, or RAG) during a product sprint using a flagship model (`GPT-6.3 Astra` or `Claude Opus 5.5`), never revisited model selection, and are not yet big enough for an enterprise FinOps team.

## The Moment They Need TokenPilot
Their monthly cloud/AI invoice crosses a psychological threshold—typically the first **$5,000+ OpenAI/Anthropic bill** or a board/finance prep week where the CEO asks, *"Why did our AI COGS jump 40% while gross margin dropped?"* That evening, they search Google or ask X/Discord: *"reduce OpenAI API bill without losing quality"*, *"prompt caching vs batch API savings"*, or *"cheaper alternative to Claude Opus for classification"*.

## Where They Spend Time Online
- **Newsletters**: *Latent Space*, *TLDR AI*, *Ben's Bites*, *Pragmatic Engineer*
- **Communities & Discords**: Latent Space Discord, MLOps Community Slack, LangChain/LlamaIndex Discords, local YC/founder WhatsApp & Slack groups
- **Social / Feeds**: Hacker News (`Show HN`), r/LocalLLaMA, r/SaaS, and X (`#buildinpublic` / AI Infra lists)

## Getting the First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 — Launch a "Teardown Thread" + Show HN**: Publish a concrete teardown comparing 3 real anonymized workloads (Support Bot, Nightly Classifier, Code Copilot) showing where naive calculators double-count savings vs. TokenPilot's sequential math. Post to Hacker News (`Show HN`), r/SaaS, and X with interactive preset links. Target: 35–45 visitors trying the analyzer.
2. **Days 8–18 — Direct Value-First Outreach via CSV Teardowns**: Reply constructively to founders complaining about LLM bills on X, Reddit, and MLOps Slack by sharing a pre-filled public `/report/[id]` link modeling their approximate volume (zero spam—just verifiable math). Target: 30 users.
3. **Days 19–30 — Open-Source Pricing & Tier Benchmark Repo**: Open-source TokenPilot's `MODEL_TIERS.md` and `PRICING_SOURCES.md` dataset as a GitHub repo / Gist linked from newsletter submissions (*TLDR AI* / *Ben's Bites* tool directories) and Product Hunt upcoming launch. Target: 35+ users.

## One Distribution Channel Only Meterline Could Use
**"Routing Audit as a Pre-Sales Wedge" inside Meterline's SDK & Outbound**: Because Meterline operates a routing gateway and committed-capacity pool, Meterline can embed a 10-line read-only CLI/middleware (`npx @meterline/audit` or OpenAI-SDK log analyzer) that converts 7 days of an engineering team's sanitized request metadata into a TokenPilot public URL—showing *both* self-serve savings and the exact 20% Meterline committed-capacity upside on their actual traffic mix.

## What Good Week-1 Numbers Look Like
- **120+ unique calculator completions** (users viewing a full optimization report)
- **35+ public share links or saved email reports** (~29% save/share rate)
- **6+ high-savings leads (`>$1,000/mo`)** booking a Meterline capacity/routing review call
