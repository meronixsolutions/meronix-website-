import { company } from '@content/company'
import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'

/** The four differentiators, set as architectural "principles" on a drafting grid. */
export function WhyMeronix() {
  return (
    <Section theme="paper" labelledBy="why-title" className="overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:72px_72px] opacity-50 [mask-image:radial-gradient(80%_70%_at_50%_40%,#000,transparent)]" />
      <div className="container-page relative">
        <Eyebrow index="05">Why Meronix</Eyebrow>
        <SplitHeadline
          id="why-title"
          className="mt-8 max-w-[20ch] font-display text-display-lg font-medium tracking-display"
          lines={['Four commitments that', <span key="b" className="font-serif font-light italic">shape every engagement.</span>]}
        />
        <ol className="mt-20 grid gap-x-16 md:grid-cols-2">
          {company.differentiators.map((d, i) => (
            <li key={d.key} data-reveal style={{ ['--reveal-delay' as string]: (i % 2) * 120 }} className="group relative border-t border-line-strong py-10">
              <span aria-hidden className="absolute top-0 left-0 h-px w-0 bg-accent transition-[width] duration-1000 ease-out-expo group-hover:w-full" />
              <div className="flex items-baseline gap-6">
                <span className="font-mono text-sm text-accent-text">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-display text-display-sm font-medium tracking-display">{d.title}</h3>
                  <p className="mt-4 text-lg text-fg">{d.body}</p>
                  <p className="mt-3 max-w-lg text-fg-muted">{d.detail}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
