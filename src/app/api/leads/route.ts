import { NextRequest, NextResponse } from "next/server";
import { createOrReusePublicReport, saveLeadRecord } from "@/lib/db/reports";
import { sendReportEmail } from "@/lib/email/resend";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import { LeadCaptureRequestSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);

  const limit = checkRateLimit(ip, {
    keyPrefix: "leads_submit",
    maxRequests: 15,
    windowMs: 60 * 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached for lead submissions. Please retry in ${limit.retryAfterSeconds}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = LeadCaptureRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid form input." },
      { status: 400 }
    );
  }

  try {
    const { reportUuid, publicReport, storage, storageNote } =
      await createOrReusePublicReport(
        parsed.data.workloadLines,
        parsed.data.publicId
      );

    await saveLeadRecord(reportUuid, {
      publicId: publicReport.publicId,
      email: parsed.data.email,
      company: parsed.data.company || undefined,
      role: parsed.data.role || undefined,
      spendBand: parsed.data.spendBand || undefined,
      subscribePriceAlerts: parsed.data.subscribePriceAlerts,
    });

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      req.nextUrl.origin;
    const shareUrl = `${origin}/report/${publicReport.publicId}`;

    const emailResult = await sendReportEmail({
      to: parsed.data.email,
      reportUrl: shareUrl,
      report: publicReport.report,
    });

    return NextResponse.json({
      publicId: publicReport.publicId,
      shareUrl,
      emailSent: emailResult.sent,
      emailReason: emailResult.reason,
      storage,
      storageNote,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not save your report right now.",
      },
      { status: 500 }
    );
  }
}
