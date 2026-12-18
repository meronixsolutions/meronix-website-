import { ogImage, ogSize } from '@/lib/seo/og'
import { getService } from '@/server/repositories/content'

export const alt = 'Meronix service'
export const size = ogSize
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const service = await getService((await params).slug)
  return ogImage({ eyebrow: service ? `Service ${service.index}` : 'Services', title: service?.headline ?? 'Growth marketing and strategy' })
}
