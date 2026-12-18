import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleGrid } from '@/components/insights/ArticleGrid'
import { InsightsNav } from '@/components/insights/InsightsNav'
import { PageHero } from '@/components/layout/PageHero'
import { Section } from '@/components/ui/Section'
import { getArticles, getArticlesByCategory, getCategories } from '@/server/repositories/content'

export const revalidate = 300

export async function generateStaticParams() {
  const categories = await getCategories()
  return categories.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: PageProps<'/insights/category/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const category = (await getCategories()).find((c) => c.slug === slug)
  if (!category) return {}
  const count = (await getArticlesByCategory(slug)).length
  return {
    title: `${category.name} Insights`,
    description: category.description,
    alternates: { canonical: `/insights/category/${slug}` },
    robots: count === 0 ? { index: false, follow: true } : undefined,
  }
}

export default async function CategoryPage({ params }: PageProps<'/insights/category/[slug]'>) {
  const { slug } = await params
  const [categories, articles, all] = await Promise.all([getCategories(), getArticlesByCategory(slug), getArticles()])
  const category = categories.find((c) => c.slug === slug)
  if (!category) notFound()
  const used = categories.filter((c) => all.some((a) => a.category === c.slug))

  return (
    <>
      <PageHero
        size="lg"
        crumbs={[
          { name: 'Insights', path: '/insights' },
          { name: category.name, path: `/insights/category/${slug}` },
        ]}
        eyebrow="Insights category"
        title={category.name}
        lead={category.description}
      />
      <Section className="pt-12 md:pt-16">
        <div className="container-page">
          <InsightsNav categories={used} active={slug} />
          <div className="mt-16">
            {articles.length ? <ArticleGrid articles={articles} /> : <p className="text-lead text-fg-muted">No articles in this category yet.</p>}
          </div>
        </div>
      </Section>
    </>
  )
}
