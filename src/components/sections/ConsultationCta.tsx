import Link from 'next/link'
import { ArrowUpRight } from '@/components/ui/Icons'

/**
 * The closing conversion moment used across the site. Three honest paths,
 * from lowest to highest commitment. No scarcity, no countdowns.
 */
export function ConsultationCta({ heading, intro, serviceSlug }: { heading?: string; intro?: string; serviceSlug?: string }) {
  const contactHref = serviceSlug ? `/contact?service=${serviceSlug}` : '/contact'
  return (
    <section aria-labelledby="cta-title" className="theme-night relative overflow-hidden bg-void py-28 md:py-40">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-[-55%] left-1/2 h-[110%] w-[110%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,110,50,0.5),rgba(255,91,31,0.14)_45%,transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-[22%] h-px bg-gradient-to-r from-transparent via-apricot/60 to-transparent" />
      </div>
      <div className="container-page relative">
        <p className="label text-fg-subtle" data-reveal>
          {intro ?? 'Start the conversation'}
        </p>
        <h2 id="cta-title" className="mt-8 font-display text-display-xl font-medium tracking-display" data-reveal>
          {heading ?? (
            <>
              One call away
              <br />
              <span className="font-serif font-light text-accent-text italic">from a solution.</span>
            </>
          )}
        </h2>
        <div className="mt-14 grid gap-px border border-line bg-line md:grid-cols-3">
          {[
            { href: '/growth-assessment', k: 'Take the growth assessment', v: 'Ten minutes, ten questions, an honest summary of where to focus.' },
            { href: '/start-a-project', k: 'Build a project brief', v: 'Describe your objectives, timeline and scope, step by step.' },
            { href: contactHref, k: 'Book a consultation', v: 'Tell us briefly what you need and we’ll arrange a call.' },
          ].map((p, i) => (
            <Link
              key={p.href}
              href={p.href}
              data-tilt="5"
              className={`group relative flex min-h-48 flex-col justify-between p-7 transition-colors md:p-9 ${i === 2 ? 'bg-accent text-accent-fg hover:bg-fg hover:text-canvas' : 'bg-void hover:bg-night'}`}
            >
              <span className="flex items-start justify-between gap-4">
                <span className="font-display text-2xl font-medium tracking-tight">{p.k}</span>
                <ArrowUpRight className="mt-1 h-5 w-5 transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1" />
              </span>
              <span className={i === 2 ? 'opacity-80' : 'text-fg-muted'}>{p.v}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
