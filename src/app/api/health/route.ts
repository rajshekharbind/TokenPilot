import { NextResponse } from "next/server";
import { getSpendStatus } from "@/lib/security/spendCap";

export async function GET() {
  const spend = getSpendStatus();
  return NextResponse.json({
    ok: true,
    aiIntakeConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    supabaseConfigured: Boolean(
      process.env.SUPABASE_URL?.trim() &&
        process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
    ),
    resendConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    dailyLlmSpendCapUsd: spend.capUsd,
    dailyLlmSpendCapReached: spend.capReached,
  });
}
