'use client'

import { useEffect, useRef } from 'react'
import { clamp, damp, getEngine } from '@/components/fx/engine'

/**
 * Typographic band of the seven disciplines. Decorative, so hidden from
 * assistive technology.
 *
 * Without scripts (or before they load) it drifts with a CSS animation.
 * Once the motion layer is running, scrolling drives it: it runs faster the
 * harder you scroll, reverses with the scroll direction and leans into the
 * motion. Hovering slows it and fills the word under the pointer with ember.
 * Reduced motion: it stands still.
 */
export function Marquee({ items }: { items: string[] }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    if (!root || !track) return
    const engine = getEngine()
    if (engine.reducedMotion) return

    // Take over from the CSS drift without a jump.
    const m = new DOMMatrixReadOnly(getComputedStyle(track).transform)
    let x = m.m41
    track.style.animation = 'none'
    track.style.transform = `translate3d(${x}px, 0, 0)`

    let half = track.scrollWidth / 2
    const ro = new ResizeObserver(() => (half = track.scrollWidth / 2))
    ro.observe(track)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = Boolean(e?.isIntersecting)), { rootMargin: '100px 0px' })
    io.observe(root)

    let hovered = false
    const enter = () => (hovered = true)
    const leave = () => (hovered = false)
    root.addEventListener('pointerenter', enter)
    root.addEventListener('pointerleave', leave)

    let dir = -1
    let speed = 70
    let skew = 0
    const stop = engine.add(({ dt }) => {
      if (!visible) return
      const v = engine.scroll.v
      if (Math.abs(v) > 40) dir = v > 0 ? -1 : 1
      const target = (hovered ? 18 : 70) + Math.min(2600, Math.abs(v) * 1.1)
      speed = damp(speed, target, 4, dt)
      x += dir * speed * dt
      if (half > 0) {
        if (x <= -half) x += half
        else if (x > 0) x -= half
      }
      skew = damp(skew, clamp(v * -0.0045, -14, 14), 7, dt)
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(3)}deg)`
    })

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      root.removeEventListener('pointerenter', enter)
      root.removeEventListener('pointerleave', leave)
      track.style.animation = ''
      track.style.transform = ''
    }
  }, [])

  const row = (copy: number) => (
    <div className="flex shrink-0 items-center">
      {items.map((it) => (
        <span key={`${copy}-${it}`} className="flex items-center">
          <span className="marquee-word px-8 font-display text-[clamp(2.4rem,6vw,5.5rem)] leading-none font-medium tracking-display">{it}</span>
          <span className="h-3 w-3 rotate-45 bg-accent" />
        </span>
      ))}
    </div>
  )

  return (
    <div ref={rootRef} aria-hidden className="marquee overflow-hidden border-y border-line bg-ink py-8">
      <div ref={trackRef} className="marquee-track">
        {row(0)}
        {row(1)}
      </div>
    </div>
  )
}
