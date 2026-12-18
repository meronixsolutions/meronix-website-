import { desc } from 'drizzle-orm'
import { ActionForm } from '@/components/admin/ActionForm'
import { AdminHeader, Card, Field, NoDatabase } from '@/components/admin/ui'
import { formatBytes } from '@/lib/utils'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { media } from '@/server/db/schema'
import { mediaUrl } from '@/server/media'
import { deleteMedia, updateMediaAlt, uploadMedia } from './actions'

export const metadata = { title: 'Media' }

export default async function MediaPage() {
  const user = await requireAdmin()
  const db = getDb()
  if (!db) return <NoDatabase />
  const rows = await db.select().from(media).orderBy(desc(media.createdAt)).limit(200)
  const editor = can(user, 'editor')
  return (
    <div className="space-y-8">
      <AdminHeader title="Media" description="Images for articles and case studies. Every image needs alt text. Files are checked by content, not by name, and SVG is refused." />
      {editor && (
        <Card title="Upload">
          <ActionForm action={uploadMedia} submitLabel="Upload image" resetOnSuccess>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="file" className="label text-[0.65rem] text-fg-muted">
                  Image · PNG, JPEG, WebP, GIF or AVIF, up to 5 MB
                </label>
                <input id="file" name="file" type="file" required accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="mt-2 block text-sm file:mr-4 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-fg" />
              </div>
              <Field label="Alt text" name="alt" required maxLength={300} hint="What the image shows, in one sentence." />
            </div>
          </ActionForm>
        </Card>
      )}
      {rows.length === 0 ? (
        <p className="text-sm text-fg-muted">No images yet.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((m) => (
            <li key={m.id} className="border border-line bg-canvas-raised">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of an arbitrary upload */}
              <img src={mediaUrl(m.storageKey)} alt={m.alt} loading="lazy" className="aspect-video w-full bg-black/40 object-contain" />
              <div className="space-y-3 p-4 text-sm">
                <p className="truncate" title={m.originalName}>
                  {m.originalName}
                </p>
                <p className="font-mono text-[0.65rem] text-fg-subtle">
                  {m.mime} · {formatBytes(m.size)}
                  {m.width && m.height ? ` · ${m.width}×${m.height}` : ''}
                </p>
                <input readOnly value={mediaUrl(m.storageKey)} aria-label="Image path" className="field-input font-mono text-xs" />
                {editor && (
                  <>
                    <ActionForm action={updateMediaAlt.bind(null, m.id)} submitLabel="Save alt">
                      <Field label="Alt text" name="alt" id={`alt-${m.id}`} defaultValue={m.alt} required maxLength={300} />
                    </ActionForm>
                    <ActionForm action={deleteMedia.bind(null, m.id)} submitLabel="Delete" danger confirm="Delete this image? Pages that use it will show a broken image until updated." />
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
