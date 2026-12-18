import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { Section } from '@/components/ui/Section'
import { WorkGrid } from '@/components/work/WorkGrid'
import { getCaseStudies, getServices } from '@/server/repositories/content'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Work: How Meronix Engagements Take Shape',
  description: 'Case studies from Meronix Solutions. Each story explains the challenge, the strategic thinking, the execution and the verified outcomes.',
  alternates: { canonical: '/work' },
}

export default async function WorkPage() {
  const [studies, services] = await Promise.all([getCaseStudies(), getServices()])
  const allDemo = studies.length > 0 && studies.every((s) => s.isDemo)

  return (
    <>
      <PageHero
        crumbs={[{ name: 'Work', path: '/work' }]}
        eyebrow="Work"
        title={
          <>
            The thinking <span className="font-serif font-light text-accent-text italic">behind the work.</span>
          </>
        }
        lead="Every case study explains the business challenge, how we diagnosed it, what we did and what changed, with outcomes reported only when they are verified and approved by the client."
      />
      <Section>
        <div className="container-page">
          {allDemo && (
            <div className="mb-14 grid gap-6 border border-dashed border-accent/70 p-6 md:grid-cols-[auto_1fr] md:items-center md:p-8">
              <span className="label text-accent-text">Please note</span>
              <p className="text-fg-muted">
                The projects below are <strong className="font-medium text-fg">demonstrations</strong>. They describe hypothetical businesses to show how Meronix case studies are structured, and they contain no results, clients or testimonials. Real client stories will be published here with each client’s approval.
              </p>
            </div>
          )}
          {studies.length ? (
            <WorkGrid studies={studies} services={services.map(({ slug, name }) => ({ slug, name }))} />
          ) : (
            <p className="max-w-xl text-lead text-fg-muted">Case studies will be published here soon, with each client’s approval.</p>
          )}
        </div>
      </Section>
      <ConsultationCta intro="Your story could start here" />
    </>
  )
}
