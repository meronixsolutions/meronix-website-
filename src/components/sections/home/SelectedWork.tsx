import { CaseStudyCard } from '@/components/work/CaseStudyCard'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import type { CaseStudy } from '@/lib/content/schemas'

export function SelectedWork({ studies }: { studies: CaseStudy[] }) {
  if (!studies.length) return null
  const allDemo = studies.every((s) => s.isDemo)
  return (
    <Section labelledBy="work-title">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <Eyebrow index="08">Selected work</Eyebrow>
            <SplitHeadline id="work-title" className="mt-8 font-display text-display-lg font-medium tracking-display" lines={['How engagements', <span key="b" className="font-serif font-light text-accent-text italic">take shape.</span>]} />
          </div>
          {allDemo && (
            <p className="max-w-sm border-l border-accent pl-5 text-sm text-fg-muted" data-reveal>
              These are clearly labelled demonstration projects that show how our case studies are structured. Client stories will be published here with each client’s approval.
            </p>
          )}
        </div>
        <ul className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studies.slice(0, 3).map((s, i) => (
            <li key={s.slug} data-reveal style={{ ['--reveal-delay' as string]: i * 120 }}>
              <CaseStudyCard study={s} index={i} />
            </li>
          ))}
        </ul>
        <div className="mt-12">
          <ButtonLink href="/work" variant="secondary">
            All work
          </ButtonLink>
        </div>
      </div>
    </Section>
  )
}
