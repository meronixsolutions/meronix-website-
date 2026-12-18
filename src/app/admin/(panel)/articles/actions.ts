'use server'

import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { slugSchema } from '@/lib/content/schemas'
import { readingTime } from '@/lib/utils'
import { adminAction, optional, refreshSite, str } from '@/server/admin/action'
import { fromIstInput } from '@/server/admin/time'
import { audit } from '@/server/auth/session'
import { articles } from '@/server/db/schema'

const articleForm = z.object({
  title: z.string().trim().min(1, 'Required').max(160),
  slug: slugSchema,
  excerpt: z.string().trim().min(1, 'Required').max(320),
  body: z.string().trim().min(1, 'Required').max(60000),
  categoryId: z.uuid('Choose a category'),
  authorId: z.uuid('Choose an author'),
  tags: z.array(z.string().trim().min(1).max(40)).max(10),
  status: z.enum(['draft', 'published', 'archived']),
  publishedAt: z.date().nullable(),
  coverImage: z
    .string()
    .max(400)
    .regex(/^(\/[^\s]*)?$/, 'Use a site path such as /media/… or leave empty'),
  coverAlt: z.string().trim().max(300),
  seoTitle: z.string().trim().max(70),
  seoDescription: z.string().trim().max(170),
})

function parse(form: FormData) {
  const data = articleForm.parse({
    title: str(form, 'title'),
    slug: str(form, 'slug'),
    excerpt: str(form, 'excerpt'),
    body: String(form.get('body') ?? ''),
    categoryId: str(form, 'categoryId'),
    authorId: str(form, 'authorId'),
    tags: str(form, 'tags')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    status: str(form, 'status'),
    publishedAt: fromIstInput(str(form, 'publishedAt')),
    coverImage: str(form, 'coverImage'),
    coverAlt: str(form, 'coverAlt'),
    seoTitle: str(form, 'seoTitle'),
    seoDescription: str(form, 'seoDescription'),
  })
  if (data.coverImage && !data.coverAlt) throw new z.ZodError([{ code: 'custom', path: ['coverAlt'], message: 'Describe the cover image for screen-reader users.', input: '' }])
  return {
    ...data,
    // Publishing without a date publishes now.
    publishedAt: data.publishedAt ?? (data.status === 'published' ? new Date() : null),
    coverImage: optional(data.coverImage),
    coverAlt: optional(data.coverAlt),
    seoTitle: optional(data.seoTitle),
    seoDescription: optional(data.seoDescription),
    readingMinutes: readingTime(data.body),
  }
}

export async function createArticle(_prev: ActionState, form: FormData): Promise<ActionState> {
  let newId: string | undefined
  const result = await adminAction('editor', async ({ db, user }) => {
    const [row] = await db
      .insert(articles)
      .values({ ...parse(form), updatedBy: user.id })
      .returning({ id: articles.id })
    newId = row?.id
    await audit(user.id, 'create', 'article', newId)
    refreshSite()
  })
  if (newId) redirect(`/admin/articles/${newId}?created=1`)
  return result
}

export async function updateArticle(articleId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    const data = parse(form)
    const res = await db
      .update(articles)
      .set({ ...data, updatedBy: user.id })
      .where(eq(articles.id, z.uuid().parse(articleId)))
      .returning({ id: articles.id })
    if (!res.length) return { error: 'This article no longer exists.' }
    await audit(user.id, 'update', 'article', articleId, { status: data.status })
    refreshSite()
    return { ok: data.status === 'published' ? 'Saved and live.' : 'Saved.' }
  })
}

export async function deleteArticle(articleId: string): Promise<ActionState> {
  const result = await adminAction('editor', async ({ db, user }) => {
    await db.delete(articles).where(eq(articles.id, z.uuid().parse(articleId)))
    await audit(user.id, 'delete', 'article', articleId)
    refreshSite()
    return { ok: 'deleted' }
  })
  if (result.ok === 'deleted') redirect('/admin/articles')
  return result
}
