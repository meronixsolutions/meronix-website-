'use server'

import { randomBytes } from 'node:crypto'
import { and, count, eq, ne } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { adminAction, str } from '@/server/admin/action'
import { hashPassword } from '@/server/auth/password'
import { audit } from '@/server/auth/session'
import type { Database } from '@/server/db/client'
import { adminSessions, adminUsers } from '@/server/db/schema'

const role = z.enum(['owner', 'editor', 'viewer'])

export async function createUser(_prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('owner', async ({ db, user }) => {
    const data = z
      .object({ email: z.email().max(254), name: z.string().trim().min(1).max(120), role })
      .parse({ email: str(form, 'email').toLowerCase(), name: str(form, 'name'), role: str(form, 'role') })
    const password = randomBytes(18).toString('base64url')
    const [row] = await db
      .insert(adminUsers)
      .values({ ...data, passwordHash: await hashPassword(password) })
      .returning({ id: adminUsers.id })
    await audit(user.id, 'create', 'admin_user', row?.id, { role: data.role })
    return { ok: `Account created. Temporary password, shown once: ${password} · Share it privately; they should change it under Account.` }
  })
}

async function otherActiveOwners(db: Database, exceptId: string) {
  const [row] = await db
    .select({ n: count() })
    .from(adminUsers)
    .where(and(eq(adminUsers.role, 'owner'), eq(adminUsers.isActive, true), ne(adminUsers.id, exceptId)))
  return row?.n ?? 0
}

export async function updateUser(userId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('owner', async ({ db, user }) => {
    const id = z.uuid().parse(userId)
    const next = { role: role.parse(str(form, 'role')), isActive: str(form, 'isActive') === 'active' }
    const target = await db.query.adminUsers.findFirst({ where: eq(adminUsers.id, id) })
    if (!target) return { error: 'This account no longer exists.' }
    if (id === user.id && (next.role !== 'owner' || !next.isActive)) return { error: 'You cannot demote or deactivate your own account. Ask another owner.' }
    const losingOwner = target.role === 'owner' && target.isActive && (next.role !== 'owner' || !next.isActive)
    if (losingOwner && (await otherActiveOwners(db, id)) === 0) return { error: 'There must always be at least one active owner.' }
    await db
      .update(adminUsers)
      .set({ ...next, ...(next.isActive ? { failedLoginCount: 0, lockedUntil: null } : {}) })
      .where(eq(adminUsers.id, id))
    // Role and status changes take effect immediately: end their sessions.
    if (next.role !== target.role || !next.isActive) await db.delete(adminSessions).where(eq(adminSessions.userId, id))
    await audit(user.id, 'update', 'admin_user', id, { role: next.role, active: next.isActive })
  })
}

export async function resetPassword(userId: string): Promise<ActionState> {
  return adminAction('owner', async ({ db, user }) => {
    const id = z.uuid().parse(userId)
    const password = randomBytes(18).toString('base64url')
    const res = await db
      .update(adminUsers)
      .set({ passwordHash: await hashPassword(password), failedLoginCount: 0, lockedUntil: null })
      .where(eq(adminUsers.id, id))
      .returning({ id: adminUsers.id })
    if (!res.length) return { error: 'This account no longer exists.' }
    await db.delete(adminSessions).where(eq(adminSessions.userId, id))
    await audit(user.id, 'reset_password', 'admin_user', id)
    return { ok: `New temporary password, shown once: ${password}` }
  })
}
