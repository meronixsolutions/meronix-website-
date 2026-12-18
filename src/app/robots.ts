import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  // Keep non-production deployments (previews, staging) out of search results.
  const production = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : siteUrl.startsWith('https://')
  if (!production) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/insights/search', '/brand', '/newsletter'] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
