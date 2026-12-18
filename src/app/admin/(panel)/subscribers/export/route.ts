import { asc, eq } from 'drizzle-orm'
import { toCsv } from '@/lib/csv'
import { audit, getSessionUser } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { newsletterSubscribers as subs } from '@/server/db/schema'
import { unsubscribeUrl } from '@/server/services/newsletter'

/** Confirmed subscribers only: pending and unsubscribed addresses must never be exported for sending. */
export async function GET() {
  const user = await getSessionUser()
  if (!user) return new Response('Unauthorized', { status: 401 })
  const db = getDb()
  if (!db) return new Response('Database not configured', { status: 503 })
  const rows = await db.select().from(subs).where(eq(subs.status, 'confirmed')).orderBy(asc(subs.confirmedAt))
  await audit(user.id, 'export', 'subscriber', null, { rows: rows.length })
  return new Response(
    toCsv(
      ['email', 'confirmed_utc', 'source', 'unsubscribe_url'],
      rows.map((s) => [s.email, s.confirmedAt?.toISOString(), s.source, unsubscribeUrl(s.id)]),
    ),
    {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="meronix-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
        'Cache-Control': 'no-store',
      },
    },
  )
}
