import { company } from '@content/company'
import { TextLink } from '@/components/ui/Button'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'

export function WhoWeAre({ serviceCount }: { serviceCount: number }) {
  const facts = [
    { k: 'Headquarters', v: `${company.headquarters.city}, ${company.headquarters.region}, India` },
    { k: 'Markets', v: 'India · United States · United Kingdom · Europe' },
    { k: 'Disciplines', v: `${serviceCount} services, one accountable team` },
    { k: 'Packages', v: 'None. Every engagement is built around your goals' },
  ]
  return (
    <Section theme="paper" labelledBy="who-title">
      <div className="container-page grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Eyebrow index="02">Who we are</Eyebrow>
          <SplitHeadline
            id="who-title"
            className="mt-8 font-display text-display-lg font-medium tracking-display"
            lines={['A strategic partner,', <span key="b" className="font-serif font-light italic">not a supplier.</span>]}
          />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="space-y-6 font-serif text-[clamp(1.2rem,1.5vw,1.45rem)] leading-relaxed text-fg">
            {company.whoWeAre.map((p, i) => (
              <p key={i} data-reveal style={{ ['--reveal-delay' as string]: i * 90 }}>
                {p}
              </p>
            ))}
          </div>
          <dl className="mt-12 grid gap-px border-y border-line sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.k} className="border-b border-line py-5 sm:odd:pr-6 sm:even:pl-6 sm:nth-last-[-n+2]:border-b-0">
                <dt className="label text-fg-subtle">{f.k}</dt>
                <dd className="mt-2 text-fg">{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8">
            <TextLink href="/about" className="text-accent-text">
              More about Meronix →
            </TextLink>
          </p>
        </div>
      </div>
    </Section>
  )
}
