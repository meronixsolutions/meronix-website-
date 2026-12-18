import { ArticleCard } from '@/components/insights/ArticleCard'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import type { ArticleView } from '@/server/repositories/content'

export function LatestInsights({ articles }: { articles: ArticleView[] }) {
  if (!articles.length) return null
  return (
    <Section theme="paper" labelledBy="insights-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <Eyebrow index="09">Insights</Eyebrow>
            <SplitHeadline id="insights-title" className="mt-8 font-display text-display-lg font-medium tracking-display" lines={['Perspectives on', <span key="b" className="font-serif font-light italic">growing deliberately.</span>]} />
          </div>
          <ButtonLink href="/insights" variant="secondary">
            All insights
          </ButtonLink>
        </div>
        <ul className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {articles.slice(0, 3).map((a, i) => (
            <li key={a.slug} data-reveal style={{ ['--reveal-delay' as string]: i * 120 }}>
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
