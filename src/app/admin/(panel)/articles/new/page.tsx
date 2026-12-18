import Link from 'next/link'
import { ActionForm } from '@/components/admin/ActionForm'
import { ArticleFields } from '@/components/admin/ArticleFields'
import { AdminHeader, NoDatabase } from '@/components/admin/ui'
import { editorOptions } from '@/server/admin/options'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { createArticle } from '../actions'

export const metadata = { title: 'New article' }

export default async function NewArticle() {
  await requireAdmin('editor')
  const db = getDb()
  if (!db) return <NoDatabase />
  const options = await editorOptions(db)
  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/admin/articles" className="text-fg-muted hover:text-fg">
          ← All articles
        </Link>
      </p>
      <AdminHeader title="New article" description="Saved as a draft unless you choose Published." />
      <ActionForm action={createArticle} submitLabel="Create article">
        <ArticleFields {...options} />
      </ActionForm>
    </div>
  )
}
