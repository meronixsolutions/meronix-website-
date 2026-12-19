'use client'

import { useEffect, useRef } from 'react'
import { getCapability } from '@/components/three/quality'
import { getEngine } from './engine'
import { FluidSim } from './fluid'

/** Ember, apricot, lilac, violet: the light of "The Ascent". Linear-ish, low so dye builds up gently. */
const PALETTE: Array<[number, number, number]> = [
  [1, 0.34, 0.1],
  [1, 0.62, 0.42],
  [0.72, 0.62, 1],
  [0.5, 0.28, 0.95],
]

function paletteAt(t: number, gain: number): [number, number, number] {
  const n = PALETTE.length
  const x = ((t % n) + n) % n
  const i = Math.floor(x)
  const f = x - i
  const a = PALETTE[i]!
  const b = PALETTE[(i + 1) % n]!
  return [(a[0] + (b[0] - a[0]) * f) * gain, (a[1] + (b[1] - a[1]) * f) * gain, (a[2] + (b[2] - a[2]) * f) * gain]
}

/**
 * Living light: a fluid simulation screen-blended over the page. The cursor
 * stirs it, scrolling drags it, clicks burst it. It fades out over the 3D
 * hero (which has its own light) and stops when nothing has moved for a
 * few seconds. Desktop pointers only; never with reduced motion.
 */
export function FluidCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const engine = getEngine()
    const canvas = ref.current
    if (!canvas || engine.reducedMotion || !engine.pointer.fine) return
    const capability = getCapability()
    if (capability.kind !== 'webgl' || capability.settings.tier === 'low') return
    const high = capability.settings.tier === 'high'
    const sim = FluidSim.create(canvas, { simResolution: 128, dyeResolution: high ? 768 : 512, pressureIterations: high ? 20 : 14, curl: 24, velocityDissipation: 0.85, densityDissipation: 0.6 })
    if (!sim) return

    const scale = () => Math.min(window.devicePixelRatio || 1, 1.5) * 0.5
    const resize = () => sim.resize(Math.max(64, Math.round(window.innerWidth * scale())), Math.max(64, Math.round(window.innerHeight * scale())))
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Fade out where another light source owns the screen (the 3D hero, the explorer).
    const coverage = new Map<Element, number>()
    let blocked = false
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) coverage.set(e.target, e.isIntersecting ? e.intersectionRect.height / Math.max(1, window.innerHeight) : 0)
        blocked = [...coverage.values()].some((v) => v > 0.45)
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    )
    const observe = () => document.querySelectorAll('[data-fluid-off]').forEach((el) => io.observe(el))
    observe()
    const mo = new MutationObserver(() => {
      for (const el of coverage.keys()) if (!el.isConnected) coverage.delete(el)
      observe()
    })
    mo.observe(document.body, { childList: true, subtree: true })

    let opacity = 0
    let lastInput = -Infinity
    let lastMoved = engine.pointer.moved
    let lastX = engine.pointer.x
    let lastY = engine.pointer.y
    let hue = 0
    const bursts: Array<{ x: number; y: number }> = []

    const offPress = engine.on('press', (e) => {
      bursts.push({ x: e.x, y: e.y })
      lastInput = performance.now()
    })

    const offTick = engine.add(({ dt, time }) => {
      const w = window.innerWidth
      const h = window.innerHeight
      const simW = canvas.width > canvas.height ? 128 * (canvas.width / canvas.height) : 128
      const texelsPerPx = simW / w
      const now = performance.now()
      hue = time * 0.09

      const target = blocked ? 0 : 1
      opacity += (target - opacity) * (1 - Math.exp(-dt * (target ? 2.5 : 6)))
      canvas.style.opacity = opacity.toFixed(3)

      const p = engine.pointer
      if (p.moved !== lastMoved && p.inside) {
        const dx = p.x - lastX
        const dy = p.y - lastY
        lastMoved = p.moved
        lastX = p.x
        lastY = p.y
        const dist = Math.hypot(dx, dy)
        if (dist > 0.5 && dist < 400 && !blocked) {
          const force = 1.25
          sim.splat(p.x / w, 1 - p.y / h, p.vx * texelsPerPx * force, -p.vy * texelsPerPx * force, paletteAt(hue, Math.min(0.16, 0.05 + dist * 0.0035)), 0.0018)
          lastInput = now
        }
      }

      const v = engine.scroll.v
      if (Math.abs(v) > 60 && !blocked) {
        for (let i = 0; i < 2; i++) {
          const x = Math.random()
          const y = 0.12 + Math.random() * 0.76
          sim.splat(x, y, (Math.random() - 0.5) * 40, v * texelsPerPx * 0.55, paletteAt(hue + x * 2, Math.min(0.05, Math.abs(v) / 40000)), 0.006)
        }
        lastInput = now
      }

      while (bursts.length) {
        const b = bursts.shift()!
        if (blocked) continue
        const bx = b.x / w
        const by = 1 - b.y / h
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + Math.random() * 0.3
          sim.splat(bx + Math.cos(a) * 0.004, by + Math.sin(a) * 0.004 * (w / h), Math.cos(a) * 1100 * texelsPerPx * 2, Math.sin(a) * 1100 * texelsPerPx * 2, paletteAt(hue + i * 0.25, 0.09), 0.0012)
        }
      }

      if (opacity < 0.01 || now - lastInput > 9000) return
      sim.step(Math.min(dt, 1 / 30))
      sim.render()
    })

    return () => {
      offTick()
      offPress()
      io.disconnect()
      mo.disconnect()
      window.removeEventListener('resize', resize)
      sim.destroy()
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="mx-fluid" />
}
