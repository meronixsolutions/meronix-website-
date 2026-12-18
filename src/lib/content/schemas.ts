import { z } from 'zod'

/**
 * Structured content schemas.
 *
 * These schemas validate content wherever it comes from: the typed seed files
 * in /content, the database (admin edits), and admin form submissions. Public
 * pages only ever receive content that has passed these schemas.
 */

const text = (max: number) => z.string().trim().min(1).max(max)
const slug = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens')

export const slugSchema = slug

export const titledItemSchema = z.object({
  title: text(140),
  body: text(1200),
})
export type TitledItem = z.infer<typeof titledItemSchema>

export const faqSchema = z.object({
  q: text(240),
  a: text(2000),
})
export type Faq = z.infer<typeof faqSchema>

export const seoSchema = z.object({
  title: text(70),
  description: text(170),
})

export const serviceSchema = z.object({
  slug,
  name: text(80),
  shortName: text(40),
  index: z.string().regex(/^\d{2}$/),
  tagline: text(160),
  headline: text(160),
  intro: text(900),
  summary: text(320),
  problem: z.object({
    title: text(160),
    body: text(1400),
    signals: z.array(text(200)).min(1).max(8),
  }),
  approach: z.object({
    title: text(160),
    body: text(1400),
    principles: z.array(titledItemSchema).min(1).max(6),
  }),
  capabilities: z.array(titledItemSchema).min(1).max(12),
  process: z.array(titledItemSchema).min(3).max(8),
  value: z.array(titledItemSchema).min(1).max(6),
  faqs: z.array(faqSchema).min(1).max(10),
  related: z.array(slug).max(4),
  keywords: z.array(text(60)).max(12),
  seo: seoSchema,
})
export type Service = z.infer<typeof serviceSchema>

export const outcomeSchema = z.object({
  label: text(160),
  /** Free text such as "To be confirmed". Numbers only once verified by Meronix and the client. */
  detail: text(600),
  verified: z.boolean(),
})

export const caseStudySchema = z.object({
  slug,
  clientName: text(120),
  industry: text(80),
  isDemo: z.boolean(),
  year: z.string().max(12).optional(),
  services: z.array(slug).max(7),
  summary: text(400),
  overview: text(2000),
  challenge: text(2000),
  initialSituation: text(2000),
  strategicThinking: text(3000),
  execution: text(3000),
  deliverables: z.array(text(200)).max(20),
  outcomes: z.array(outcomeSchema).max(10),
  testimonial: z
    .object({ quote: text(800), name: text(120), role: text(160), approved: z.boolean() })
    .nullable()
    .optional(),
  coverImage: z.string().max(400).nullable().optional(),
  coverAlt: z.string().max(300).nullable().optional(),
  gallery: z
    .array(z.object({ src: z.string().max(400), alt: text(300), caption: z.string().max(300).optional() }))
    .max(24),
  media: z.array(z.object({ kind: z.enum(['video', 'link', 'document']), url: z.url(), title: text(160) })).max(12),
  accent: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  seo: seoSchema,
})
export type CaseStudy = z.infer<typeof caseStudySchema>

export const categorySchema = z.object({
  slug,
  name: text(60),
  description: text(400),
})
export type Category = z.infer<typeof categorySchema>

export const authorSchema = z.object({
  slug,
  name: text(80),
  role: text(120),
  bio: text(600),
})
export type Author = z.infer<typeof authorSchema>

export const articleSchema = z.object({
  slug,
  title: text(160),
  excerpt: text(320),
  body: z.string().min(1).max(60000),
  category: slug,
  tags: z.array(text(40)).max(10),
  author: slug,
  publishedAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }).optional(),
  status: z.enum(['draft', 'published', 'archived']),
  coverImage: z.string().max(400).nullable().optional(),
  coverAlt: z.string().max(300).nullable().optional(),
  seo: seoSchema.partial().optional(),
})
export type Article = z.infer<typeof articleSchema>

export const navItemSchema = z.object({
  label: text(40),
  href: z.string().regex(/^\/[a-z0-9\-/#?=&]*$/i, 'Use an internal path starting with /'),
  visible: z.boolean(),
})
export type NavItem = z.infer<typeof navItemSchema>

const optionalUrl = z.union([z.url(), z.literal('')])

export const siteSettingsSchema = z.object({
  contactEmail: z.union([z.email(), z.literal('')]),
  contactPhone: z.string().max(40),
  whatsappNumber: z.string().max(40),
  responseTimeNote: z.string().max(200),
  officeNote: z.string().max(200),
  social: z.object({
    linkedin: optionalUrl,
    instagram: optionalUrl,
    x: optionalUrl,
    facebook: optionalUrl,
    youtube: optionalUrl,
  }),
  showDemoWork: z.boolean(),
  showPlaceholders: z.boolean(),
  assistantEnabled: z.boolean(),
  announcement: z.object({ enabled: z.boolean(), text: z.string().max(160), href: z.string().max(200) }),
  primaryNav: z.array(navItemSchema).max(10),
  seo: z.object({
    defaultTitle: text(70),
    defaultDescription: text(170),
  }),
})
export type SiteSettings = z.infer<typeof siteSettingsSchema>
