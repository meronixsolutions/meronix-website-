'use server'

import { eq } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/components/admin/ActionForm'
import { adminAction, refreshSite, str } from '@/server/admin/action'
import { audit } from '@/server/auth/session'
import { media, mediaBlobs } from '@/server/db/schema'
import { MAX_UPLOAD_BYTES, imageSize, makeStorageKey, sniffImage } from '@/server/media'

const alt = z.string().trim().min(1, 'Describe the image for people who cannot see it.').max(300)

export async function uploadMedia(_prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    const file = form.get('file')
    if (!(file instanceof File) || file.size === 0) return { error: 'Choose an image to upload.' }
    if (file.size > MAX_UPLOAD_BYTES) return { error: 'Images can be up to 5 MB. Export a smaller WebP or JPEG.' }
    const altText = alt.parse(str(form, 'alt'))
    const buf = Buffer.from(await file.arrayBuffer())
    const kind = sniffImage(buf)
    if (!kind) return { error: 'Only PNG, JPEG, WebP, GIF and AVIF images are accepted. SVG is not allowed for security reasons.' }
    const size = imageSize(buf, kind.mime)
    const storageKey = makeStorageKey(file.name, kind.ext)
    await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(media)
        .values({ storageKey, originalName: file.name.slice(0, 200), mime: kind.mime, size: buf.length, width: size?.width, height: size?.height, alt: altText, createdBy: user.id })
        .returning({ id: media.id })
      if (!row) throw new Error('media insert returned no row')
      await tx.insert(mediaBlobs).values({ mediaId: row.id, data: buf })
      await audit(user.id, 'upload', 'media', row.id, { mime: kind.mime, size: buf.length })
    })
    return { ok: `Uploaded. Path: /media/${storageKey}` }
  })
}

export async function updateMediaAlt(mediaId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    await db.update(media).set({ alt: alt.parse(str(form, 'alt')) }).where(eq(media.id, z.uuid().parse(mediaId)))
    await audit(user.id, 'update', 'media', mediaId)
  })
}

export async function deleteMedia(mediaId: string): Promise<ActionState> {
  return adminAction('editor', async ({ db, user }) => {
    await db.delete(media).where(eq(media.id, z.uuid().parse(mediaId)))
    await audit(user.id, 'delete', 'media', mediaId)
    refreshSite()
    return { ok: 'Deleted.' }
  })
}
