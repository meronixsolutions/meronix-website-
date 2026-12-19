import { puneCoordinates } from '@content/company'
import { kinetic } from '@/components/motion/kinetic'
import { Scramble } from '@/components/motion/Scramble'
import { ButtonLink } from '@/components/ui/Button'
import { HeroBadge } from './HeroBadge'
import { HeroStage } from './HeroStage'

const lines: Array<{ text: string; delay: number; className: string }> = [
  { text: 'Growth doesn’t', delay: 250, className: "[font-variation-settings:'wdth'_92]" },
  { text: 'happen', delay: 380, className: "[font-variation-settings:'wdth'_92]" },
  { text: 'by accident.', delay: 510, className: 'font-serif font-light text-accent-text italic' },
]

/** Each line's first character index, so letters keep rising in one sequence across lines. */
const starts = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + l.text.replace(/\s/g, '').length, 0))

export function Hero() {
  return (
    <HeroStage>
      <div className="container-page relative flex min-h-[100svh] flex-col justify-end pt-[calc(var(--header-h)+2rem)] pb-10 md:pb-14">
        <p className="label hero-fade mb-8 max-w-md text-fg-muted max-sm:hidden" style={{ ['--d' as string]: 200 }}>
          <Scramble className="text-accent-text">Meronix Solutions</Scramble>{' '}
          — Growth marketing &amp; business strategy consultancy
        </p>

        <h1 id="hero-title" aria-label="Growth doesn’t happen by accident." data-kinetic="hero" className="relative font-display text-display-2xl font-medium tracking-display text-fg">
          {lines.map((l, i) => (
            <span key={l.text} aria-hidden className="hero-line line-mask" style={{ ['--d' as string]: l.delay }}>
              <span className={`hero-chars ${l.className}`}>{kinetic(l.text, starts[i])}</span>
            </span>
          ))}
        </h1>

        <div className="mt-7 flex items-end justify-between gap-10 md:mt-12">
          <div className="max-w-xl">
            <p className="hero-drift text-lead text-fg-muted">
              We diagnose what’s really holding your business back, build the strategy, then{' '}
              <span className="text-fg">do the work ourselves</span> and stay accountable for the results. A growth
              partner for ambitious SMEs in India, the US, the UK and Europe.
            </p>
            <div className="hero-fade mt-7 flex flex-wrap gap-3 md:mt-9" style={{ ['--d' as string]: 1050 }}>
              <ButtonLink href="/contact" size="lg" data-magnetic data-cursor-label="Let’s talk">
                Book a consultation
              </ButtonLink>
              <ButtonLink href="/approach" size="lg" variant="glass" data-magnetic>
                See how we work
              </ButtonLink>
            </div>
          </div>
          <HeroBadge />
        </div>

        <div className="hero-fade mt-10 flex items-end justify-between gap-6 border-t border-line pt-5 text-fg-subtle md:mt-14" style={{ ['--d' as string]: 1300 }}>
          <div className="flex items-center gap-4">
            <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-line">
              <span className="scroll-cue absolute inset-0 bg-accent" />
            </span>
            <Scramble className="label text-[0.66rem]">Scroll to ascend</Scramble>
          </div>
          <p className="label hidden text-[0.66rem] md:block" aria-hidden>
            <span className="text-accent-text">●</span> Click anywhere to send a pulse
          </p>
          <p className="label hidden text-[0.66rem] sm:block">Strategy → Execution → Shared growth</p>
          <p className="label text-[0.66rem]">Pune · {puneCoordinates}</p>
        </div>
      </div>
    </HeroStage>
  )
}
