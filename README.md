# TokenPilot — LLM Cost Intelligence & Optimization Calculator

TokenPilot helps engineering leads and founders analyze their LLM API spend across **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq**, identify quality-appropriate cheaper models, and quantify non-overlapping savings from prompt caching, batch APIs, intelligent routing, and Meterline committed capacity—with no login required. Built as a free Product Hunt–ready lead-generation asset for Meterline.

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

## Screenshots
<img width="1885" height="951" alt="image" src="https://github.com/user-attachments/assets/b011e594-58af-41a1-bfc9-1e4834214ec2" />
<img width="1838" height="870" alt="image" src="https://github.com/user-attachments/assets/581777b7-86a5-4618-b8ce-aefe0929695d" />
<img width="1550" height="585" alt="image" src="https://github.com/user-attachments/assets/27cfdb6a-500b-4924-961a-1d89bf97f4a4" />
<img width="1590" height="891" alt="image" src="https://github.com/user-attachments/assets/b36198b1-1857-4edd-8e09-a7ff4d36c0a2" />
<img width="1848" height="757" alt="image" src="https://github.com/user-attachments/assets/83be58e2-eb06-4111-83c6-984c8736cb0b" />
<img width="1893" height="727" alt="image" src="https://github.com/user-attachments/assets/fdf0346e-fad1-414d-9b74-6f076e80e5ec" />
<img width="1882" height="555" alt="image" src="https://github.com/user-attachments/assets/7df41e75-1d82-4fef-ae68-ec3f100e7cb8" />
<img width="1888" height="745" alt="image" src="https://github.com/user-attachments/assets/9243ab37-c3ae-46a1-acae-63784a64a186" />

## Deterministic Cost Engine & Mathematical Model

TokenPilot separates **unstructured language parsing** from **financial computation**. An LLM (Gemini) is used **only** as an optional intake parser (`POST /api/intake`) with strict Zod validation and a user review gate—it never decides prices, recommends models, or computes savings. Every dollar figure is produced deterministically in TypeScript (`src/lib/pricing/engine.ts`) using verified December 2026 provider rate cards.

### Why Sequential, Non-Overlapping Math Matters
Naive LLM calculators compute model downgrade, prompt caching, batch API, and routing percentages independently against the original baseline bill and add them together—which frequently inflates estimated savings past **100%** and destroys credibility with engineering leaders.

TokenPilot enforces a **strict sequential waterfall** over mutually exclusive traffic allocations so that the **conservation identity** holds to the cent:

$$\text{Current Spend} - \left(S_{\text{downgrade}} + S_{\text{cache}} + S_{\text{batch}} + S_{\text{routing}} + S_{\text{meterline}}\right) = \text{Optimized Spend}$$

---

### Mathematical Equations

Let a workload line have monthly requests $R$, average input tokens $I$, average output tokens $O$, repeated prefix share $c \in [0, 0.95]$, and 24h async batch-eligible share $b \in [0, 1]$.

#### 0. Baseline Monthly Cost ($C_0$)
For the current model with input price $P_i$ and output price $P_o$ (USD per 1M tokens):

$$M_{\text{in}} = R \times I, \qquad M_{\text{out}} = R \times O$$

$$C_0 = \frac{M_{\text{in}} \cdot P_i + M_{\text{out}} \cdot P_o}{10^6}$$

#### 1. Quality-Matched Model Downgrade ($S_{\text{downgrade}}$)
Let $\mathcal{M}_{\text{eligible}}(t, q)$ be the subset of catalog models whose task capability on task $t$ satisfies the user's quality requirement $q \in \{\text{must\_stay\_frontier}, \text{good\_enough}, \text{cheapest\_that\_works}\}$ (never selecting `not_recommended` models). Selecting the lowest-cost eligible model $m^*$:

$$C_1 = \min_{m \in \mathcal{M}_{\text{eligible}}(t, q)} \left(\frac{M_{\text{in}} \cdot P_{i,m} + M_{\text{out}} \cdot P_{o,m}}{10^6}\right), \qquad S_{\text{downgrade}} = \max(0, C_0 - C_1)$$

#### 2. Prompt Caching on Selected Model $m^*$ ($S_{\text{cache}}$)
Caching is evaluated strictly on the **recommended model** $m^*$ (never on the replaced model), assuming steady-state cache hit rate $h = 0.92$ and write/refresh rate $1 - h = 0.08$ over the repeated prefix share $c$:

$$C_{\text{in,cached}}(m^*) = \frac{M_{\text{in}} \cdot \Big[(1 - c) P_{i,m^*} + c \big(h \cdot P_{\text{read},m^*} + (1 - h) P_{\text{write},m^*}\big)\Big]}{10^6}$$

$$C_2 = \min\Big(C_1,\; C_{\text{in,cached}}(m^*) + \frac{M_{\text{out}} \cdot P_{o,m^*}}{10^6}\Big), \qquad S_{\text{cache}} = \max(0, C_1 - C_2)$$

*(If $m^*$ does not support prompt caching, such as Groq Llama endpoints, $S_{\text{cache}} = 0$.)*

#### 3. 24-Hour Async Batch Processing ($S_{\text{batch}}$)
Applied only to the async-eligible traffic fraction $b$ using $m^*$'s published batch discount $d_b \in [0, 0.5]$:

$$S_{\text{batch}} = C_2 \cdot b \cdot d_b, \qquad C_3 = C_2 - S_{\text{batch}}$$

#### 4. Intelligent Real-Time Routing ($S_{\text{routing}}$)
Routing applies **strictly to the remaining real-time traffic** $(1 - b)$ so batch traffic is never discounted twice, and is skipped if $m^*$ is already in the `small` tier. Using task-specific complexity splits $(\alpha_{\text{easy}}, \alpha_{\text{med}}, \alpha_{\text{hard}})$ with $\alpha_{\text{easy}} + \alpha_{\text{med}} + \alpha_{\text{hard}} = 1$:

$$C_{\text{rt,routed}} = (1 - b)\Big(\alpha_{\text{easy}} C(m_{\text{small}}) + \alpha_{\text{med}} C(m_{\text{mid}}) + \alpha_{\text{hard}} C_2\Big)$$

$$S_{\text{routing}} = \max\Big(0,\; (1 - b) C_2 - C_{\text{rt,routed}}\Big), \qquad C_4 = C_3 - S_{\text{routing}}$$

#### 5. Meterline Committed Capacity ($S_{\text{meterline}}$)
Applied last as a flat $\delta = 20\%$ committed-capacity discount on the remaining post-routing spend $C_4$:

$$S_{\text{meterline}} = 0.20 \cdot C_4, \qquad C_{\text{final}} = 0.80 \cdot C_4$$

$$\text{Monthly Savings} = C_0 - C_{\text{final}}, \qquad \text{Annual Savings} = 12 \times (C_0 - C_{\text{final}})$$

---

### Verified Mathematical Testing Data

All values below are direct deterministic outputs verified against `src/lib/pricing/engine.ts` and covered by automated Vitest assertions in `src/lib/__tests__/engine.test.ts` (**13/13 tests passing**).

#### Case A — Full 5-Lever Waterfall Verification (`Frontier Support Assistant`)
**Inputs:** `GPT-6.3 Astra` ($8.00/M in, $40.00/M out) · $R = 100{,}000$ req/mo · $I = 2{,}500$ · $O = 350$ · `chat` · `must_stay_frontier` · $c = 0.60$ · $b = 0.30$

| Optimization Stage | Target / Rule Applied | Remaining Spend / mo | Lever Savings / mo |
|---|---|---|---|
| **0. Baseline Spend ($C_0$)** | `GPT-6.3 Astra` ($250\text{M in} + 35\text{M out}$) | **$3,400.00** | — |
| **1. Model Downgrade** | Switch to `Gemini 3.8 Flash` ($0.75/M in, $3.75/M out, `frontier` chat) | **$318.75** | **$3,081.25** |
| **2. Prompt Caching** | $60\%$ repeated prefix on `Gemini 3.8 Flash` ($0.075/M read, $0.9375/M write) | **$227.85** | **$90.90** |
| **3. 24h Batch API** | $30\%$ async share × $50\%$ batch discount on `$227.85` | **$193.67** | **$34.18** |
| **4. Intelligent Routing** | $70\%$ live share routed ($35\%$ easy → `Llama 3.1 8B Instant`) | **$141.60** *(Self-Serve)* | **$52.07** |
| **5. Meterline Capacity** | Flat $20\%$ committed discount on remaining `$141.60` | **$113.28** *(Final)* | **$28.32** |
| **Total / Waterfall Check** | `$3,400.00 - ($3,081.25 + $90.90 + $34.18 + $52.07 + $28.32)` | **$113.28** | **$3,286.72 / mo ($39,440.64 / yr · 96.7%)** |

#### Case B — Multi-Workload Default Preset (`Support Bot + Nightly Tagger`)

| Workload Line | Config ($R, I, O, c, b$) | Current → Recommended | Baseline | Downgrade | Caching | Batch | Routing | Meterline | Final Spend |
|---|---|---|---|---|---|---|---|---|---|
| **Customer Support Chatbot** | `40k, 2.4k, 350`, `c=65%`, `b=0%` | `GPT-6.3 Astra` → `GPT-6 Luna` | $1,328.00 | -$1,311.40 | -$5.04 | $0.00 | $0.00 | -$2.31 | **$9.25** |
| **Nightly Ticket Classification** | `200k, 600, 45`, `c=25%`, `b=100%` | `GPT-6.3 Astra` → `Llama 3.1 8B Instant` | $1,320.00 | -$1,313.28 | $0.00 | -$3.36 | $0.00 | -$0.67 | **$2.69** |
| **Combined Total** | 2 workload lines | — | **$2,648.00** | **-$2,624.68** | **-$5.04** | **-$3.36** | **$0.00** | **-$2.98** | **$11.94** *(99.5% saved · $31,632.72/yr)* |

*(Note how the engine refuses to invent phantom savings: Groq `Llama 3.1 8B Instant` receives `$0.00` caching because Groq does not offer universal prompt caching on Llama endpoints, and `100%` batch traffic receives `$0.00` real-time routing.)*

#### Case C — Automated Engine & Guardrail Test Scenarios (`npm test` — 13 Passing)

| Test Scenario | Input Condition | Verified Mathematical / Security Output |
|---|---|---|
| **Baseline Identity** | `GPT-6.3 Astra`, `40k` req, `2,000` in, `500` out | Exact `$1,440.00/mo` (`$640` input + `$800` output) |
| **Quality Gating (`code_generation`)** | `must_stay_frontier`, `50k` req, `3,000` in, `600` out | Recommends `DeepSeek-V4-Pro (Off-Peak)` (`$106.18/mo`); blocks `8B`/`3B` models |
| **Zero Double-Counting Invariant** | `100k` chat, `c=70%`, `b=40%` | `\|Sum(5 Levers) - TotalSavings\| <= $0.05` & caching bounded by post-downgrade input |
| **Mutually Exclusive Batch & Routing** | `Claude Opus 5.5` summarization, `b=100%` | Switches to `Llama 3.3 70B`, applies `$89.76` batch, enforces **`routingSavings = $0.00`** |
| **High-Savings Meterline CTA** | `150k` frontier chat requests | `monthlySavings > $1,000` → triggers `high_savings_meterline` |
| **Honest Low-Savings Threshold** | `50k` `classification` already on `Llama 3.1 8B` | `monthlySavings < $50` → triggers `low_savings_price_alerts` |
| **AI Intake & Spend Guards** | Malformed JSON, CSV import, per-IP limits, `$5/day` cap | Rejects invalid schemas (`fallbackToManual: true`) & blocks calls past `$5.00/day` |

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
