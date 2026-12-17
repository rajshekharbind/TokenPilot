# TokenPilot — LLM Cost Intelligence & Optimization Calculator

TokenPilot helps engineering leads and founders analyze their LLM API spend across **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq**, identify quality-appropriate cheaper models, and quantify non-overlapping savings from prompt caching, batch APIs, intelligent routing, and Meterline committed capacity—with no login required. Built as a free Product Hunt–ready lead-generation asset for Meterline.

- **Live Deployed URL:** _Deploy to Vercel and paste your live `https://...vercel.app` URL here before submitting_
- **Demo Video:** _Record a 2–3 min Loom/screen walkthrough on the live URL and paste link here_

## Screenshots
_Capture 3+ screenshots from the live deployed URL into `docs/screenshots/` and embed them below before submitting:_
- `docs/screenshots/01-intake-and-workload.png` — Plain-English AI intake + multi-line workload editor
- `docs/screenshots/02-results-and-charts.png` — Headline savings cards, waterfall breakdown, and top-3 model comparisons
- `docs/screenshots/03-shareable-report-og.png` — Public `/report/[publicId]` page and dynamic OpenGraph preview

## Quick Start

### 1. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

| Variable | Required? | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Optional | Enables `/api/intake` plain-English parsing via Google Gemini. Manual form & CSV import work 100% without it. |
| `GEMINI_INTAKE_MODEL` | Optional | Gemini model ID for intake (default: `gemini-3.5-flash-lite`). |
| `SUPABASE_URL` | Optional | Supabase project URL for PostgreSQL persistence (`supabase/schema.sql`). Falls back to local `.data/tokenpilot-store.json` if omitted. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server-only Supabase service key (never exposed to browser). |
| `RESEND_API_KEY` | Optional | Sends transactional email with report link on lead capture. |
| `RESEND_FROM_EMAIL` | Optional | Verified Resend sender address. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical base URL for public share links and OG tags. |

### 3. Run locally
```bash
npm run dev
```
Open `http://localhost:3000`.

### 4. Run checks & tests
```bash
npm run typecheck
npm run lint
npm test
```

### 5. Deploy to Vercel
1. Run `supabase/schema.sql` in your Supabase SQL Editor.
2. Push this repository to GitHub (`main` branch).
3. Import the repo in Vercel, add the environment variables above, and deploy.

## Decisions (5 Key Trade-offs)

1. **Deterministic TypeScript Cost Engine vs. LLM Recommendations**: Using an LLM to recommend models or calculate token math introduces hallucinations and non-reproducible numbers. We restricted Gemini strictly to `/api/intake` structured extraction and forced a user review gate before our deterministic engine runs. Trade-off: adding new pricing levers requires code changes and tests, which is exactly what makes financial outputs auditable.
2. **Sequential Non-Overlapping Lever Order**: Applying caching, batch, and routing independently on the baseline model inflates savings past 100%. We locked a strict order—Downgrade -> Cache on selected model -> Batch on `batchShare` -> Routing strictly on `(1 - batchShare)` real-time traffic -> Meterline 20%—sacrificing flashier headline numbers in favor of math a VP of Engineering trusts.
3. **Custom SVG/CSS Charts vs. Heavy Chart Libraries**: Libraries like Recharts or Chart.js add significant client JavaScript and hydration weight, hurting mobile Lighthouse Performance. Building lightweight CSS/SVG waterfall and lever-contribution bars keeps the bundle small and scores cleanly on mobile while preserving tabular-nums readability.
4. **Canonical Alias Resolution in Code (`resolveModelIdFromAlias`)**: Early intake prompts failed Zod validation whenever users wrote `"GPT-4o"` or `"Claude Sonnet"` because models didn't match exact internal catalog IDs. Letting the LLM emit `rawModelMention` and mapping it deterministically in TypeScript solved schema brittleness and flags mapped models as `Inferred` for review.
5. **Graceful Local JSON Fallback Alongside Supabase REST**: Requiring Supabase credentials just to boot locally slows down testing and CI. Using direct `fetch` to Supabase PostgREST when configured and falling back to `.data/tokenpilot-store.json` locally keeps dependencies minimal and allows zero-config end-to-end verification of `/report/[publicId]` and OG images.
