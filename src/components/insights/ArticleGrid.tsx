import type { ArticleView } from '@/server/repositories/content'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { ArticleCard } from './ArticleCard'
import { ArticleCover } from './ArticleCover'

function FeaturedArticle({ article }: { article: ArticleView }) {
  return (
    <article className="group relative grid gap-8 lg:grid-cols-12 lg:items-end">
      <ArticleCover article={article} priority className="aspect-[16/10] lg:col-span-7" />
      <div className="lg:col-span-5">
        <p className="label text-accent-text">Latest · {article.categoryName}</p>
        <h2 className="mt-4 font-display text-display-sm font-medium tracking-display">
          <Link href={`/insights/${article.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
            {article.title}
          </Link>
        </h2>
        <p className="mt-4 text-lead text-fg-muted">{article.excerpt}</p>
        <p className="mt-6 text-sm text-fg-subtle">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> · {article.readingMinutes} min read
        </p>
      </div>
    </article>
  )
}

export function ArticleGrid({ articles, featureFirst = false }: { articles: ArticleView[]; featureFirst?: boolean }) {
  const [first, ...rest] = articles
  if (!first) return null
  return (
    <div className="space-y-20">
      {featureFirst && (
        <div data-reveal>
          <FeaturedArticle article={first} />
        </div>
      )}
      <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {(featureFirst ? rest : articles).map((a, i) => (
          <li key={a.slug} data-reveal style={{ ['--reveal-delay' as string]: (i % 3) * 90 }}>
            <ArticleCard article={a} />
          </li>
        ))}
      </ul>
    </div>
  )
}
