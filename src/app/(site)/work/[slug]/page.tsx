import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { JsonLd } from '@/components/seo/JsonLd'
import { Eyebrow, Section } from '@/components/ui/Section'
import { ArrowUpRight } from '@/components/ui/Icons'
import { CaseStudyCard, DemoBadge } from '@/components/work/CaseStudyCard'
import { absoluteUrl } from '@/lib/site'
import { getCaseStudies, getCaseStudy, getServices } from '@/server/repositories/content'

export const revalidate = 300

export async function generateStaticParams() {
  const studies = await getCaseStudies()
  return studies.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const study = await getCaseStudy(slug)
  if (!study) return {}
  return {
    title: study.seo.title,
    description: study.seo.description,
    alternates: { canonical: `/work/${study.slug}` },
    // Demonstrations are useful to visitors but should never be indexed as if they were client work.
    robots: study.isDemo ? { index: false, follow: true } : undefined,
    openGraph: { title: study.seo.title, description: study.seo.description, url: `/work/${study.slug}` },
  }
}

const chapters = [
  { key: 'overview', label: 'Overview' },
  { key: 'challenge', label: 'The challenge' },
  { key: 'initialSituation', label: 'Where things stood' },
  { key: 'strategicThinking', label: 'Strategic thinking' },
  { key: 'execution', label: 'Execution' },
] as const

export default async function CaseStudyPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params
  const [study, all, services] = await Promise.all([getCaseStudy(slug), getCaseStudies(), getServices()])
  if (!study) notFound()
  const serviceList = study.services.map((s) => services.find((x) => x.slug === s)).filter((s): s is NonNullable<typeof s> => Boolean(s))
  const others = all.filter((s) => s.slug !== study.slug).slice(0, 2)
  const testimonial = study.testimonial?.approved ? study.testimonial : null

  return (
    <>
      {!study.isDemo && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: study.seo.title,
            description: study.summary,
            url: absoluteUrl(`/work/${study.slug}`),
            publisher: { '@type': 'Organization', name: 'Meronix Solutions' },
          }}
        />
      )}
      <PageHero
        size="lg"
        crumbs={[
          { name: 'Work', path: '/work' },
          { name: study.clientName, path: `/work/${study.slug}` },
        ]}
        eyebrow={
          <span className="inline-flex flex-wrap items-center gap-4">
            {study.industry}
            {study.isDemo && <DemoBadge />}
          </span>
        }
        title={study.clientName}
        lead={study.summary}
        aside={
          <dl className="grid gap-6 border border-line bg-canvas-raised/70 p-6 backdrop-blur">
            <div>
              <dt className="label text-fg-subtle">Industry</dt>
              <dd className="mt-2">{study.industry}</dd>
            </div>
            {study.year && (
              <div>
                <dt className="label text-fg-subtle">Year</dt>
                <dd className="mt-2">{study.year}</dd>
              </div>
            )}
            <div>
              <dt className="label text-fg-subtle">Services</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {serviceList.map((s) => (
                  <Link key={s.slug} href={`/services/${s.slug}`} className="rounded-full border border-line-strong px-3 py-1 text-sm text-fg-muted hover:border-accent hover:text-fg">
                    {s.name}
                  </Link>
                ))}
              </dd>
            </div>
          </dl>
        }
      />

      {study.isDemo && (
        <div className="border-b border-dashed border-accent/60 bg-accent/8">
          <p className="container-page py-4 text-sm text-fg-muted">
            <strong className="font-medium text-accent-text">Demonstration case study.</strong> This page describes a hypothetical business to show how Meronix case studies are presented. It is not a record of a real client project, and it reports no results.
          </p>
        </div>
      )}

      <Section>
        <div className="container-page grid gap-16 lg:grid-cols-12">
          <nav aria-label="Case study chapters" className="hidden lg:col-span-3 lg:block">
            <ol className="sticky top-[calc(var(--header-h)+2rem)] space-y-3 border-l border-line pl-5">
              {chapters.map((c, i) => (
                <li key={c.key}>
                  <a href={`#${c.key}`} className="flex gap-3 text-sm text-fg-muted transition-colors hover:text-fg">
                    <span className="font-mono text-xs text-accent-text">0{i + 1}</span>
                    {c.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#deliverables" className="flex gap-3 text-sm text-fg-muted transition-colors hover:text-fg">
                  <span className="font-mono text-xs text-accent-text">0{chapters.length + 1}</span>
                  Deliverables and outcomes
                </a>
              </li>
            </ol>
          </nav>

          <div className="space-y-20 lg:col-span-8 lg:col-start-5">
            {chapters.map((c, i) => (
              <section key={c.key} id={c.key} aria-labelledby={`${c.key}-h`} className="scroll-mt-[calc(var(--header-h)+2rem)]" data-reveal>
                <Eyebrow index={`0${i + 1}`}>{c.label}</Eyebrow>
                <h2 id={`${c.key}-h`} className="sr-only">
                  {c.label}
                </h2>
                <p className={i === 0 ? 'mt-6 font-serif text-[clamp(1.35rem,2vw,1.9rem)] leading-snug' : 'mt-6 text-lead text-fg-muted'}>{study[c.key]}</p>
              </section>
            ))}

            {study.gallery.length > 0 && (
              <section aria-label="Gallery" className="grid gap-4 sm:grid-cols-2">
                {study.gallery.map((g) => (
                  <figure key={g.src} className="overflow-hidden border border-line">
                    <Image src={g.src} alt={g.alt} width={1200} height={800} className="h-auto w-full" sizes="(min-width: 1024px) 33vw, 100vw" />
                    {g.caption && <figcaption className="p-3 text-sm text-fg-subtle">{g.caption}</figcaption>}
                  </figure>
                ))}
              </section>
            )}

            <section id="deliverables" aria-labelledby="deliverables-h" className="scroll-mt-[calc(var(--header-h)+2rem)] grid gap-12 border-t border-line pt-14 md:grid-cols-2">
              <div>
                <h2 id="deliverables-h" className="label text-fg-subtle">
                  Deliverables
                </h2>
                <ul className="mt-5 space-y-3">
                  {study.deliverables.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="label text-fg-subtle">Outcomes</h2>
                <ul className="mt-5 space-y-5">
                  {study.outcomes.map((o) => (
                    <li key={o.label} className={o.verified ? '' : 'border border-dashed border-line-strong p-4'}>
                      <p className="font-display text-lg font-medium">{o.label}</p>
                      <p className="mt-1 text-fg-muted">{o.detail}</p>
                      {o.verified && <p className="label mt-2 text-[0.6rem] text-accent-text">Verified with the client</p>}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {testimonial && (
              <figure className="border-l-2 border-accent pl-8">
                <blockquote className="font-serif text-2xl leading-snug italic md:text-3xl">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-6 text-sm text-fg-muted">
                  <span className="text-fg">{testimonial.name}</span>, {testimonial.role}
                </figcaption>
              </figure>
            )}

            {study.media.length > 0 && (
              <ul className="space-y-2">
                {study.media.map((m) => (
                  <li key={m.url}>
                    <a href={m.url} rel="noopener noreferrer" target="_blank" className="inline-flex items-center gap-2 text-accent-text underline underline-offset-4">
                      {m.title} <ArrowUpRight className="h-3.5 w-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Section>

      {others.length > 0 && (
        <Section theme="night" className="bg-void" labelledBy="more-work">
          <div className="container-page">
            <Eyebrow>More work</Eyebrow>
            <h2 id="more-work" className="mt-6 font-display text-display-sm font-medium tracking-display">
              Keep exploring
            </h2>
            <ul className="mt-12 grid gap-6 md:grid-cols-2">
              {others.map((s) => (
                <li key={s.slug}>
                  <CaseStudyCard study={s} index={all.indexOf(s)} />
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <ConsultationCta />
    </>
  )
}
