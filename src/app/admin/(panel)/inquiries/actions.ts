'use server'

import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { adminAction, str } from '@/server/admin/action'
import { inquiryStatuses } from '@/server/admin/labels'
import { audit } from '@/server/auth/session'
import { inquiries, inquiryNotes } from '@/server/db/schema'

const id = z.uuid()

export async function updateInquiry(inquiryId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    const data = z
      .object({ status: z.enum(inquiryStatuses), assignedTo: z.union([z.uuid(), z.literal('')]) })
      .parse({ status: str(form, 'status'), assignedTo: str(form, 'assignedTo') })
    const [before] = await db.select({ status: inquiries.status }).from(inquiries).where(eq(inquiries.id, id.parse(inquiryId)))
    if (!before) return { error: 'This inquiry no longer exists.' }
    await db
      .update(inquiries)
      .set({ status: data.status, assignedTo: data.assignedTo || null })
      .where(eq(inquiries.id, inquiryId))
    await audit(user.id, 'update', 'inquiry', inquiryId, { from: before.status, to: data.status })
    return { ok: 'Updated.' }
  })
}

export async function addNote(inquiryId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    const body = z.string().trim().min(1, 'Write a note first.').max(4000).parse(str(form, 'body'))
    await db.insert(inquiryNotes).values({ inquiryId: id.parse(inquiryId), authorId: user.id, body })
    await audit(user.id, 'note', 'inquiry', inquiryId)
    return { ok: 'Note added.' }
  })
}

export async function deleteInquiry(inquiryId: string, _prev: ActionState): Promise<ActionState> {
  const result = await adminAction('owner', async ({ db, user }) => {
    await db.delete(inquiries).where(eq(inquiries.id, id.parse(inquiryId)))
    await audit(user.id, 'delete', 'inquiry', inquiryId)
    return { ok: 'deleted' }
  })
  if (result.ok === 'deleted') redirect('/admin/inquiries')
  return result
}
