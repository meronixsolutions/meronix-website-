import { puneCoordinates } from '@content/company'
import { ButtonLink } from '@/components/ui/Button'
import { HeroStage } from './HeroStage'

export function Hero() {
  return (
    <HeroStage>
      <div className="container-page flex min-h-[100svh] flex-col justify-end pt-[calc(var(--header-h)+2rem)] pb-10 md:pb-14">
        <p className="label hero-fade mb-8 max-w-md text-fg-muted max-sm:hidden" style={{ ['--d' as string]: 200 }}>
          <span className="text-accent-text">Meronix Solutions</span> — Growth marketing &amp; business strategy consultancy
        </p>

        <h1 id="hero-title" className="font-display text-display-2xl font-medium tracking-display text-fg">
          <span className="hero-line line-mask" style={{ ['--d' as string]: 250 }}>
            <span className="[font-variation-settings:'wdth'_92]">Growth doesn’t</span>
          </span>
          <span className="hero-line line-mask" style={{ ['--d' as string]: 380 }}>
            <span className="[font-variation-settings:'wdth'_92]">happen</span>
          </span>
          <span className="hero-line line-mask" style={{ ['--d' as string]: 510 }}>
            <span className="font-serif font-light text-accent-text italic">by accident.</span>
          </span>
        </h1>

        <div className="mt-7 max-w-xl md:mt-12">
          <p className="hero-fade text-lead text-fg-muted" style={{ ['--d' as string]: 900 }}>
            We diagnose what’s really holding your business back, build the strategy, then{' '}
            <span className="text-fg">do the work ourselves</span> and stay accountable for the results. A growth
            partner for ambitious SMEs in India, the US, the UK and Europe.
          </p>
          <div className="hero-fade mt-7 flex flex-wrap gap-3 md:mt-9" style={{ ['--d' as string]: 1050 }}>
            <ButtonLink href="/contact" size="lg">
              Book a consultation
            </ButtonLink>
            <ButtonLink href="/approach" size="lg" variant="secondary">
              See how we work
            </ButtonLink>
          </div>
        </div>

        <div className="hero-fade mt-10 flex items-end justify-between gap-6 border-t border-line pt-5 text-fg-subtle md:mt-14" style={{ ['--d' as string]: 1300 }}>
          <div className="flex items-center gap-4">
            <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-line">
              <span className="scroll-cue absolute inset-0 bg-accent" />
            </span>
            <span className="label text-[0.66rem]">Scroll to ascend</span>
          </div>
          <p className="label hidden text-[0.66rem] sm:block">Strategy → Execution → Shared growth</p>
          <p className="label text-[0.66rem]">Pune · {puneCoordinates}</p>
        </div>
      </div>
    </HeroStage>
  )
}
