import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'
import { getArticles, getCaseStudies, getServices } from '@/server/repositories/content'

export const revalidate = 3600

/** Public, indexable pages only. Demo case studies, search results, the brand page and the admin are left out on purpose. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, articles, studies] = await Promise.all([getServices(), getArticles(), getCaseStudies()])
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'monthly', lastModified?: string) => ({
    url: `${siteUrl}${path}`,
    priority,
    changeFrequency,
    ...(lastModified ? { lastModified } : {}),
  })
  return [
    page('/', 1, 'weekly'),
    page('/about', 0.8),
    page('/services', 0.9),
    ...services.map((s) => page(`/services/${s.slug}`, 0.9)),
    page('/approach', 0.7),
    page('/industries', 0.7),
    page('/work', 0.6),
    ...studies.filter((c) => !c.isDemo).map((c) => page(`/work/${c.slug}`, 0.6)),
    page('/insights', 0.8, 'weekly', articles[0]?.publishedAt),
    ...articles.map((a) => page(`/insights/${a.slug}`, 0.6, 'yearly', a.updatedAt ?? a.publishedAt)),
    page('/growth-assessment', 0.6),
    page('/start-a-project', 0.7),
    page('/contact', 0.7),
    page('/experience', 0.4),
    page('/privacy', 0.2, 'yearly'),
    page('/cookies', 0.2, 'yearly'),
    page('/terms', 0.2, 'yearly'),
  ]
}
