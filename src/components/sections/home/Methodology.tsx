import { framework } from '@content/framework'
import { FrameworkExplorer } from '@/components/interactive/FrameworkExplorer'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'

export function Methodology() {
  return (
    <Section labelledBy="method-title">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="06">The Meronix Growth Framework</Eyebrow>
            <SplitHeadline
              id="method-title"
              className="mt-8 font-display text-display-lg font-medium tracking-display"
              lines={['From first conversation', <span key="b" className="font-serif font-light text-accent-text italic">to sustained growth.</span>]}
            />
          </div>
          <p className="max-w-md text-fg-muted lg:col-span-4 lg:col-start-9" data-reveal>
            Six stages, climbed in order and revisited as the business learns. Every engagement uses the framework, shaped to where you are today.
          </p>
        </div>
        <div className="mt-16">
          <FrameworkExplorer stages={framework} variant="compact" />
        </div>
        <div className="mt-14 flex flex-wrap gap-3">
          <ButtonLink href="/approach" variant="secondary">
            The full approach
          </ButtonLink>
          <ButtonLink href="/experience" variant="ghost">
            Climb it in 3D: The Ascent
          </ButtonLink>
        </div>
      </div>
    </Section>
  )
}
