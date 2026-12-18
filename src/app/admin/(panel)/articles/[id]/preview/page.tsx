import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleBody } from '@/components/insights/ArticleBody'
import { NoDatabase } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { articles } from '@/server/db/schema'

export const metadata = { title: 'Preview' }

/** Renders the saved body exactly as the public article page does, including drafts. */
export default async function PreviewArticle(props: PageProps<'/admin/articles/[id]/preview'>) {
  await requireAdmin()
  const { id } = await props.params
  const db = getDb()
  if (!db) return <NoDatabase />
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const article = await db.query.articles.findFirst({ where: eq(articles.id, id) })
  if (!article) notFound()
  return (
    <article className="mx-auto max-w-3xl">
      <p className="mb-8 border border-amber-400/50 bg-amber-400/10 p-3 text-sm">
        Preview of the last saved version ({article.status}).{' '}
        <Link href={`/admin/articles/${article.id}`} className="underline underline-offset-4">
          Back to the editor
        </Link>
      </p>
      <h1 className="text-display-md font-display">{article.title}</h1>
      <p className="text-lead mt-6 text-fg-muted">{article.excerpt}</p>
      <div className="mt-12">
        <ArticleBody markdown={article.body} />
      </div>
    </article>
  )
}
