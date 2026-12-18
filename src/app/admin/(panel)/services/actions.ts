'use server'

import { eq } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { serviceSchema } from '@/lib/content/schemas'
import { adminAction, refreshSite, str } from '@/server/admin/action'
import { audit } from '@/server/auth/session'
import { services } from '@/server/db/schema'

export async function updateService(serviceId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    const id = z.uuid().parse(serviceId)
    const row = await db.query.services.findFirst({ where: eq(services.id, id), columns: { slug: true } })
    if (!row) return { error: 'This service no longer exists.' }
    let json: unknown
    try {
      json = JSON.parse(String(form.get('document') ?? ''))
    } catch (err) {
      return { error: `The document is not valid JSON: ${(err as Error).message}` }
    }
    const doc = serviceSchema.parse(json)
    // The slug is the page address and is referenced by other content, so it is fixed here.
    if (doc.slug !== row.slug) return { error: `Keep "slug" as "${row.slug}". Service addresses cannot be changed here.` }
    const status = z.enum(['draft', 'published', 'archived']).parse(str(form, 'status'))
    const sortOrder = z.coerce.number().int().min(0).max(99).parse(str(form, 'sortOrder') || '0')
    await db.update(services).set({ name: doc.name, document: doc, status, sortOrder, updatedBy: user.id }).where(eq(services.id, id))
    await audit(user.id, 'update', 'service', id, { status })
    refreshSite()
  })
}
