export const DAILY_LLM_SPEND_CAP_USD = 5.0;

/**
 * Conservative worst-case cost reserved BEFORE calling Gemini API for a single intake request.
 * At ~1,500 input tokens + ~1,000 output tokens on Gemini Flash, real cost is ~$0.0049,
 * so $0.01/request ensures we can never exceed $5.00/day even under concurrent bursts.
 */
export const MAX_COST_PER_INTAKE_CALL_USD = 0.01;

interface DailyLedger {
  dateKey: string;
  reservedUsd: number;
  actualUsd: number;
  callsCount: number;
}

let ledger: DailyLedger = {
  dateKey: getUtcDateKey(),
  reservedUsd: 0,
  actualUsd: 0,
  callsCount: 0,
};

function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function rollDayIfNeeded(now = new Date()): void {
  const today = getUtcDateKey(now);
  if (ledger.dateKey !== today) {
    ledger = {
      dateKey: today,
      reservedUsd: 0,
      actualUsd: 0,
      callsCount: 0,
    };
  }
}

export function tryReserveDailySpend(
  estimatedMaxUsd = MAX_COST_PER_INTAKE_CALL_USD,
  now = new Date()
): { allowed: boolean; remainingUsd: number; spentUsd: number } {
  rollDayIfNeeded(now);
  if (ledger.reservedUsd + estimatedMaxUsd > DAILY_LLM_SPEND_CAP_USD) {
    return {
      allowed: false,
      remainingUsd: Math.max(0, DAILY_LLM_SPEND_CAP_USD - ledger.reservedUsd),
      spentUsd: ledger.reservedUsd,
    };
  }
  ledger.reservedUsd += estimatedMaxUsd;
  ledger.callsCount += 1;
  return {
    allowed: true,
    remainingUsd: Math.max(0, DAILY_LLM_SPEND_CAP_USD - ledger.reservedUsd),
    spentUsd: ledger.reservedUsd,
  };
}

export function recordActualSpend(
  reservedUsd: number,
  inputTokens: number,
  outputTokens: number
): void {
  rollDayIfNeeded();
  // Gemini 3.8 Flash rate ($0.75/1M in, $3.75/1M out) — fallback upper bound
  const actualCost =
    (inputTokens * 0.75) / 1_000_000 + (outputTokens * 3.75) / 1_000_000;
  ledger.actualUsd += actualCost;
  // Reconcile reservation with actual cost (never negative)
  ledger.reservedUsd = Math.max(0, ledger.reservedUsd - reservedUsd + actualCost);
}

export function getSpendStatus() {
  rollDayIfNeeded();
  return {
    dateKey: ledger.dateKey,
    capUsd: DAILY_LLM_SPEND_CAP_USD,
    reservedUsd: Math.round(ledger.reservedUsd * 10000) / 10000,
    actualUsd: Math.round(ledger.actualUsd * 10000) / 10000,
    callsCount: ledger.callsCount,
    capReached:
      ledger.reservedUsd + MAX_COST_PER_INTAKE_CALL_USD > DAILY_LLM_SPEND_CAP_USD,
  };
}

export function resetSpendCapForTests(): void {
  ledger = {
    dateKey: getUtcDateKey(),
    reservedUsd: 0,
    actualUsd: 0,
    callsCount: 0,
  };
}
