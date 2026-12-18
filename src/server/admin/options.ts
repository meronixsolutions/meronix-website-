import 'server-only'
import { asc, desc, like } from 'drizzle-orm'
import type { Database } from '@/server/db/client'
import { authors, categories, media } from '@/server/db/schema'
import { mediaUrl } from '@/server/media'

/** Select options used by the content editors. */
export async function editorOptions(db: Database) {
  const [cats, people, images] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
    db.select({ id: authors.id, name: authors.name }).from(authors).orderBy(asc(authors.name)),
    db.select({ key: media.storageKey, name: media.originalName, alt: media.alt }).from(media).where(like(media.mime, 'image/%')).orderBy(desc(media.createdAt)).limit(200),
  ])
  return { categories: cats, authors: people, images: images.map((m) => ({ url: mediaUrl(m.key), name: `${m.name} · ${m.alt}`.slice(0, 90) })) }
}
