import 'server-only'
import { randomInt } from 'node:crypto'
import { env } from '@/lib/env'
import { convertWallTime, MERONIX_TIME_ZONE } from '@/lib/region/regions'
import { absoluteUrl } from '@/lib/site'
import { timelineLabels, type InquiryInput } from '@/lib/validation/inquiry'
import { getDb } from '@/server/db/client'
import { inquiries, type InquiryPayload, type NewInquiry } from '@/server/db/schema'
import { emailConfigured, sendEmail } from '@/server/email/send'
import { inquiryConfirmation, inquiryNotification } from '@/server/email/templates'
import { getServices, getSiteSettings } from '@/server/repositories/content'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Human-friendly reference, e.g. MX-261218-7KQ4. Not a secret and not guessable in bulk. */
export function makeReference(now = new Date()): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '')
  let suffix = ''
  for (let i = 0; i < 4; i++) suffix += ALPHABET[randomInt(ALPHABET.length)]
  return `MX-${d}-${suffix}`
}

export const typeLabels: Record<InquiryInput['type'], string> = {
  contact: 'Message',
  consultation: 'Consultation request',
  project: 'Project brief',
  assessment: 'Growth assessment',
}

export class InquiryUnavailableError extends Error {}

type Context = { ipHash: string | null; userAgent: string | null; referrerHost: string | null; sourcePath?: string; utm?: Record<string, string>; timeZone?: string; spam: boolean }

/** Converts a visitor's preferred slot to Pune time so the team sees both. */
export function preferredSlot(p: { date: string; time: string; timeZone: string } | undefined) {
  if (!p) return undefined
  const ist = convertWallTime(p.date, p.time, p.timeZone, MERONIX_TIME_ZONE)
  return { localTime: `${p.date} ${p.time}`, timeZone: p.timeZone, istTime: ist ? `${ist.date} ${ist.time}` : 'unknown' }
}

export function toRecord(input: InquiryInput, ctx: Context, reference: string): NewInquiry {
  const payload: InquiryPayload = {}
  let challenge: string | undefined
  let message: string | undefined
  let budgetRange: string | undefined
  let timeline: string | undefined
  let serviceInterests: string[] = []

  switch (input.type) {
    case 'contact':
      message = input.message
      serviceInterests = input.serviceInterests
      break
    case 'consultation':
      challenge = input.challenge
      message = input.message
      budgetRange = input.budgetRange
      timeline = input.timeline
      serviceInterests = input.serviceInterests
      payload.preferredTime = preferredSlot(input.preferredTime)
      break
    case 'project':
      challenge = input.brief.goals
      message = input.brief.notes
      budgetRange = input.brief.budgetRange
      timeline = input.brief.timeline
      serviceInterests = input.brief.services
      payload.brief = input.brief
      break
    case 'assessment':
      message = input.message
      serviceInterests = input.summary.services
      payload.assessment = { answers: input.answers, summary: input.summary }
      break
  }

  return {
    reference,
    type: input.type,
    status: ctx.spam ? 'spam' : 'new',
    name: input.name,
    email: input.email,
    company: input.company,
    website: input.website,
    country: input.country,
    phone: input.phone,
    serviceInterests,
    challenge,
    message,
    budgetRange,
    timeline,
    timeZone: ctx.timeZone,
    payload,
    consent: input.consent,
    marketingOptIn: input.marketingOptIn,
    sourcePath: ctx.sourcePath,
    referrerHost: ctx.referrerHost,
    utm: ctx.utm,
    ipHash: ctx.ipHash,
    userAgent: ctx.userAgent,
  }
}

async function summaryRows(record: NewInquiry): Promise<[string, string | undefined | null][]> {
  const services = await getServices()
  const names = (record.serviceInterests ?? []).map((s) => services.find((x) => x.slug === s)?.name ?? s).join(', ')
  const slot = record.payload?.preferredTime
  return [
    ['Name', record.name],
    ['Email', record.email],
    ['Company', record.company],
    ['Website', record.website],
    ['Country', record.country],
    ['Phone', record.phone],
    ['Services', names || undefined],
    ['Challenge', record.challenge],
    ['Message', record.message],
    ['Budget', record.budgetRange],
    ['Timeline', record.timeline ? (timelineLabels[record.timeline as keyof typeof timelineLabels] ?? record.timeline) : undefined],
    ['Preferred time', slot ? `${slot.localTime} (${slot.timeZone}) = ${slot.istTime} IST` : undefined],
    ['Visitor time zone', record.timeZone],
    ['Submitted from', record.sourcePath],
  ]
}

/**
 * Records an inquiry and notifies the team.
 *
 * - With a database, the inquiry is stored first, so it is never lost even if email fails.
 * - Without a database, email is the only channel; if that is not configured
 *   either (production), the request fails honestly rather than pretending.
 * - Spam is stored (for review) but triggers no emails.
 */
export async function submitInquiry(input: InquiryInput, ctx: Context): Promise<{ reference: string }> {
  const db = getDb()
  const e = env()
  const settings = await getSiteSettings()
  const notifyTo = e.INQUIRY_NOTIFICATION_EMAIL || settings.contactEmail || ''
  const canEmailTeam = emailConfigured() && Boolean(notifyTo)

  if (!db && !canEmailTeam && e.NODE_ENV === 'production') {
    throw new InquiryUnavailableError('No inquiry destination is configured.')
  }

  const reference = makeReference()
  const record = toRecord(input, ctx, reference)
  let storedId: string | null = null

  if (db) {
    const [row] = await db.insert(inquiries).values(record).returning({ id: inquiries.id })
    storedId = row?.id ?? null
  }

  if (ctx.spam) return { reference }

  const rows = await summaryRows(record)
  const notification = inquiryNotification({
    reference,
    typeLabel: typeLabels[input.type],
    rows,
    adminUrl: storedId ? absoluteUrl(`/admin/inquiries/${storedId}`) : undefined,
  })
  const team = await sendEmail({ to: notifyTo || 'team@localhost', ...notification, replyTo: input.email })
  if (!db && !team.delivered && e.NODE_ENV === 'production') {
    throw new InquiryUnavailableError('The inquiry could not be delivered.')
  }

  if (e.SEND_CONFIRMATION_EMAILS === 'true' && emailConfigured()) {
    const confirmation = inquiryConfirmation({ name: input.name, reference, summary: rows.filter(([k]) => ['Services', 'Challenge', 'Message', 'Preferred time'].includes(k)) })
    await sendEmail({ to: input.email, ...confirmation })
  }

  return { reference }
}
