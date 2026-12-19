'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Wordmark } from '@/components/brand/Logo'
import { getEngine } from '@/components/fx/engine'
import { attachPaneRefraction } from '@/components/fx/glass'
import { SoundToggle } from '@/components/fx/SoundToggle'
import { ArrowUpRight } from '@/components/ui/Icons'
import { cn } from '@/lib/utils'
import { FullscreenMenu, type MenuData } from './FullscreenMenu'

export type HeaderNavItem = { label: string; href: string }
export type HeaderService = { slug: string; name: string; index: string; tagline: string }

/**
 * Scroll-aware site header.
 * - Transparent over the hero; once the page scrolls it condenses into a
 *   floating liquid-glass pill (real refraction in Chromium, frosted glass
 *   elsewhere).
 * - Adapts its tone to what is underneath: over light editorial sections the
 *   glass turns light and the text dark, so it always stays readable.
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
  const [menuOrigin, setMenuOrigin] = useState<{ x: number; y: number } | null>(null)
  const [tone, setTone] = useState<'night' | 'paper'>('night')
  const lastY = useRef(0)
  const panelId = useId()
  const servicesRef = useRef<HTMLLIElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const glassRef = useRef<HTMLSpanElement>(null)
  const panelGlassRef = useRef<HTMLDivElement>(null)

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

  // Tone: watch a thin band through the middle of the header for light sections.
  useEffect(() => {
    const under = new Set<Element>()
    let io: IntersectionObserver | null = null
    const observe = () => {
      io?.disconnect()
      under.clear()
      const band = 40
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) under.add(e.target)
            else under.delete(e.target)
          }
          setTone(under.size > 0 ? 'paper' : 'night')
        },
        { rootMargin: `-${band}px 0px -${Math.max(0, window.innerHeight - band - 2)}px 0px` },
      )
      document.querySelectorAll('#main .theme-paper, footer .theme-paper').forEach((el) => io?.observe(el))
    }
    // Let the new page render before looking for its sections.
    const raf = requestAnimationFrame(observe)
    window.addEventListener('resize', observe, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [pathname])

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

  const pill = scrolled || servicesOpen

  // Refracting rims on the pill and the services panel (Chromium only).
  useEffect(() => {
    if (!pill || !glassRef.current) return
    return attachPaneRefraction(glassRef.current, {
      bezel: 16,
      strength: 1.1,
      extra: tone === 'paper' ? 'blur(14px) saturate(1.6) brightness(1.08)' : 'blur(14px) saturate(1.7) brightness(0.78)',
    })
  }, [pill, tone])
  useEffect(() => {
    if (!servicesOpen || !panelGlassRef.current) return
    return attachPaneRefraction(panelGlassRef.current, {
      bezel: 22,
      strength: 1,
      extra: tone === 'paper' ? 'blur(22px) saturate(1.3) brightness(1.15)' : 'blur(22px) saturate(1.5) brightness(0.55)',
    })
  }, [servicesOpen, tone])

  const openMenu = () => {
    const r = menuButtonRef.current?.getBoundingClientRect()
    setMenuOrigin(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null)
    setMenuOpen(true)
    getEngine().emit('menu', { open: true })
  }
  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    getEngine().emit('menu', { open: false })
    menuButtonRef.current?.focus()
  }, [])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <>
      <header
        data-site-header
        data-pill={pill}
        onFocusCapture={() => setHidden(false)}
        className={cn(
          'mx-header fixed inset-x-0 top-0 z-50 transition-[translate] duration-700 ease-out-expo',
          hidden && !menuOpen && !servicesOpen ? '-translate-y-[130%]' : 'translate-y-0',
          tone === 'paper' && 'theme-paper bg-transparent!',
        )}
      >
        <div data-pill={pill} className="mx-bar container-page relative flex h-[var(--header-h)] items-center justify-between gap-4 md:gap-6">
          <span ref={glassRef} aria-hidden className="mx-bar-glass liquid-glass" />
          <Link href="/" className="-m-2 rounded-sm p-2" data-cursor-label="Home">
            <Wordmark />
            <span className="sr-only">, home</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {nav.map((item) =>
                item.href === '/services' ? (
                  <li key={item.href} ref={servicesRef} className="relative">
                    <button
                      type="button"
                      aria-expanded={servicesOpen}
                      aria-controls={panelId}
                      onClick={() => setServicesOpen((v) => !v)}
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.95rem] transition-colors hover:text-fg xl:px-4',
                        isActive('/services') || servicesOpen ? 'text-fg' : 'text-fg-muted',
                      )}
                    >
                      <span className="roll" data-text={item.label}>
                        <span>{item.label}</span>
                      </span>
                      <svg viewBox="0 0 12 8" aria-hidden className={cn('h-2 w-3 transition-transform duration-300', servicesOpen && 'rotate-180')}>
                        <path d="M1 1.5l5 5 5-5" stroke="currentColor" strokeWidth="1.4" fill="none" />
                      </svg>
                    </button>
                    <div id={panelId} hidden={!servicesOpen} className="mx-mega fixed inset-x-3 top-[calc(var(--header-h)+0.6rem)]">
                      <div ref={panelGlassRef} data-lenis-prevent className="liquid-glass liquid-glass-deep relative mx-auto max-h-[calc(100svh-7rem)] max-w-[1240px] overflow-y-auto rounded-[1.75rem]">
                        <div className="grid grid-cols-12 gap-8 p-8 xl:p-10">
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
                            {services.map((s, i) => (
                              <li key={s.slug} className="mx-mega-item" style={{ ['--i' as string]: i }}>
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
                    </div>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={cn(
                        'relative block rounded-full px-3.5 py-2 text-[0.95rem] transition-colors hover:text-fg xl:px-4',
                        isActive(item.href) ? 'text-fg' : 'text-fg-muted',
                      )}
                    >
                      <span className="roll" data-text={item.label}>
                        <span>{item.label}</span>
                      </span>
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
              data-magnetic="0.3"
              data-cursor-label="Let’s talk"
              className="btn-ember relative hidden h-11 items-center rounded-full px-5 text-[0.92rem] font-medium text-accent-fg sm:inline-flex"
            >
              <span data-magnetic-inner className="roll" data-text="Book a consultation">
                <span>Book a consultation</span>
              </span>
            </Link>
            <SoundToggle />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={openMenu}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              data-magnetic="0.35"
              className="liquid-glass group relative flex h-11 items-center gap-3 rounded-full pr-4 pl-4 text-[0.92rem] text-fg"
            >
              <span data-magnetic-inner className="flex items-center gap-3">
                <span className="flex w-5 flex-col gap-[5px]" aria-hidden>
                  <span className="h-px w-full bg-current transition-transform duration-500 ease-out-expo group-hover:scale-x-75" />
                  <span className="h-px w-full origin-right bg-current transition-transform duration-500 ease-out-expo group-hover:scale-x-50" />
                </span>
                <span>Menu</span>
              </span>
            </button>
          </div>
        </div>
      </header>
      <FullscreenMenu open={menuOpen} onClose={closeMenu} data={menu} origin={menuOrigin} />
    </>
  )
}
