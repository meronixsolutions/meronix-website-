import 'server-only'
import { cache } from 'react'
import { readArticlesFromDisk } from '@/lib/content/articles-fs'
import type { Article } from '@/lib/content/schemas'

/** Seed articles from /content/articles/*.md, validated. Cached per request. */
export const loadStaticArticles = cache((): Article[] => readArticlesFromDisk())
