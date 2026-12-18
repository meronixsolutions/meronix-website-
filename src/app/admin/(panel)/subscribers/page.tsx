import { count, desc } from 'drizzle-orm'
import { AdminHeader, Badge, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { newsletterSubscribers as subs } from '@/server/db/schema'

export const metadata = { title: 'Subscribers' }

export default async function SubscribersPage() {
  await requireAdmin()
  const db = getDb()
  if (!db) return <NoDatabase />
  const [rows, totals] = await Promise.all([
    db.select().from(subs).orderBy(desc(subs.createdAt)).limit(500),
    db.select({ status: subs.status, n: count() }).from(subs).groupBy(subs.status),
  ])
  const total = (s: string) => totals.find((t) => t.status === s)?.n ?? 0
  return (
    <div className="space-y-8">
      <AdminHeader
        title="Newsletter subscribers"
        description={`${total('confirmed')} confirmed · ${total('pending')} awaiting confirmation · ${total('unsubscribed')} unsubscribed. Only confirmed addresses (double opt-in) may be emailed; the export includes each person's unsubscribe link, which every issue must carry.`}
        actions={
          <a href="/admin/subscribers/export" className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm hover:bg-white/5">
            Export confirmed (CSV)
          </a>
        }
      />
      <Table head={['Email', 'Status', 'Source', 'Signed up', 'Confirmed']} empty={rows.length === 0}>
        {rows.map((s) => (
          <tr key={s.id}>
            <td className="px-4 py-3">{s.email}</td>
            <td className="px-4 py-3">
              <Badge tone={s.status === 'confirmed' ? 'good' : 'neutral'}>{s.status}</Badge>
            </td>
            <td className="px-4 py-3 font-mono text-xs text-fg-muted">{s.source ?? '–'}</td>
            <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(s.createdAt)}</td>
            <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(s.confirmedAt)}</td>
          </tr>
        ))}
      </Table>
    </div>
  )
}
