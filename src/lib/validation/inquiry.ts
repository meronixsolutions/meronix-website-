import { z } from 'zod'
import { budgetBands } from '@/lib/region/regions'

/**
 * Inquiry validation shared by the browser (React Hook Form) and the server
 * (API routes). The server always re-validates; the client copy only exists
 * to give instant, accessible feedback.
 */

const budgetValues = [...Object.values(budgetBands).flatMap((b) => b.map((x) => x.value)), 'not-sure'] as const
export const timelineValues = ['asap', '1-3-months', '3-6-months', 'exploring'] as const
export const timelineLabels: Record<(typeof timelineValues)[number], string> = {
  asap: 'As soon as possible',
  '1-3-months': 'In the next 1 to 3 months',
  '3-6-months': 'In 3 to 6 months',
  exploring: 'Just exploring for now',
}

const trimmed = (min: number, max: number, msg?: string) =>
  z
    .string()
    .trim()
    .min(min, msg ?? (min <= 1 ? 'This field is required.' : `Please write at least ${min} characters.`))
    .max(max, `Please keep this under ${max} characters.`)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters.`)
    .optional()
    .transform((v) => (v ? v : undefined))

const slugList = z.array(z.string().regex(/^[a-z0-9-]{2,64}$/)).max(12)

export const contactBase = z.object({
  name: trimmed(2, 120, 'Please tell us your name.'),
  email: z.string().trim().toLowerCase().max(254).email('Please enter a valid email address.'),
  company: optionalText(160),
  website: optionalText(300).refine((v) => !v || /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(v), 'Please enter a website address such as example.com.'),
  country: optionalText(80),
  phone: optionalText(40).refine((v) => !v || /^\+?[0-9 ()\-.]{6,25}$/.test(v), 'Please enter a phone number with country code, for example +44 20 7946 0000.'),
  consent: z.literal(true, { error: 'Please confirm that we may use these details to respond to you.' }),
  marketingOptIn: z.boolean().default(false),
})

/** Non-user fields every submission carries for spam checks and attribution. */
export const meta = z.object({
  /** Honeypot. Real people never see or fill it. */
  website_url: z.string().max(500).optional(),
  elapsedMs: z.number().int().nonnegative().max(1000 * 60 * 60 * 24),
  timeZone: z.string().max(64).optional(),
  sourcePath: z.string().max(300).optional(),
  utm: z.record(z.string().max(40), z.string().max(200)).optional(),
  turnstileToken: z.string().max(4096).optional(),
})

export const contactInquiry = contactBase.extend({
  type: z.literal('contact'),
  message: trimmed(10, 5000, 'Please tell us a little more (at least 10 characters).'),
  serviceInterests: slugList.default([]),
})

export const consultationInquiry = contactBase.extend({
  type: z.literal('consultation'),
  serviceInterests: slugList.default([]),
  challenge: trimmed(10, 3000, 'Please describe the challenge in a sentence or two.'),
  budgetRange: z.enum(budgetValues).optional(),
  timeline: z.enum(timelineValues).optional(),
  preferredTime: z
    .object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z.string().regex(/^\d{2}:\d{2}$/),
      timeZone: z.string().min(1).max(64),
    })
    .optional(),
  message: optionalText(3000),
})

export const projectBrief = z.object({
  services: slugList.min(1, 'Choose at least one service.'),
  challenges: z.array(z.string().max(64)).max(12).default([]),
  industry: optionalText(80),
  stage: z.enum(['starting', 'growing', 'established', 'repositioning']).optional(),
  goals: trimmed(10, 3000, 'Please describe what you want to achieve.'),
  markets: z.array(z.enum(['IN', 'US', 'UK', 'EU', 'INTL'])).max(5).default([]),
  existingAssets: z.array(z.string().max(40)).max(12).default([]),
  successMeasures: optionalText(1500),
  budgetRange: z.enum(budgetValues).optional(),
  timeline: z.enum(timelineValues).optional(),
  notes: optionalText(3000),
})
export type ProjectBrief = z.infer<typeof projectBrief>

export const projectInquiry = contactBase.extend({
  type: z.literal('project'),
  brief: projectBrief,
})

export const assessmentInquiry = contactBase.extend({
  type: z.literal('assessment'),
  answers: z.record(z.string().max(64), z.union([z.string().max(200), z.array(z.string().max(64)).max(12)])),
  summary: z.object({
    profile: z.string().max(120),
    priorities: z.array(z.string().max(200)).max(8),
    services: slugList,
  }),
  message: optionalText(2000),
})

export const inquirySchema = z.discriminatedUnion('type', [contactInquiry, consultationInquiry, projectInquiry, assessmentInquiry])
export const inquiryRequest = z.intersection(inquirySchema, meta)
export type InquiryInput = z.infer<typeof inquirySchema>
export type InquiryRequest = z.infer<typeof inquiryRequest>

export const newsletterRequest = z
  .object({
    email: z.string().trim().toLowerCase().max(254).email('Please enter a valid email address.'),
    source: z.string().max(40).optional(),
  })
  .and(meta)

export const analyticsEvent = z.object({
  name: z.string().regex(/^[a-z][a-z0-9_]{1,47}$/),
  path: z.string().max(300).startsWith('/'),
  referrer: z.string().max(500).optional(),
  props: z.record(z.string().max(40), z.union([z.string().max(120), z.number(), z.boolean()])).optional(),
})
