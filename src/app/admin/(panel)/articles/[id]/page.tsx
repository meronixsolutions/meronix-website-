import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/admin/ActionForm'
import { ArticleFields } from '@/components/admin/ArticleFields'
import { AdminHeader, Card, NoDatabase } from '@/components/admin/ui'
import { editorOptions } from '@/server/admin/options'
import { toIstInput } from '@/server/admin/time'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { articles } from '@/server/db/schema'
import { deleteArticle, updateArticle } from '../actions'

export const metadata = { title: 'Edit article' }

export default async function EditArticle(props: PageProps<'/admin/articles/[id]'>) {
  const user = await requireAdmin()
  const { id } = await props.params
  const { created } = await props.searchParams
  const db = getDb()
  if (!db) return <NoDatabase />
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const [article, options] = await Promise.all([db.query.articles.findFirst({ where: eq(articles.id, id) }), editorOptions(db)])
  if (!article) notFound()
  const live = article.status === 'published' && article.publishedAt && article.publishedAt <= new Date()
  const editor = can(user, 'editor')
  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/admin/articles" className="text-fg-muted hover:text-fg">
          ← All articles
        </Link>
      </p>
      <AdminHeader
        title={article.title}
        description={created ? 'Article created.' : live ? 'Live on the site.' : 'Not visible on the public site.'}
        actions={
          <>
            <Link href={`/admin/articles/${article.id}/preview`} className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm hover:bg-white/5">
              Preview
            </Link>
            {live && (
              <Link href={`/insights/${article.slug}`} className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm hover:bg-white/5">
                View live ↗
              </Link>
            )}
          </>
        }
      />
      {editor ? (
        <ActionForm action={updateArticle.bind(null, article.id)} submitLabel="Save article">
          <ArticleFields d={{ ...article, publishedAt: toIstInput(article.publishedAt) }} {...options} />
        </ActionForm>
      ) : (
        <p className="text-sm text-fg-muted">Your role can view but not edit articles.</p>
      )}
      {editor && (
        <Card title="Delete">
          <ActionForm action={deleteArticle.bind(null, article.id)} submitLabel="Delete article" danger confirm="Delete this article permanently? Consider archiving instead." />
        </Card>
      )}
    </div>
  )
}
