import { eq } from 'drizzle-orm'
import { getDb } from '@/server/db/client'
import { media, mediaBlobs } from '@/server/db/schema'

/** Serves admin-uploaded images. Keys contain a random part and never change, so responses are cached for a year. */
export async function GET(_req: Request, ctx: RouteContext<'/media/[...key]'>) {
  const { key } = await ctx.params
  const storageKey = key.join('/')
  const db = getDb()
  if (!db || !/^[a-z0-9/._-]{1,200}$/.test(storageKey)) return new Response('Not found', { status: 404 })
  const [row] = await db
    .select({ mime: media.mime, data: mediaBlobs.data })
    .from(media)
    .innerJoin(mediaBlobs, eq(mediaBlobs.mediaId, media.id))
    .where(eq(media.storageKey, storageKey))
    .limit(1)
  if (!row) return new Response('Not found', { status: 404 })
  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.mime,
      'Content-Length': String(row.data.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
}
