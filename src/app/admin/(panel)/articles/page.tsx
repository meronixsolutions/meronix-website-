import { desc, eq } from 'drizzle-orm'
import Link from 'next/link'
import { AdminButtonLink, AdminHeader, Badge, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { articles, categories } from '@/server/db/schema'

export const metadata = { title: 'Articles' }

export default async function ArticlesPage() {
  const user = await requireAdmin()
  const db = getDb()
  if (!db) return <NoDatabase />
  const rows = await db
    .select({ id: articles.id, title: articles.title, slug: articles.slug, status: articles.status, publishedAt: articles.publishedAt, updatedAt: articles.updatedAt, category: categories.name })
    .from(articles)
    .innerJoin(categories, eq(categories.id, articles.categoryId))
    .orderBy(desc(articles.updatedAt))
  const now = new Date()
  return (
    <div className="space-y-8">
      <AdminHeader title="Articles" description="Insights articles. Published articles appear on /insights, in search, the RSS feed and the sitemap." actions={can(user, 'editor') && <AdminButtonLink href="/admin/articles/new">New article</AdminButtonLink>} />
      <Table head={['Title', 'Category', 'Status', 'Publish date', 'Last edited']} empty={rows.length === 0}>
        {rows.map((a) => {
          const scheduled = a.status === 'published' && a.publishedAt && a.publishedAt > now
          return (
            <tr key={a.id}>
              <td className="px-4 py-3">
                <Link href={`/admin/articles/${a.id}`} className="underline-offset-4 hover:underline">
                  {a.title}
                </Link>
                <span className="block font-mono text-[0.65rem] text-fg-subtle">/insights/{a.slug}</span>
              </td>
              <td className="px-4 py-3 text-fg-muted">{a.category}</td>
              <td className="px-4 py-3">
                <Badge tone={scheduled ? 'warn' : a.status === 'published' ? 'good' : 'neutral'}>{scheduled ? 'scheduled' : a.status}</Badge>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(a.publishedAt)}</td>
              <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(a.updatedAt)}</td>
            </tr>
          )
        })}
      </Table>
    </div>
  )
}
