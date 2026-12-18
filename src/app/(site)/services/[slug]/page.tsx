import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { JsonLd } from '@/components/seo/JsonLd'
import { FaqList } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { ArrowUpRight } from '@/components/ui/Icons'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import { faqJsonLd, serviceJsonLd } from '@/lib/seo/jsonld'
import { getService, getServices } from '@/server/repositories/content'

export const revalidate = 300

export async function generateStaticParams() {
  const services = await getServices()
  return services.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: PageProps<'/services/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const service = await getService(slug)
  if (!service) return {}
  return {
    title: service.seo.title,
    description: service.seo.description,
    keywords: service.keywords,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: `${service.name} | Meronix Solutions`, description: service.seo.description, url: `/services/${service.slug}` },
  }
}

export default async function ServicePage({ params }: PageProps<'/services/[slug]'>) {
  const { slug } = await params
  const [service, all] = await Promise.all([getService(slug), getServices()])
  if (!service) notFound()
  const related = service.related.map((r) => all.find((s) => s.slug === r)).filter((s): s is NonNullable<typeof s> => Boolean(s))

  return (
    <>
      <JsonLd data={[serviceJsonLd(service), faqJsonLd(service.faqs)]} />
      <PageHero
        crumbs={[
          { name: 'Services', path: '/services' },
          { name: service.name, path: `/services/${service.slug}` },
        ]}
        eyebrow={`${service.index} — ${service.name}`}
        title={service.headline}
        size="lg"
        lead={service.intro}
        aside={
          <div className="border border-line bg-canvas-raised p-6">
            <p className="label text-fg-subtle">In this service</p>
            <ul className="mt-4 space-y-2 text-sm text-fg-muted">
              {service.capabilities.map((c) => (
                <li key={c.title} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-accent" />
                  {c.title}
                </li>
              ))}
            </ul>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`/contact?service=${service.slug}`} size="lg">
            Discuss {service.shortName.toLowerCase() === 'lead gen' ? 'lead generation' : service.shortName.toLowerCase()}
          </ButtonLink>
          <ButtonLink href="#approach" size="lg" variant="secondary" arrow={false}>
            How we work
          </ButtonLink>
        </div>
      </PageHero>

      {/* 1. The business problem */}
      <Section labelledBy="problem-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow index="01">The business problem</Eyebrow>
            <SplitHeadline id="problem-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={[service.problem.title]} />
            <p className="mt-6 text-lg text-fg-muted" data-reveal>
              {service.problem.body}
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="label text-fg-subtle">Signs you might recognise</p>
            <ul className="mt-6">
              {service.problem.signals.map((sig, i) => (
                <li key={sig} data-reveal style={{ ['--reveal-delay' as string]: i * 70 }} className="flex items-baseline gap-5 border-b border-line py-5 first:border-t">
                  <span className="font-mono text-xs text-accent-text">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-serif text-xl text-fg italic">{sig}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* 2. Our approach */}
      <Section theme="paper" id="approach" labelledBy="approach-title">
        <div className="container-page">
          <Eyebrow index="02">The Meronix approach</Eyebrow>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <SplitHeadline id="approach-title" className="font-display text-display-lg font-medium tracking-display lg:col-span-7" lines={[service.approach.title]} />
            <p className="text-lg text-fg-muted lg:col-span-5" data-reveal>
              {service.approach.body}
            </p>
          </div>
          <ol className="mt-16 grid gap-px border border-line bg-line md:grid-cols-3">
            {service.approach.principles.map((p, i) => (
              <li key={p.title} data-reveal style={{ ['--reveal-delay' as string]: i * 100 }} className="bg-canvas p-8">
                <span className="font-mono text-xs text-accent-text">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-10 font-display text-2xl font-medium tracking-tight">{p.title}</h3>
                <p className="mt-3 text-fg-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* 3. Capabilities */}
      <Section labelledBy="capabilities-title">
        <div className="container-page">
          <Eyebrow index="03">Capabilities</Eyebrow>
          <SplitHeadline id="capabilities-title" className="mt-8 max-w-[20ch] font-display text-display-lg font-medium tracking-display" lines={['What this covers.']} />
          <dl className="mt-14 grid gap-x-14 md:grid-cols-2">
            {service.capabilities.map((c, i) => (
              <div key={c.title} data-reveal style={{ ['--reveal-delay' as string]: (i % 2) * 80 }} className="group border-t border-line py-8">
                <dt className="flex items-baseline gap-4 font-display text-xl font-medium tracking-tight md:text-2xl">
                  <span className="font-mono text-xs text-fg-subtle transition-colors group-hover:text-accent-text">{String(i + 1).padStart(2, '0')}</span>
                  {c.title}
                </dt>
                <dd className="mt-3 pl-9 text-fg-muted">{c.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* 4. Engagement process */}
      <Section className="border-y border-line bg-canvas-sunken" labelledBy="process-title">
        <div className="container-page">
          <Eyebrow index="04">Engagement process</Eyebrow>
          <SplitHeadline id="process-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={['How an engagement unfolds.']} />
          <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
            <span aria-hidden className="absolute top-[1.1rem] right-0 left-0 hidden h-px bg-gradient-to-r from-accent via-line-strong to-transparent md:block" />
            {service.process.map((step, i) => (
              <li key={step.title} data-reveal style={{ ['--reveal-delay' as string]: i * 110 }} className="relative">
                <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-accent bg-canvas-sunken font-mono text-xs text-accent-text">{i + 1}</span>
                <h3 className="mt-6 font-display text-xl font-medium">{step.title}</h3>
                <p className="mt-2 text-sm text-fg-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* 5. Business value */}
      <Section labelledBy="value-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="05">Business value</Eyebrow>
            <SplitHeadline id="value-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={['What you can expect.']} />
            <p className="mt-6 text-sm text-fg-subtle" data-reveal>
              Outcomes depend on your market, offer and many factors beyond marketing, so we don’t promise specific results. We do commit to clear objectives, honest measurement and continuous improvement.
            </p>
          </div>
          <ul className="grid gap-px self-start border border-line bg-line sm:grid-cols-3 lg:col-span-8">
            {service.value.map((v, i) => (
              <li key={v.title} data-reveal style={{ ['--reveal-delay' as string]: i * 100 }} className="bg-canvas p-8">
                <p className="font-display text-display-sm font-medium text-accent-text">{v.title}</p>
                <p className="mt-4 text-fg-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 6. FAQ */}
      <Section theme="paper" labelledBy="faq-title">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="06">FAQ</Eyebrow>
            <h2 id="faq-title" className="mt-8 font-display text-display-md font-medium tracking-display">
              {service.name}: common questions
            </h2>
          </div>
          <FaqList faqs={service.faqs} className="lg:col-span-8" />
        </div>
      </Section>

      {/* Related */}
      {related.length > 0 && (
        <Section labelledBy="related-title" className="py-20! md:py-24!">
          <div className="container-page">
            <p id="related-title" className="label text-fg-subtle">
              Often combined with
            </p>
            <ul className="mt-6 grid gap-px border border-line bg-line md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug} className="bg-canvas">
                  <Link href={`/services/${r.slug}`} className="group flex items-center justify-between gap-4 p-6 transition-colors hover:bg-canvas-raised">
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-accent-text">{r.index}</span>
                      <span className="font-display text-xl font-medium">{r.name}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      <ConsultationCta intro={`Talk to us about ${service.name.toLowerCase()}`} serviceSlug={service.slug} />
    </>
  )
}
