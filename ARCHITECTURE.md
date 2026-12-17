# System Architecture (`ARCHITECTURE.md`)

## System Diagram

```mermaid
flowchart TD
  U["Visitor (No Login Required)"] -->|"Plain English / Manual / CSV"| UI["Next.js App Router UI (localStorage persistence)"]
  UI -->|"POST /api/intake (max 2,000 chars)"| RL1["Per-IP Rate Limiter + $5/day Spend Cap"]
  RL1 -->|"Allowed & Key Present"| GEM["Google Gemini API (JSON Schema Extraction)"]
  RL1 -->|"Cap Hit / Rate Limited / Offline"| FB["Graceful Manual Fallback Banner"]
  GEM -->|"Raw JSON"| ZOD["Zod Validation + Alias Mapper"]
  ZOD -->|"Invalid JSON/Schema"| FB
  ZOD -->|"Extracted Lines (Inferred Fields Flagged)"| REV["User Review & Edit Gate"]
  UI -->|"Manual Presets / CSV Import"| REV
  REV -->|"User Confirms"| ENG["Deterministic Cost Engine (TS, Zero AI)"]
  ENG -->|"Results & Levers"| RES["Results Dashboard + Waterfall Charts"]
  RES -->|"Quick Share (POST /api/reports)"| DB["Supabase PostgreSQL (or local .data fallback)"]
  RES -->|"Save & Email (POST /api/leads)"| RL2["Per-IP Lead Rate Limiter"]
  RL2 --> DB
  RL2 --> RESEND["Resend Transactional Email"]
  DB -->|"PII-Stripped Payload"| PUB["/report/[publicId] + Dynamic OG Image"]
```

## Data Flow: Plain-English Input to Final Report
1. **Input**: Visitor types a workload description (up to 2,000 chars), imports a usage CSV, or edits manual workload lines. Form state persists automatically in `localStorage` (`tokenpilot:workloads:v1`).
2. **Optional AI Parsing**: `/api/intake` checks burst/hourly IP rate limits and reserves `$0.01` against the UTC `$5.00/day` spend cap before calling Gemini (`responseMimeType: "application/json"`, 10s timeout).
3. **Validation & Review Gate**: `parseAndValidateIntakeJson` validates the output via Zod and maps raw model mentions to catalog IDs. Results are NOT calculated yet—the UI highlights every `inferredFields` badge in amber until the user reviews and clicks **"Confirm & Calculate Savings"**.
4. **Deterministic Cost Engine**: `analyzeWorkload()` executes 5 sequential, non-overlapping steps:
   1. Quality-matched model downgrade
   2. Prompt caching on the **selected** model (92% hit rate / 8% write overhead)
   3. Batch API on `batchShare`
   4. Intelligent routing strictly on remaining `(1 - batchShare)` real-time traffic
   5. Meterline 20% committed capacity discount on remaining eligible spend
5. **Persistence & Share Loop**: Saving or sharing persists non-PII workload + result records in Supabase (`reports`, `workloads`, `optimization_results`) and stores contact metadata separately in `leads`. Public URLs (`/report/[publicId]`) query only non-PII fields and generate dynamic PNG previews via `next/og`.

## Why This Stack
- **Next.js 16 (App Router) + TypeScript**: Single codebase for SEO-friendly landing page, dynamic SSR `/report/[publicId]`, serverless API routes (keeping `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` strictly off the client), and built-in `ImageResponse` OpenGraph rendering.
- **Tailwind CSS + Custom SVG/CSS Charts**: Eliminates heavy client chart bundles so mobile Lighthouse Performance stays fast while matching a sleek dark FinOps observability aesthetic.
- **Zod + Vitest**: Guarantees strict schema boundaries at both `/api/intake` and `/api/leads` and fast deterministic unit testing in CI.
- **Supabase PostgreSQL + Resend (with zero-config local fallback)**: Production relational storage + transactional email with seamless local dev testing when keys are omitted.

## How LLM Cost and Latency Stay Bounded
- **Input length cap**: `/api/intake` enforces `min(10)` and `max(2000)` characters.
- **Output cap & timeout**: `maxOutputTokens: 1200`, `temperature: 0.1`, and `AbortSignal.timeout(10_000)`.
- **Per-IP rate limiting**: 4 requests/min and 12 requests/hour per IP on `/api/intake`; 15 requests/hour on `/api/leads`.
- **Hard $5.00/day spend cap**: `tryReserveDailySpend()` reserves a conservative `$0.01` ceiling BEFORE calling Gemini and reconciles with actual token usage after. When `$5.00` is reached for the UTC day, `/api/intake` returns HTTP `429` with `fallbackToManual: true` and a clear banner directing users to the manual builder or CSV import.

## What Would Change at 10,000 Reports / Day
1. **Distributed Rate Limit & Spend Ledger**: Move the in-memory sliding window and daily spend ledger from per-instance Node memory to **Upstash Redis** (atomic `INCRBYFLOAT` + Lua sliding windows) so limits hold across all serverless edge/lambda replicas.
2. **Async Email & Webhook Queue**: Push Resend email dispatches and price-alert evaluations onto a background queue (Inngest / QStash) so `POST /api/leads` returns in <80ms without waiting on external SMTP/API latency.
3. **Edge-Cached Catalog & Public Reports**: Cache `/report/[publicId]` and `/report/[publicId]/opengraph-image` at the CDN with `Cache-Control: public, s-maxage=86400` (reports are immutable snapshots) and move `pricing_catalog` reads to ISR/Redis so Postgres only handles writes.
4. **Streaming / Batch AI Intake**: Route `/api/intake` across a multi-key/multi-provider fallback pool (Gemini Flash -> Groq Llama 4 Maverick) to eliminate single-provider rate-limit bottlenecks.
