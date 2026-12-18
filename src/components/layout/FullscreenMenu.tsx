'use client'

import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { useRef } from 'react'
import { Wordmark } from '@/components/brand/Logo'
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
 * Escape to close and scroll lock. Big numbered links are the primary routes;
 * services, tools and contact sit alongside so any page is two moves away.
 */
export function FullscreenMenu({ open, onClose, data }: { open: boolean; onClose: () => void; data: MenuData }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = usePrefersReducedMotion()
  useFocusTrap(ref, open, onClose)

  const links = [{ label: 'Home', href: '/' }, ...data.primary, { label: 'Contact', href: '/contact' }]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="theme-night fixed inset-0 z-[70] overflow-y-auto bg-void"
          initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduce ? { opacity: 0 } : { clipPath: 'inset(100% 0 0% 0)' }}
          transition={{ duration: reduce ? 0.15 : 0.85, ease }}
        >
          {/* Atmospheric horizon: an ember sun setting behind the menu */}
          <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 h-[60vh] overflow-hidden">
            <div className="absolute bottom-[-38vh] left-1/2 h-[70vh] w-[70vh] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,120,60,0.55)_0%,rgba(255,91,31,0.18)_35%,transparent_68%)] blur-2xl" />
            <div className="absolute inset-x-0 bottom-[12vh] h-px bg-gradient-to-r from-transparent via-apricot/50 to-transparent" />
          </div>

          <div className="container-page relative flex min-h-full flex-col">
            <div className="flex h-[var(--header-h)] items-center justify-between">
              <Link href="/" onClick={onClose}>
                <Wordmark />
                <span className="sr-only">, home</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                data-autofocus
                className="flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-[0.92rem] text-fg transition-colors hover:border-fg"
              >
                <Close className="h-4 w-4" />
                Close
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-12 py-10 lg:grid-cols-12 lg:py-16">
              <nav aria-label="Menu" className="lg:col-span-7">
                <ol className="flex flex-col">
                  {links.map((l, i) => (
                    <motion.li
                      key={l.href}
                      initial={reduce ? false : { opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.9, ease, delay: reduce ? 0 : 0.18 + i * 0.045 }}
                      className="border-b border-line"
                    >
                      <Link
                        href={l.href}
                        onClick={onClose}
                        className="group flex items-baseline gap-5 py-2.5 md:py-3"
                      >
                        <span className="w-8 font-mono text-xs text-fg-subtle transition-colors group-hover:text-accent-text">
                          {String(i).padStart(2, '0')}
                        </span>
                        <span className="font-display text-[clamp(2.1rem,5.4vw,4.6rem)] leading-[0.95] font-medium tracking-display text-fg transition-[font-variation-settings,color] duration-700 ease-out-expo [font-variation-settings:'wdth'_88] group-hover:text-accent-text group-hover:[font-variation-settings:'wdth'_125] group-focus-visible:[font-variation-settings:'wdth'_125]">
                          {l.label}
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ol>
              </nav>

              <motion.div
                className="grid content-start gap-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:pl-10"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: reduce ? 0 : 0.45 }}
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
                    className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-6 font-medium text-accent-fg transition-colors hover:bg-fg hover:text-canvas"
                  >
                    Book a consultation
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
