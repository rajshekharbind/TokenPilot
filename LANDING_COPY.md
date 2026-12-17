# Landing Page Copy (`LANDING_COPY.md`)

## Hero Headline (9 words — limit 10)
**Cut your LLM API bill without sacrificing output quality.**

## Hero Subheadline (22 words — limit 25)
Describe your AI workload in plain English or import a usage CSV. Get a deterministic, zero-double-counting savings breakdown in 30 seconds.

## Primary CTA Copy
- **Intake Action:** `Extract Workload Fields`
- **Calculation Action:** `Run Cost Optimization` (or `Confirm & Calculate Savings` after AI/CSV extraction)
- **Post-Result Lead Capture (High Savings > $1,000/mo):** `Save Report & Request Meterline Review`
- **Post-Result Lead Capture (Standard $50–$1,000/mo):** `Save & Email My Report`
- **Post-Result Lead Capture (Low Savings < $50/mo):** `Notify Me When Prices Drop`

## Social Proof Block (Explicitly Mocked / Illustrative)
> *Labeled on the live page as `Illustrative Scenarios (Mocked Social Proof)`.*
1. *"We were sending 180k nightly webhook classifications to a frontier model. Moving those to batch + a small model cut our bill by 74% in one sprint."* — Head of Platform, B2B Support SaaS *(Mocked)*
2. *"Knowing that caching only saved money after picking the right base model stopped us from over-estimating ROI in our finance review."* — VP Engineering, Series A DevTools *(Mocked)*
3. *"The shareable report URL made it trivial to get sign-off from our founders without pasting raw billing CSVs into Slack."* — Staff AI Engineer, Fintech Ops *(Mocked)*

## FAQ (5 Questions)
1. **Is my data stored?**
   Your workload form lives in your browser's local storage by default. Nothing is stored in our database unless you explicitly click "Generate Public Share Link" or submit your email to save a report. Even then, email and company name are never shown on public report URLs.
2. **How accurate is this?**
   Every token price, cache read/write multiplier, and batch discount is sourced directly from official OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq pricing pages (verified Dec 17, 2026). Savings are computed with deterministic math that prevents double-counting across model downgrade, caching, batch, and routing.
3. **Does TokenPilot use AI to calculate prices or savings?**
   No. AI (Gemini Flash) is used only as an optional parser for the plain-English intake box. You always review and edit extracted values first, and every dollar figure is computed deterministically in TypeScript.
4. **Why do you apply levers in a specific order?**
   If you downgrade a workload from GPT-6.3 Astra to GPT-6 Luna, claiming prompt-caching savings on Astra's old price would invent phantom savings. We downgrade first, cache on the chosen model, apply batch pricing to async traffic, route only remaining real-time traffic, and finally apply Meterline's 20% committed discount.
5. **How do I use this without sharing my API keys?**
   TokenPilot never asks for your provider API keys or production prompts. Enter rough request counts and token averages—or upload an exported usage CSV from your OpenAI or Anthropic billing console.
