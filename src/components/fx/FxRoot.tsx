'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const ExperienceLayer = dynamic(() => import('./ExperienceLayer'), { ssr: false })

/** Loads the motion layer once the browser is idle (or after 1.2 s at the latest). */
export function FxRoot() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 1200 })
      return () => w.cancelIdleCallback?.(id)
    }
    const id = window.setTimeout(() => setReady(true), 400)
    return () => window.clearTimeout(id)
  }, [])
  return ready ? <ExperienceLayer /> : null
}
