/**
 * Loads the approved seed content from /content into the database.
 * Idempotent: existing rows (matched by slug/key) are left untouched unless
 * --force is passed, so it never overwrites edits made in the admin.
 *
 * Usage: pnpm db:seed [--force]
 */
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { caseStudies } from '../content/case-studies'
import { authors, categories } from '../content/editorial'
import { services } from '../content/services'
import { readArticlesFromDisk } from '../src/lib/content/articles-fs'
import { defaultSettings } from '../src/lib/content/default-settings'
import { readingTime } from '../src/lib/utils'
import * as t from '../src/server/db/schema'
import { loadEnv } from './load-env'

loadEnv()
const force = process.argv.includes('--force')

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set.')
  const pool = new Pool({ connectionString: url, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined })
  const db = drizzle(pool, { schema: t })
  const counts = { services: 0, categories: 0, authors: 0, articles: 0, caseStudies: 0, settings: 0 }

  for (const [i, s] of services.entries()) {
    const existing = await db.query.services.findFirst({ where: eq(t.services.slug, s.slug) })
    if (existing && !force) continue
    if (existing) await db.update(t.services).set({ name: s.name, sortOrder: i, document: s, status: 'published' }).where(eq(t.services.id, existing.id))
    else await db.insert(t.services).values({ slug: s.slug, name: s.name, sortOrder: i, document: s, status: 'published' })
    counts.services++
  }

  for (const [i, c] of categories.entries()) {
    const existing = await db.query.categories.findFirst({ where: eq(t.categories.slug, c.slug) })
    if (existing && !force) continue
    if (existing) await db.update(t.categories).set({ name: c.name, description: c.description, sortOrder: i }).where(eq(t.categories.id, existing.id))
    else await db.insert(t.categories).values({ slug: c.slug, name: c.name, description: c.description, sortOrder: i })
    counts.categories++
  }

  for (const a of authors) {
    const existing = await db.query.authors.findFirst({ where: eq(t.authors.slug, a.slug) })
    if (existing && !force) continue
    if (existing) await db.update(t.authors).set({ name: a.name, role: a.role, bio: a.bio }).where(eq(t.authors.id, existing.id))
    else await db.insert(t.authors).values({ slug: a.slug, name: a.name, role: a.role, bio: a.bio })
    counts.authors++
  }

  const cats = await db.select().from(t.categories)
  const auths = await db.select().from(t.authors)
  for (const a of readArticlesFromDisk()) {
    const existing = await db.query.articles.findFirst({ where: eq(t.articles.slug, a.slug) })
    if (existing && !force) continue
    const categoryId = cats.find((c) => c.slug === a.category)?.id
    const authorId = auths.find((x) => x.slug === a.author)?.id
    if (!categoryId || !authorId) {
      console.warn(`Skipping article ${a.slug}: unknown category or author.`)
      continue
    }
    const values = {
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      body: a.body,
      categoryId,
      authorId,
      tags: a.tags,
      status: a.status,
      readingMinutes: readingTime(a.body),
      publishedAt: new Date(a.publishedAt),
    }
    if (existing) await db.update(t.articles).set(values).where(eq(t.articles.id, existing.id))
    else await db.insert(t.articles).values(values)
    counts.articles++
  }

  for (const [i, c] of caseStudies.entries()) {
    const existing = await db.query.caseStudies.findFirst({ where: eq(t.caseStudies.slug, c.slug) })
    if (existing && !force) continue
    const values = { slug: c.slug, clientName: c.clientName, industry: c.industry, isDemo: c.isDemo, status: 'published' as const, sortOrder: i, document: c, publishedAt: new Date() }
    if (existing) await db.update(t.caseStudies).set(values).where(eq(t.caseStudies.id, existing.id))
    else await db.insert(t.caseStudies).values(values)
    counts.caseStudies++
  }

  const settings = await db.query.siteSettings.findFirst({ where: eq(t.siteSettings.key, 'site') })
  if (!settings || force) {
    await db.insert(t.siteSettings).values({ key: 'site', value: defaultSettings }).onConflictDoUpdate({ target: t.siteSettings.key, set: { value: defaultSettings, updatedAt: new Date() } })
    counts.settings++
  }

  console.log('Seed complete:', counts, force ? '(forced)' : '(existing rows kept)')
  await pool.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
