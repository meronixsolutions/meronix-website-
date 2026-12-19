import type { ReactNode } from 'react'
import { kinetic, plainText } from '@/components/motion/kinetic'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'

/**
 * Interior page header: breadcrumb, index label, oversized title, lead.
 * A faint horizon glow ties every page back to the world on the homepage.
 */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  children,
  aside,
  size = 'xl',
}: {
  size?: 'xl' | 'lg'
  crumbs: Crumb[]
  eyebrow: ReactNode
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
  aside?: ReactNode
}) {
  return (
    <header className="relative overflow-hidden border-b border-line pt-[calc(var(--header-h)+3.5rem)] pb-16 md:pt-[calc(var(--header-h)+6rem)] md:pb-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-1/2 right-[-20%] h-[120%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(255,91,31,0.16),transparent)]" />
        <div className="absolute right-0 bottom-0 left-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
      </div>
      <div className="container-page relative">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className={aside ? 'lg:col-span-8' : 'lg:col-span-11'}>
            <p className="label text-accent-text hero-fade">{eyebrow}</p>
            <h1 aria-label={plainText(title)} data-kinetic data-skew className={`relative mt-6 font-display font-medium tracking-display text-fg ${size === 'xl' ? 'text-display-xl' : 'text-display-lg'}`}>
              <span aria-hidden className="hero-line line-mask" style={{ ['--d' as string]: 80 }}>
                <span className="hero-chars">{kinetic(title)}</span>
              </span>
            </h1>
            {lead && (
              <div className="hero-fade mt-8 max-w-2xl text-lead text-fg-muted" style={{ ['--d' as string]: 350 }}>
                {lead}
              </div>
            )}
            {children && (
              <div className="hero-fade mt-10" style={{ ['--d' as string]: 500 }}>
                {children}
              </div>
            )}
          </div>
          {aside && (
            <div className="hero-fade lg:col-span-4" style={{ ['--d' as string]: 600 }}>
              {aside}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
