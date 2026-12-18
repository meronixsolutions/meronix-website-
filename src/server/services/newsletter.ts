import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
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
    .set({ status: 'confirmed', confirmedAt: new Date(), tokenHash: hashToken(randomBytes(24).toString('base64url')) })
    .where(and(eq(newsletterSubscribers.tokenHash, hashToken(token)), eq(newsletterSubscribers.status, 'pending')))
    .returning({ id: newsletterSubscribers.id })
  return rows.length > 0
}

/** Unsubscribe uses the current token, which rotates on confirmation; links in sent issues carry it. */
export async function unsubscribe(token: string): Promise<boolean> {
  const db = getDb()
  if (!db || !token) return false
  const rows = await db
    .update(newsletterSubscribers)
    .set({ status: 'unsubscribed', unsubscribedAt: new Date() })
    .where(eq(newsletterSubscribers.tokenHash, hashToken(token)))
    .returning({ id: newsletterSubscribers.id })
  return rows.length > 0
}
