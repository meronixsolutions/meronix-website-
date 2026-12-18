'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { guessRegion, regions, type Region, type RegionCode } from './regions'

type RegionContextValue = {
  region: Region
  setRegion: (code: RegionCode) => void
  /** The visitor's own IANA time zone (from the browser), or UTC before hydration. */
  visitorTimeZone: string
  /** True once the region has been resolved on the client. */
  ready: boolean
}

const RegionContext = createContext<RegionContextValue | null>(null)
const STORAGE_KEY = 'meronix:region'

export function RegionProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState<RegionCode>('INTL')
  const [tz, setTz] = useState('UTC')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(STORAGE_KEY)
    } catch {
      /* storage unavailable (privacy mode) */
    }
    const initial = stored && stored in regions ? (stored as RegionCode) : guessRegion(visitorTz)
    // Client-only values: resolved after hydration to keep server HTML static and cacheable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTz(visitorTz)
    setCode(initial)
    setReady(true)
  }, [])

  const setRegion = useCallback((next: RegionCode) => {
    setCode(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo(() => ({ region: regions[code], setRegion, visitorTimeZone: tz, ready }), [code, setRegion, tz, ready])
  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
}

export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext)
  if (!ctx) throw new Error('useRegion must be used inside <RegionProvider>')
  return ctx
}
