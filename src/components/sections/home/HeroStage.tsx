'use client'

import { useRef, type ReactNode } from 'react'
import { HeroWorld } from '@/components/three/HeroWorld'

/** Full-bleed hero: the living world behind, server-rendered content in front. */
export function HeroStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  return (
    <section ref={ref} aria-labelledby="hero-title" data-fluid-off className="theme-night relative isolate min-h-[100svh] overflow-hidden bg-void">
      <HeroWorld sectionRef={ref} />
      {/* Legibility veils: keep text AA-contrast over the brightest sky */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(7,6,11,0.78)_0%,rgba(7,6,11,0.45)_38%,rgba(7,6,11,0)_62%)] max-md:bg-[linear-gradient(0deg,rgba(7,6,11,0.92)_0%,rgba(7,6,11,0.55)_45%,rgba(7,6,11,0.1)_75%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-void/75 to-transparent" />
      <div className="relative z-10">{children}</div>
    </section>
  )
}
