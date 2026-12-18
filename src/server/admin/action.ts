import 'server-only'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { requireAdmin, type Role, type SessionUser } from '@/server/auth/session'
import { getDb, type Database } from '@/server/db/client'

/**
 * Wraps an admin server action: checks the role, requires the database,
 * turns Zod errors into field errors and unexpected errors into a generic
 * message (details go to the server log, not the browser).
 */
export async function adminAction(role: Role, run: (ctx: { db: Database; user: SessionUser }) => Promise<ActionState | void>): Promise<ActionState> {
  const user = await requireAdmin(role)
  const db = getDb()
  if (!db) return { error: 'The database is not configured.' }
  try {
    return (await run({ db, user })) ?? { ok: 'Saved.' }
  } catch (err) {
    if (err instanceof z.ZodError) return { error: 'Please fix the highlighted fields.', fieldErrors: zodFieldErrors(err) }
    if (isUniqueViolation(err)) return { error: 'That slug or email is already in use.' }
    // redirect() and notFound() work by throwing; let them through.
    if (err && typeof err === 'object' && 'digest' in err) throw err
    console.error('[admin] action failed', err)
    return { error: 'Something went wrong. The details are in the server log.' }
  }
}

export function zodFieldErrors(err: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const issue of err.issues) {
    const key = issue.path.join('.') || 'form'
    ;(out[key] ??= []).push(issue.message)
  }
  return out
}

function isUniqueViolation(err: unknown) {
  const e = err as { code?: string; cause?: { code?: string } } | null
  return e?.code === '23505' || e?.cause?.code === '23505'
}

/** Public pages are cached; refresh all of them after a content change. */
export function refreshSite() {
  revalidatePath('/', 'layout')
}

/* ------------------------------ Form parsing ------------------------------ */

export const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
export const bool = (form: FormData, key: string) => form.get(key) === 'on' || form.get(key) === 'true'
/** One item per non-empty line. */
export const lines = (form: FormData, key: string) =>
  str(form, key)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
export const optional = (v: string) => (v === '' ? null : v)
