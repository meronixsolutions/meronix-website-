import { sql } from 'drizzle-orm'
import { getDb } from '@/server/db/client'

export const dynamic = 'force-dynamic'

/** Liveness and dependency check for uptime monitors. Reveals no configuration values. */
export async function GET() {
  const db = getDb()
  let database: 'ok' | 'error' | 'not-configured' = 'not-configured'
  if (db) {
    try {
      await db.execute(sql`select 1`)
      database = 'ok'
    } catch {
      database = 'error'
    }
  }
  const ok = database !== 'error'
  return Response.json({ status: ok ? 'ok' : 'degraded', database, time: new Date().toISOString() }, { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } })
}
