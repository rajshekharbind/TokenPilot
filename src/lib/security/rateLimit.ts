interface WindowBucket {
  timestamps: number[];
}

const store = new Map<string, WindowBucket>();

export interface RateLimitConfig {
  keyPrefix: string;
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding-window per-IP rate limiter.
 * Prunes expired timestamps on every check so memory stays bounded.
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig,
  nowMs = Date.now()
): RateLimitResult {
  const key = `${config.keyPrefix}:${identifier}`;
  const cutoff = nowMs - config.windowMs;
  const existing = store.get(key)?.timestamps ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= config.maxRequests) {
    const oldest = active[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + config.windowMs - nowMs) / 1000)
    );
    store.set(key, { timestamps: active });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  active.push(nowMs);
  store.set(key, { timestamps: active });

  // Opportunistic cleanup if map grows large
  if (store.size > 5000) {
    for (const [k, bucket] of store.entries()) {
      if (bucket.timestamps.every((ts) => ts <= cutoff)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - active.length),
    retryAfterSeconds: 0,
  };
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function resetRateLimitStoreForTests(): void {
  store.clear();
}
