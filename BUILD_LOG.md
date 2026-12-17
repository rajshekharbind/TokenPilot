# Build Log (`BUILD_LOG.md`)

> Honest daily engineering journal. **Only Day 1 is completed so far**—Days 2–6 below are ready to fill in as you conduct customer conversations, deploy to Vercel, tune based on user feedback, and record your demo across the rest of the 6-day window.

## Day 1 — 2026-12-17
**Hours worked:** 5.5
**Shipped today:** Researched verified Dec 2026 token, cache read/write, and batch pricing across 6 providers (18 models total); initialized Next.js 16 + TypeScript + Tailwind v4 app; built deterministic 5-lever cost engine (`src/lib/pricing/engine.ts`) with zero double-counting; built `/api/intake` (Gemini JSON schema + Zod + manual fallback + $5/day spend cap + per-IP rate limiting); added OpenAI/Anthropic CSV importer; built dark FinOps dashboard, `/report/[publicId]` PII-stripped share route, dynamic `next/og` image generator, Supabase schema + Resend integration, and 12 passing Vitest tests + GitHub Actions CI.
**Learned:** Next.js 16's `eslint-config-next` enforces React Compiler's `react-hooks/set-state-in-effect` rule strictly—hydrating `localStorage` state synchronously inside `useEffect` fails lint unless deferred cleanly; also separating `rawModelMention` in the LLM schema from deterministic catalog mapping avoids brittle Zod failures on fuzzy names like "GPT-4o".
**Stuck on:** `create-next-app` initially rejected the uppercase `LLM_Cost_Optimizer` directory name and `vitest` hit a `@types/node` peer conflict until `vite` and `@types/node@^24` were aligned. Production Supabase/Resend/Gemini keys still need to be configured in `.env.local` and Vercel before live deployment.
**Tomorrow:** Configure `.env.local` (Gemini, Supabase, Resend), deploy initial build to Vercel, and run the first real 10–15 minute customer conversation to test whether our workload presets and inferred-field UX match real engineering bills.

## Day 2 — YYYY-MM-DD
**Hours worked:** 0 (Upcoming)
**Shipped today:** _Fill in after Day 2 work (e.g., Supabase live project wiring, first customer interview adjustments, commit changes)._
**Learned:** _Fill in._
**Stuck on:** _Fill in._
**Tomorrow:** _Fill in._

## Day 3 — YYYY-MM-DD
**Hours worked:** 0 (Upcoming)
**Shipped today:** _Fill in after Day 3 work (e.g., second customer interview, mobile Lighthouse audit tuning)._
**Learned:** _Fill in._
**Stuck on:** _Fill in._
**Tomorrow:** _Fill in._

## Day 4 — YYYY-MM-DD
**Hours worked:** 0 (Upcoming)
**Shipped today:** _Fill in after Day 4 work (e.g., third customer interview, Resend email verification on live domain)._
**Learned:** _Fill in._
**Stuck on:** _Fill in._
**Tomorrow:** _Fill in._

## Day 5 — YYYY-MM-DD
**Hours worked:** 0 (Upcoming)
**Shipped today:** _Fill in after Day 5 work (e.g., capture 3+ live URL screenshots, record demo video)._
**Learned:** _Fill in._
**Stuck on:** _Fill in._
**Tomorrow:** _Fill in._

## Day 6 — YYYY-MM-DD
**Hours worked:** 0 (Upcoming)
**Shipped today:** _Fill in after Day 6 final QA, green CI check on `main`, and submission verification._
**Learned:** _Fill in._
**Stuck on:** _Fill in._
**Tomorrow:** _Submit final repository and live URL._
