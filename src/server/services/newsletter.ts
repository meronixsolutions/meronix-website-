import 'server-only'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { authSecret } from '@/lib/env'
import { absoluteUrl } from '@/lib/site'
import { getDb } from '@/server/db/client'
import { newsletterSubscribers } from '@/server/db/schema'
import { sendEmail } from '@/server/email/send'
import { newsletterConfirmation } from '@/server/email/templates'

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export class NewsletterUnavailableError extends Error {}

/**
 * Double opt-in. A pending row with a hashed token is created (or refreshed)
 * and a confirmation link is emailed. Confirmed subscribers are left alone;
 * the response is identical either way so addresses cannot be enumerated.
 */
export async function requestSubscription(email: string, source: string | undefined) {
  const db = getDb()
  if (!db) throw new NewsletterUnavailableError('Newsletter storage is not configured.')
  const existing = await db.query.newsletterSubscribers.findFirst({ where: eq(newsletterSubscribers.email, email) })
  if (existing?.status === 'confirmed') return
  const token = randomBytes(24).toString('base64url')
  const tokenHash = hashToken(token)
  if (existing) {
    await db.update(newsletterSubscribers).set({ status: 'pending', tokenHash, source: source ?? existing.source }).where(eq(newsletterSubscribers.id, existing.id))
  } else {
    await db.insert(newsletterSubscribers).values({ email, status: 'pending', tokenHash, source })
  }
  const msg = newsletterConfirmation(absoluteUrl(`/api/newsletter/confirm?token=${token}`))
  await sendEmail({ to: email, ...msg })
}

export async function confirmSubscription(token: string): Promise<boolean> {
  const db = getDb()
  if (!db || !token) return false
  const rows = await db
    .update(newsletterSubscribers)
    .set({ status: 'confirmed', confirmedAt: new Date(), tokenHash: null })
    .where(and(eq(newsletterSubscribers.tokenHash, hashToken(token)), eq(newsletterSubscribers.status, 'pending')))
    .returning({ id: newsletterSubscribers.id })
  return rows.length > 0
}

/**
 * Unsubscribe links are signed per subscriber (HMAC of the id with AUTH_SECRET),
 * so they never expire, need no stored token and cannot be forged for someone else.
 * The admin export includes each confirmed subscriber's link for the sending tool.
 */
export function unsubscribeSignature(subscriberId: string): string {
  return createHmac('sha256', authSecret()).update(`unsubscribe:${subscriberId}`).digest('base64url')
}

export function unsubscribeUrl(subscriberId: string): string {
  return absoluteUrl(`/api/newsletter/unsubscribe?id=${subscriberId}&sig=${unsubscribeSignature(subscriberId)}`)
}

export async function unsubscribe(subscriberId: string, signature: string): Promise<boolean> {
  const db = getDb()
  if (!db || !/^[0-9a-f-]{36}$/i.test(subscriberId) || !signature) return false
  const expected = Buffer.from(unsubscribeSignature(subscriberId))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false
  const rows = await db
    .update(newsletterSubscribers)
    .set({ status: 'unsubscribed', unsubscribedAt: new Date(), tokenHash: null })
    .where(eq(newsletterSubscribers.id, subscriberId))
    .returning({ id: newsletterSubscribers.id })
  return rows.length > 0
}
