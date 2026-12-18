import Link from 'next/link'
import { ActionForm } from '@/components/admin/ActionForm'
import { CaseStudyFields } from '@/components/admin/CaseStudyFields'
import { AdminHeader, NoDatabase } from '@/components/admin/ui'
import { editorOptions } from '@/server/admin/options'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { getServices } from '@/server/repositories/content'
import { createCaseStudy } from '../actions'

export const metadata = { title: 'New case study' }

export default async function NewCaseStudy() {
  await requireAdmin('editor')
  const db = getDb()
  if (!db) return <NoDatabase />
  const [{ images }, services] = await Promise.all([editorOptions(db), getServices()])
  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/admin/case-studies" className="text-fg-muted hover:text-fg">
          ← All case studies
        </Link>
      </p>
      <AdminHeader title="New case study" />
      <ActionForm action={createCaseStudy} submitLabel="Create case study">
        <CaseStudyFields services={services} images={images} />
      </ActionForm>
    </div>
  )
}
