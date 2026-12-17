# Unit Economics (`UNIT_ECONOMICS.md`)

## What a Converted Customer Is Worth to Meterline
Meterline sells **committed-use LLM API capacity at a 20% discount off list price** plus an intelligent routing gateway. Assume Meterline procures wholesale/committed compute capacity from upstream labs and GPU clouds at roughly **35% below list price** and sells to customers at **20% below list price**, yielding a **15% gross margin on list-equivalent spend** (or ~18.75% gross margin on Meterline revenue).

- **Target converted customer profile**: Series A/B SaaS team spending **$8,000/month** on LLM APIs before optimization.
- After TokenPilot's self-serve levers (downgrade + caching + batch + routing), suppose their remaining optimized spend drops to **$4,000/month** list-equivalent, or **$3,200/month** billed by Meterline (after the 20% committed discount).
- **Annual contract value (ACV) to Meterline**: `$3,200 * 12 = $38,400/year`.
- **Gross margin per customer (at ~18.75% net spread on billed revenue, after gateway infra costs)**: `~$600/month` (`$7,200/year`).
- Assuming 18-month average retention (net of modest usage expansion balancing churn), **LTV per converted customer ≈ $10,800 gross profit**.

## Customer Acquisition Cost (CAC) by GTM Channel
- **Organic Social / Show HN / Teardowns**: ~$0 paid media; ~12 hours of founder/engineer time/week (`$75/hr` loaded = `$900/week`). At 30 qualified high-spend visitors/week and 1 customer closed/month, **blended time CAC ≈ $1,800–$2,500**.
- **Community / Slack Value-First Audits**: ~5 hours/week (`$375/week`). Higher intent; **time CAC ≈ $1,200–$1,800**.
- **CLI / SDK Log Audit (Meterline-unique channel)**: Near-zero marginal CAC once built (~$200/customer in onboarding support).
- **Tool Hosting & AI Intake COGS**: Vercel + Supabase free/pro (`~$45/mo`) + hard-capped Gemini intake (`<= $5/day`, realistic `<$20/mo` at ~3,000 descriptions/mo) = **<$0.03 per report**.

## Conversion Funnel Needed for Profitability
Starting from **1,000 completed TokenPilot reports/month**:
- **30% qualify as high-savings (`>$1,000/mo` savings)** = 300 high-value reports.
- **20% of high-savings users save/submit email** = 60 qualified leads.
- **25% of leads book a 15-min architecture call** = 15 calls booked.
- **20% of calls convert to a paid Meterline committed contract** = **3 new customers/month** (overall `0.3%` report -> customer, or `5%` lead -> customer).
- **Unit economics check**: 3 new customers × `$10,800` LTV = **`$32,400` gross profit created/month** vs. `~$4,500/mo` total GTM + infra cost -> **LTV:CAC > 6:1** and payback under **3 months**.

## What Must Be True to Drive $1M ARR in 18 Months
At **$38,400 ACV** per average converted customer, **$1,000,000 ARR requires ~26 active paying customers** (or ~30 accounts accounting for modest churn).
1. **Steady Top-of-Funnel**: TokenPilot must sustain **~600–800 completed reports/month** from engineers with real `>$2,500/mo` API spend (driven by shareable `/report/[id]` links on Slack/X and `Show HN`/newsletter syndication).
2. **Trust & Math Credibility**: Engineers must verify TokenPilot's numbers match their real invoices (zero double-counting, cited pricing URLs), keeping **report -> email lead conversion >= 15%** on high-spend teams.
3. **Gateway Frictionless Onboarding**: Booking a call must convert **>= 20%** to production because Meterline acts as a drop-in OpenAI-compatible proxy (`baseURL` swap) rather than a 6-week migration.
4. **Wholesale Margin Spread Holds**: Upstream labs continue offering volume/committed discounts steep enough to preserve a **>= 15% gross margin** after passing 20% savings to buyers.
