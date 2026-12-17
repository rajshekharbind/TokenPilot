# Pricing Sources

All model prices in TokenPilot are stored in `src/lib/pricing/catalog.ts` in USD per 1 million tokens and were verified on **2026-12-17**.

## OpenAI
- `gpt-6-3-astra` (GPT-6.3 Astra, flagship): input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-17
- Prompt caching (`gpt-6-3-astra`): write $10.00 (1.25x) / read $0.40 (0.05x) per 1M tokens; Batch API: 50% off — https://openai.com/api/pricing — checked 2026-12-17
- `gpt-6-2-sol` (GPT-6.2 Sol, mid-tier): input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-17
- Prompt caching (`gpt-6-2-sol`): write $2.50 (1.25x) / read $0.10 (0.05x) per 1M tokens; Batch API: 50% off — https://openai.com/api/pricing — checked 2026-12-17
- `gpt-6-luna` (GPT-6 Luna, smallest): input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing — checked 2026-12-17
- Prompt caching (`gpt-6-luna`): write $0.125 (1.25x) / read $0.01 (0.10x) per 1M tokens; Batch API: 50% off — https://openai.com/api/pricing — checked 2026-12-17

## Anthropic
- `claude-opus-5-5` (Claude Opus 5.5, flagship): input $4.00 / output $20.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-17
- Prompt caching (`claude-opus-5-5`): write $5.00 (5-min TTL, 1.25x) / read $0.20 (0.05x) per 1M tokens; Batch API: 50% off — https://www.anthropic.com/pricing — checked 2026-12-17
- `claude-sonnet-5-5` (Claude Sonnet 5.5, mid-tier): input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-17
- Prompt caching (`claude-sonnet-5-5`): write $2.50 (5-min TTL, 1.25x) / read $0.10 (0.05x) per 1M tokens; Batch API: 50% off — https://www.anthropic.com/pricing — checked 2026-12-17
- `claude-haiku-5-5` (Claude Haiku 5.5, smallest, prompts <= 100K): input $0.10 / output $0.50 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-17
- Prompt caching (`claude-haiku-5-5`): write $0.125 (5-min TTL, 1.25x) / read $0.01 (0.10x) per 1M tokens; Batch API: 50% off — https://www.anthropic.com/pricing — checked 2026-12-17

## Google (Gemini)
- `gemini-3-1-pro` (Gemini 3.1 Pro, flagship, prompts <= 200K): input $2.00 / output $12.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching (`gemini-3-1-pro`): write $2.00 / read $0.20 (0.10x) per 1M tokens; Batch API: 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- `gemini-3-8-flash` (Gemini 3.8 Flash, mid-tier, Dec 2026 introductory rate): input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching (`gemini-3-8-flash`): write $0.9375 (1.25x) / read $0.075 (0.10x) per 1M tokens; Batch API: 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- `gemini-3-1-flash-lite` (Gemini 3.1 Flash-Lite, smallest): input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching (`gemini-3-1-flash-lite`): write $0.3125 (1.25x) / read $0.025 (0.10x) per 1M tokens; Batch API: 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17

## Mistral AI
- `mistral-medium-3-5` (Mistral Medium 3.5, commercial flagship): input $1.50 / output $7.50 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-17
- Prompt caching (`mistral-medium-3-5`): write $1.50 / read $0.15 (0.10x) per 1M tokens; Batch API: 50% off — https://docs.mistral.ai — checked 2026-12-17
- `mistral-large-3` (Mistral Large 3, mid-tier): input $0.50 / output $1.50 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-17
- Prompt caching (`mistral-large-3`): write $0.50 / read $0.05 (0.10x) per 1M tokens; Batch API: 50% off — https://docs.mistral.ai — checked 2026-12-17
- `ministral-3-3b` (Ministral 3 3B, smallest): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-17
- Prompt caching (`ministral-3-3b`): write $0.10 / read $0.01 (0.10x) per 1M tokens; Batch API: 50% off — https://docs.mistral.ai — checked 2026-12-17

## DeepSeek
- `deepseek-v4-pro` (DeepSeek-V4-Pro, Peak, flagship): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (`deepseek-v4-pro`): automatic disk cache, write $1.32 (no surcharge) / read $0.044 per 1M tokens; Off-peak schedule: 50% off — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- `deepseek-v4-pro-offpeak` (DeepSeek-V4-Pro, Off-Peak scheduled tier): input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (`deepseek-v4-pro-offpeak`): write $0.66 / read $0.022 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- `deepseek-flash` (DeepSeek-V4.1-Flash, Peak, smallest/fast): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (`deepseek-flash`): automatic disk cache, write $0.30 / read $0.006 per 1M tokens; Off-peak schedule: 50% off — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17

## Groq (Hosted Open-Weight)
- `llama-3-3-70b-versatile` (Llama 3.3 70B Versatile, flagship open-weight): input $0.59 / output $0.79 per 1M tokens — https://groq.com/pricing — checked 2026-12-17
- Prompt caching: not universally discounted on standard Llama endpoints ($0.59/M); Batch API: 50% off — https://groq.com/pricing — checked 2026-12-17
- `llama-4-maverick-17b` (Llama 4 Maverick 17B-128E, mid-tier MoE): input $0.20 / output $0.60 per 1M tokens — https://groq.com/pricing — checked 2026-12-17
- Prompt caching: not universally discounted ($0.20/M); Batch API: 50% off — https://groq.com/pricing — checked 2026-12-17
- `llama-3-1-8b-instant` (Llama 3.1 8B Instant, smallest): input $0.05 / output $0.08 per 1M tokens — https://groq.com/pricing — checked 2026-12-17
- Prompt caching: not universally discounted ($0.05/M); Batch API: 50% off — https://groq.com/pricing — checked 2026-12-17
