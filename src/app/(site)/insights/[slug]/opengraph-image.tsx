import { ogImage, ogSize } from '@/lib/seo/og'
import { getArticle } from '@/server/repositories/content'

export const alt = 'Meronix Insights article'
export const size = ogSize
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug)
  return ogImage({ eyebrow: article ? `Insights · ${article.categoryName}` : 'Insights', title: article?.title ?? 'Meronix Insights' })
}
