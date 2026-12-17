import { NextRequest, NextResponse } from "next/server";
import { createOrReusePublicReport } from "@/lib/db/reports";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import { SaveReportRequestSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const limit = checkRateLimit(ip, {
    keyPrefix: "reports_create",
    maxRequests: 25,
    windowMs: 60 * 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reports created from this IP. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = SaveReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid workload lines payload.",
      },
      { status: 400 }
    );
  }

  try {
    const { publicReport, storage, storageNote } =
      await createOrReusePublicReport(parsed.data.workloadLines);
    const origin =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      req.nextUrl.origin;

    return NextResponse.json({
      publicId: publicReport.publicId,
      shareUrl: `${origin}/report/${publicReport.publicId}`,
      report: publicReport.report,
      storage,
      storageNote,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to persist report.",
      },
      { status: 500 }
    );
  }
}
