import 'server-only'
import { sql } from 'drizzle-orm'
import { getDb } from '@/server/db/client'

export type RateLimitResult = { ok: boolean; remaining: number; retryAfterSeconds: number }

const memory = new Map<string, { windowStart: number; count: number }>()

/** In-process fixed window. Used when no database is configured (single instance, development). */
export function memoryRateLimit(key: string, limit: number, windowSeconds: number, now = Date.now()): RateLimitResult {
  const windowMs = windowSeconds * 1000
  const windowStart = Math.floor(now / windowMs) * windowMs
  const entry = memory.get(key)
  const count = entry && entry.windowStart === windowStart ? entry.count + 1 : 1
  memory.set(key, { windowStart, count })
  if (memory.size > 10_000) {
    for (const [k, v] of memory) if (v.windowStart < windowStart) memory.delete(k)
  }
  return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfterSeconds: Math.ceil((windowStart + windowMs - now) / 1000) }
}

export function resetMemoryRateLimits() {
  memory.clear()
}

/**
 * Fixed-window rate limit. With a database the counter is shared by every
 * instance (one atomic upsert); without one it falls back to memory. A
 * database error fails open to the memory limiter rather than blocking people.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  const db = getDb()
  if (!db) return memoryRateLimit(key, limit, windowSeconds)
  const now = Date.now()
  const windowMs = windowSeconds * 1000
  const windowStart = new Date(Math.floor(now / windowMs) * windowMs)
  try {
    const result = await db.execute<{ count: number }>(sql`
      insert into rate_limits (key, window_start, count) values (${key}, ${windowStart.toISOString()}, 1)
      on conflict (key, window_start) do update set count = rate_limits.count + 1
      returning count`)
    const count = Number(result.rows[0]?.count ?? 1)
    return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfterSeconds: Math.ceil((windowStart.getTime() + windowMs - now) / 1000) }
  } catch (err) {
    console.error('[rate-limit] database unavailable, using memory limiter', (err as Error).message)
    return memoryRateLimit(key, limit, windowSeconds)
  }
}
