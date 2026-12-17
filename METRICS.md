# Product Metrics (`METRICS.md`)

A cost calculator is a **periodic FinOps diagnostic**—teams run it a few times a year around bill spikes, model launches, or quarterly planning, not every morning. Measuring Daily Active Users (DAU) would optimize for vanity noise.

## North Star Metric
**Weekly Qualified High-Savings Reports Saved or Shared (`>$1,000/mo` potential savings)**

*Why:* For Meterline, this single metric proves both sides of the business simultaneously: (1) an engineer got enough value and trust from the deterministic breakdown to attach their email or share the `/report/[publicId]` URL internally with their team, and (2) the workload is large enough to justify Meterline's committed capacity and routing gateway.

## 3 Input Metrics That Drive It
1. **Intake-to-Calculation Completion Rate (%)**: Share of visitors who load or extract at least one workload and click through to view a complete optimization report (measures friction in plain-English intake, CSV import, and manual form UX).
2. **Post-Report Share / Email Capture Rate (%)**: Share of users viewing a report who either copy a `/report/[publicId]` link or submit email to save/receive the breakdown (measures output credibility and visual clarity).
3. **High-Spend Mix (`% of reports with >$2,500/mo baseline spend`)**: Measures whether our GTM channels (Show HN, Latent Space, CSV teardowns) are reaching real engineering budget owners rather than hobbyist traffic.

## What We Would Instrument First
Before adding complex analytics, instrument **four lightweight, privacy-safe funnel events** (no PII or raw prompts logged):
1. `intake_submitted` (`mode: "ai" | "manual" | "csv"`, `fallback_triggered: boolean`)
2. `report_calculated` (`line_count`, `cta_mode`, `savings_bucket`)
3. `report_shared_public` (`public_id`)
4. `lead_captured` (`cta_mode`, `has_company: boolean`, `price_alerts_opt_in: boolean`)

## What Number Would Make Us Change Direction
If **100+ users complete a calculation** on high-spend workloads (`>$1,000/mo` savings) and **< 5% either share the public URL or submit an email** (and `< 1%` book a call), the core product hypothesis is failing—indicating either that teams don't trust the benchmark assumptions enough to circulate the report, or that the leap from "calculator estimate" to "committed capacity contract" needs an intermediate interactive step (such as live prompt spot-checking or SDK traffic replay).
