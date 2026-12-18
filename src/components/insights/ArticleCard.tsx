import Link from 'next/link'
import type { ArticleView } from '@/server/repositories/content'
import { formatDate } from '@/lib/utils'
import { ArticleCover } from './ArticleCover'

export function ArticleCard({ article, priority = false, size = 'md' }: { article: ArticleView; priority?: boolean; size?: 'md' | 'lg' }) {
  return (
    <article className="group relative flex flex-col">
      <ArticleCover article={article} priority={priority} className={size === 'lg' ? 'aspect-[16/10]' : 'aspect-[4/3]'} />
      <div className="mt-5 flex items-center gap-3 text-xs text-fg-subtle">
        <span className="label text-accent-text">{article.categoryName}</span>
        <span aria-hidden>·</span>
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
        <span aria-hidden>·</span>
        <span>{article.readingMinutes} min read</span>
      </div>
      <h3 className={`mt-3 font-display font-medium tracking-tight text-fg ${size === 'lg' ? 'text-display-sm' : 'text-xl md:text-2xl'}`}>
        <Link href={`/insights/${article.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
          {article.title}
        </Link>
      </h3>
      <p className="mt-3 line-clamp-3 text-fg-muted">{article.excerpt}</p>
    </article>
  )
}
