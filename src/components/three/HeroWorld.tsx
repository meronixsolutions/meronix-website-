'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'
import { getCapability, type CapabilityResult } from './quality'
import { WorldPoster } from './WorldPoster'

const GrowthWorld = dynamic(() => import('./GrowthWorld'), { ssr: false })

/**
 * Hero wrapper for the 3D world.
 * 1. Paints the CSS poster immediately (LCP stays on the headline).
 * 2. After the page is idle and the hero is visible, checks the device and
 *    lazy-loads three.js + the scene.
 * 3. Cross-fades to the live scene once its first frames are drawn.
 * 4. Pauses rendering when the hero leaves the viewport or the tab is hidden.
 * 5. Falls back to the poster on lost graphics context or sustained low FPS.
 */
export function HeroWorld({ sectionRef }: { sectionRef: React.RefObject<HTMLElement | null> }) {
  const reduce = usePrefersReducedMotion()
  const [capability, setCapability] = useState<CapabilityResult | null>(null)
  const [visible, setVisible] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const scroll = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const shock = useRef({ x: 0, y: 0, id: 0 })

  // Defer capability detection (and therefore the three.js download) until idle.
  useEffect(() => {
    const run = () => setCapability(getCapability())
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 1800 })
      return () => w.cancelIdleCallback?.(id)
    }
    const id = window.setTimeout(run, 600)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { rootMargin: '100px' })
    io.observe(el)
    const onVis = () => setPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    const onScroll = () => {
      const h = el.offsetHeight || window.innerHeight
      scroll.current = Math.min(1, Math.max(0, window.scrollY / h))
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }
    }
    // Every click in the hero sends a shockwave through the world.
    const onDown = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (e.clientY > r.bottom || e.clientY < r.top) return
      shock.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1, id: shock.current.id + 1 }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [sectionRef])

  const live = capability?.kind === 'webgl' && !failed

  return (
    <div className="absolute inset-0" data-world-state={failed ? 'fallback' : live ? (ready ? 'live' : 'loading') : 'poster'}>
      <WorldPoster className={cn('transition-opacity duration-[1600ms] ease-out-expo', ready && live ? 'opacity-0' : 'opacity-100')} />
      {live && capability.kind === 'webgl' && (
        <div className={cn('absolute inset-0 transition-opacity duration-[1800ms] ease-out-expo', ready ? 'opacity-100' : 'opacity-0')}>
          <GrowthWorld
            settings={capability.settings}
            inputs={{ scroll, pointer, shock }}
            mode="hero"
            reducedMotion={reduce}
            active={visible && pageVisible}
            onReady={() => setReady(true)}
            onContextLost={() => setFailed(true)}
            onPerformanceDrop={() => setFailed(true)}
          />
        </div>
      )}
    </div>
  )
}
