import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleBody, headingsFrom } from '@/components/insights/ArticleBody'
import { ArticleCard } from '@/components/insights/ArticleCard'
import { ArticleCover } from '@/components/insights/ArticleCover'
import { ReadingProgress } from '@/components/insights/ReadingProgress'
import { ShareLinks } from '@/components/insights/ShareLinks'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { JsonLd } from '@/components/seo/JsonLd'
import { Eyebrow, Section } from '@/components/ui/Section'
import { absoluteUrl } from '@/lib/site'
import { articleJsonLd } from '@/lib/seo/jsonld'
import { formatDate } from '@/lib/utils'
import { getArticle, getArticles, getAuthors, getRelatedArticles } from '@/server/repositories/content'

export const revalidate = 300

export async function generateStaticParams() {
  const articles = await getArticles()
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: PageProps<'/insights/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const a = await getArticle(slug)
  if (!a) return {}
  const title = a.seo?.title ?? a.title
  const description = a.seo?.description ?? a.excerpt
  return {
    title,
    description,
    alternates: { canonical: `/insights/${a.slug}` },
    authors: [{ name: a.authorName }],
    keywords: a.tags,
    openGraph: {
      type: 'article',
      title,
      description,
      url: `/insights/${a.slug}`,
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt ?? a.publishedAt,
      section: a.categoryName,
      tags: a.tags,
      ...(a.coverImage ? { images: [{ url: a.coverImage, alt: a.coverAlt ?? '' }] } : {}),
    },
  }
}

export default async function ArticlePage({ params }: PageProps<'/insights/[slug]'>) {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) notFound()
  const [related, authors] = await Promise.all([getRelatedArticles(article), getAuthors()])
  const author = authors.find((x) => x.slug === article.author)
  const toc = headingsFrom(article.body)
  const url = absoluteUrl(`/insights/${article.slug}`)

  return (
    <>
      <ReadingProgress />
      <JsonLd
        data={articleJsonLd({
          slug: article.slug,
          title: article.title,
          excerpt: article.excerpt,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          authorName: article.authorName,
          categoryName: article.categoryName,
          coverImage: article.coverImage,
        })}
      />
      <article>
        <header className="relative border-b border-line pt-[calc(var(--header-h)+3rem)] pb-14 md:pt-[calc(var(--header-h)+5rem)]">
          <div className="container-page">
            <Breadcrumbs
              items={[
                { name: 'Insights', path: '/insights' },
                { name: article.categoryName, path: `/insights/category/${article.category}` },
                { name: article.title, path: `/insights/${article.slug}` },
              ]}
            />
            <div className="mt-10 max-w-5xl">
              <Link href={`/insights/category/${article.category}`} className="label text-accent-text hover:text-fg hero-fade">
                {article.categoryName}
              </Link>
              <h1 className="mt-6 font-display text-display-lg font-medium tracking-display">
                <span className="hero-line line-mask" style={{ ['--d' as string]: 80 }}>
                  <span>{article.title}</span>
                </span>
              </h1>
              <p className="hero-fade mt-8 max-w-3xl font-serif text-[clamp(1.3rem,1.8vw,1.7rem)] leading-snug text-fg-muted italic" style={{ ['--d' as string]: 300 }}>
                {article.excerpt}
              </p>
              <dl className="hero-fade mt-10 flex flex-wrap gap-x-10 gap-y-4 text-sm" style={{ ['--d' as string]: 450 }}>
                <div>
                  <dt className="label text-fg-subtle">Written by</dt>
                  <dd className="mt-1.5">{article.authorName}</dd>
                </div>
                <div>
                  <dt className="label text-fg-subtle">Published</dt>
                  <dd className="mt-1.5">
                    <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                  </dd>
                </div>
                {article.updatedAt && article.updatedAt !== article.publishedAt && (
                  <div>
                    <dt className="label text-fg-subtle">Updated</dt>
                    <dd className="mt-1.5">
                      <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="label text-fg-subtle">Reading time</dt>
                  <dd className="mt-1.5">{article.readingMinutes} minutes</dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        <div className="container-page">
          <ArticleCover article={article} priority className="mt-12 aspect-[21/9] max-h-[32rem] w-full" />
        </div>

        <Section className="py-16 md:py-24">
          <div className="container-page grid gap-14 lg:grid-cols-12">
            <aside className="lg:col-span-3">
              <div className="space-y-10 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                {toc.length > 1 && (
                  <nav aria-label="In this article">
                    <p className="label text-fg-subtle">In this article</p>
                    <ol className="mt-4 space-y-2.5 border-l border-line pl-4 text-sm">
                      {toc.map((h) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`} className="text-fg-muted transition-colors hover:text-fg">
                            {h.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
                <ShareLinks url={url} title={article.title} />
              </div>
            </aside>
            <div className="lg:col-span-8 lg:col-start-5 xl:col-span-7 xl:col-start-5">
              <ArticleBody markdown={article.body} />

              {article.tags.length > 0 && (
                <ul className="mt-14 flex flex-wrap gap-2" aria-label="Tags">
                  {article.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-fg-subtle">
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}

              {author && (
                <div className="mt-14 border-t border-line pt-10">
                  <p className="label text-fg-subtle">About the author</p>
                  <p className="mt-3 font-display text-xl font-medium">{author.name}</p>
                  <p className="text-sm text-fg-subtle">{author.role}</p>
                  <p className="mt-3 max-w-xl text-fg-muted">{author.bio}</p>
                </div>
              )}

              <p className="mt-10 text-sm text-fg-subtle">
                This article offers general perspectives, not advice for any specific business. Every situation deserves its own diagnosis.
              </p>
            </div>
          </div>
        </Section>
      </article>

      {related.length > 0 && (
        <Section theme="night" className="bg-void" labelledBy="related-title">
          <div className="container-page">
            <Eyebrow>Keep reading</Eyebrow>
            <h2 id="related-title" className="mt-6 font-display text-display-sm font-medium tracking-display">
              Related insights
            </h2>
            <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3">
              {related.map((a) => (
                <li key={a.slug}>
                  <ArticleCard article={a} />
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <ConsultationCta heading="Recognise your business in this?" intro="Talk it through" />
    </>
  )
}
