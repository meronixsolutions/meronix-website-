'use server'

import { eq, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { DUMMY_HASH, verifyPassword } from '@/server/auth/password'
import { audit, createSession, destroySession, getSessionUser } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { adminUsers } from '@/server/db/schema'
import { rateLimit } from '@/server/security/rate-limit'
import { hashIp } from '@/server/security/request'

export type LoginState = { error?: string }

const MAX_FAILURES = 5
const LOCK_MINUTES = 15
const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(1).max(200) })

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const db = getDb()
  if (!db) return { error: 'The admin needs a database. Set DATABASE_URL and run the migrations.' }
  const parsed = schema.safeParse({ email: form.get('email'), password: form.get('password') })
  if (!parsed.success) return { error: 'Enter your email and password.' }
  const { email, password } = parsed.data

  const h = await headers()
  const ip = process.env.TRUST_PROXY_HEADERS === 'true' ? (h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown') : 'unknown'
  const limit = await rateLimit(`login:${hashIp(ip)}:${email}`, 10, 15 * 60)
  if (!limit.ok) return { error: 'Too many attempts. Please wait 15 minutes and try again.' }

  const user = await db.query.adminUsers.findFirst({ where: eq(sql`lower(${adminUsers.email})`, email) })
  // Always run a hash comparison so response time does not reveal whether the account exists.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH)
  const generic = { error: 'That email and password do not match an active account.' }

  if (!user || !user.isActive) return generic
  if (user.lockedUntil && user.lockedUntil > new Date()) return { error: 'This account is temporarily locked after several failed attempts. Try again later.' }
  if (!ok) {
    const failures = user.failedLoginCount + 1
    await db
      .update(adminUsers)
      .set({ failedLoginCount: failures, lockedUntil: failures >= MAX_FAILURES ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null })
      .where(eq(adminUsers.id, user.id))
    await audit(user.id, 'login_failed', 'admin_user', user.id)
    return generic
  }
  await db.update(adminUsers).set({ failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id))
  await createSession(user.id)
  await audit(user.id, 'login', 'admin_user', user.id)
  redirect('/admin/dashboard')
}

export async function logout() {
  const user = await getSessionUser()
  await destroySession()
  if (user) await audit(user.id, 'logout', 'admin_user', user.id)
  redirect('/admin/login')
}
