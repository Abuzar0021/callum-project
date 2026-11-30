type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5_000;
let lastSweepAt = 0;

function sweepExpired(now: number) {
  // Avoid scanning on every request; sweep at most every 30s.
  if (now - lastSweepAt < 30_000 && buckets.size < MAX_BUCKETS) return;
  lastSweepAt = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  // Hard cap: drop oldest-ish entries if still oversized after expiry sweep.
  if (buckets.size > MAX_BUCKETS) {
    const overflow = buckets.size - MAX_BUCKETS;
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

/**
 * Simple in-memory rate limiter for single-node MVP deploys.
 * Not durable across replicas. Documented as a starter control only.
 */
export function rateLimit(opts: {
  key: string;
  limit: number;
  windowMs: number;
}): { ok: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  sweepExpired(now);
  const existing = buckets.get(opts.key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(opts.key, { count: 1, resetAt: now + opts.windowMs });
    return { ok: true, remaining: opts.limit - 1, retryAfterSec: 0 };
  }
  if (existing.count >= opts.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return {
    ok: true,
    remaining: Math.max(0, opts.limit - existing.count),
    retryAfterSec: 0,
  };
}

/**
 * Client IP for rate limiting.
 * Only trust X-Forwarded-For / X-Real-IP when TRUST_PROXY=1 (ingress overwrites them).
 * Direct Compose exposure must not let callers mint fresh buckets via spoofed headers.
 */
export function clientIp(request: Request) {
  const trustProxy = process.env.TRUST_PROXY === "1";
  if (trustProxy) {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
    return request.headers.get("x-real-ip") || "unknown";
  }
  return "direct";
}
