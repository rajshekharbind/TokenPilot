# Model Quality Tiers & Benchmark Citations

TokenPilot never picks the cheapest model blindly. Every model in `src/lib/pricing/catalog.ts` is graded per task type into one of four tiers:
- **`frontier`**: Eligible for `"must_stay_frontier"`, `"good_enough"`, and `"cheapest_that_works"`.
- **`good_enough`**: Eligible for `"good_enough"` and `"cheapest_that_works"`.
- **`cheapest_viable`**: Eligible only for `"cheapest_that_works"` (and easy-request routing).
- **`not_recommended`**: Disqualified from recommendations for that task regardless of price.

## Benchmark & Leaderboard Sources
1. **Artificial Analysis Intelligence Index v5 & Speed/Cost Leaderboards**: https://artificialanalysis.ai/leaderboards/models
2. **LMSYS Chatbot Arena (LMArena)**: https://lmarena.ai/
3. **SWE-bench Verified (Real-world Software Engineering)**: https://www.swebench.com/
4. **Provider Model Cards & Capabilities Docs**:
   - OpenAI: https://openai.com/api/pricing
   - Anthropic: https://www.anthropic.com/pricing
   - Google Gemini: https://ai.google.dev/gemini-api/docs/pricing
   - Mistral: https://docs.mistral.ai/getting-started/models/models_overview/
   - DeepSeek: https://api-docs.deepseek.com/quick_start/pricing
   - Groq: https://artificialanalysis.ai/providers/groq

## Per-Task Tier Matrix

| Model | Chat | Classification / Extraction | Summarization | Code Generation | RAG / Q&A | Agentic / Multi-step | Primary Basis |
|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | Artificial Analysis II v5 leader (II 96) |
| Claude Opus 5.5 | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | SWE-bench Verified & Artificial Analysis co-leader (II 95) |
| Gemini 3.1 Pro | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | LMArena top-tier & 2M long-context grounding (II 92) |
| DeepSeek-V4-Pro | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | Open-weight reasoning/coding parity (II 91) |
| Claude Sonnet 5.5 | `frontier` | `frontier` | `frontier` | `frontier` | `frontier` | `good_enough` | SWE-bench Verified strong coding; slightly behind Opus on multi-hour agent loops (II 90) |
| GPT-6.2 Sol | `frontier` | `frontier` | `frontier` | `good_enough` | `frontier` | `good_enough` | Artificial Analysis balanced workhorse (II 88) |
| Mistral Medium 3.5 | `frontier` | `frontier` | `frontier` | `good_enough` | `frontier` | `good_enough` | Commercial Mistral flagship (II 86) |
| Gemini 3.8 Flash | `frontier` | `frontier` | `frontier` | `good_enough` | `frontier` | `good_enough` | High intelligence-per-dollar on AA index (II 85) |
| Mistral Large 3 | `good_enough` | `frontier` | `frontier` | `good_enough` | `good_enough` | `cheapest_viable` | Strong multilingual summary/extraction (II 82) |
| DeepSeek-V4.1-Flash | `good_enough` | `frontier` | `good_enough` | `good_enough` | `good_enough` | `cheapest_viable` | DeepSeek-V4.1-Flash 1M context card (II 81) |
| Llama 3.3 70B (Groq) | `good_enough` | `frontier` | `frontier` | `good_enough` | `good_enough` | `cheapest_viable` | AA Groq open-weight benchmarks (II 80) |
| Llama 4 Maverick 17B (Groq) | `good_enough` | `frontier` | `good_enough` | `cheapest_viable` | `good_enough` | `cheapest_viable` | Groq MoE throughput/quality curve (II 79) |
| Claude Haiku 5.5 | `good_enough` | `frontier` | `good_enough` | `cheapest_viable` | `good_enough` | `cheapest_viable` | Fast structured extraction & lightweight chat (II 77) |
| GPT-6 Luna | `good_enough` | `frontier` | `good_enough` | `cheapest_viable` | `good_enough` | `cheapest_viable` | OpenAI mini/nano tier for classification & simple chat (II 76) |
| Gemini 3.1 Flash-Lite | `good_enough` | `good_enough` | `good_enough` | `cheapest_viable` | `good_enough` | `not_recommended` | Ultra-fast extraction; avoided for multi-step tool planning (II 74) |
| Ministral 3 3B | `cheapest_viable` | `good_enough` | `cheapest_viable` | `not_recommended` | `cheapest_viable` | `not_recommended` | Edge 3B classifier; disqualified from coding & agentic planning (II 66) |
| Llama 3.1 8B Instant (Groq) | `cheapest_viable` | `good_enough` | `cheapest_viable` | `not_recommended` | `cheapest_viable` | `not_recommended` | 840 tok/s classifier; disqualified from coding & agentic planning (II 64) |

## Where Engineering Judgment Was Applied
1. **Task-relative Frontier Thresholds**: Classification/extraction does not require a $40/M-output reasoning model to hit >98% accuracy. Models like GPT-6 Luna, Claude Haiku 5.5, and Llama 3.3 70B are marked `frontier` for `classification_extraction` while remaining `good_enough` or `cheapest_viable` for `code_generation` and `agentic_multi_step`.
2. **Hard Disqualification (`not_recommended`)**: Ultra-small 3B/8B models (`ministral-3-3b`, `llama-3-1-8b-instant`) and `gemini-3-1-flash-lite` are explicitly marked `not_recommended` for `agentic_multi_step` (and 3B/8B for `code_generation`) because multi-step tool recovery failure rates make them a false economy even when "cheapest that works" is selected.
3. **DeepSeek Off-Peak Entry**: DeepSeek does not ship a third distinct model ID in Dec 2026 (`deepseek-v4-pro` and `deepseek-flash` are their two active API models), so `deepseek-v4-pro-offpeak` models their official 50%-discounted off-peak scheduling window alongside `deepseek-v4-pro` (Peak) and `deepseek-flash`.
