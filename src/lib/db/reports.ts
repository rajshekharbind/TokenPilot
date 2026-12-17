import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { analyzeWorkload } from "@/lib/pricing/engine";
import { AggregateOptimizationReport, WorkloadLineInput } from "@/lib/pricing/types";

export interface PublicReportRecord {
  publicId: string;
  createdAt: string;
  workloadLines: WorkloadLineInput[];
  report: AggregateOptimizationReport;
}

export interface LeadRecordInput {
  publicId: string;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  subscribePriceAlerts: boolean;
}

interface LocalDbFile {
  reports: Record<
    string,
    {
      id: string;
      publicId: string;
      createdAt: string;
      workloadLines: WorkloadLineInput[];
      report: AggregateOptimizationReport;
    }
  >;
  leads: Array<
    LeadRecordInput & { id: string; reportUuid: string; createdAt: string }
  >;
}

function getLocalDbPath(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join("/tmp", "tokenpilot-store.json");
  }
  return path.join(process.cwd(), ".data", "tokenpilot-store.json");
}

async function readLocalDb(): Promise<LocalDbFile> {
  const dbPath = getLocalDbPath();
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    return JSON.parse(raw) as LocalDbFile;
  } catch {
    return { reports: {}, leads: [] };
  }
}

async function writeLocalDb(data: LocalDbFile): Promise<void> {
  const dbPath = getLocalDbPath();
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2), "utf8");
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

function generatePublicId(): string {
  return crypto.randomBytes(6).toString("base64url").toLowerCase();
}

function isMissingSupabaseSchemaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("PGRST205") || msg.includes("Could not find the table");
}

async function supabaseRest<T>(
  config: { url: string; key: string },
  endpoint: string,
  init: RequestInit
): Promise<T> {
  // Supabase's new `sb_secret_...` keys are opaque (non-JWT) and require `apikey` only;
  // legacy JWT `service_role` keys (`eyJ...`) also take `Authorization: Bearer`.
  const isJwtKey = config.key.split(".").length === 3;
  const authHeaders: Record<string, string> = {
    apikey: config.key,
    ...(isJwtKey ? { Authorization: `Bearer ${config.key}` } : {}),
  };

  const res = await fetch(`${config.url}/rest/v1/${endpoint}`, {
    ...init,
    headers: {
      ...authHeaders,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Supabase REST error (${res.status}): ${text.slice(0, 200)}`);
  }
  if (res.status === 204) return undefined as T;
  const raw = await res.text();
  if (!raw.trim()) return undefined as T;
  return JSON.parse(raw) as T;
}

export async function createOrReusePublicReport(
  workloadLines: WorkloadLineInput[],
  existingPublicId?: string
): Promise<{
  reportUuid: string;
  publicReport: PublicReportRecord;
  storage: "supabase" | "local";
  storageNote?: string;
}> {
  const report = analyzeWorkload(workloadLines);
  const publicId = existingPublicId?.trim() || generatePublicId();
  const createdAt = new Date().toISOString();
  const supa = getSupabaseConfig();
  let storageNote: string | undefined;

  if (supa) {
    try {
      if (existingPublicId) {
        const existing = await supabaseRest<
          Array<{
            id: string;
            public_id: string;
            created_at: string;
            payload: {
              workloadLines: WorkloadLineInput[];
              report: AggregateOptimizationReport;
            };
          }>
        >(
          supa,
          `reports?public_id=eq.${encodeURIComponent(existingPublicId)}&select=id,public_id,created_at,payload`,
          { method: "GET" }
        );
        if (existing[0]) {
          return {
            reportUuid: existing[0].id,
            publicReport: {
              publicId: existing[0].public_id,
              createdAt: existing[0].created_at,
              workloadLines: existing[0].payload.workloadLines,
              report: existing[0].payload.report,
            },
            storage: "supabase",
          };
        }
      }

      const inserted = await supabaseRest<
        Array<{ id: string; public_id: string; created_at: string }>
      >(supa, "reports", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          public_id: publicId,
          current_spend: report.currentMonthlySpend,
          optimized_spend: report.optimizedMonthlySpend,
          annual_savings: report.annualSavings,
          payload: { workloadLines, report },
        }),
      });

      const reportUuid = inserted[0].id;

      const insertedWorkloads = await supabaseRest<Array<{ id: string }>>(
        supa,
        "workloads",
        {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(
            workloadLines.map((w) => ({
              report_id: reportUuid,
              provider: w.provider,
              model: w.modelId,
              requests: Math.round(w.monthlyRequests),
              input_tokens: Math.round(w.avgInputTokens),
              output_tokens: Math.round(w.avgOutputTokens),
              task_type: w.taskType,
              quality_tier: w.qualityRequirement,
              cache_share: w.cacheShare,
              batch_share: w.batchShare,
            }))
          ),
        }
      );

      await supabaseRest(supa, "optimization_results", {
        method: "POST",
        body: JSON.stringify(
          report.lines.map((lineRes, idx) => ({
            report_id: reportUuid,
            workload_id: insertedWorkloads[idx]?.id ?? null,
            recommended_model: lineRes.recommendedModel.id,
            downgrade_savings: lineRes.downgradeSavings,
            caching_savings: lineRes.cachingSavings,
            batch_savings: lineRes.batchSavings,
            routing_savings: lineRes.routingSavings,
            meterline_savings: lineRes.meterlineSavings,
          }))
        ),
      });

      return {
        reportUuid,
        publicReport: {
          publicId,
          createdAt: inserted[0].created_at,
          workloadLines,
          report,
        },
        storage: "supabase",
      };
    } catch (err) {
      if (!isMissingSupabaseSchemaError(err)) {
        throw err;
      }
      storageNote =
        "Supabase tables not created yet (run supabase/schema.sql in Supabase SQL Editor); saved to local fallback store.";
    }
  }

  // Local fallback store when Supabase is unconfigured or schema.sql hasn't been run yet
  const db = await readLocalDb();
  if (existingPublicId && db.reports[existingPublicId]) {
    const rec = db.reports[existingPublicId];
    return {
      reportUuid: rec.id,
      publicReport: {
        publicId: rec.publicId,
        createdAt: rec.createdAt,
        workloadLines: rec.workloadLines,
        report: rec.report,
      },
      storage: "local",
      storageNote,
    };
  }

  const reportUuid = crypto.randomUUID();
  db.reports[publicId] = {
    id: reportUuid,
    publicId,
    createdAt,
    workloadLines,
    report,
  };
  await writeLocalDb(db);

  return {
    reportUuid,
    publicReport: {
      publicId,
      createdAt,
      workloadLines,
      report,
    },
    storage: "local",
    storageNote,
  };
}

/**
 * Strictly returns ONLY non-PII public report fields.
 * Email, company, role, and spend band are NEVER queried or returned here.
 */
export async function getPublicReportByPublicId(
  publicId: string
): Promise<PublicReportRecord | null> {
  const cleanId = publicId.trim();
  if (!cleanId) return null;

  const supa = getSupabaseConfig();
  if (supa) {
    try {
      const rows = await supabaseRest<
        Array<{
          public_id: string;
          created_at: string;
          payload: {
            workloadLines: WorkloadLineInput[];
            report: AggregateOptimizationReport;
          };
        }>
      >(
        supa,
        `reports?public_id=eq.${encodeURIComponent(cleanId)}&select=public_id,created_at,payload`,
        { method: "GET" }
      );
      const row = rows[0];
      if (row) {
        return {
          publicId: row.public_id,
          createdAt: row.created_at,
          workloadLines: row.payload.workloadLines,
          report: row.payload.report,
        };
      }
    } catch (err) {
      if (!isMissingSupabaseSchemaError(err)) {
        throw err;
      }
    }
  }

  const db = await readLocalDb();
  const rec = db.reports[cleanId];
  if (!rec) return null;
  return {
    publicId: rec.publicId,
    createdAt: rec.createdAt,
    workloadLines: rec.workloadLines,
    report: rec.report,
  };
}

export async function saveLeadRecord(
  reportUuid: string,
  lead: LeadRecordInput
): Promise<{ leadId: string; storage: "supabase" | "local" }> {
  const supa = getSupabaseConfig();
  if (supa) {
    try {
      const inserted = await supabaseRest<Array<{ id: string }>>(
        supa,
        "leads",
        {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            report_id: reportUuid,
            email: lead.email,
            company: lead.company || null,
            role: lead.role || null,
            spend_band: lead.spendBand || null,
            subscribe_price_alerts: lead.subscribePriceAlerts,
          }),
        }
      );
      return { leadId: inserted[0].id, storage: "supabase" };
    } catch (err) {
      if (!isMissingSupabaseSchemaError(err)) {
        throw err;
      }
    }
  }

  const db = await readLocalDb();
  const leadId = crypto.randomUUID();
  db.leads.push({
    id: leadId,
    reportUuid,
    createdAt: new Date().toISOString(),
    ...lead,
  });
  await writeLocalDb(db);
  return { leadId, storage: "local" };
}
