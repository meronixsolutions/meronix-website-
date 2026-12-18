import type { Metadata } from 'next'
import { ArticleGrid } from '@/components/insights/ArticleGrid'
import { InsightsNav } from '@/components/insights/InsightsNav'
import { PageHero } from '@/components/layout/PageHero'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { Section } from '@/components/ui/Section'
import { getArticles, getCategories } from '@/server/repositories/content'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Insights: Marketing Strategy and Business Growth',
  description:
    'Practical thinking on marketing strategy, branding, performance marketing, lead generation and business growth for small and medium-sized businesses.',
  alternates: { canonical: '/insights', types: { 'application/rss+xml': '/insights/rss.xml' } },
}

export default async function InsightsPage() {
  const [articles, categories] = await Promise.all([getArticles(), getCategories()])
  const used = categories.filter((c) => articles.some((a) => a.category === c.slug))

  return (
    <>
      <PageHero
        crumbs={[{ name: 'Insights', path: '/insights' }]}
        eyebrow="Insights"
        title={
          <>
            Thinking, <span className="font-serif font-light text-accent-text italic">written down.</span>
          </>
        }
        lead="Practical perspectives on strategy, brand, marketing and growth for businesses that want to understand the why as well as the how."
      />
      <Section className="pt-12 md:pt-16">
        <div className="container-page">
          <InsightsNav categories={used} />
          <div className="mt-16">
            {articles.length ? <ArticleGrid articles={articles} featureFirst /> : <p className="text-lead text-fg-muted">New articles are on their way.</p>}
          </div>
        </div>
      </Section>
      <Section theme="paper" labelledBy="newsletter-title">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <h2 id="newsletter-title" className="font-display text-display-md font-medium tracking-display">
              New thinking, <span className="font-serif font-light italic">occasionally.</span>
            </h2>
            <p className="mt-5 max-w-md text-fg-muted">An occasional email when we publish something worth reading. Confirm by email, unsubscribe in one click.</p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <NewsletterForm source="insights" />
          </div>
        </div>
      </Section>
    </>
  )
}
