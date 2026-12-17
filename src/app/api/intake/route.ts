import { NextRequest, NextResponse } from "next/server";
import { extractWorkloadWithGemini } from "@/lib/intake/geminiIntake";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import {
  MAX_COST_PER_INTAKE_CALL_USD,
  getSpendStatus,
  recordActualSpend,
  tryReserveDailySpend,
} from "@/lib/security/spendCap";
import { IntakeRequestSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);

  // Per-IP burst & hourly rate limits
  const burstLimit = checkRateLimit(ip, {
    keyPrefix: "intake_min",
    maxRequests: 4,
    windowMs: 60 * 1000,
  });
  if (!burstLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many intake requests. Please wait ${burstLimit.retryAfterSeconds}s or use the manual workload editor below.`,
        fallbackToManual: true,
        code: "RATE_LIMIT_MINUTE",
      },
      {
        status: 429,
        headers: { "Retry-After": String(burstLimit.retryAfterSeconds) },
      }
    );
  }

  const hourlyLimit = checkRateLimit(ip, {
    keyPrefix: "intake_hour",
    maxRequests: 12,
    windowMs: 60 * 60 * 1000,
  });
  if (!hourlyLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Hourly AI intake limit reached for your IP. You can continue immediately using the manual workload builder.",
        fallbackToManual: true,
        code: "RATE_LIMIT_HOUR",
      },
      {
        status: 429,
        headers: { "Retry-After": String(hourlyLimit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        error: "Invalid JSON request body.",
        fallbackToManual: true,
        code: "BAD_REQUEST",
      },
      { status: 400 }
    );
  }

  const parsed = IntakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid workload description.",
        fallbackToManual: false,
        code: "VALIDATION_ERROR",
      },
      { status: 400 }
    );
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "AI intake is currently offline (no Gemini API key configured on server). Use the manual workload form or CSV import below — all calculations work identically without AI.",
        fallbackToManual: true,
        code: "LLM_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  // Hard $5.00/day spend cap guard BEFORE issuing outbound LLM call
  const budget = tryReserveDailySpend(MAX_COST_PER_INTAKE_CALL_USD);
  if (!budget.allowed) {
    return NextResponse.json(
      {
        error:
          "TokenPilot's $5.00/day AI intake safety cap has been reached for today. Please use the manual workload builder or CSV import — your cost analysis works 100% deterministically without AI.",
        fallbackToManual: true,
        code: "DAILY_SPEND_CAP_REACHED",
        spendStatus: getSpendStatus(),
      },
      { status: 429 }
    );
  }

  try {
    const extraction = await extractWorkloadWithGemini(parsed.data.description);
    recordActualSpend(
      MAX_COST_PER_INTAKE_CALL_USD,
      extraction.inputTokensUsed,
      extraction.outputTokensUsed
    );

    return NextResponse.json({
      lines: extraction.lines,
      flaggedMissing: extraction.flaggedMissing,
      meta: {
        modelUsed: extraction.modelUsed,
        remainingRequestsThisHour: hourlyLimit.remaining,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unexpected error during AI intake extraction.";

    return NextResponse.json(
      {
        error: `AI extraction could not complete (${message}). Switched to manual workload mode so you can enter or adjust fields directly.`,
        fallbackToManual: true,
        code: "LLM_EXTRACTION_FAILED",
      },
      { status: 502 }
    );
  }
}
