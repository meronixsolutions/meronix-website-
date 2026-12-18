import 'server-only'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cache } from 'react'
import { parseFrontMatter } from '@/lib/content/frontmatter'
import { articleSchema, type Article } from '@/lib/content/schemas'

const ARTICLES_DIR = join(process.cwd(), 'content', 'articles')

/** Seed articles from /content/articles/*.md, validated. Cached per request. */
export const loadStaticArticles = cache((): Article[] => {
  let files: string[] = []
  try {
    files = readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md'))
  } catch {
    return []
  }
  const out: Article[] = []
  for (const file of files) {
    const { data, body } = parseFrontMatter(readFileSync(join(ARTICLES_DIR, file), 'utf8'))
    const parsed = articleSchema.safeParse({
      slug: file.replace(/\.md$/, ''),
      title: data.title,
      excerpt: data.excerpt,
      body,
      category: data.category,
      tags: Array.isArray(data.tags) ? data.tags : [],
      author: data.author,
      publishedAt: data.publishedAt,
      updatedAt: data.updatedAt || undefined,
      status: data.status ?? 'draft',
    })
    if (parsed.success) out.push(parsed.data)
    else console.error(`[content] invalid article ${file}:`, parsed.error.issues.map((i) => i.path.join('.') + ' ' + i.message).join('; '))
  }
  return out.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
})
