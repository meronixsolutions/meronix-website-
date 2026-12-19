'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { clamp, getEngine } from '@/components/fx/engine'
import { ArrowUpRight } from '@/components/ui/Icons'
import { cn } from '@/lib/utils'

export type ServiceGalleryItem = {
  slug: string
  index: string
  name: string
  tagline: string
  capabilities: string[]
}

/**
 * The seven disciplines as a gallery of glass panels.
 *
 * On large screens with motion allowed, the section pins and vertical scroll
 * drives the panels sideways, with the giant numerals drifting at their own
 * depth. Everywhere else (phones, tablets, reduced motion, before scripts
 * load) it is a native horizontal scroller with snap points. Every panel is
 * a real link in reading order; tabbing to one scrolls it into view.
 */
export function ServiceGallery({ items }: { items: ServiceGalleryItem[] }) {
  const outerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLOListElement>(null)
  const ghostRef = useRef<HTMLParagraphElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const [pinned, setPinned] = useState(false)
  const [distance, setDistance] = useState(0)
  const distanceRef = useRef(0)

  useEffect(() => {
    const engine = getEngine()
    const wide = window.matchMedia('(min-width: 1024px)')
    const decide = () => setPinned(wide.matches && !engine.reducedMotion)
    decide()
    wide.addEventListener('change', decide)
    return () => wide.removeEventListener('change', decide)
  }, [])

  useEffect(() => {
    const outer = outerRef.current
    const track = trackRef.current
    if (!pinned || !outer || !track) return
    const engine = getEngine()

    const measure = () => {
      const d = Math.max(0, track.scrollWidth - window.innerWidth)
      distanceRef.current = d
      setDistance(d)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    window.addEventListener('resize', measure, { passive: true })

    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = Boolean(e?.isIntersecting)), { rootMargin: '200px 0px' })
    io.observe(outer)

    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-card]'))
    const numerals = cards.map((c) => c.querySelector<HTMLElement>('[data-numeral]'))
    let lastIndex = -1

    const stop = engine.add(() => {
      if (!visible) return
      const d = distanceRef.current
      const rect = outer.getBoundingClientRect()
      const p = d > 0 ? clamp(-rect.top / d, 0, 1) : 0
      const x = -p * d
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
      if (ghostRef.current) ghostRef.current.style.transform = `translate3d(${(x * 0.35).toFixed(1)}px, 0, 0)`
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      const vw = window.innerWidth
      cards.forEach((card, i) => {
        // Numerals drift against the panel: each sits at its own depth.
        const left = card.offsetLeft + x
        const offset = (left + card.offsetWidth / 2 - vw / 2) / vw
        const n = numerals[i]
        if (n) n.style.transform = `translate3d(${(offset * -70).toFixed(1)}px, 0, 0)`
      })
      const index = Math.min(cards.length - 1, Math.round(p * (cards.length - 1)))
      if (index !== lastIndex && countRef.current) {
        lastIndex = index
        countRef.current.textContent = String(index + 1).padStart(2, '0')
      }
    })

    // Keyboard: bring the focused panel into the pinned view.
    const onFocus = (e: FocusEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>('[data-card]')
      if (!card) return
      const d = distanceRef.current
      const top = outer.getBoundingClientRect().top + window.scrollY
      const gutter = parseFloat(getComputedStyle(track).paddingLeft) || 0
      const target = top + clamp(card.offsetLeft - gutter, 0, d)
      engine.scrollTo(target, { immediate: true })
    }
    track.addEventListener('focusin', onFocus)

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('resize', measure)
      track.removeEventListener('focusin', onFocus)
      track.style.transform = ''
      numerals.forEach((n) => n && (n.style.transform = ''))
    }
  }, [pinned])

  return (
    <div ref={outerRef} data-pinned={pinned} className="relative" style={pinned && distance ? { height: `calc(100vh + ${distance}px)` } : undefined}>
      <div className={cn(pinned ? 'sticky top-0 flex h-screen flex-col justify-center overflow-clip' : 'relative')}>
        {pinned && (
          <p
            ref={ghostRef}
            aria-hidden
            className="pointer-events-none absolute top-[9vh] left-0 font-display text-[16vw] leading-none font-semibold whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(243,238,230,0.07)] [font-variation-settings:'wdth'_125]"
          >
            Seven disciplines · One accountable team
          </p>
        )}
        <ol
          ref={trackRef}
          aria-label="Services"
          className={cn(
            'relative flex gap-5 px-[var(--gutter)]',
            pinned ? 'w-max will-change-transform' : 'snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-6 [scrollbar-width:thin]',
          )}
        >
          {items.map((s) => (
            <li key={s.slug} data-card className={cn('shrink-0 snap-start', pinned ? 'w-[clamp(340px,31vw,470px)]' : 'w-[min(82vw,420px)]')}>
              <article
                data-tilt="5"
                data-cursor-label="Explore"
                className={cn(
                  'liquid-glass group relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-focus md:p-9',
                  pinned ? 'h-[min(66vh,620px)]' : 'h-[460px]',
                )}
              >
                <span
                  data-numeral
                  aria-hidden
                  className="pointer-events-none absolute -top-6 -right-4 font-display text-[11rem] leading-none font-semibold text-transparent transition-[color,-webkit-text-stroke-color] duration-700 ease-out-expo [-webkit-text-stroke:1px_rgba(255,91,31,0.5)] group-hover:text-[rgba(255,91,31,0.16)] md:text-[13rem]"
                >
                  {s.index}
                </span>
                <span aria-hidden className="label relative text-accent-text">
                  {s.index} / {String(items.length).padStart(2, '0')}
                </span>
                <h3 className="relative mt-auto font-display text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.02] font-medium tracking-display text-fg transition-[font-variation-settings] duration-700 ease-out-expo [font-variation-settings:'wdth'_100] group-hover:[font-variation-settings:'wdth'_118]">
                  {/* The whole panel is clickable through this link's overlay; its name is just the service. */}
                  <Link href={`/services/${s.slug}`} className="outline-none after:absolute after:inset-0 after:z-[3] after:rounded-[inherit]">
                    {s.name}
                  </Link>
                </h3>
                <p className="relative mt-4 font-serif text-xl leading-snug text-fg-muted italic">{s.tagline}</p>
                <ul aria-label={`${s.name} includes`} className="relative mt-6 flex flex-wrap gap-2">
                  {s.capabilities.slice(0, 4).map((c) => (
                    <li key={c} className="rounded-full border border-line-strong px-3 py-1 text-xs text-fg-muted">
                      {c}
                    </li>
                  ))}
                </ul>
                <span aria-hidden className="relative mt-7 flex items-center justify-between border-t border-line pt-5 text-sm text-fg">
                  Explore the service
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </article>
            </li>
          ))}
        </ol>
        {pinned && (
          <div aria-hidden className="container-page mt-10 flex items-center gap-6 text-fg-subtle">
            <span className="label text-[0.66rem]">
              <span ref={countRef}>01</span> / {String(items.length).padStart(2, '0')}
            </span>
            <span className="relative h-px flex-1 bg-line">
              <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-apricot to-accent" />
            </span>
            <span className="label text-[0.66rem]">Scroll</span>
          </div>
        )}
      </div>
    </div>
  )
}
