'use server'

import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { caseStudySchema } from '@/lib/content/schemas'
import { adminAction, bool, lines, refreshSite, str } from '@/server/admin/action'
import { audit } from '@/server/auth/session'
import { caseStudies } from '@/server/db/schema'

const pipes = (line: string) => line.split('|').map((p) => p.trim())

/** Turns the editor form into a validated CaseStudy document. */
function parse(form: FormData) {
  const quote = str(form, 'testimonialQuote')
  const doc = caseStudySchema.parse({
    slug: str(form, 'slug'),
    clientName: str(form, 'clientName'),
    industry: str(form, 'industry'),
    isDemo: bool(form, 'isDemo'),
    year: str(form, 'year') || undefined,
    services: form.getAll('services').map(String),
    summary: str(form, 'summary'),
    overview: str(form, 'overview'),
    challenge: str(form, 'challenge'),
    initialSituation: str(form, 'initialSituation'),
    strategicThinking: str(form, 'strategicThinking'),
    execution: str(form, 'execution'),
    deliverables: lines(form, 'deliverables'),
    outcomes: lines(form, 'outcomes').map((l) => {
      const [label = '', detail = '', verified = ''] = pipes(l)
      return { label, detail, verified: /^(yes|verified|true)$/i.test(verified) }
    }),
    testimonial: quote
      ? { quote, name: str(form, 'testimonialName'), role: str(form, 'testimonialRole'), approved: bool(form, 'testimonialApproved') }
      : null,
    coverImage: str(form, 'coverImage') || null,
    coverAlt: str(form, 'coverAlt') || null,
    gallery: lines(form, 'gallery').map((l) => {
      const [src = '', alt = '', caption] = pipes(l)
      return { src, alt, ...(caption ? { caption } : {}) }
    }),
    media: lines(form, 'media').map((l) => {
      const [kind = '', url = '', title = ''] = pipes(l)
      return { kind, url, title }
    }),
    accent: str(form, 'accent') || undefined,
    seo: { title: str(form, 'seoTitle'), description: str(form, 'seoDescription') },
  })
  const status = z.enum(['draft', 'published', 'archived']).parse(str(form, 'status'))
  const sortOrder = z.coerce.number().int().min(0).max(999).parse(str(form, 'sortOrder') || '0')
  return { doc, status, sortOrder }
}

const columns = (p: ReturnType<typeof parse>, existingPublishedAt?: Date | null) => ({
  slug: p.doc.slug,
  clientName: p.doc.clientName,
  industry: p.doc.industry,
  isDemo: p.doc.isDemo,
  status: p.status,
  sortOrder: p.sortOrder,
  document: p.doc,
  publishedAt: p.status === 'published' ? (existingPublishedAt ?? new Date()) : (existingPublishedAt ?? null),
})

export async function createCaseStudy(_prev: ActionState, form: FormData): Promise<ActionState> {
  let newId: string | undefined
  const result = await adminAction('editor', async ({ db, user }) => {
    const [row] = await db
      .insert(caseStudies)
      .values({ ...columns(parse(form)), updatedBy: user.id })
      .returning({ id: caseStudies.id })
    newId = row?.id
    await audit(user.id, 'create', 'case_study', newId)
    refreshSite()
  })
  if (newId) redirect(`/admin/case-studies/${newId}`)
  return result
}

export async function updateCaseStudy(caseId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    const id = z.uuid().parse(caseId)
    const existing = await db.query.caseStudies.findFirst({ where: eq(caseStudies.id, id), columns: { publishedAt: true } })
    if (!existing) return { error: 'This case study no longer exists.' }
    const p = parse(form)
    await db
      .update(caseStudies)
      .set({ ...columns(p, existing.publishedAt), updatedBy: user.id })
      .where(eq(caseStudies.id, id))
    await audit(user.id, 'update', 'case_study', id, { status: p.status, isDemo: p.doc.isDemo })
    refreshSite()
  })
}

export async function deleteCaseStudy(caseId: string): Promise<ActionState> {
  const result = await adminAction('editor', async ({ db, user }) => {
    await db.delete(caseStudies).where(eq(caseStudies.id, z.uuid().parse(caseId)))
    await audit(user.id, 'delete', 'case_study', caseId)
    refreshSite()
    return { ok: 'deleted' }
  })
  if (result.ok === 'deleted') redirect('/admin/case-studies')
  return result
}
