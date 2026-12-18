import { absoluteUrl } from '@/lib/site'
import { escapeHtml } from '@/lib/utils'
import { getArticles } from '@/server/repositories/content'

export const revalidate = 3600

export async function GET() {
  const articles = await getArticles()
  const items = articles
    .slice(0, 30)
    .map(
      (a) => `    <item>
      <title>${escapeHtml(a.title)}</title>
      <link>${absoluteUrl(`/insights/${a.slug}`)}</link>
      <guid isPermaLink="true">${absoluteUrl(`/insights/${a.slug}`)}</guid>
      <description>${escapeHtml(a.excerpt)}</description>
      <category>${escapeHtml(a.categoryName)}</category>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Meronix Solutions: Insights</title>
    <link>${absoluteUrl('/insights')}</link>
    <atom:link href="${absoluteUrl('/insights/rss.xml')}" rel="self" type="application/rss+xml" />
    <description>Practical thinking on marketing strategy, branding and business growth.</description>
    <language>en</language>
${items}
  </channel>
</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
