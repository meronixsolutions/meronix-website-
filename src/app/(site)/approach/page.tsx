import type { Metadata } from 'next'
import { approachFaqs } from '@content/faqs'
import { framework, journeyScenarios } from '@content/framework'
import { FrameworkExplorer } from '@/components/interactive/FrameworkExplorer'
import { GrowthJourney } from '@/components/interactive/GrowthJourney'
import { PageHero } from '@/components/layout/PageHero'
import { SplitHeadline } from '@/components/motion/SplitHeadline'
import { AscentLoop } from '@/components/sections/approach/AscentLoop'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { JsonLd } from '@/components/seo/JsonLd'
import { FaqList } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, HorizonRule, Section } from '@/components/ui/Section'
import { faqJsonLd } from '@/lib/seo/jsonld'

export const metadata: Metadata = {
  title: 'Our Approach: The Meronix Growth Framework',
  description:
    'Discover, Diagnose, Strategize, Execute, Optimize, Scale. How Meronix Solutions structures growth engagements, from understanding the business to building sustainable growth.',
  alternates: { canonical: '/approach' },
}

const principles = [
  {
    title: 'Causes before channels',
    body: 'We do not recommend a tactic until we understand what is actually limiting growth. A lead problem can be a positioning, conversion or capacity problem.',
  },
  {
    title: 'Plans you can act on',
    body: 'Strategy is only useful if it can be executed. Every recommendation comes with priorities, owners, budgets and measures.',
  },
  {
    title: 'Evidence over opinion',
    body: 'We test assumptions, measure what matters and change course when the evidence says so, including when it contradicts our first idea.',
  },
  {
    title: 'Shared ownership',
    body: 'Each stage has a clear role for your team and ours. Decisions are documented, and nothing important happens out of sight.',
  },
]

export default function ApproachPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(approachFaqs)} />
      <PageHero
        crumbs={[{ name: 'Approach', path: '/approach' }]}
        eyebrow="The Meronix Growth Framework"
        title={
          <>
            Six floors. <span className="font-serif font-light text-accent-text italic">One ascent.</span>
          </>
        }
        lead="Discover, Diagnose, Strategize, Execute, Optimize, Scale. A working framework for turning an honest understanding of a business into growth it can sustain."
      >
        <ol className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs tracking-label text-fg-subtle uppercase" aria-label="Framework stages">
          {framework.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="text-accent-text">{s.number}</span>
              {s.name}
            </li>
          ))}
        </ol>
      </PageHero>

      {/* Why a framework */}
      <Section labelledBy="why-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow index="01">Why a framework</Eyebrow>
            <SplitHeadline
              id="why-title"
              className="mt-8 font-display text-display-md font-medium tracking-display"
              lines={['Most marketing fails', <span key="b" className="font-serif font-light italic">before it starts.</span>]}
            />
          </div>
          <div className="space-y-6 text-lead text-fg-muted lg:col-span-6 lg:col-start-7">
            <p data-reveal>
              Campaigns are often launched to solve problems nobody has properly diagnosed. Budgets go to channels chosen by habit, and results are judged without agreed measures.
            </p>
            <p data-reveal>
              The framework exists to prevent that. It sets the order in which the important questions get answered, so that every hour and every rupee, dollar, pound or euro goes where it can make a difference.
            </p>
            <p data-reveal className="text-base text-fg-subtle">
              It is how we structure our work. It is a practical way of working, not a certified methodology or a promise of specific results.
            </p>
          </div>
        </div>
      </Section>

      {/* Framework explorer */}
      <Section theme="night" labelledBy="framework-title" className="bg-void">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <Eyebrow index="02">Explore the stages</Eyebrow>
              <h2 id="framework-title" className="mt-8 max-w-3xl font-display text-display-md font-medium tracking-display" data-reveal>
                Climb the framework, <span className="font-serif font-light italic">floor by floor.</span>
              </h2>
            </div>
            <p className="max-w-sm text-fg-muted" data-reveal>
              Select a floor to see the questions we ask, what each stage produces, and who does what.
            </p>
          </div>
          <HorizonRule className="my-14" label="Elevation" />
          <FrameworkExplorer stages={framework} variant="full" />
        </div>
      </Section>

      {/* The loop */}
      <Section labelledBy="loop-title-h">
        <div className="container-page grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="03">Not a straight line</Eyebrow>
            <h2 id="loop-title-h" className="mt-8 font-display text-display-md font-medium tracking-display" data-reveal>
              Every loop <span className="font-serif font-light italic">starts higher.</span>
            </h2>
            <p className="mt-6 text-fg-muted" data-reveal>
              Strategy, execution and optimisation repeat. What we learn from each round of work informs the next plan, so the business climbs on evidence rather than guesswork.
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <AscentLoop />
          </div>
        </div>
      </Section>

      {/* Growth journey */}
      <Section theme="paper" labelledBy="journey-title">
        <div className="container-page">
          <Eyebrow index="04">The growth journey</Eyebrow>
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <h2 id="journey-title" className="font-display text-display-md font-medium tracking-display lg:col-span-7" data-reveal>
              See the framework applied <span className="font-serif font-light italic">to a real-world problem.</span>
            </h2>
            <p className="text-fg-muted lg:col-span-4 lg:col-start-9" data-reveal>
              Pick a situation that sounds familiar and follow it from the first conversation to sustainable growth.
            </p>
          </div>
          <div className="mt-16">
            <GrowthJourney stages={framework} scenarios={journeyScenarios} />
          </div>
        </div>
      </Section>

      {/* Principles */}
      <Section labelledBy="principles-title">
        <div className="container-page">
          <Eyebrow index="05">Principles</Eyebrow>
          <h2 id="principles-title" className="mt-8 max-w-3xl font-display text-display-md font-medium tracking-display" data-reveal>
            What holds the framework together.
          </h2>
          <div className="mt-16 grid gap-px border border-line bg-line md:grid-cols-2">
            {principles.map((p, i) => (
              <div key={p.title} className="bg-canvas p-8 md:p-12" data-reveal style={{ ['--reveal-delay' as string]: i * 80 }}>
                <span className="font-mono text-xs text-accent-text">0{i + 1}</span>
                <h3 className="mt-6 font-display text-2xl font-medium tracking-tight">{p.title}</h3>
                <p className="mt-4 max-w-md text-fg-muted">{p.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-4">
            <ButtonLink href="/growth-assessment">Take the growth assessment</ButtonLink>
            <ButtonLink href="/services" variant="secondary" arrow={false}>
              See the services
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section theme="night" className="bg-void" labelledBy="approach-faq-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="06">Questions</Eyebrow>
            <h2 id="approach-faq-title" className="mt-8 font-display text-display-md font-medium tracking-display" data-reveal>
              About the framework
            </h2>
          </div>
          <FaqList faqs={approachFaqs} className="lg:col-span-8" />
        </div>
      </Section>

      <ConsultationCta intro="Start at the foundation" />
    </>
  )
}
