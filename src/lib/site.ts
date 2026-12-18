import { company } from '@content/company'

/**
 * Public site configuration. The canonical origin comes from NEXT_PUBLIC_SITE_URL
 * so metadata, sitemaps and structured data are correct in every environment.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export const site = {
  name: company.name,
  shortName: company.shortName,
  url: siteUrl,
  locale: 'en',
  description:
    'Meronix Solutions is a growth marketing and business strategy consultancy in Pune, India. We think like consultants, carry out the work ourselves and stay accountable for results, for SMEs in India, the US, the UK and Europe.',
  ogImage: '/opengraph-image',
} as const

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//.test(path)) return path
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`
}

export type NavLink = { label: string; href: string; description?: string }

/** Primary navigation defaults. Admin → Settings can reorder or hide items. */
export const primaryNav: NavLink[] = [
  { label: 'Services', href: '/services' },
  { label: 'Approach', href: '/approach' },
  { label: 'Industries', href: '/industries' },
  { label: 'Work', href: '/work' },
  { label: 'Insights', href: '/insights' },
  { label: 'About', href: '/about' },
]

export const toolsNav: NavLink[] = [
  { label: 'Growth assessment', href: '/growth-assessment', description: 'Ten questions, a transparent summary.' },
  { label: 'Start a project', href: '/start-a-project', description: 'Build a project brief step by step.' },
  { label: 'The Ascent', href: '/experience', description: 'Our growth framework as an explorable 3D world.' },
]

export const legalNav: NavLink[] = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Cookies', href: '/cookies' },
]
