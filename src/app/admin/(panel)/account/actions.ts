'use server'

import { and, eq, ne } from 'drizzle-orm'
import type { ActionState } from '@/components/admin/ActionForm'
import { adminAction } from '@/server/admin/action'
import { hashPassword, passwordProblem, verifyPassword } from '@/server/auth/password'
import { audit, currentSessionId } from '@/server/auth/session'
import { adminSessions, adminUsers } from '@/server/db/schema'

export async function changePassword(_prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('viewer', async ({ db, user }): Promise<ActionState> => {
    const current = String(form.get('current') ?? '')
    const next = String(form.get('next') ?? '')
    if (next !== String(form.get('confirm') ?? '')) return { fieldErrors: { confirm: ['The new passwords do not match.'] } }
    const problem = passwordProblem(next)
    if (problem) return { fieldErrors: { next: [problem] } }
    const row = await db.query.adminUsers.findFirst({ where: eq(adminUsers.id, user.id), columns: { passwordHash: true } })
    if (!row || !(await verifyPassword(current, row.passwordHash))) return { fieldErrors: { current: ['That is not your current password.'] } }
    await db.update(adminUsers).set({ passwordHash: await hashPassword(next) }).where(eq(adminUsers.id, user.id))
    // Sign out every other device; keep this one.
    const keep = await currentSessionId()
    await db.delete(adminSessions).where(keep ? and(eq(adminSessions.userId, user.id), ne(adminSessions.id, keep)) : eq(adminSessions.userId, user.id))
    await audit(user.id, 'change_password', 'admin_user', user.id)
    return { ok: 'Password changed. Other devices have been signed out.' }
  })
}
