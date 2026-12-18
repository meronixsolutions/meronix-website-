import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { and, eq, gt, lt } from 'drizzle-orm'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { getDb } from '@/server/db/client'
import { adminSessions, adminUsers, auditLog, type AdminUser } from '@/server/db/schema'

export const SESSION_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-mx_admin' : 'mx_admin'
const SESSION_HOURS = 12
const TOUCH_AFTER_MS = 5 * 60 * 1000

export type Role = AdminUser['role']
export type SessionUser = Pick<AdminUser, 'id' | 'email' | 'name' | 'role'>

const rank: Record<Role, number> = { viewer: 1, editor: 2, owner: 3 }
export const can = (user: { role: Role }, needed: Role) => rank[user.role] >= rank[needed]

const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url')

/** Creates a session and sets the cookie. Only the token's hash is stored. */
export async function createSession(userId: string) {
  const db = getDb()
  if (!db) throw new Error('Database not configured')
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000)
  const ua = (await headers()).get('user-agent')?.slice(0, 300) ?? null
  await db.insert(adminSessions).values({ id: hashToken(token), userId, expiresAt, userAgent: ua })
  // Opportunistic cleanup of expired sessions.
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()))
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

export async function destroySession() {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  const db = getDb()
  if (token && db) await db.delete(adminSessions).where(eq(adminSessions.id, hashToken(token)))
  jar.delete(SESSION_COOKIE)
}

/** The signed-in admin for this request, or null. Cached per request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  const db = getDb()
  if (!token || !db) return null
  const id = hashToken(token)
  const rows = await db
    .select({ s: adminSessions, u: { id: adminUsers.id, email: adminUsers.email, name: adminUsers.name, role: adminUsers.role, isActive: adminUsers.isActive } })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .where(and(eq(adminSessions.id, id), gt(adminSessions.expiresAt, new Date())))
    .limit(1)
  const row = rows[0]
  if (!row || !row.u.isActive) return null
  if (Date.now() - row.s.lastSeenAt.getTime() > TOUCH_AFTER_MS) {
    await db.update(adminSessions).set({ lastSeenAt: new Date() }).where(eq(adminSessions.id, id))
  }
  return { id: row.u.id, email: row.u.email, name: row.u.name, role: row.u.role }
})

/** Use at the top of every admin page and server action. Redirects to login when signed out; to the dashboard when under-privileged. */
export async function requireAdmin(role: Role = 'viewer'): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect('/admin/login')
  if (!can(user, role)) redirect('/admin/dashboard?denied=1')
  return user
}

export async function audit(actorId: string | null, action: string, entity: string, entityId?: string | null, meta?: Record<string, unknown>) {
  const db = getDb()
  if (!db) return
  try {
    await db.insert(auditLog).values({ actorId, action, entity, entityId: entityId ?? null, meta })
  } catch (err) {
    console.error('[audit] failed', (err as Error).message)
  }
}

/** The stored id (token hash) of this request's session, used to keep it when signing out other devices. */
export async function currentSessionId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return token ? hashToken(token) : null
}
