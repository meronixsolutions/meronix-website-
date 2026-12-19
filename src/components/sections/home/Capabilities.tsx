import { ServiceGallery } from '@/components/services/ServiceGallery'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import type { Service } from '@/lib/content/schemas'

export function Capabilities({ services }: { services: Service[] }) {
  return (
    <Section labelledBy="capabilities-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <Eyebrow index="04">Capabilities</Eyebrow>
            <SplitHeadline
              id="capabilities-title"
              className="mt-8 max-w-[16ch] font-display text-display-lg font-medium tracking-display"
              lines={['Seven disciplines.', <span key="b" className="font-serif font-light text-accent-text italic">One accountable team.</span>]}
            />
          </div>
          <p className="max-w-sm text-fg-muted" data-reveal>
            Strategy, brand and execution in one place, combined differently for every business. No fixed packages.
          </p>
        </div>
      </div>
      <div className="mt-16">
        <ServiceGallery
          items={services.map((s) => ({
            slug: s.slug,
            index: s.index,
            name: s.name,
            tagline: s.tagline,
            capabilities: s.capabilities.map((c) => c.title),
          }))}
        />
      </div>
      <div className="container-page">
        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href="/services" variant="secondary">
            Explore all services
          </ButtonLink>
          <ButtonLink href="/services#explorer" variant="ghost">
            Find the right mix for your challenge
          </ButtonLink>
        </div>
      </div>
    </Section>
  )
}
