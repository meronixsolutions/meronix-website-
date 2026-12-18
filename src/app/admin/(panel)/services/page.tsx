import { asc } from 'drizzle-orm'
import Link from 'next/link'
import { AdminHeader, Badge, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { services } from '@/server/db/schema'

export const metadata = { title: 'Services' }

export default async function ServicesPage() {
  await requireAdmin()
  const db = getDb()
  if (!db) return <NoDatabase />
  const rows = await db.select().from(services).orderBy(asc(services.sortOrder))
  return (
    <div className="space-y-8">
      <AdminHeader title="Services" description="The seven service pages. Each is one structured document, validated before it is saved, so a page can never be published half-filled." />
      <Table head={['#', 'Service', 'Address', 'Status', 'Last edited']} empty={rows.length === 0}>
        {rows.map((s) => (
          <tr key={s.id}>
            <td className="px-4 py-3 font-mono text-xs text-fg-subtle">{String(s.sortOrder).padStart(2, '0')}</td>
            <td className="px-4 py-3">
              <Link href={`/admin/services/${s.id}`} className="underline-offset-4 hover:underline">
                {s.name}
              </Link>
            </td>
            <td className="px-4 py-3 font-mono text-xs text-fg-muted">/services/{s.slug}</td>
            <td className="px-4 py-3">
              <Badge tone={s.status === 'published' ? 'good' : 'neutral'}>{s.status}</Badge>
            </td>
            <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(s.updatedAt)}</td>
          </tr>
        ))}
      </Table>
    </div>
  )
}
