import type Database from "better-sqlite3";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  db: Database.Database,
  key: string,
  maxRequests: number,
  windowSeconds: number
): RateLimitResult {
  const now = Math.floor(Date.now() / 1000);
  const windowStart = now - windowSeconds;

  db.prepare("DELETE FROM rate_limits WHERE reset_at <= ?").run(now);

  const row = db
    .prepare("SELECT count, reset_at FROM rate_limits WHERE key = ?")
    .get(key) as { count: number; reset_at: number } | undefined;

  if (!row || row.reset_at <= windowStart) {
    const resetAt = now + windowSeconds;
    db.prepare(
      "INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at"
    ).run(key, resetAt);
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  if (row.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, row.reset_at - now),
    };
  }

  db.prepare("UPDATE rate_limits SET count = count + 1 WHERE key = ?").run(key);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - (row.count + 1)),
    retryAfterSeconds: 0,
  };
}

export function clearRateLimit(db: Database.Database, key: string): void {
  db.prepare("DELETE FROM rate_limits WHERE key = ?").run(key);
}
