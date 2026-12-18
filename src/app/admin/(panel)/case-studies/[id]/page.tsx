import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/admin/ActionForm'
import { CaseStudyFields } from '@/components/admin/CaseStudyFields'
import { AdminHeader, Card, NoDatabase } from '@/components/admin/ui'
import { caseStudySchema } from '@/lib/content/schemas'
import { editorOptions } from '@/server/admin/options'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { caseStudies } from '@/server/db/schema'
import { getServices } from '@/server/repositories/content'
import { deleteCaseStudy, updateCaseStudy } from '../actions'

export const metadata = { title: 'Edit case study' }

export default async function EditCaseStudy(props: PageProps<'/admin/case-studies/[id]'>) {
  const user = await requireAdmin()
  const { id } = await props.params
  const db = getDb()
  if (!db) return <NoDatabase />
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const [row, { images }, services] = await Promise.all([db.query.caseStudies.findFirst({ where: eq(caseStudies.id, id) }), editorOptions(db), getServices()])
  if (!row) notFound()
  const parsed = caseStudySchema.safeParse(row.document)
  const editor = can(user, 'editor')
  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/admin/case-studies" className="text-fg-muted hover:text-fg">
          ← All case studies
        </Link>
      </p>
      <AdminHeader
        title={row.clientName}
        description={row.status === 'published' ? 'Published.' : 'Not visible on the public site.'}
        actions={
          row.status === 'published' && (
            <Link href={`/work/${row.slug}`} className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm hover:bg-white/5">
              View live ↗
            </Link>
          )
        }
      />
      {!parsed.success && (
        <p role="alert" className="border border-amber-400/50 bg-amber-400/10 p-3 text-sm">
          The stored document did not pass validation, so it is hidden from the site. Saving this form will repair it.
        </p>
      )}
      {editor ? (
        <ActionForm action={updateCaseStudy.bind(null, row.id)} submitLabel="Save case study">
          <CaseStudyFields c={parsed.success ? parsed.data : undefined} status={row.status} sortOrder={row.sortOrder} services={services} images={images} />
        </ActionForm>
      ) : (
        <p className="text-sm text-fg-muted">Your role can view but not edit case studies.</p>
      )}
      {editor && (
        <Card title="Delete">
          <ActionForm action={deleteCaseStudy.bind(null, row.id)} submitLabel="Delete case study" danger confirm="Delete this case study permanently?" />
        </Card>
      )}
    </div>
  )
}
