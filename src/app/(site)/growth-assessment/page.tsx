import type { Metadata } from 'next'
import { GrowthAssessment } from '@/components/interactive/GrowthAssessment'
import { PageHero } from '@/components/layout/PageHero'
import { Section } from '@/components/ui/Section'
import { getServices } from '@/server/repositories/content'

export const metadata: Metadata = {
  title: 'Growth Assessment: Where Is Your Marketing Holding You Back?',
  description:
    'Eleven quick questions about direction, positioning, visibility, demand, conversion and measurement. Get a transparent growth profile and suggested priorities in about three minutes.',
  alternates: { canonical: '/growth-assessment' },
}

export default async function GrowthAssessmentPage() {
  const services = await getServices()
  return (
    <>
      <PageHero
        size="lg"
        crumbs={[{ name: 'Growth assessment', path: '/growth-assessment' }]}
        eyebrow="Growth assessment · about 3 minutes"
        title={
          <>
            Where is growth <span className="font-serif font-light text-accent-text italic">getting stuck?</span>
          </>
        }
        lead="Eleven quick questions. You will see a growth profile and suggested priorities straight away, with the scoring shown in full. Nothing is sent unless you choose to."
      />
      <Section className="min-h-[70vh] pt-16 md:pt-24">
        <div className="container-page">
          <GrowthAssessment services={services.map(({ slug, name }) => ({ slug, name }))} />
        </div>
      </Section>
    </>
  )
}
