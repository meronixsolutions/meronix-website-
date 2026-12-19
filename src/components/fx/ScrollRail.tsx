'use client'

import { useEffect, useRef } from 'react'
import { damp, getEngine } from './engine'

/**
 * Altitude rail: a hairline on the right edge with an ember bead that climbs
 * as you scroll, a mono read-out of how far up the page you are, and ticks
 * that stretch with scroll speed. Decorative (hidden from assistive tech).
 */
export function ScrollRail() {
  const beadRef = useRef<HTMLSpanElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const ticksRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const engine = getEngine()
    const bead = beadRef.current
    const fill = fillRef.current
    const readout = readoutRef.current
    const ticks = ticksRef.current
    if (!bead || !fill || !readout || !ticks || engine.reducedMotion) return
    let shown = -1
    let stretch = 0
    let height = bead.parentElement?.clientHeight ?? 0
    const ro = new ResizeObserver(() => (height = bead.parentElement?.clientHeight ?? 0))
    if (bead.parentElement) ro.observe(bead.parentElement)
    const stop = engine.add(({ dt }) => {
      const p = engine.scroll.progress
      fill.style.transform = `scaleY(${p.toFixed(4)})`
      bead.style.transform = `translate3d(0, ${(p * height).toFixed(2)}px, 0)`
      stretch = damp(stretch, Math.min(1, Math.abs(engine.scroll.v) / 2500), 8, dt)
      ticks.style.transform = `scaleY(${(1 + stretch * 1.4).toFixed(3)})`
      const value = Math.round(p * 100)
      if (value !== shown) {
        shown = value
        readout.textContent = String(value).padStart(3, '0')
      }
    })
    return () => {
      stop()
      ro.disconnect()
    }
  }, [])

  return (
    <div aria-hidden className="mx-rail">
      <span className="mx-rail-label">Alt</span>
      <span className="mx-rail-track">
        <span ref={fillRef} className="mx-rail-fill" />
        <span ref={ticksRef} className="mx-rail-ticks" />
        <span ref={beadRef} className="mx-rail-bead" />
      </span>
      <span ref={readoutRef} className="mx-rail-readout">
        000
      </span>
    </div>
  )
}
