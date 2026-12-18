import { asc } from 'drizzle-orm'
import Link from 'next/link'
import { AdminButtonLink, AdminHeader, Badge, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { caseStudies } from '@/server/db/schema'
import { getSiteSettings } from '@/server/repositories/content'

export const metadata = { title: 'Case studies' }

export default async function CaseStudiesPage() {
  const user = await requireAdmin()
  const db = getDb()
  if (!db) return <NoDatabase />
  const [rows, settings] = await Promise.all([db.select().from(caseStudies).orderBy(asc(caseStudies.sortOrder), asc(caseStudies.clientName)), getSiteSettings()])
  return (
    <div className="space-y-8">
      <AdminHeader
        title="Case studies"
        description={
          <>
            Demo projects are {settings.showDemoWork ? 'currently shown' : 'currently hidden'} on /work (Settings → Show demo work). Real work should only be published with the client&apos;s written approval.
          </>
        }
        actions={can(user, 'editor') && <AdminButtonLink href="/admin/case-studies/new">New case study</AdminButtonLink>}
      />
      <Table head={['Client', 'Industry', 'Kind', 'Status', 'Last edited']} empty={rows.length === 0}>
        {rows.map((c) => (
          <tr key={c.id}>
            <td className="px-4 py-3">
              <Link href={`/admin/case-studies/${c.id}`} className="underline-offset-4 hover:underline">
                {c.clientName}
              </Link>
            </td>
            <td className="px-4 py-3 text-fg-muted">{c.industry}</td>
            <td className="px-4 py-3">{c.isDemo ? <Badge tone="warn">demo</Badge> : <Badge>client work</Badge>}</td>
            <td className="px-4 py-3">
              <Badge tone={c.status === 'published' ? 'good' : 'neutral'}>{c.status}</Badge>
            </td>
            <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(c.updatedAt)}</td>
          </tr>
        ))}
      </Table>
    </div>
  )
}
