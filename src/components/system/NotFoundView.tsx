import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'

/** A floor that was never built. Used for unmatched URLs and missing content. */
export function NotFoundView() {
  return (
    <section className="relative flex min-h-svh items-center overflow-hidden pt-[var(--header-h)]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-[-40%] left-1/2 h-[90%] w-[90%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,91,31,0.28),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-[30%] h-px bg-gradient-to-r from-transparent via-apricot/40 to-transparent" />
        <svg viewBox="0 0 200 300" className="absolute right-[8%] bottom-[30%] h-[55%] opacity-40" fill="none" stroke="var(--lilac)" strokeWidth="0.6" strokeDasharray="3 4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={20 + i * 8} y={250 - i * 44} width={160 - i * 16} height={34} />
          ))}
        </svg>
      </div>
      <div className="container-page relative">
        <p className="label text-accent-text">Error 404 · Floor not found</p>
        <h1 className="mt-6 max-w-4xl font-display text-display-xl font-medium tracking-display">
          This floor was <span className="font-serif font-light text-accent-text italic">never built.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lead text-fg-muted">The page you are looking for does not exist or has moved. Here are some solid places to stand instead.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/">Back to the homepage</ButtonLink>
          <ButtonLink href="/services" variant="secondary" arrow={false}>
            Services
          </ButtonLink>
          <ButtonLink href="/contact" variant="secondary" arrow={false}>
            Contact
          </ButtonLink>
        </div>
        <p className="mt-10 text-sm text-fg-subtle">
          Looking for an article? <Link href="/insights" className="underline underline-offset-4 hover:text-fg">Search insights</Link>.
        </p>
      </div>
    </section>
  )
}
