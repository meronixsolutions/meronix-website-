import type { Metadata } from 'next'
import { ArticleGrid } from '@/components/insights/ArticleGrid'
import { InsightsNav } from '@/components/insights/InsightsNav'
import { PageHero } from '@/components/layout/PageHero'
import { Section } from '@/components/ui/Section'
import { getArticles, getCategories, searchArticles } from '@/server/repositories/content'

export const metadata: Metadata = {
  title: 'Search Insights',
  robots: { index: false, follow: true },
  alternates: { canonical: '/insights/search' },
}

export default async function SearchPage({ searchParams }: PageProps<'/insights/search'>) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 120) ?? ''
  const [results, categories, all] = await Promise.all([searchArticles(q), getCategories(), getArticles()])
  const used = categories.filter((c) => all.some((a) => a.category === c.slug))

  return (
    <>
      <PageHero
        size="lg"
        crumbs={[
          { name: 'Insights', path: '/insights' },
          { name: 'Search', path: '/insights/search' },
        ]}
        eyebrow="Search insights"
        title={q ? <>Results for “{q}”</> : 'Search insights'}
      />
      <Section className="pt-12 md:pt-16">
        <div className="container-page">
          <InsightsNav categories={used} query={q} />
          <p className="mt-10 text-fg-muted" role="status">
            {q ? `${results.length} ${results.length === 1 ? 'article' : 'articles'} found.` : 'Enter a word or phrase to search all articles.'}
          </p>
          <div className="mt-12">
            {results.length > 0 && <ArticleGrid articles={results} />}
            {q && results.length === 0 && (
              <p className="max-w-xl text-lead text-fg-muted">
                Nothing matched. Try a broader term such as “positioning”, “leads” or “budget”, or browse a category above.
              </p>
            )}
          </div>
        </div>
      </Section>
    </>
  )
}
