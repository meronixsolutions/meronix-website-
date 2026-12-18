import type { Metadata } from 'next'
import { framework } from '@content/framework'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { WorldExplorer } from '@/components/three/WorldExplorer'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'

export const metadata: Metadata = {
  title: 'The Ascent: An Explorable 3D World',
  description:
    'Explore the Meronix Growth Framework as a structure rising out of a mirrored sea. Fly to each floor, switch between the blueprint and the built structure, and change the light.',
  alternates: { canonical: '/experience' },
}

const legend = [
  { term: 'The sea', detail: 'Where every business starts: a level surface, full of reflections of what might be built.' },
  { term: 'Six floors', detail: 'The six stages of the Meronix Growth Framework, from Discover at the foundation to Scale at the summit.' },
  { term: 'The blueprint', detail: 'Lines drawn before anything is built. Strategy comes first, and you can switch the view to see it.' },
  { term: 'The solid structure', detail: 'Execution: the plan made real, floor by floor, by the same team that drew it.' },
  { term: 'The ember at the summit', detail: 'Growth that keeps going. Its light reaches back down through every floor.' },
]

export default function ExperiencePage() {
  return (
    <>
      <h1 className="sr-only">The Ascent: an explorable 3D world of the Meronix Growth Framework</h1>
      <div className="pt-[var(--header-h)]">
        <WorldExplorer stages={framework} />
      </div>
      <Section labelledBy="legend-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>What you are looking at</Eyebrow>
            <h2 id="legend-title" className="mt-8 font-display text-display-md font-medium tracking-display" data-reveal>
              A world built <span className="font-serif font-light italic">to explain one idea.</span>
            </h2>
            <p className="mt-6 max-w-md text-fg-muted" data-reveal>
              Growth is built, not found. It is drawn before it is constructed, and each stage rests on the one below.
            </p>
            <div className="mt-10" data-reveal>
              <ButtonLink href="/approach">Read the framework</ButtonLink>
            </div>
          </div>
          <dl className="space-y-8 lg:col-span-6 lg:col-start-7">
            {legend.map((l, i) => (
              <div key={l.term} className="border-t border-line pt-6" data-reveal style={{ ['--reveal-delay' as string]: i * 70 }}>
                <dt className="font-display text-xl font-medium">{l.term}</dt>
                <dd className="mt-2 text-fg-muted">{l.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
      <ConsultationCta intro="Start building" />
    </>
  )
}
