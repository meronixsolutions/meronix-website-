import { ServiceExplorer } from '@/components/interactive/ServiceExplorer'
import { TextLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import type { Service } from '@/lib/content/schemas'

export function Challenges({ services }: { services: Service[] }) {
  return (
    <Section theme="paper" labelledBy="challenges-title">
      <div className="container-page">
        <Eyebrow index="07">Business challenges</Eyebrow>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <SplitHeadline
            id="challenges-title"
            className="font-display text-display-lg font-medium tracking-display lg:col-span-8"
            lines={['What’s holding', <span key="b" className="font-serif font-light italic">your growth back?</span>]}
          />
          <p className="text-fg-muted lg:col-span-4" data-reveal>
            Growth problems aren’t always marketing problems. Tell us what you’re seeing and we’ll show where we would start.{' '}
            <TextLink href="/industries" className="text-accent-text">
              Explore by industry
            </TextLink>
            .
          </p>
        </div>
        <div className="mt-14">
          <ServiceExplorer compact services={services.map((s) => ({ slug: s.slug, name: s.name, index: s.index, summary: s.summary }))} />
        </div>
      </div>
    </Section>
  )
}
