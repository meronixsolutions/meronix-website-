import type { Metadata } from 'next'
import Link from 'next/link'
import { ServiceExplorer } from '@/components/interactive/ServiceExplorer'
import { PageHero } from '@/components/layout/PageHero'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { ArrowUpRight } from '@/components/ui/Icons'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import { getServices } from '@/server/repositories/content'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Services: Strategy, Branding, Social, Content, Design, Performance & Lead Generation',
  description:
    'Seven growth disciplines from one accountable team: marketing strategy, branding, social media management, content creation, graphic design, performance marketing and B2B lead generation.',
  alternates: { canonical: '/services' },
}

export default async function ServicesPage() {
  const services = await getServices()
  return (
    <>
      <PageHero
        crumbs={[{ name: 'Services', path: '/services' }]}
        eyebrow="Capabilities"
        title={
          <>
            Seven disciplines. <span className="font-serif font-light text-accent-text italic">One partner.</span>
          </>
        }
        lead="Every engagement combines the capabilities your business needs, in the order it needs them. We think like consultants and deliver the work ourselves, so strategy and execution never drift apart."
      />

      <Section labelledBy="all-services">
        <div className="container-page">
          <h2 id="all-services" className="sr-only">
            All services
          </h2>
          <ol className="grid gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
            {services.map((s, i) => (
              <li key={s.slug} data-reveal style={{ ['--reveal-delay' as string]: (i % 3) * 90 }} className="bg-canvas">
                <Link href={`/services/${s.slug}`} className="group relative flex h-full min-h-[22rem] flex-col justify-between p-8 transition-colors duration-500 hover:bg-canvas-raised md:p-10">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-sm text-accent-text">{s.index}</span>
                    <ArrowUpRight className="h-5 w-5 text-fg-subtle transition-all duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent-text" />
                  </div>
                  <div>
                    <h3 className="font-display text-display-sm font-medium tracking-display transition-[font-variation-settings] duration-700 ease-out-expo group-hover:[font-variation-settings:'wdth'_115]">{s.name}</h3>
                    <p className="mt-3 font-serif text-lg text-fg italic">{s.tagline}</p>
                    <p className="mt-4 text-sm text-fg-muted">{s.summary}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section theme="paper" id="explorer" labelledBy="explorer-title">
        <div className="container-page">
          <Eyebrow index="↳">Service explorer</Eyebrow>
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <SplitHeadline
              id="explorer-title"
              className="font-display text-display-lg font-medium tracking-display lg:col-span-8"
              lines={['Start from the problem,', <span key="b" className="font-serif font-light italic">not the service.</span>]}
            />
            <p className="text-fg-muted lg:col-span-4">Choose the challenges you recognise. We’ll show which capabilities address them and why.</p>
          </div>
          <div className="mt-14">
            <ServiceExplorer services={services.map((s) => ({ slug: s.slug, name: s.name, index: s.index, summary: s.summary }))} />
          </div>
        </div>
      </Section>

      <ConsultationCta />
    </>
  )
}
