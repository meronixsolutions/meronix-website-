/**
 * The motion engine: one requestAnimationFrame loop and one set of input
 * listeners shared by every effect on the site (cursor, magnetic buttons,
 * kinetic type, marquee, fluid, 3D, sound). Effects subscribe to the frame
 * tick and read pointer and scroll state from here instead of each adding
 * their own listeners and loops.
 *
 * Browser-only. Nothing here runs during server rendering.
 */

export type Frame = { time: number; dt: number }
type Tick = (frame: Frame) => void

export type PressEvent = { x: number; y: number; target: Element | null; interactive: boolean; button: number }
export type HoverEvent = { target: Element; kind: 'link' | 'button' | 'field' | 'other' }

type EventMap = {
  press: PressEvent
  hover: HoverEvent
  navigate: { path: string }
  menu: { open: boolean }
  key: { field: boolean }
  success: Record<string, never>
}

type Listener<K extends keyof EventMap> = (payload: EventMap[K]) => void

/** Anything the visitor can act on. Used for cursor states, hover sounds and press feedback. */
export const INTERACTIVE = 'a[href], button, [role="button"], [role="tab"], [role="switch"], summary, label, select, input, textarea, [data-cursor], [data-magnetic]'
const FIELD = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]), textarea, select, [contenteditable="true"]'

type SmoothScroller = { raf: (time: number) => void; scroll: number; velocity: number; limit: number; scrollTo: (target: number | HTMLElement, opts?: { immediate?: boolean; offset?: number; duration?: number; force?: boolean }) => void; reset?: () => void }

class MotionEngine {
  /** Pointer in CSS pixels, with velocity in px/s. `inside` is false when the pointer has left the window. */
  readonly pointer = { x: -1000, y: -1000, vx: 0, vy: 0, speed: 0, inside: false, fine: false, down: false, moved: 0 }
  /** Scroll position (px), smoothed velocity (px/s), page progress 0..1 and the scrollable distance. */
  readonly scroll = { y: 0, v: 0, progress: 0, limit: 1 }
  readonly reducedMotion: boolean
  scroller: SmoothScroller | null = null

  private ticks = new Set<Tick>()
  private listeners = new Map<keyof EventMap, Set<(payload: never) => void>>()
  private frame = 0
  private last = 0
  private lastMoveAt = 0
  private hovered: Element | null = null
  private started = false

  constructor() {
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.pointer.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    this.scroll.y = window.scrollY
  }

  /** Subscribe to every animation frame. Returns an unsubscribe function. */
  add(fn: Tick) {
    this.ticks.add(fn)
    this.start()
    return () => {
      this.ticks.delete(fn)
    }
  }

  on<K extends keyof EventMap>(event: K, fn: Listener<K>) {
    let set = this.listeners.get(event) as Set<Listener<K>> | undefined
    if (!set) {
      set = new Set()
      this.listeners.set(event, set as Set<(payload: never) => void>)
    }
    set.add(fn)
    return () => {
      set.delete(fn)
    }
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]) {
    const set = this.listeners.get(event) as Set<Listener<K>> | undefined
    set?.forEach((fn) => fn(payload))
  }

  /** Seconds since the pointer last moved. */
  get idle() {
    return (performance.now() - this.lastMoveAt) / 1000
  }

  scrollTo(target: number | HTMLElement, opts?: { immediate?: boolean; offset?: number }) {
    if (this.scroller) this.scroller.scrollTo(target, opts)
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: opts?.immediate || this.reducedMotion ? 'auto' : 'smooth' })
    else target.scrollIntoView({ behavior: this.reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  private start() {
    if (this.started) return
    this.started = true
    const opts = { passive: true } as const
    window.addEventListener('pointermove', this.onMove, opts)
    window.addEventListener('pointerdown', this.onDown, opts)
    window.addEventListener('pointerup', this.onUp, opts)
    document.addEventListener('pointerover', this.onOver, opts)
    document.documentElement.addEventListener('pointerleave', this.onLeave, opts)
    window.addEventListener('blur', this.onLeave)
    document.addEventListener('keydown', this.onKey, opts)
    document.addEventListener('visibilitychange', this.onVisibility)
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.loop)
  }

  private loop = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000))
    this.last = now
    this.scroller?.raf(now)

    const y = this.scroller ? this.scroller.scroll : window.scrollY
    const limit = this.scroller ? this.scroller.limit : document.documentElement.scrollHeight - window.innerHeight
    const instant = (y - this.scroll.y) / dt
    this.scroll.v += (instant - this.scroll.v) * (1 - Math.exp(-dt * 10))
    if (Math.abs(this.scroll.v) < 0.5) this.scroll.v = 0
    this.scroll.y = y
    this.scroll.limit = Math.max(1, limit)
    this.scroll.progress = Math.min(1, Math.max(0, y / this.scroll.limit))

    // Pointer velocity eases to zero once the pointer stops.
    const decay = Math.exp(-dt * 8)
    if (now - this.lastMoveAt > 32) {
      this.pointer.vx *= decay
      this.pointer.vy *= decay
    }
    this.pointer.speed = Math.hypot(this.pointer.vx, this.pointer.vy)

    const frame = { time: now / 1000, dt }
    this.ticks.forEach((fn) => fn(frame))
    this.frame = requestAnimationFrame(this.loop)
  }

  private onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      cancelAnimationFrame(this.frame)
    } else {
      this.last = performance.now()
      cancelAnimationFrame(this.frame)
      this.frame = requestAnimationFrame(this.loop)
    }
  }

  private onMove = (e: PointerEvent) => {
    const now = performance.now()
    const p = this.pointer
    const dt = Math.max(1, now - this.lastMoveAt) / 1000
    if (p.inside && dt < 0.1) {
      const k = 0.35
      p.vx += ((e.clientX - p.x) / dt - p.vx) * k
      p.vy += ((e.clientY - p.y) / dt - p.vy) * k
    }
    p.x = e.clientX
    p.y = e.clientY
    p.inside = true
    p.fine = e.pointerType === 'mouse' || e.pointerType === 'pen' ? this.pointer.fine : false
    p.moved++
    this.lastMoveAt = now
  }

  private onDown = (e: PointerEvent) => {
    this.pointer.down = true
    this.onMove(e)
    const target = e.target instanceof Element ? e.target : null
    const interactive = Boolean(target?.closest(INTERACTIVE))
    this.emit('press', { x: e.clientX, y: e.clientY, target, interactive, button: e.button })
  }

  private onUp = () => {
    this.pointer.down = false
  }

  private onLeave = () => {
    this.pointer.inside = false
    this.hovered = null
  }

  private onOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null
    if (target === this.hovered) return
    this.hovered = target
    if (!target) return
    const kind = target.matches(FIELD) ? 'field' : target.matches('a[href]') ? 'link' : target.matches('button, [role="button"], [role="tab"], [role="switch"], summary') ? 'button' : 'other'
    this.emit('hover', { target, kind })
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    const field = e.target instanceof Element && e.target.matches(FIELD)
    if (field && e.key.length === 1) this.emit('key', { field: true })
  }
}

declare global {
  var __meronixMotion: MotionEngine | undefined
}

/** The shared engine (created on first use, browser only). */
export function getEngine(): MotionEngine {
  globalThis.__meronixMotion ??= new MotionEngine()
  return globalThis.__meronixMotion
}

export type { MotionEngine }

/** Critically damped approach of `current` toward `target` (frame-rate independent). */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

export function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v
}
