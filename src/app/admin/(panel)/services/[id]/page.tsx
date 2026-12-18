import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/admin/ActionForm'
import { AdminHeader, Field, NoDatabase, SelectFieldA, TextAreaField } from '@/components/admin/ui'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { services } from '@/server/db/schema'
import { updateService } from '../actions'

export const metadata = { title: 'Edit service' }

export default async function EditService(props: PageProps<'/admin/services/[id]'>) {
  const user = await requireAdmin()
  const { id } = await props.params
  const db = getDb()
  if (!db) return <NoDatabase />
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const row = await db.query.services.findFirst({ where: eq(services.id, id) })
  if (!row) notFound()
  const json = JSON.stringify(row.document, null, 2)
  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/admin/services" className="text-fg-muted hover:text-fg">
          ← All services
        </Link>
      </p>
      <AdminHeader
        title={row.name}
        description="Edit the page document below. Text fields have length limits and lists have minimum and maximum sizes; any problem is listed by its path when you save."
        actions={
          <Link href={`/services/${row.slug}`} className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm hover:bg-white/5">
            View live ↗
          </Link>
        }
      />
      {can(user, 'editor') ? (
        <ActionForm action={updateService.bind(null, row.id)} submitLabel="Validate and save">
          <div className="mb-5 flex flex-wrap gap-5">
            <SelectFieldA label="Status" name="status" defaultValue={row.status} className="w-48">
              <option value="published">Published</option>
              <option value="draft">Draft (hidden)</option>
              <option value="archived">Archived (hidden)</option>
            </SelectFieldA>
            <Field label="Order" name="sortOrder" type="number" min={0} max={99} defaultValue={row.sortOrder} className="w-28" />
          </div>
          <TextAreaField label="Page document (JSON)" name="document" defaultValue={json} rows={40} spellCheck={false} className="font-mono [&_textarea]:text-xs [&_textarea]:leading-relaxed" />
        </ActionForm>
      ) : (
        <pre className="overflow-x-auto border border-line p-4 font-mono text-xs">{json}</pre>
      )}
    </div>
  )
}
