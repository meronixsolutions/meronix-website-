/**
 * Pointer and scroll reactions wired by data attributes, so server-rendered
 * markup opts in without shipping client components:
 *
 *   data-magnetic[="0.35"]  element leans toward the pointer and springs back (jelly)
 *   data-tilt[="7"]         card tilts in 3D toward the pointer, with a moving glare (--gx, --gy)
 *   data-skew               element skews with scroll velocity
 *   data-kinetic            split headline: letters lift and glow near the pointer;
 *                           data-kinetic="hero" also scatters letters as the hero scrolls away
 *   data-scramble           mono label decodes from random glyphs when it scrolls into view or is hovered
 *
 * Everything writes transforms or custom properties only (no layout), and
 * idles when nothing is moving. Reduced motion: nothing here runs.
 */

import { clamp, damp, getEngine, type MotionEngine } from './engine'

type Spring = { x: number; y: number; vx: number; vy: number; inner: HTMLElement | null }
type Tilt = { rx: number; ry: number; gx: number; gy: number; on: number }
type Kinetic = {
  el: HTMLElement
  chars: HTMLElement[]
  centers: Float32Array
  value: Float32Array
  seeds: Float32Array
  font: number
  hero: boolean
  measured: boolean
  visible: boolean
  last: string[]
}

const GLYPHS = '!<>-_\\/[]{}=+*^?#ABCDEFGHJKLMNPRSTVXZ0123456789'

export function startInteractions(engine: MotionEngine = getEngine()) {
  if (engine.reducedMotion) return { rescan() {}, stop() {} }
  const fine = engine.pointer.fine
  const springs = new Map<HTMLElement, Spring>()
  const tilts = new Map<HTMLElement, Tilt>()
  const skews = new Map<HTMLElement, number>()
  const kinetics = new Map<HTMLElement, Kinetic>()
  let magnet: HTMLElement | null = null
  let tiltEl: HTMLElement | null = null
  let glassEl: HTMLElement | null = null
  let skew = 0

  /* ---------------------------- discovery ---------------------------- */

  const visibility = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement
        const k = kinetics.get(el)
        if (k) k.visible = e.isIntersecting
        if (el.hasAttribute('data-skew')) {
          if (e.isIntersecting) skews.set(el, 0)
          else {
            skews.delete(el)
            el.style.transform = ''
          }
        }
      }
    },
    { rootMargin: '120px 0px' },
  )

  const decoder = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        decoder.unobserve(e.target)
        scramble(e.target as HTMLElement, 900)
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  )

  function scan() {
    document.querySelectorAll<HTMLElement>('[data-kinetic]').forEach((el) => {
      if (kinetics.has(el)) return
      const chars = Array.from(el.querySelectorAll<HTMLElement>('.kc'))
      if (!chars.length) return
      const seeds = new Float32Array(chars.length * 3)
      for (let i = 0; i < seeds.length; i++) seeds[i] = fract(Math.sin((i + 1) * 12.9898) * 43758.5453)
      kinetics.set(el, {
        el,
        chars,
        centers: new Float32Array(chars.length * 2),
        value: new Float32Array(chars.length),
        seeds,
        font: 16,
        hero: el.dataset.kinetic === 'hero',
        measured: false,
        visible: false,
        last: new Array(chars.length).fill(''),
      })
      visibility.observe(el)
    })
    document.querySelectorAll<HTMLElement>('[data-skew]').forEach((el) => visibility.observe(el))
    document.querySelectorAll<HTMLElement>('[data-scramble]:not([data-scrambled])').forEach((el) => {
      el.setAttribute('data-scrambled', '')
      decoder.observe(el)
    })
    // Forget elements that left the DOM (client navigation).
    for (const [el] of kinetics) if (!el.isConnected) kinetics.delete(el)
    for (const [el] of springs) if (!el.isConnected) springs.delete(el)
    for (const [el] of tilts) if (!el.isConnected) tilts.delete(el)
    for (const [el] of skews) if (!el.isConnected) skews.delete(el)
  }

  function measure(k: Kinetic) {
    // offsetLeft/Top ignore transforms, so measuring is safe mid-animation.
    k.font = parseFloat(getComputedStyle(k.el).fontSize) || 16
    k.chars.forEach((c, i) => {
      let x = c.offsetWidth / 2
      let y = c.offsetHeight / 2
      let node: HTMLElement | null = c
      while (node && node !== k.el) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent as HTMLElement | null
        if (node && !k.el.contains(node)) break
      }
      k.centers[i * 2] = x
      k.centers[i * 2 + 1] = y
    })
    k.measured = true
  }

  const remeasure = () => kinetics.forEach((k) => (k.measured = false))
  window.addEventListener('resize', remeasure, { passive: true })
  void document.fonts?.ready.then(remeasure)

  /* ----------------------------- pointer ----------------------------- */

  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return
    const m = e.target.closest<HTMLElement>('[data-magnetic]')
    if (m !== magnet) {
      magnet = m
      if (m && !springs.has(m)) springs.set(m, { x: 0, y: 0, vx: 0, vy: 0, inner: m.querySelector<HTMLElement>('[data-magnetic-inner]') })
    }
    const g = e.target.closest<HTMLElement>('.liquid-glass, .btn-ember')
    if (g !== glassEl) {
      glassEl?.style.removeProperty('--gx')
      glassEl?.style.removeProperty('--gy')
      glassEl = g
    }
    const t = e.target.closest<HTMLElement>('[data-tilt]')
    if (t !== tiltEl) {
      tiltEl = t
      if (t && !tilts.has(t)) tilts.set(t, { rx: 0, ry: 0, gx: 50, gy: 50, on: 0 })
    }
    const s = e.target.closest<HTMLElement>('[data-scramble], [data-scramble-hover], a, button')
    const label = s?.matches('[data-scramble]') ? s : s?.querySelector<HTMLElement>('[data-scramble]')
    if (label && !label.dataset.scrambling) scramble(label, 520)
  }
  const onLeave = () => {
    magnet = null
    tiltEl = null
    glassEl?.style.removeProperty('--gx')
    glassEl?.style.removeProperty('--gy')
    glassEl = null
  }
  if (fine) {
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave, { passive: true })
  }

  /* ------------------------------ frame ------------------------------ */

  const stop = engine.add(({ dt }) => {
    const p = engine.pointer

    // Magnetic: underdamped springs give a jelly overshoot on release.
    for (const [el, s] of springs) {
      let tx = 0
      let ty = 0
      if (el === magnet && p.inside) {
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2 - s.x
        const cy = r.top + r.height / 2 - s.y
        const strength = parseFloat(el.dataset.magnetic || '') || 0.32
        const max = Math.min(26, r.width * 0.22)
        tx = clamp((p.x - cx) * strength, -max, max)
        ty = clamp((p.y - cy) * strength, -max, max)
      }
      const k = 260
      const c = 15
      s.vx += ((tx - s.x) * k - s.vx * c) * dt
      s.vy += ((ty - s.y) * k - s.vy * c) * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      const settled = el !== magnet && Math.abs(s.x) < 0.05 && Math.abs(s.y) < 0.05 && Math.abs(s.vx) < 0.5 && Math.abs(s.vy) < 0.5
      if (settled) {
        el.style.transform = ''
        if (s.inner) s.inner.style.transform = ''
        springs.delete(el)
        continue
      }
      const speed = Math.min(1, Math.hypot(s.vx, s.vy) / 900)
      const horizontal = Math.abs(s.vx) >= Math.abs(s.vy)
      const sx = 1 + (horizontal ? 0.09 : -0.05) * speed
      const sy = 1 + (horizontal ? -0.05 : 0.09) * speed
      el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
      if (s.inner) s.inner.style.transform = `translate3d(${(s.x * 0.45).toFixed(2)}px, ${(s.y * 0.45).toFixed(2)}px, 0)`
    }

    // Tilt with glare.
    for (const [el, t] of tilts) {
      let rx = 0
      let ry = 0
      const active = el === tiltEl && p.inside
      if (active) {
        const r = el.getBoundingClientRect()
        const nx = clamp((p.x - r.left) / r.width, 0, 1)
        const ny = clamp((p.y - r.top) / r.height, 0, 1)
        const max = parseFloat(el.dataset.tilt || '') || 6
        ry = (nx - 0.5) * 2 * max
        rx = -(ny - 0.5) * 2 * max
        t.gx = damp(t.gx, nx * 100, 18, dt)
        t.gy = damp(t.gy, ny * 100, 18, dt)
      }
      t.rx = damp(t.rx, rx, 9, dt)
      t.ry = damp(t.ry, ry, 9, dt)
      t.on = damp(t.on, active ? 1 : 0, 8, dt)
      if (!active && Math.abs(t.rx) < 0.01 && Math.abs(t.ry) < 0.01 && t.on < 0.01) {
        el.style.transform = ''
        el.style.removeProperty('--glare')
        tilts.delete(el)
        continue
      }
      el.style.transform = `perspective(1100px) rotateX(${t.rx.toFixed(3)}deg) rotateY(${t.ry.toFixed(3)}deg)`
      el.style.setProperty('--gx', `${t.gx.toFixed(1)}%`)
      el.style.setProperty('--gy', `${t.gy.toFixed(1)}%`)
      el.style.setProperty('--glare', t.on.toFixed(3))
    }

    // Glass and ember surfaces: the specular highlight follows the pointer.
    if (glassEl && p.inside && !glassEl.hasAttribute('data-tilt')) {
      const r = glassEl.getBoundingClientRect()
      glassEl.style.setProperty('--gx', `${(((p.x - r.left) / r.width) * 100).toFixed(1)}%`)
      glassEl.style.setProperty('--gy', `${(((p.y - r.top) / r.height) * 100).toFixed(1)}%`)
    }

    // Scroll-velocity skew.
    const targetSkew = clamp(engine.scroll.v * 0.0026, -4.5, 4.5)
    skew = damp(skew, targetSkew, 7, dt)
    if (Math.abs(skew) > 0.005 || Math.abs(targetSkew) > 0.005) {
      for (const [el] of skews) el.style.transform = `skewY(${skew.toFixed(3)}deg)`
    } else if (skew !== 0) {
      skew = 0
      for (const [el] of skews) el.style.transform = ''
    }

    // Kinetic letters.
    const heroP = clamp(engine.scroll.y / Math.max(1, window.innerHeight * 0.9), 0, 1)
    for (const [, k] of kinetics) {
      if (!k.visible) continue
      // Letters still waiting for their reveal stay put (and hidden).
      if (k.el.hasAttribute('data-reveal') && !k.el.hasAttribute('data-revealed')) continue
      if (!k.measured) measure(k)
      const r = k.el.getBoundingClientRect()
      const radius = Math.max(130, k.font * 1.7)
      const near = fine && p.inside && p.x > r.left - radius && p.x < r.right + radius && p.y > r.top - radius && p.y < r.bottom + radius
      const scatter = k.hero ? heroP : 0
      for (let i = 0; i < k.chars.length; i++) {
        let f = 0
        let dx = 0
        let dist = 1
        if (near) {
          dx = p.x - (r.left + k.centers[i * 2]!)
          const dy = p.y - (r.top + k.centers[i * 2 + 1]!)
          dist = Math.hypot(dx, dy) || 1
          const u = 1 - dist / radius
          f = u > 0 ? u * u * (3 - 2 * u) : 0
        }
        const v = damp(k.value[i]!, f, f > k.value[i]! ? 16 : 6, dt)
        k.value[i] = v
        let out = ''
        if (v > 0.002 || scatter > 0.001) {
          const s0 = k.seeds[i * 3]!
          const s1 = k.seeds[i * 3 + 1]!
          const s2 = k.seeds[i * 3 + 2]!
          const tx = (-dx / dist) * v * k.font * 0.07 + (s0 - 0.5) * scatter * k.font * 2.4
          const ty = -v * k.font * 0.2 - scatter * k.font * (0.6 + s1 * 2.6)
          const rot = (s2 - 0.5) * scatter * 70 + (dx / dist) * -v * 6
          const sc = 1 + v * 0.14 - scatter * 0.25 * s1
          out = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})|${v.toFixed(3)}|${scatter > 0.001 ? clamp(1 - scatter * (1.1 + s1), 0, 1).toFixed(3) : ''}`
        }
        if (out === k.last[i]) continue
        k.last[i] = out
        const c = k.chars[i]!
        if (!out) {
          c.style.transform = ''
          c.style.removeProperty('--k')
          c.style.opacity = ''
        } else {
          const [transform, kv, op] = out.split('|')
          c.style.transform = transform!
          c.style.setProperty('--k', kv!)
          c.style.opacity = op ?? ''
        }
      }
    }
  })

  /* ------------------------------ scramble ----------------------------- */

  // Only plain-text labels are scrambled, and only their own text node is
  // rewritten, so React keeps its reference to it. Labels carry an sr-only
  // copy (see <Scramble>), so assistive technology never hears the noise.
  function scramble(el: HTMLElement, duration: number) {
    const node = el.firstChild
    if (!node || node.nodeType !== Node.TEXT_NODE || el.childNodes.length !== 1) return
    const original = el.dataset.text ?? node.nodeValue ?? ''
    if (!original.trim()) return
    el.dataset.text = original
    el.dataset.scrambling = '1'
    const start = performance.now()
    const run = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      let out = ''
      for (let i = 0; i < original.length; i++) {
        const ch = original[i]!
        const reveal = (i / original.length) * 0.75
        out += ch === ' ' || t >= reveal + 0.25 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      }
      node.nodeValue = out
      if (t < 1) requestAnimationFrame(run)
      else {
        node.nodeValue = original
        delete el.dataset.scrambling
      }
    }
    requestAnimationFrame(run)
  }

  scan()
  return {
    rescan: scan,
    stop() {
      stop()
      visibility.disconnect()
      decoder.disconnect()
      window.removeEventListener('resize', remeasure)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      for (const [el] of springs) el.style.transform = ''
      for (const [el] of tilts) el.style.transform = ''
      for (const [el] of skews) el.style.transform = ''
    },
  }
}

function fract(x: number) {
  return x - Math.floor(x)
}
