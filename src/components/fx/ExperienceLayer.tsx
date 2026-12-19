'use client'

import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { getEngine } from './engine'
import { FluidCanvas } from './FluidCanvas'
import { startInteractions } from './interactions'
import { LiquidCursor } from './LiquidCursor'
import { ScrollRail } from './ScrollRail'
import { initSound } from './sound-store'

/**
 * Everything that makes the site move, loaded after the page is idle so it
 * never competes with first paint: smooth scrolling, the liquid cursor and
 * click ripples, magnetic and tilting elements, kinetic type, the fluid
 * light and the scroll rail. Sound is wired through the same engine.
 * With reduced motion only sound (if the visitor turns it on) remains.
 */
export default function ExperienceLayer() {
  const pathname = usePathname()
  const interactions = useRef<ReturnType<typeof startInteractions> | null>(null)
  const firstPath = useRef(pathname)
  const [motion] = useState(() => !getEngine().reducedMotion)

  useEffect(() => {
    const engine = getEngine()
    const html = document.documentElement
    initSound()
    let lenis: Lenis | null = null
    if (!engine.reducedMotion) {
      lenis = new Lenis({ autoRaf: false, lerp: 0.085, smoothWheel: true, syncTouch: false, autoToggle: true, anchors: false, stopInertiaOnNavigate: true })
      engine.scroller = lenis
    }
    interactions.current = startInteractions(engine)

    // The next page opens as a lens from wherever the link was pressed.
    const origin = (x: number, y: number) => {
      html.style.setProperty('--vt-x', `${Math.round(x)}px`)
      html.style.setProperty('--vt-y', `${Math.round(y)}px`)
    }
    const offPress = engine.on('press', (e) => {
      if (e.target?.closest('a[href]')) origin(e.x, e.y)
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !(e.target instanceof Element)) return
      const link = e.target.closest('a[href]')
      if (!link) return
      const r = link.getBoundingClientRect()
      origin(r.left + r.width / 2, r.top + r.height / 2)
    }
    document.addEventListener('keydown', onKey, true)

    return () => {
      offPress()
      document.removeEventListener('keydown', onKey, true)
      interactions.current?.stop()
      interactions.current = null
      engine.scroller = null
      lenis?.destroy()
    }
  }, [])

  useEffect(() => {
    const engine = getEngine()
    if (pathname !== firstPath.current) {
      firstPath.current = pathname
      engine.emit('navigate', { path: pathname })
    }
    // New page content: pick up its kinetic, magnetic and scramble elements.
    const raf = requestAnimationFrame(() => interactions.current?.rescan())
    const late = window.setTimeout(() => interactions.current?.rescan(), 1200)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(late)
    }
  }, [pathname])

  if (!motion) return null
  return (
    <>
      <FluidCanvas />
      <ScrollRail />
      <LiquidCursor />
    </>
  )
}
