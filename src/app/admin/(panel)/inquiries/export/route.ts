import { desc } from 'drizzle-orm'
import { audit, getSessionUser } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { inquiries } from '@/server/db/schema'
import { toCsv } from '@/lib/csv'
import { inquiryWhere } from '../query'

export async function GET(req: Request) {
  const user = await getSessionUser()
  if (!user) return new Response('Unauthorized', { status: 401 })
  const db = getDb()
  if (!db) return new Response('Database not configured', { status: 503 })
  const sp = new URL(req.url).searchParams
  const rows = await db
    .select()
    .from(inquiries)
    .where(inquiryWhere({ status: sp.get('status') ?? undefined, type: sp.get('type') ?? undefined, q: sp.get('q') ?? undefined }))
    .orderBy(desc(inquiries.createdAt))
    .limit(10_000)
  await audit(user.id, 'export', 'inquiry', null, { rows: rows.length })
  const csv = toCsv(
    ['reference', 'received_utc', 'type', 'status', 'name', 'email', 'company', 'website', 'country', 'phone', 'services', 'challenge', 'message', 'budget', 'timeline', 'time_zone', 'marketing_opt_in', 'source_path'],
    rows.map((i) => [i.reference, i.createdAt.toISOString(), i.type, i.status, i.name, i.email, i.company, i.website, i.country, i.phone, i.serviceInterests.join('; '), i.challenge, i.message, i.budgetRange, i.timeline, i.timeZone, i.marketingOptIn, i.sourcePath]),
  )
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="meronix-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
