import 'server-only'
import { and, asc, desc, eq, lte, sql } from 'drizzle-orm'
import { cache } from 'react'
import { caseStudies as staticCaseStudies } from '@content/case-studies'
import { authors as staticAuthors, categories as staticCategories } from '@content/editorial'
import { services as staticServices } from '@content/services'
import { defaultSettings } from '@/lib/content/default-settings'
import {
  caseStudySchema,
  serviceSchema,
  siteSettingsSchema,
  type Article,
  type Author,
  type CaseStudy,
  type Category,
  type Service,
  type SiteSettings,
} from '@/lib/content/schemas'
import { readingTime } from '@/lib/utils'
import { getDb } from '@/server/db/client'
import * as t from '@/server/db/schema'
import { loadStaticArticles } from '@/server/content/static-content'

/**
 * CONTENT REPOSITORY
 * ------------------------------------------------------------
 * Single read API for all public content. When a database is configured it
 * is the source of truth (editable in the admin); otherwise, or if the
 * database is unreachable, the typed seed content in /content is served so
 * the public site never goes down because of a data-layer problem.
 */

export type ArticleView = Article & {
  readingMinutes: number
  categoryName: string
  authorName: string
  authorRole: string
}

async function withFallback<T>(label: string, fromDb: (db: NonNullable<ReturnType<typeof getDb>>) => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  const db = getDb()
  if (!db) return fallback()
  try {
    return await fromDb(db)
  } catch (err) {
    console.error(`[content] ${label}: database read failed, serving seed content.`, (err as Error).message)
    return fallback()
  }
}

/* -------------------------------- Settings -------------------------------- */

export const getSiteSettings = cache(async (): Promise<SiteSettings> =>
  withFallback(
    'settings',
    async (db) => {
      const row = await db.query.siteSettings.findFirst({ where: eq(t.siteSettings.key, 'site') })
      if (!row) return defaultSettings
      const parsed = siteSettingsSchema.safeParse({ ...defaultSettings, ...(row.value as object) })
      return parsed.success ? parsed.data : defaultSettings
    },
    () => defaultSettings,
  ),
)

/* -------------------------------- Services -------------------------------- */

export const getServices = cache(async (): Promise<Service[]> =>
  withFallback(
    'services',
    async (db) => {
      const rows = await db
        .select({ document: t.services.document })
        .from(t.services)
        .where(eq(t.services.status, 'published'))
        .orderBy(asc(t.services.sortOrder))
      const docs = rows.map((r) => serviceSchema.safeParse(r.document)).flatMap((p) => (p.success ? [p.data] : []))
      // Services are structural to the site: never render an empty portfolio.
      return docs.length ? docs : staticServices
    },
    () => staticServices,
  ),
)

export async function getService(slug: string): Promise<Service | null> {
  const all = await getServices()
  return all.find((s) => s.slug === slug) ?? null
}

/* ------------------------------- Editorial -------------------------------- */

export const getCategories = cache(async (): Promise<Category[]> =>
  withFallback(
    'categories',
    async (db) => {
      const rows = await db.select().from(t.categories).orderBy(asc(t.categories.sortOrder), asc(t.categories.name))
      return rows.length ? rows.map((r) => ({ slug: r.slug, name: r.name, description: r.description })) : staticCategories
    },
    () => staticCategories,
  ),
)

export const getAuthors = cache(async (): Promise<Author[]> =>
  withFallback(
    'authors',
    async (db) => {
      const rows = await db.select().from(t.authors)
      return rows.length ? rows.map((r) => ({ slug: r.slug, name: r.name, role: r.role, bio: r.bio })) : staticAuthors
    },
    () => staticAuthors,
  ),
)

function decorateStatic(article: Article, categories: Category[], authors: Author[]): ArticleView {
  const category = categories.find((c) => c.slug === article.category)
  const author = authors.find((a) => a.slug === article.author)
  return {
    ...article,
    readingMinutes: readingTime(article.body),
    categoryName: category?.name ?? article.category,
    authorName: author?.name ?? 'Meronix Editorial Team',
    authorRole: author?.role ?? '',
  }
}

/** Published and not scheduled for the future. */
const livePublished = () => and(eq(t.articles.status, 'published'), lte(t.articles.publishedAt, sql`now()`))

async function articlesFromDb(db: NonNullable<ReturnType<typeof getDb>>, where = livePublished()): Promise<ArticleView[]> {
  const rows = await db
    .select({
      a: t.articles,
      categorySlug: t.categories.slug,
      categoryName: t.categories.name,
      authorSlug: t.authors.slug,
      authorName: t.authors.name,
      authorRole: t.authors.role,
    })
    .from(t.articles)
    .innerJoin(t.categories, eq(t.articles.categoryId, t.categories.id))
    .innerJoin(t.authors, eq(t.articles.authorId, t.authors.id))
    .where(where)
    .orderBy(desc(t.articles.publishedAt))
  return rows.map(({ a, categorySlug, categoryName, authorSlug, authorName, authorRole }) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    body: a.body,
    category: categorySlug,
    tags: a.tags,
    author: authorSlug,
    publishedAt: (a.publishedAt ?? a.createdAt).toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    status: a.status,
    coverImage: a.coverImage,
    coverAlt: a.coverAlt,
    seo: { title: a.seoTitle ?? undefined, description: a.seoDescription ?? undefined },
    readingMinutes: a.readingMinutes,
    categoryName,
    authorName,
    authorRole,
  }))
}

async function staticArticleViews(): Promise<ArticleView[]> {
  const now = new Date().toISOString()
  return loadStaticArticles()
    .filter((a) => a.status === 'published' && a.publishedAt <= now)
    .map((a) => decorateStatic(a, staticCategories, staticAuthors))
}

export const getArticles = cache(async (): Promise<ArticleView[]> =>
  withFallback(
    'articles',
    (db) => articlesFromDb(db),
    staticArticleViews,
  ),
)

export async function getArticle(slug: string): Promise<ArticleView | null> {
  const all = await getArticles()
  return all.find((a) => a.slug === slug) ?? null
}

export async function getArticlesByCategory(categorySlug: string): Promise<ArticleView[]> {
  return (await getArticles()).filter((a) => a.category === categorySlug)
}

/** Related articles: same category first, then shared tags, then most recent. */
export async function getRelatedArticles(article: ArticleView, limit = 3): Promise<ArticleView[]> {
  const others = (await getArticles()).filter((a) => a.slug !== article.slug)
  const scored = others.map((a) => ({
    a,
    score: (a.category === article.category ? 3 : 0) + a.tags.filter((tag) => article.tags.includes(tag)).length,
  }))
  return scored
    .sort((x, y) => y.score - x.score || y.a.publishedAt.localeCompare(x.a.publishedAt))
    .slice(0, limit)
    .map((s) => s.a)
}

/**
 * Full-text search. Uses PostgreSQL websearch syntax and ranking when a
 * database is available; otherwise a weighted token match over seed content.
 */
export async function searchArticles(query: string, limit = 20): Promise<ArticleView[]> {
  const q = query.trim().slice(0, 120)
  if (!q) return []
  return withFallback(
    'search',
    async (db) => {
      const tsq = sql`websearch_to_tsquery('english', ${q})`
      const matches = await db
        .select({ slug: t.articles.slug, rank: sql<number>`ts_rank(${t.articles.search}, ${tsq})` })
        .from(t.articles)
        .where(and(eq(t.articles.status, 'published'), sql`${t.articles.search} @@ ${tsq}`, sql`${t.articles.publishedAt} <= now()`))
        .orderBy(desc(sql`ts_rank(${t.articles.search}, ${tsq})`))
        .limit(limit)
      const all = await getArticles()
      return matches.flatMap((m) => all.filter((a) => a.slug === m.slug))
    },
    async () => searchStatic(await staticArticleViews(), q, limit),
  )
}

export function searchStatic(articles: ArticleView[], q: string, limit: number): ArticleView[] {
  const terms = q
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2)
  if (!terms.length) return []
  return articles
    .map((a) => {
      const title = a.title.toLowerCase()
      const excerpt = a.excerpt.toLowerCase()
      const body = a.body.toLowerCase()
      const tags = a.tags.join(' ').toLowerCase()
      let score = 0
      for (const term of terms) {
        if (title.includes(term)) score += 5
        if (excerpt.includes(term)) score += 3
        if (tags.includes(term)) score += 3
        if (body.includes(term)) score += 1
      }
      return { a, score }
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((x) => x.a)
}

/* ------------------------------ Case studies ------------------------------ */

export const getCaseStudies = cache(async (): Promise<CaseStudy[]> => {
  const settings = await getSiteSettings()
  const list = await withFallback(
    'case studies',
    async (db) => {
      const rows = await db
        .select({ document: t.caseStudies.document })
        .from(t.caseStudies)
        .where(eq(t.caseStudies.status, 'published'))
        .orderBy(asc(t.caseStudies.sortOrder), desc(t.caseStudies.publishedAt))
      return rows.map((r) => caseStudySchema.safeParse(r.document)).flatMap((p) => (p.success ? [p.data] : []))
    },
    () => staticCaseStudies,
  )
  return settings.showDemoWork ? list : list.filter((c) => !c.isDemo)
})

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  return (await getCaseStudies()).find((c) => c.slug === slug) ?? null
}
