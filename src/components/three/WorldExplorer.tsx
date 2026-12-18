'use client'

import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import type { FrameworkStage } from '@content/framework'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'
import type { TimeOfDay } from './GrowthWorld'
import { detectCapability, type CapabilityResult } from './quality'
import { WorldPoster } from './WorldPoster'

const GrowthWorld = dynamic(() => import('./GrowthWorld'), { ssr: false })

const DEFAULT_ORBIT = { yaw: 0.55, pitch: 0.16, distance: 30, interacting: false }
const times: { value: TimeOfDay; label: string }[] = [
  { value: 'dusk', label: 'Dusk' },
  { value: 'dawn', label: 'Dawn' },
  { value: 'night', label: 'Night' },
]

/**
 * The 3D brand environment, explorable. Drag (or use the arrow keys) to orbit,
 * scroll or +/- to zoom, select a floor to fly to a framework stage, and
 * switch between the blueprint (strategy) and the built structure (execution).
 * Everything the scene shows is also described in text beside it.
 */
export function WorldExplorer({ stages }: { stages: FrameworkStage[] }) {
  const reduce = usePrefersReducedMotion()
  const [capability, setCapability] = useState<CapabilityResult | null>(null)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const [stage, setStage] = useState<number | null>(null)
  const [blueprint, setBlueprint] = useState(false)
  const [time, setTime] = useState<TimeOfDay>('dusk')
  const [visible, setVisible] = useState(true)
  const orbit = useRef({ ...DEFAULT_ORBIT })
  const scroll = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; id: number } | null>(null)
  const lastInteraction = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Detect after the first paint, so the server-rendered poster shows instantly.
    const frame = requestAnimationFrame(() => setCapability(detectCapability()))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Gentle auto-orbit when nobody is interacting (never under reduced motion).
  useEffect(() => {
    if (reduce || !visible) return
    let raf = 0
    let prev = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      if (!orbit.current.interacting && now - lastInteraction.current > 4000) orbit.current.yaw += dt * 0.06
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce, visible])

  const touch = () => {
    lastInteraction.current = performance.now()
  }

  const onPointerDown = (e: ReactPointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    orbit.current.interacting = true
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    touch()
  }
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    orbit.current.yaw -= dx * 0.005
    orbit.current.pitch = Math.max(-0.05, Math.min(1.1, orbit.current.pitch + dy * 0.004))
    touch()
  }
  const endDrag = () => {
    drag.current = null
    orbit.current.interacting = false
  }

  const zoom = useCallback((delta: number) => {
    orbit.current.distance = Math.max(12, Math.min(64, orbit.current.distance + delta))
    lastInteraction.current = performance.now()
  }, [])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      e.preventDefault()
      zoom(e.deltaY * 0.02)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoom])

  const onKey = (e: KeyboardEvent) => {
    const o = orbit.current
    if (e.key === 'ArrowLeft') o.yaw += 0.12
    else if (e.key === 'ArrowRight') o.yaw -= 0.12
    else if (e.key === 'ArrowUp') o.pitch = Math.min(1.1, o.pitch + 0.08)
    else if (e.key === 'ArrowDown') o.pitch = Math.max(-0.05, o.pitch - 0.08)
    else if (e.key === '+' || e.key === '=') zoom(-3)
    else if (e.key === '-' || e.key === '_') zoom(3)
    else return
    e.preventDefault()
    touch()
  }

  const reset = () => {
    orbit.current = { ...DEFAULT_ORBIT }
    setStage(null)
    touch()
  }

  const live = capability?.kind === 'webgl' && !failed
  const current = stage !== null ? stages[stage] : null

  return (
    <div className="relative">
      <div
        ref={stageRef}
        className="relative h-[calc(100svh-var(--header-h))] min-h-[34rem] overflow-hidden bg-void"
        data-world-state={failed ? 'fallback' : live ? (ready ? 'live' : 'loading') : 'poster'}
      >
        <WorldPoster towerSide="center" className={cn('transition-opacity duration-1000', ready && live ? 'opacity-0' : 'opacity-100')} />
        {live && capability.kind === 'webgl' && (
          <div className={cn('absolute inset-0 transition-opacity duration-[1400ms]', ready ? 'opacity-100' : 'opacity-0')}>
            <GrowthWorld
              settings={capability.settings}
              inputs={{ scroll, pointer, orbit }}
              mode="explore"
              stage={stage}
              blueprint={blueprint}
              timeOfDay={time}
              reducedMotion={reduce}
              active={visible}
              onReady={() => setReady(true)}
              onContextLost={() => setFailed(true)}
              onPerformanceDrop={() => setFailed(true)}
            />
          </div>
        )}

        {/* Interaction surface: focusable so keyboard users can orbit too */}
        {live && (
          <div
            role="application"
            aria-label="3D view of the growth structure. Use the arrow keys to orbit and plus or minus to zoom."
            tabIndex={0}
            onKeyDown={onKey}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="absolute inset-0 cursor-grab touch-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-focus active:cursor-grabbing"
          />
        )}

        {/* Readout */}
        <div className="pointer-events-none absolute top-6 left-6 max-w-sm md:top-10 md:left-10">
          <p className="label text-apricot">{current ? `Floor ${current.number} · ${current.altitude}` : 'The Ascent'}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={current?.id ?? 'all'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.4 }}>
              <h2 className="mt-3 font-display text-display-sm font-medium tracking-display text-bone">{current ? current.name : 'Six floors, one structure'}</h2>
              <p className="mt-3 text-sm text-bone/75 md:text-base">{current ? current.summary : 'Every floor is a stage of the Meronix Growth Framework. Select one to fly there.'}</p>
            </motion.div>
          </AnimatePresence>
          {!live && capability && (
            <p className="mt-4 text-xs text-bone/60">
              {failed ? 'The 3D view stopped on this device, so a still image is shown.' : 'The 3D view is not available on this device, so a still image is shown.'} The controls below still explain each stage.
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void via-void/80 to-transparent px-4 pt-16 pb-24 md:px-10 md:pb-8 lg:pr-56">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div role="group" aria-label="Fly to a stage" className="flex flex-wrap gap-2">
              {stages.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={stage === i}
                  onClick={() => {
                    setStage(stage === i ? null : i)
                    touch()
                  }}
                  className={cn(
                    'rounded-full border px-3.5 py-2 text-sm backdrop-blur transition-colors',
                    stage === i ? 'border-accent bg-accent text-void' : 'border-bone/25 bg-void/40 text-bone/80 hover:border-bone hover:text-bone',
                  )}
                >
                  <span className="font-mono text-[0.65rem] opacity-70">{s.number}</span> {s.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={blueprint}
                onClick={() => setBlueprint((b) => !b)}
                className={cn('rounded-full border px-3.5 py-2 text-sm backdrop-blur transition-colors', blueprint ? 'border-lilac bg-lilac text-void' : 'border-bone/25 bg-void/40 text-bone/80 hover:text-bone')}
              >
                {blueprint ? 'Showing the blueprint' : 'Show the blueprint'}
              </button>
              <div role="radiogroup" aria-label="Time of day" className="flex rounded-full border border-bone/25 bg-void/40 p-0.5 backdrop-blur">
                {times.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    role="radio"
                    aria-checked={time === t.value}
                    onClick={() => setTime(t.value)}
                    className={cn('rounded-full px-3 py-1.5 text-sm transition-colors', time === t.value ? 'bg-bone text-void' : 'text-bone/70 hover:text-bone')}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {live && (
                <button type="button" onClick={reset} className="rounded-full border border-bone/25 bg-void/40 px-3.5 py-2 text-sm text-bone/80 backdrop-blur hover:text-bone">
                  Reset view
                </button>
              )}
            </div>
          </div>
          {live && <p className="mt-4 hidden text-xs text-bone/50 md:block">Drag to orbit · scroll to zoom · arrow keys and + / − when the scene is focused</p>}
        </div>
      </div>
    </div>
  )
}
