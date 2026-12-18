import { eq } from 'drizzle-orm'
import { afterAll, describe, expect, it } from 'vitest'
import { getDb } from '@/server/db/client'
import { inquiries, newsletterSubscribers, siteSettings } from '@/server/db/schema'
import { getCaseStudies, getSiteSettings } from '@/server/repositories/content'
import { rateLimit } from '@/server/security/rate-limit'
import { submitInquiry } from '@/server/services/inquiries'
import { confirmSubscription, requestSubscription, unsubscribe, unsubscribeSignature, hashToken } from '@/server/services/newsletter'

const db = getDb()!
const ctx = { ipHash: 'h', userAgent: 'vitest', referrerHost: null, sourcePath: '/contact', spam: false }

afterAll(async () => {
  await globalThis.__meronixPool?.end()
})

describe('inquiries', () => {
  it('stores a consultation with its preferred slot converted to Pune time', async () => {
    const { reference } = await submitInquiry(
      { type: 'consultation', name: 'Test Person', email: 'person@example.test', consent: true, marketingOptIn: false, serviceInterests: ['branding'], preferredTime: { date: '2026-12-21', time: '09:30', timeZone: 'America/New_York' } } as never,
      ctx,
    )
    const row = await db.query.inquiries.findFirst({ where: eq(inquiries.reference, reference) })
    expect(row?.status).toBe('new')
    expect(row?.payload.preferredTime?.istTime).toBe('2026-12-21 20:00')
  })

  it('stores spam as spam so it never reaches the pipeline', async () => {
    const { reference } = await submitInquiry({ type: 'contact', name: 'Bot', email: 'bot@example.test', consent: true, marketingOptIn: false, message: 'Buy now buy now buy now' } as never, { ...ctx, spam: true })
    const row = await db.query.inquiries.findFirst({ where: eq(inquiries.reference, reference) })
    expect(row?.status).toBe('spam')
  })
})

describe('database rate limiting', () => {
  it('counts across calls in the same window', async () => {
    const key = `it:${Date.now()}`
    expect((await rateLimit(key, 2, 60)).ok).toBe(true)
    expect((await rateLimit(key, 2, 60)).ok).toBe(true)
    expect((await rateLimit(key, 2, 60)).ok).toBe(false)
  })
})

describe('newsletter double opt-in', () => {
  it('goes pending → confirmed → unsubscribed, and rejects forged links', async () => {
    const email = 'reader@example.test'
    await requestSubscription(email, 'test')
    const pending = await db.query.newsletterSubscribers.findFirst({ where: eq(newsletterSubscribers.email, email) })
    expect(pending?.status).toBe('pending')
    expect(await confirmSubscription('not-the-token')).toBe(false)

    // Replace the emailed token with a known one to simulate clicking the link.
    await db.update(newsletterSubscribers).set({ tokenHash: hashToken('known-token') }).where(eq(newsletterSubscribers.id, pending!.id))
    expect(await confirmSubscription('known-token')).toBe(true)
    expect(await confirmSubscription('known-token')).toBe(false)

    expect(await unsubscribe(pending!.id, 'forged')).toBe(false)
    expect(await unsubscribe(pending!.id, unsubscribeSignature(pending!.id))).toBe(true)
    const after = await db.query.newsletterSubscribers.findFirst({ where: eq(newsletterSubscribers.id, pending!.id) })
    expect(after?.status).toBe('unsubscribed')
  })
})

describe('content repository', () => {
  it('falls back to defaults when no settings are stored, and merges stored ones', async () => {
    expect((await getSiteSettings()).showPlaceholders).toBe(true)
    await db.insert(siteSettings).values({ key: 'site', value: { contactEmail: 'hello@example.test' } })
    expect((await getSiteSettings()).contactEmail).toBe('hello@example.test')
  })
  it('treats the database as the source of truth once configured (run pnpm db:seed for starter content)', async () => {
    expect(await getCaseStudies()).toEqual([])
  })
})
