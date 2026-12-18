import type { Metadata } from 'next'
import { challenges } from '@content/challenges'
import { industries } from '@content/industries'
import { IndustryAtlas } from '@/components/interactive/IndustryAtlas'
import { PageHero } from '@/components/layout/PageHero'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, HorizonRule, Section } from '@/components/ui/Section'
import { getServices } from '@/server/repositories/content'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Industries: Growth Marketing for SMEs Across Sectors',
  description:
    'The sectors Meronix Solutions is equipped to support, from professional services and B2B companies to manufacturing, retail, healthcare, education and emerging startups.',
  alternates: { canonical: '/industries' },
}

export default async function IndustriesPage() {
  const services = await getServices()
  const lite = services.map(({ slug, name, shortName }) => ({ slug, name, shortName }))

  return (
    <>
      <PageHero
        crumbs={[{ name: 'Industries', path: '/industries' }]}
        eyebrow="Industries"
        title={
          <>
            Different markets. <span className="font-serif font-light text-accent-text italic">Same discipline.</span>
          </>
        }
        lead="Every sector has its own buyers, sales cycles and constraints. The thinking that drives growth, understanding the business before choosing the tactics, applies to all of them."
      />

      <Section theme="night" className="bg-void" labelledBy="atlas-title">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <Eyebrow index="01">The atlas</Eyebrow>
              <h2 id="atlas-title" className="mt-8 max-w-3xl font-display text-display-md font-medium tracking-display" data-reveal>
                Ten sectors, <span className="font-serif font-light italic">seven disciplines.</span>
              </h2>
            </div>
            <p className="max-w-sm text-fg-muted" data-reveal>
              Choose a sector to see its common challenges, how we would approach them, and the services that usually matter most.
            </p>
          </div>
          <HorizonRule className="my-14" label="Orbit" />
          <IndustryAtlas industries={industries} services={lite} />
          <p className="mt-14 max-w-2xl text-sm text-fg-subtle">
            These are sectors we are equipped to support. They are not a list of current or past clients. Industry pages describe common patterns; every business gets its own diagnosis.
          </p>
        </div>
      </Section>

      <Section labelledBy="cross-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow index="02">Across every sector</Eyebrow>
            <h2 id="cross-title" className="mt-8 font-display text-display-md font-medium tracking-display" data-reveal>
              The challenges are <span className="font-serif font-light italic">more alike than they look.</span>
            </h2>
            <p className="mt-6 max-w-md text-fg-muted" data-reveal>
              Whatever the industry, growth tends to stall for a handful of reasons. Recognise one? The service explorer shows which disciplines address it, and why.
            </p>
            <div className="mt-10" data-reveal>
              <ButtonLink href="/services#explorer">Open the service explorer</ButtonLink>
            </div>
          </div>
          <ul className="grid gap-px self-start border border-line bg-line sm:grid-cols-2 lg:col-span-7">
            {challenges.map((c, i) => (
              <li key={c.id} className="bg-canvas p-6" data-reveal style={{ ['--reveal-delay' as string]: (i % 4) * 60 }}>
                <p className="font-display text-lg font-medium tracking-tight">{c.label}</p>
                <p className="mt-2 text-sm text-fg-muted">{c.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <ConsultationCta heading="Tell us about your market." intro="Your sector, your situation" />
    </>
  )
}
