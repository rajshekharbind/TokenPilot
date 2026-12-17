# TokenPilot — LLM Cost Intelligence & Optimization Calculator

TokenPilot helps engineering leads and founders analyze their LLM API spend across **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq**, identify quality-appropriate cheaper models, and quantify non-overlapping savings from prompt caching, batch APIs, intelligent routing, and Meterline committed capacity—with no login required. Built as a free Product Hunt–ready lead-generation asset for Meterline.

- **Live Deployed URL:** _Deploy to Vercel and paste your live `https://...vercel.app` URL here before submitting_
- **Demo Video:** _Record a 2–3 min Loom/screen walkthrough on the live URL and paste link here_

## Screenshots
<img width="1885" height="951" alt="image" src="https://github.com/user-attachments/assets/b011e594-58af-41a1-bfc9-1e4834214ec2" />
<img width="1838" height="870" alt="image" src="https://github.com/user-attachments/assets/581777b7-86a5-4618-b8ce-aefe0929695d" />
<img width="1550" height="585" alt="image" src="https://github.com/user-attachments/assets/27cfdb6a-500b-4924-961a-1d89bf97f4a4" />
<img width="1590" height="891" alt="image" src="https://github.com/user-attachments/assets/b36198b1-1857-4edd-8e09-a7ff4d36c0a2" />
<img width="1848" height="757" alt="image" src="https://github.com/user-attachments/assets/83be58e2-eb06-4111-83c6-984c8736cb0b" />
<img width="1893" height="727" alt="image" src="https://github.com/user-attachments/assets/fdf0346e-fad1-414d-9b74-6f076e80e5ec" />
<img width="1882" height="555" alt="image" src="https://github.com/user-attachments/assets/7df41e75-1d82-4fef-ae68-ec3f100e7cb8" />
<img width="1888" height="745" alt="image" src="https://github.com/user-attachments/assets/9243ab37-c3ae-46a1-acae-63784a64a186" />



## 🚀 TokenPilot – Live Demo

<p align="center">
  <a href="https://token-pilot-navy.vercel.app/" target="_blank">
    <img src="https://img.shields.io/badge/🌐_Live_Demo-Visit_Project-00C7B7?style=for-the-badge" alt="Live Demo"/>
  </a>
  <a href="https://github.com/rajshekharbind/TokenPilot" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-Source_Code-181717?style=for-the-badge&logo=github" alt="GitHub Repository"/>
  </a>
</p>

**Live Website:** https://token-pilot-navy.vercel.app/
**GitHub Repository:** https://github.com/rajshekharbind/TokenPilot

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
<img width="957" height="456" alt="image" src="https://github.com/user-attachments/assets/38b6e766-7dd7-4666-96c6-90c216b3e841" />

### 5. Deploy to Vercel
1. Run `supabase/schema.sql` in your Supabase SQL Editor.
2. Push this repository to GitHub (`main` branch).
3. Import the repo in Vercel, add the environment variables above, and deploy.


Architecture and Engineering Decisions

1.Deterministic cost calculations: AI is used for workload intake, while cost calculations and optimization recommendations are handled through application logic.
2.Schema validation: AI-generated workload data is validated before it can be used for calculations.
3.Multi-provider support: The application models pricing and workload requirements across multiple LLM providers.
4.Privacy-conscious reports: Public reports should contain optimization information without exposing private lead details.
5.Modular architecture: Workload intake, pricing, optimization, reporting, and integrations are separated to support maintainability.
6.For detailed architecture, data flow, pricing assumptions, model quality tiers, and design trade-offs, see ARCHITECTURE.md, PRICING_SOURCES.md, and MODEL_TIERS.md.



Security
1.Keep API keys on the server.
2.Validate and limit user input.
3.Apply rate limiting to public endpoints.
4.Set a daily AI API spending limit.
5.Avoid exposing personal information in public reports.
6.Never commit secrets or production credentials.


Future Improvements
1.More LLM provider integrations.
2.Automated price-change alerts.
3.Advanced routing strategies.
4.More usage import formats.
5.Historical cost analytics.
6.Team-level usage and budget management.



## Decisions (5 Key Trade-offs)

1. **Deterministic TypeScript Cost Engine vs. LLM Recommendations**: Using an LLM to recommend models or calculate token math introduces hallucinations and non-reproducible numbers. We restricted Gemini strictly to `/api/intake` structured extraction and forced a user review gate before our deterministic engine runs. Trade-off: adding new pricing levers requires code changes and tests, which is exactly what makes financial outputs auditable.
2. **Sequential Non-Overlapping Lever Order**: Applying caching, batch, and routing independently on the baseline model inflates savings past 100%. We locked a strict order—Downgrade -> Cache on selected model -> Batch on `batchShare` -> Routing strictly on `(1 - batchShare)` real-time traffic -> Meterline 20%—sacrificing flashier headline numbers in favor of math a VP of Engineering trusts.
3. **Custom SVG/CSS Charts vs. Heavy Chart Libraries**: Libraries like Recharts or Chart.js add significant client JavaScript and hydration weight, hurting mobile Lighthouse Performance. Building lightweight CSS/SVG waterfall and lever-contribution bars keeps the bundle small and scores cleanly on mobile while preserving tabular-nums readability.
4. **Canonical Alias Resolution in Code (`resolveModelIdFromAlias`)**: Early intake prompts failed Zod validation whenever users wrote `"GPT-4o"` or `"Claude Sonnet"` because models didn't match exact internal catalog IDs. Letting the LLM emit `rawModelMention` and mapping it deterministically in TypeScript solved schema brittleness and flags mapped models as `Inferred` for review.
5. **Graceful Local JSON Fallback Alongside Supabase REST**: Requiring Supabase credentials just to boot locally slows down testing and CI. Using direct `fetch` to Supabase PostgREST when configured and falling back to `.data/tokenpilot-store.json` locally keeps dependencies minimal and allows zero-config end-to-end verification of `/report/[publicId]` and OG images.
