'use client'

import { useEffect, useRef } from 'react'
import { damp, getEngine } from '@/components/fx/engine'

const LETTERS = 'MERONIX'.split('')

/**
 * The monumental MERONIX the page ends on. With the motion layer running
 * the letters are alive: they breathe in a slow wave, and the ones nearest
 * the pointer widen, gain weight and fill with ember, as if the cursor were
 * a torch passing along the horizon. Decorative (hidden from assistive
 * technology); still and outlined with reduced motion or without scripts.
 */
export function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const engine = getEngine()
    if (engine.reducedMotion) return
    const letters = Array.from(el.querySelectorAll<HTMLElement>('[data-letter]'))
    const value = letters.map(() => 0)
    const centers = letters.map(() => 0)
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = Boolean(e?.isIntersecting)), { rootMargin: '80px 0px' })
    io.observe(el)

    const stop = engine.add(({ dt, time }) => {
      if (!visible) return
      const p = engine.pointer
      const rect = el.getBoundingClientRect()
      // Read every letter first, then write, so the frame costs one layout.
      for (let i = 0; i < letters.length; i++) {
        const r = letters[i]!.getBoundingClientRect()
        centers[i] = r.left + r.width / 2
      }
      const radius = Math.max(160, rect.width * 0.2)
      const dy = p.y < rect.top ? rect.top - p.y : p.y > rect.bottom ? p.y - rect.bottom : 0
      const reach = p.inside ? Math.max(0, 1 - dy / 260) : 0
      for (let i = 0; i < letters.length; i++) {
        const u = Math.max(0, 1 - Math.abs(p.x - centers[i]!) / radius)
        const near = u * u * (3 - 2 * u) * reach
        const wave = (0.5 + 0.5 * Math.sin(time * 1.1 - i * 0.75)) * 0.32
        const target = Math.max(near, wave * (1 - reach))
        value[i] = damp(value[i]!, target, target > value[i]! ? 10 : 3.5, dt)
        const v = value[i]!
        const s = letters[i]!.style
        s.fontVariationSettings = `'wdth' ${(90 + 35 * v).toFixed(1)}, 'wght' ${Math.round(420 + 380 * v)}`
        s.setProperty('--k', v.toFixed(3))
      }
    })

    return () => {
      stop()
      io.disconnect()
      letters.forEach((l) => {
        l.style.fontVariationSettings = ''
        l.style.removeProperty('--k')
      })
    }
  }, [])

  return (
    <p ref={ref} className="mx-wordmark pointer-events-none mt-4 text-center font-display text-[20.5vw] leading-[0.78] font-semibold tracking-[-0.04em] 3xl:text-[17rem]">
      {LETTERS.map((l, i) => (
        <span key={i} data-letter>
          {l}
        </span>
      ))}
    </p>
  )
}
