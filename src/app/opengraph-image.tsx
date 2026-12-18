import { ogImage, ogSize } from '@/lib/seo/og'

export const alt = 'Meronix Solutions: growth marketing and business strategy consultancy, Pune'
export const size = ogSize
export const contentType = 'image/png'

export default function Image() {
  return ogImage({ eyebrow: 'Growth consultancy', title: 'Your business. Our expertise. Shared growth.' })
}
