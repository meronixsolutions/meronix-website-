'use client'

import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { Wordmark } from '@/components/brand/Logo'
import { SoundToggle } from '@/components/fx/SoundToggle'
import { ArrowUpRight, Close } from '@/components/ui/Icons'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'

export type MenuData = {
  primary: { label: string; href: string }[]
  services: { slug: string; name: string; index: string }[]
  tools: { label: string; href: string; description?: string }[]
  contactEmail: string
  location: string
}

const ease = [0.16, 1, 0.3, 1] as const

/**
 * Full-screen index menu (all breakpoints). A modal dialog with focus trap,
 * Escape to close and scroll lock. It opens as a lens of smoked glass that
 * grows out of the Menu button, so the page stays faintly visible behind it.
 * Big numbered links are the primary routes; hovering one writes its name
 * across the glass in outline. Services, tools and contact sit alongside so
 * any page is two moves away.
 */
export function FullscreenMenu({
  open,
  onClose,
  data,
  origin,
}: {
  open: boolean
  onClose: () => void
  data: MenuData
  origin?: { x: number; y: number } | null
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = usePrefersReducedMotion()
  const [hovered, setHovered] = useState<string | null>(null)
  useFocusTrap(ref, open, onClose)

  const links = [{ label: 'Home', href: '/' }, ...data.primary, { label: 'Contact', href: '/contact' }]
  const at = origin ? `${Math.round(origin.x)}px ${Math.round(origin.y)}px` : '100% 0%'

  return (
    <AnimatePresence onExitComplete={() => setHovered(null)}>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-lenis-prevent
          className="mx-menu theme-night fixed inset-0 z-[70] overflow-y-auto"
          initial={reduce ? { opacity: 0 } : { clipPath: `circle(0% at ${at})` }}
          animate={reduce ? { opacity: 1 } : { clipPath: `circle(150% at ${at})` }}
          exit={reduce ? { opacity: 0 } : { clipPath: `circle(0% at ${at})` }}
          transition={{ duration: reduce ? 0.15 : 0.9, ease: reduce ? 'linear' : [0.7, 0, 0.2, 1] }}
        >
          {/* Atmosphere: an ember sun setting behind the glass, and the hovered route written large in outline. */}
          <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="mx-menu-sun absolute bottom-[-38vh] left-1/2 h-[70vh] w-[70vh] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,120,60,0.55)_0%,rgba(255,91,31,0.18)_35%,transparent_68%)] blur-2xl" />
            <div className="absolute inset-x-0 bottom-[12vh] h-px bg-gradient-to-r from-transparent via-apricot/50 to-transparent" />
            <AnimatePresence>
              {hovered && !reduce && (
                <motion.p
                  key={hovered}
                  className="mx-menu-ghost absolute right-[-2vw] bottom-[6vh] font-display leading-none font-semibold whitespace-nowrap uppercase"
                  initial={{ opacity: 0, x: 80, filter: 'blur(12px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: -60, filter: 'blur(10px)' }}
                  transition={{ duration: 0.7, ease }}
                >
                  {hovered}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="container-page relative flex min-h-full flex-col">
            <div className="flex h-[var(--header-h)] items-center justify-between">
              <Link href="/" onClick={onClose}>
                <Wordmark />
                <span className="sr-only">, home</span>
              </Link>
              <div className="flex items-center gap-2">
                <SoundToggle />
                <button
                  type="button"
                  onClick={onClose}
                  data-autofocus
                  data-magnetic="0.35"
                  className="liquid-glass relative flex h-11 items-center gap-2 rounded-full px-4 text-[0.92rem] text-fg"
                >
                  <span data-magnetic-inner className="flex items-center gap-2">
                    <Close className="h-4 w-4" />
                    Close
                  </span>
                </button>
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-12 py-10 lg:grid-cols-12 lg:py-16">
              <nav aria-label="Menu" className="lg:col-span-7">
                <ol className="flex flex-col" onPointerLeave={() => setHovered(null)}>
                  {links.map((l, i) => (
                    <motion.li
                      key={l.href}
                      initial={reduce ? false : { opacity: 0, y: 60, rotate: 2 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      transition={{ duration: 1, ease, delay: reduce ? 0 : 0.22 + i * 0.05 }}
                      className="origin-left border-b border-line"
                    >
                      <Link
                        href={l.href}
                        onClick={onClose}
                        onPointerEnter={() => setHovered(l.label)}
                        onFocus={() => setHovered(l.label)}
                        className="group flex items-baseline gap-5 py-2.5 md:py-3"
                      >
                        <span className="w-8 font-mono text-xs text-fg-subtle transition-colors group-hover:text-accent-text">
                          {String(i).padStart(2, '0')}
                        </span>
                        <span className="font-display text-[clamp(2.1rem,5.4vw,4.6rem)] leading-[0.95] font-medium tracking-display text-fg transition-[font-variation-settings,color,translate] duration-700 ease-out-expo [font-variation-settings:'wdth'_88] group-hover:translate-x-3 group-hover:text-accent-text group-hover:[font-variation-settings:'wdth'_125] group-focus-visible:[font-variation-settings:'wdth'_125]">
                          {l.label}
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ol>
              </nav>

              <motion.div
                className="grid content-start gap-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:pl-10"
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease, delay: reduce ? 0 : 0.5 }}
              >
                <div>
                  <p className="label text-fg-subtle">Services</p>
                  <ul className="mt-4 space-y-2">
                    {data.services.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} onClick={onClose} className="group flex gap-3 text-fg-muted transition-colors hover:text-fg">
                          <span className="font-mono text-xs text-fg-subtle group-hover:text-accent-text">{s.index}</span>
                          {s.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="label text-fg-subtle">Tools</p>
                  <ul className="mt-4 space-y-3">
                    {data.tools.map((t) => (
                      <li key={t.href}>
                        <Link href={t.href} onClick={onClose} className="group block">
                          <span className="flex items-center gap-2 text-fg">
                            {t.label} <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                          {t.description && <span className="text-sm text-fg-subtle">{t.description}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <p className="label text-fg-subtle">Talk to us</p>
                  <p className="mt-4 font-serif text-2xl text-fg italic">One call away from a solution.</p>
                  <p className="mt-2 text-sm text-fg-muted">{data.location}</p>
                  {data.contactEmail && (
                    <a href={`mailto:${data.contactEmail}`} className="mt-1 block text-sm text-fg-muted hover:text-fg">
                      {data.contactEmail}
                    </a>
                  )}
                  <Link
                    href="/contact"
                    onClick={onClose}
                    data-magnetic="0.3"
                    className="btn-ember mt-6 inline-flex h-12 items-center rounded-full px-6 font-medium text-accent-fg"
                  >
                    <span data-magnetic-inner>Book a consultation</span>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
