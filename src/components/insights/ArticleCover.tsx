import Image from 'next/image'
import type { ArticleView } from '@/server/repositories/content'
import { cn } from '@/lib/utils'

/**
 * Article imagery. Uses the uploaded cover when present; otherwise a
 * generative "horizon" composition derived from the slug, so every article
 * has distinctive, on-brand art without stock photography.
 */
export function ArticleCover({ article, className, priority = false }: { article: Pick<ArticleView, 'slug' | 'title' | 'coverImage' | 'coverAlt' | 'categoryName'>; className?: string; priority?: boolean }) {
  if (article.coverImage) {
    return (
      <div className={cn('relative overflow-hidden bg-canvas-sunken', className)}>
        <Image src={article.coverImage} alt={article.coverAlt ?? ''} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.03]" priority={priority} />
      </div>
    )
  }
  const seed = [...article.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const sunX = 25 + (seed % 50)
  const horizon = 52 + ((seed >> 4) % 18)
  const slabs = 4 + ((seed >> 8) % 6)
  const hue = [18, 262, 28, 340, 12][seed % 5] ?? 18
  return (
    <div aria-hidden className={cn('relative overflow-hidden bg-[#0b0912]', className)}>
      <div
        className="absolute inset-0 transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.04]"
        style={{
          background: `radial-gradient(circle at ${sunX}% ${horizon}%, hsl(${hue} 100% 82%) 0 7%, hsl(${hue} 100% 60% / .55) 12%, transparent 34%), linear-gradient(180deg, #0a0818 0%, hsl(${(hue + 260) % 360} 40% 16%) ${horizon - 22}%, hsl(${hue} 85% 52%) ${horizon}%, #120c16 ${horizon + 0.3}%, #07060b 100%)`,
        }}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-90">
        {Array.from({ length: slabs }).map((_, i) => {
          const w = 18 - i * 1.6
          const x = 64 - w / 2 + Math.sin(seed + i) * 3
          const y = horizon - 6 - i * 5.5
          return <rect key={i} x={x} y={y} width={w} height={1.6} fill="#14101c" stroke={`hsl(${hue} 100% 62%)`} strokeOpacity="0.45" strokeWidth="0.25" />
        })}
      </svg>
      <span className="label absolute bottom-4 left-4 text-[0.6rem] text-bone/60">{article.categoryName}</span>
    </div>
  )
}
