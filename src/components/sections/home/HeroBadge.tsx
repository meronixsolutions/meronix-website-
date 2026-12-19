'use client'

import { useEffect, useRef } from 'react'
import { damp, getEngine } from '@/components/fx/engine'

/**
 * A spinning seal of liquid glass in the hero: the ring of text turns
 * slowly, spins faster with scroll speed and leans toward the pointer.
 * Activating it glides down to the next section.
 */
export function HeroBadge() {
  const ring = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const engine = getEngine()
    const el = ring.current
    if (!el || engine.reducedMotion) return
    let angle = 0
    let boost = 0
    return engine.add(({ dt }) => {
      boost = damp(boost, Math.min(14, Math.abs(engine.scroll.v) / 60), 4, dt)
      angle = (angle + (9 + boost * 9) * dt) % 360
      el.style.transform = `rotate(${angle.toFixed(2)}deg)`
    })
  }, [])

  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('positioning')
    if (!target) return
    e.preventDefault()
    getEngine().scrollTo(target, { offset: 0 })
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }

  return (
    <a
      href="#positioning"
      onClick={go}
      data-magnetic="0.5"
      data-cursor-label="Ascend"
      className="hero-fade liquid-glass group relative hidden h-36 w-36 shrink-0 items-center justify-center rounded-full lg:flex"
      style={{ ['--d' as string]: 1400 }}
    >
      <span className="sr-only">Scroll to the next section</span>
      <svg ref={ring} aria-hidden viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
        <defs>
          <path id="hero-badge-circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <text className="fill-fg font-mono text-[13.5px] tracking-[0.32em] uppercase">
          <textPath href="#hero-badge-circle">Strategy · Execution · Shared growth · </textPath>
        </text>
      </svg>
      <span aria-hidden data-magnetic-inner className="relative flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-fg transition-transform duration-500 ease-out-expo group-hover:scale-110">
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <path d="M8 2v12M3 9l5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
      </span>
    </a>
  )
}
