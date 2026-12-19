'use client'

import { useEffect, useRef } from 'react'
import { clamp, damp, getEngine, INTERACTIVE } from './engine'
import { lensMap, rippleMap, supportsRefraction, upsertRefractionFilter } from './glass'

const LENS = 128
const RIPPLE = 420

type Mode = 'idle' | 'hover' | 'label' | 'field' | 'hidden'

/**
 * The cursor is a drop of liquid glass. It refracts whatever is under it
 * (real refraction in Chromium, frosted glass elsewhere), stretches along
 * its direction of travel, swells over anything clickable, shows a label
 * where one is set (`data-cursor-label`) and squashes when pressed. Every
 * press sends a refracting ripple through the page.
 *
 * Fine pointers only. The native pointer comes back over text fields and
 * whenever this layer is not running (touch, reduced motion, no JS).
 */
export function LiquidCursor() {
  const lensRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const ripplesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const engine = getEngine()
    const lens = lensRef.current
    const dot = dotRef.current
    const label = labelRef.current
    const ripples = ripplesRef.current
    if (!lens || !dot || !label || !ripples) return
    const fine = engine.pointer.fine && !engine.reducedMotion
    const refract = supportsRefraction()

    if (refract) {
      upsertRefractionFilter('mx-lens', lensMap(LENS), LENS, LENS, 56, 0.05)
      upsertRefractionFilter('mx-ripple', rippleMap(RIPPLE), RIPPLE, RIPPLE, 46, 0.06)
      lens.style.backdropFilter = 'url(#mx-lens) saturate(1.5) brightness(1.08)'
    }

    // Ripples on every press, for every pointer type (touch included).
    const offPress = engine.on('press', ({ x, y, interactive }) => {
      if (engine.reducedMotion) return
      while (ripples.childElementCount > 5) ripples.firstElementChild?.remove()
      const wrap = document.createElement('div')
      wrap.className = 'mx-ripple'
      wrap.style.left = `${x - RIPPLE / 2}px`
      wrap.style.top = `${y - RIPPLE / 2}px`
      const glass = document.createElement('div')
      glass.className = 'mx-ripple-glass'
      if (refract) glass.style.backdropFilter = 'url(#mx-ripple)'
      const ring = document.createElement('div')
      ring.className = interactive ? 'mx-ripple-ring is-strong' : 'mx-ripple-ring'
      wrap.append(glass, ring)
      ripples.appendChild(wrap)
      const ease = 'cubic-bezier(0.16, 1, 0.3, 1)'
      const dur = interactive ? 1000 : 1300
      glass.animate([{ transform: 'scale(0.12)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: dur, easing: ease, fill: 'forwards' })
      const ringAnim = ring.animate([{ transform: 'scale(0.06)', opacity: 0.95 }, { transform: 'scale(1)', opacity: 0 }], { duration: dur * 0.9, easing: ease, fill: 'forwards' })
      ringAnim.onfinish = () => wrap.remove()
    })

    if (!fine) {
      lens.style.display = 'none'
      dot.style.display = 'none'
      return () => offPress()
    }

    const root = document.documentElement
    root.classList.add('has-liquid-cursor')

    let mode: Mode = 'idle'
    let magnetTarget: HTMLElement | null = null
    let x = engine.pointer.x
    let y = engine.pointer.y
    let vx = 0
    let vy = 0
    let size = 0
    let squash = 0
    let shown = 0
    let labelText = ''

    const setMode = (target: Element | null) => {
      const interactive = target?.closest<HTMLElement>(`${INTERACTIVE}, [data-cursor-label]`) ?? null
      let next: Mode = 'idle'
      let text = ''
      magnetTarget = null
      if (interactive) {
        if (interactive.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, select, [contenteditable="true"]')) next = 'field'
        else if (interactive.dataset.cursor === 'hide') next = 'hidden'
        else {
          text = interactive.closest<HTMLElement>('[data-cursor-label]')?.dataset.cursorLabel ?? ''
          next = text ? 'label' : 'hover'
          if (interactive.matches('[data-magnetic]')) magnetTarget = interactive
        }
      }
      if (text !== labelText) {
        labelText = text
        label.textContent = text
      }
      mode = next
      root.toggleAttribute('data-cursor-field', next === 'field')
    }

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setMode(e.target instanceof Element ? e.target : null)
    }
    document.addEventListener('pointerover', onOver, { passive: true })

    const offPressSquash = engine.on('press', () => {
      squash = 1
    })

    const offTick = engine.add(({ dt }) => {
      const p = engine.pointer
      // Spring toward the pointer, or partly toward the centre of a magnetic control.
      let tx = p.x
      let ty = p.y
      if (magnetTarget && mode !== 'idle') {
        const r = magnetTarget.getBoundingClientRect()
        tx = p.x + (r.left + r.width / 2 - p.x) * 0.3
        ty = p.y + (r.top + r.height / 2 - p.y) * 0.3
      }
      const k = 380
      const c = 30
      vx += ((tx - x) * k - vx * c) * dt
      vy += ((ty - y) * k - vy * c) * dt
      x += vx * dt
      y += vy * dt

      const targetSize = mode === 'label' ? 0.86 : mode === 'hover' ? 0.62 : mode === 'field' || mode === 'hidden' ? 0 : 0.34
      size = damp(size, targetSize, 14, dt)
      squash = damp(squash, 0, 7, dt)
      shown = damp(shown, p.inside ? 1 : 0, 10, dt)

      const speed = Math.hypot(vx, vy)
      const stretch = clamp(speed / 2600, 0, 0.5) * (mode === 'idle' ? 1 : 0.35)
      const angle = (Math.atan2(vy, vx) * 180) / Math.PI
      const s = size * (1 - squash * 0.22)
      lens.style.transform = `translate3d(${(x - LENS / 2).toFixed(2)}px, ${(y - LENS / 2).toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${(s * (1 + stretch)).toFixed(4)}, ${(s * (1 - stretch * 0.45)).toFixed(4)}) rotate(${(-angle).toFixed(2)}deg)`
      lens.style.opacity = (shown * (size > 0.02 ? 1 : 0)).toFixed(3)
      label.style.opacity = mode === 'label' ? '1' : '0'

      const dotScale = mode === 'idle' ? 1 : 0
      dot.style.transform = `translate3d(${p.x - 4}px, ${p.y - 4}px, 0) scale(${dotScale})`
      dot.style.opacity = shown.toFixed(3)
    })

    return () => {
      offPress()
      offPressSquash()
      offTick()
      document.removeEventListener('pointerover', onOver)
      root.classList.remove('has-liquid-cursor')
      root.removeAttribute('data-cursor-field')
    }
  }, [])

  return (
    <>
      <div ref={ripplesRef} aria-hidden className="mx-ripples" />
      <div ref={lensRef} aria-hidden className="mx-lens">
        <span ref={labelRef} className="mx-lens-label" />
      </div>
      <div ref={dotRef} aria-hidden className="mx-dot" />
    </>
  )
}
