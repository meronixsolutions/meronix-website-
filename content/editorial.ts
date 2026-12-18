import type { Author, Category } from '@/lib/content/schemas'

export const categories: Category[] = [
  { slug: 'marketing-strategy', name: 'Marketing Strategy', description: 'Planning marketing that connects to how a business actually grows.' },
  { slug: 'business-growth', name: 'Business Growth', description: 'Thinking beyond marketing about what holds growth back.' },
  { slug: 'branding', name: 'Branding', description: 'Positioning, identity and building brands people remember.' },
  { slug: 'performance-marketing', name: 'Performance Marketing', description: 'Paid media, measurement and optimisation.' },
  { slug: 'lead-generation', name: 'Lead Generation', description: 'Building predictable B2B pipeline.' },
  { slug: 'digital-presence', name: 'Digital Presence', description: 'Websites, social media and being found online.' },
  { slug: 'business-development', name: 'Business Development', description: 'Partnerships, sales and new markets.' },
  { slug: 'market-research', name: 'Market Research', description: 'Understanding customers, competitors and markets.' },
]

/**
 * Authors. Individual author profiles should only be added with each person's
 * approval. Until then, articles are attributed to the editorial team.
 */
export const authors: Author[] = [
  {
    slug: 'meronix-editorial',
    name: 'Meronix Editorial Team',
    role: 'Strategy and growth team, Meronix Solutions',
    bio: 'Perspectives from the strategists, marketers and creatives at Meronix Solutions, a growth marketing and business strategy consultancy headquartered in Pune, India.',
  },
]
