import type { Metadata } from 'next'
import { company } from '@content/company'
import { framework } from '@content/framework'
import { PageHero } from '@/components/layout/PageHero'
import { ModelDiagram } from '@/components/sections/about/ModelDiagram'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { ButtonLink } from '@/components/ui/Button'
import { Eyebrow, HorizonRule, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'

export const metadata: Metadata = {
  title: 'About Meronix: A Growth Consultancy That Executes',
  description:
    'Meronix Solutions is a growth marketing and business strategy consultancy headquartered in Pune, India. We think like consultants, do the work ourselves and stay accountable for results.',
  alternates: { canonical: '/about' },
}

const commitments = [
  { title: 'Honesty about fit', body: 'If we are not the right partner for what you need, we will tell you, and point you somewhere better if we can.' },
  { title: 'Clear objectives', body: 'We agree what success looks like before work begins, in terms that matter to your business.' },
  { title: 'Transparent reporting', body: 'You see what we see: what is working, what is not, and what we are changing.' },
  { title: 'No invented promises', body: 'We never guarantee results we cannot control. We commit to the quality of the thinking and the work.' },
  { title: 'Your data, your accounts', body: 'Advertising accounts, analytics and assets are set up in your name wherever possible.' },
  { title: 'Respect for your time', body: 'Concise updates, prepared meetings and decisions documented so nothing has to be repeated.' },
]

const partnership = [
  { phase: 'Before', title: 'We listen first', body: 'An initial conversation to understand the business and decide together whether there is a fit.' },
  { phase: 'Start', title: 'We define the work', body: 'Objectives, scope, responsibilities and measures, written down and agreed.' },
  { phase: 'During', title: 'We work as one team', body: 'Regular check-ins, shared plans and open channels between our team and yours.' },
  { phase: 'Always', title: 'We stay accountable', body: 'Reviews against the agreed measures, honest conclusions and adjustments when needed.' },
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: 'About', path: '/about' }]}
        eyebrow="About Meronix Solutions"
        title={
          <>
            Consultants who <span className="font-serif font-light text-accent-text italic">do the work.</span>
          </>
        }
        lead={company.summary}
      />

      {/* Company introduction */}
      <Section labelledBy="intro-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow index="01">Who we are</Eyebrow>
            <SplitHeadline id="intro-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={['Built for businesses that want', <span key="b" className="font-serif font-light italic">a partner, not a vendor.</span>]} />
          </div>
          <div className="space-y-6 font-serif text-[clamp(1.2rem,1.5vw,1.45rem)] leading-relaxed lg:col-span-6 lg:col-start-7">
            {company.whoWeAre.slice(1).map((p, i) => (
              <p key={i} data-reveal style={{ ['--reveal-delay' as string]: i * 90 }}>
                {p}
              </p>
            ))}
            <p data-reveal className="font-sans text-base text-fg-muted">
              We serve {company.audience.charAt(0).toLowerCase() + company.audience.slice(1)}
            </p>
          </div>
        </div>
      </Section>

      {/* Philosophy */}
      <Section theme="paper" labelledBy="philosophy-title" className="overflow-hidden">
        <div className="container-page">
          <Eyebrow index="02">Our philosophy</Eyebrow>
          <h2 id="philosophy-title" className="mt-10 font-display text-[clamp(2.6rem,8vw,9rem)] leading-[0.88] font-semibold tracking-display [font-variation-settings:'wdth'_112]" data-reveal>
            Your business.
            <br />
            Our expertise.
            <br />
            <span className="font-serif font-light text-accent-text italic">Shared growth.</span>
          </h2>
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {[
              ['Your business', 'The work begins with your objectives, your customers and your constraints. We adapt to you, not the other way round.'],
              ['Our expertise', 'Strategy, brand, content, design, media and lead generation, brought together by one team that understands how they connect.'],
              ['Shared growth', 'We succeed when you do. That is why we agree measures up front and report against them openly.'],
            ].map(([k, v], i) => (
              <div key={k} data-reveal style={{ ['--reveal-delay' as string]: i * 100 }} className="border-t border-line-strong pt-6">
                <p className="font-display text-xl font-medium">{k}</p>
                <p className="mt-3 text-fg-muted">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Consultancy meets execution */}
      <Section labelledBy="model-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="03">Consultancy meets execution</Eyebrow>
            <SplitHeadline id="model-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={['No hand-off.', <span key="b" className="font-serif font-light text-accent-text italic">No gap.</span>]} />
            <p className="mt-6 text-fg-muted" data-reveal>
              Consultancies tend to stop at recommendations. Agencies tend to start from a brief they didn’t question. We do both parts, which means the strategy is designed to be executed, and the execution stays faithful to the strategy.
            </p>
          </div>
          <div className="lg:col-span-8" data-reveal>
            <ModelDiagram />
          </div>
        </div>
      </Section>

      {/* Our approach + what makes us different */}
      <Section className="border-y border-line bg-canvas-sunken" labelledBy="approach-title">
        <div className="container-page">
          <Eyebrow index="04">Our approach</Eyebrow>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <SplitHeadline id="approach-title" className="font-display text-display-lg font-medium tracking-display lg:col-span-7" lines={['Six stages,', <span key="b" className="font-serif font-light italic">one direction.</span>]} />
            <div className="lg:col-span-5">
              <p className="text-fg-muted" data-reveal>
                Every engagement follows the Meronix Growth Framework: a practical sequence that keeps thinking and doing connected, adapted to where each business is today.
              </p>
              <ButtonLink href="/approach" variant="secondary" className="mt-6">
                Explore the framework
              </ButtonLink>
            </div>
          </div>
          <ol className="mt-16 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 lg:grid-cols-6">
            {framework.map((s, i) => (
              <li key={s.id} data-reveal style={{ ['--reveal-delay' as string]: i * 80 }} className="bg-canvas-sunken p-6">
                <span className="font-mono text-xs text-accent-text">{s.number}</span>
                <p className="mt-8 font-display text-xl font-medium">{s.name}</p>
                <p className="mt-2 text-sm text-fg-muted">{s.summary}</p>
              </li>
            ))}
          </ol>
          <h3 className="mt-24 font-display text-display-sm font-medium tracking-display">What makes us different</h3>
          <dl className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {company.differentiators.map((d, i) => (
              <div key={d.key} data-reveal style={{ ['--reveal-delay' as string]: (i % 2) * 90 }} className="border-t border-line pt-6">
                <dt className="flex items-baseline gap-4 font-display text-xl font-medium">
                  <span className="font-mono text-xs text-accent-text">{String(i + 1).padStart(2, '0')}</span>
                  {d.title}
                </dt>
                <dd className="mt-3 pl-8 text-fg-muted">
                  {d.body} {d.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* Strategic partnership model */}
      <Section labelledBy="partnership-title">
        <div className="container-page">
          <Eyebrow index="05">Strategic partnership model</Eyebrow>
          <SplitHeadline id="partnership-title" className="mt-8 max-w-[18ch] font-display text-display-lg font-medium tracking-display" lines={['How we work', <span key="b" className="font-serif font-light text-accent-text italic">with you.</span>]} />
          <ol className="mt-16 grid gap-6 md:grid-cols-4">
            {partnership.map((p, i) => (
              <li key={p.phase} data-reveal style={{ ['--reveal-delay' as string]: i * 110 }} className="relative border-l border-line pl-6">
                <span aria-hidden className="absolute top-0 -left-px h-12 w-px bg-accent" />
                <p className="label text-accent-text">{p.phase}</p>
                <p className="mt-6 font-display text-2xl font-medium">{p.title}</p>
                <p className="mt-3 text-fg-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Commitments */}
      <Section theme="paper" labelledBy="commitments-title">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="06">Our commitment to clients</Eyebrow>
            <SplitHeadline id="commitments-title" className="mt-8 font-display text-display-md font-medium tracking-display" lines={['Promises we can', <span key="b" className="font-serif font-light italic">actually keep.</span>]} />
          </div>
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:col-span-8">
            {commitments.map((c) => (
              <li key={c.title} data-reveal className="bg-canvas p-7">
                <p className="font-display text-xl font-medium">{c.title}</p>
                <p className="mt-3 text-fg-muted">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Global ambitions */}
      <Section labelledBy="global-title" className="overflow-hidden">
        <div className="container-page">
          <Eyebrow index="07">From Pune, for the world</Eyebrow>
          <div className="mt-8 grid gap-12 lg:grid-cols-12">
            <SplitHeadline id="global-title" className="font-display text-display-lg font-medium tracking-display lg:col-span-7" lines={['Headquartered in Pune.', <span key="b" className="font-serif font-light text-accent-text italic">Working across borders.</span>]} />
            <div className="space-y-5 text-fg-muted lg:col-span-5" data-reveal>
              <p>
                Meronix is headquartered in Pune, Maharashtra, and works with small and medium-sized businesses in India, the United States, the United Kingdom and Europe.
              </p>
              <p>We agree communication rhythms and meeting times that suit each client’s time zone, and adapt our approach to each market’s customers, channels and regulations.</p>
            </div>
          </div>
          <HorizonRule className="mt-16" label="18.5204° N · 73.8567° E" />
          <ul className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {[
              ['India', 'Headquarters · Pune'],
              ['United States', 'Market served'],
              ['United Kingdom', 'Market served'],
              ['Europe', 'Market served'],
            ].map(([k, v], i) => (
              <li key={k} data-reveal style={{ ['--reveal-delay' as string]: i * 90 }}>
                <p className="font-display text-display-sm font-medium tracking-display">{k}</p>
                <p className="label mt-2 text-fg-subtle">{v}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <ConsultationCta />
    </>
  )
}
