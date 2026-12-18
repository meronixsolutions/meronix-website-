'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Wordmark } from '@/components/brand/Logo'
import { ArrowUpRight } from '@/components/ui/Icons'
import { cn } from '@/lib/utils'
import { FullscreenMenu, type MenuData } from './FullscreenMenu'

export type HeaderNavItem = { label: string; href: string }
export type HeaderService = { slug: string; name: string; index: string; tagline: string }

/**
 * Scroll-aware site header.
 * - Transparent over the hero, solid once the page scrolls.
 * - Hides while scrolling down, returns on scroll up or focus.
 * - Services mega-panel: a disclosure button (not hover-only) so it works
 *   with keyboard and touch; closes on Escape, outside click and navigation.
 */
export function SiteHeader({ nav, services, menu }: { nav: HeaderNavItem[]; services: HeaderService[]; menu: MenuData }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const lastY = useRef(0)
  const panelId = useId()
  const servicesRef = useRef<HTMLLIElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        setScrolled(y > 24)
        const goingDown = y > lastY.current + 4
        const goingUp = y < lastY.current - 4
        if (goingDown && y > 280) setHidden(true)
        else if (goingUp || y < 120) setHidden(false)
        lastY.current = y
        ticking = false
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close overlays on route change (state adjusted during render, as React recommends, instead of in an effect).
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setServicesOpen(false)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!servicesOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesOpen(false)
        servicesRef.current?.querySelector('button')?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (!servicesRef.current?.contains(e.target as Node)) setServicesOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [servicesOpen])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }, [])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
  const solid = scrolled || servicesOpen

  return (
    <>
      <header
        data-site-header
        onFocusCapture={() => setHidden(false)}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-out-expo',
          hidden && !menuOpen && !servicesOpen ? '-translate-y-full' : 'translate-y-0',
          solid ? 'border-b border-line bg-ink/92 backdrop-blur-[2px]' : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className="-m-2 rounded-sm p-2">
            <Wordmark />
            <span className="sr-only">, home</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) =>
                item.href === '/services' ? (
                  <li key={item.href} ref={servicesRef} className="relative">
                    <button
                      type="button"
                      aria-expanded={servicesOpen}
                      aria-controls={panelId}
                      onClick={() => setServicesOpen((v) => !v)}
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.95rem] transition-colors hover:text-fg',
                        isActive('/services') || servicesOpen ? 'text-fg' : 'text-fg-muted',
                      )}
                    >
                      {item.label}
                      <svg viewBox="0 0 12 8" aria-hidden className={cn('h-2 w-3 transition-transform duration-300', servicesOpen && 'rotate-180')}>
                        <path d="M1 1.5l5 5 5-5" stroke="currentColor" strokeWidth="1.4" fill="none" />
                      </svg>
                    </button>
                    <div
                      id={panelId}
                      hidden={!servicesOpen}
                      className="fixed inset-x-0 top-[var(--header-h)] border-b border-line bg-ink"
                    >
                      <div className="container-page grid grid-cols-12 gap-8 py-10">
                        <div className="col-span-4 flex flex-col justify-between border-r border-line pr-8">
                          <div>
                            <p className="label text-fg-subtle">Capabilities</p>
                            <p className="mt-4 font-serif text-2xl leading-snug text-fg italic">
                              Seven disciplines, one accountable team, shaped around your business.
                            </p>
                          </div>
                          <div className="mt-8 flex flex-col gap-3 text-sm">
                            <Link href="/services" className="flex items-center gap-2 text-fg hover:text-accent-text">
                              All services <ArrowUpRight />
                            </Link>
                            <Link href="/services#explorer" className="flex items-center gap-2 text-fg-muted hover:text-fg">
                              Not sure? Explore by challenge <ArrowUpRight />
                            </Link>
                          </div>
                        </div>
                        <ul className="col-span-8 grid grid-cols-2 gap-x-8">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link
                                href={`/services/${s.slug}`}
                                className="group flex items-baseline gap-4 border-b border-line py-4 transition-colors hover:border-line-strong"
                              >
                                <span className="font-mono text-xs text-accent-text">{s.index}</span>
                                <span>
                                  <span className="block text-lg text-fg transition-transform duration-500 ease-out-expo group-hover:translate-x-1">{s.name}</span>
                                  <span className="mt-1 block text-sm text-fg-subtle">{s.tagline}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={cn(
                        'relative rounded-full px-4 py-2 text-[0.95rem] transition-colors hover:text-fg',
                        isActive(item.href) ? 'text-fg' : 'text-fg-muted',
                      )}
                    >
                      {item.label}
                      {isActive(item.href) && <span aria-hidden className="absolute inset-x-4 -bottom-0.5 h-px bg-accent" />}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className="hidden h-11 items-center rounded-full bg-accent px-5 text-[0.92rem] font-medium text-accent-fg transition-colors duration-500 hover:bg-fg hover:text-canvas sm:inline-flex"
            >
              Book a consultation
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              className="group flex h-11 items-center gap-3 rounded-full border border-line-strong pr-4 pl-4 text-[0.92rem] text-fg transition-colors hover:border-fg"
            >
              <span className="flex w-5 flex-col gap-[5px]" aria-hidden>
                <span className="h-px w-full bg-current transition-transform duration-500 ease-out-expo group-hover:scale-x-75" />
                <span className="h-px w-full origin-right bg-current transition-transform duration-500 ease-out-expo group-hover:scale-x-50" />
              </span>
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>
      <FullscreenMenu open={menuOpen} onClose={closeMenu} data={menu} />
    </>
  )
}
