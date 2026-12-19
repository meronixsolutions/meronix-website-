import { Eyebrow, Section } from '@/components/ui/Section'
import { SplitHeadline } from '@/components/motion/SplitHeadline'

/** Strategic positioning: the consultancy-plus-execution model in one glance. */
export function Positioning() {
  const columns = [
    { k: 'Consultancies', v: 'advise.', note: 'A strategy document, then you are on your own.', muted: true },
    { k: 'Agencies', v: 'execute.', note: 'The brief is delivered as written, right or wrong.', muted: true },
    { k: 'Meronix', v: 'does both.', note: 'We question the brief, build the strategy, carry it out and stay accountable for what it achieves.', muted: false },
  ]
  return (
    <Section id="positioning" labelledBy="positioning-title" className="overflow-hidden outline-none">
      <div className="container-page">
        <Eyebrow index="01">Positioning</Eyebrow>
        <SplitHeadline
          id="positioning-title"
          className="mt-8 max-w-[18ch] font-display text-display-xl font-medium tracking-display"
          lines={[
            'Most agencies take a brief.',
            <span key="2" className="font-serif font-light text-accent-text italic">
              We question it first.
            </span>,
          ]}
        />
        <ol className="mt-20 grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
          {columns.map((c, i) => (
            <li
              key={c.k}
              data-reveal
              data-tilt="3"
              style={{ ['--reveal-delay' as string]: i * 120 }}
              className={`relative flex min-h-[19rem] flex-col justify-between bg-canvas p-8 md:p-10 ${c.muted ? '' : 'bg-[radial-gradient(120%_90%_at_100%_100%,rgba(255,91,31,0.16),transparent_60%)]'}`}
            >
              <span className="font-mono text-xs text-fg-subtle">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <p className={`font-display text-display-sm font-medium ${c.muted ? 'text-fg-subtle' : 'text-fg'}`}>
                  {c.k}{' '}
                  <span className={c.muted ? 'line-through decoration-1' : 'font-serif text-accent-text italic'}>{c.v}</span>
                </p>
                <p className={`mt-4 max-w-sm ${c.muted ? 'text-fg-subtle' : 'text-fg-muted'}`}>{c.note}</p>
              </div>
              {!c.muted && <span aria-hidden className="absolute top-0 right-0 h-full w-px bg-gradient-to-b from-accent to-transparent" />}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
