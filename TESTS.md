# Automated Tests (`TESTS.md`)

TokenPilot uses **Vitest** (`vitest run`) to test the deterministic cost optimization engine, zero-double-counting invariants, quality tier gating, AI intake JSON/Zod validation, CSV importer, per-IP rate limiting, and the hard $5.00/day LLM spend cap.

## How to Run
```bash
npm test
```

Run full CI verification locally (type-check + ESLint + Vitest):
```bash
npm run typecheck
npm run lint
npm test
```

## Test Inventory (13 Automated Tests)

### 1. Cost Engine & PDF Suite — `src/lib/__tests__/engine.test.ts` (8 tests)
1. **Baseline Spend Formula**: Verifies exact `Current Cost = (R * I * Pi + R * O * Po) / 10^6` math against `gpt-6-3-astra`.
2. **Quality Tier Gating**: Confirms `code_generation` with `must_stay_frontier` only recommends a `frontier`-rated model and never recommends ultra-small models (`llama-3-1-8b-instant`, `ministral-3-3b`).
3. **Zero Double-Counting Waterfall Proof**: Verifies across a multi-lever workload (downgrade + 70% cache share + 40% batch share + routing + Meterline 20%) that `Current Spend - Sum(5 Levers) == Optimized Spend` and that prompt caching savings never exceed the recommended model's post-downgrade input cost.
4. **Mutually Exclusive Batch & Routing Traffic**: Verifies that a 100% batch-eligible workload receives batch discounts (`batchSavings > 0`) and `$0` real-time routing savings (`routingSavings === 0`, `routingSplit === null`), proving batch traffic is never discounted twice.
5. **Provider-Accurate Caching Support**: Verifies that models without universal prompt caching (`Groq`) never receive phantom caching savings.
6. **High-Savings Meterline CTA Threshold**: Verifies `ctaMode === "high_savings_meterline"` when monthly savings exceed `$1,000/mo`.
7. **Low-Savings Honest Messaging Threshold**: Verifies `ctaMode === "low_savings_price_alerts"` when monthly savings are under `$50/mo`.
8. **Downloadable PDF Report Generation**: Verifies `generateReportPdfBytes()` produces a valid `%PDF-` binary document from an optimization report.

### 2. AI Intake, CSV Import & Security Suite — `src/lib/__tests__/intake-and-security.test.ts` (5 tests)
8. **Valid Structured AI Intake & Alias Mapping**: Verifies valid JSON from the intake prompt passes Zod, resolves `"GPT-4o"` to `gpt-6-3-astra`, and marks `avgOutputTokens` and `modelId` as inferred.
9. **Malformed JSON & Schema Failure Handling**: Verifies invalid JSON syntax and out-of-range/invalid enum payloads throw explicit validation errors so `/api/intake` falls back cleanly to manual mode.
10. **OpenAI/Anthropic Usage CSV Importer**: Verifies multi-day OpenAI usage CSV aggregation into normalized monthly `WorkloadLineInput`.
11. **Per-IP Sliding-Window Rate Limiter**: Verifies IP isolation and `429` blocking with `retryAfterSeconds` once window quota is exhausted.
12. **Hard $5.00/Day LLM Spend Cap**: Verifies `tryReserveDailySpend()` blocks outbound LLM calls once daily reserved spend hits `$5.00`.
