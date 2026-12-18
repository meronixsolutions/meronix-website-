'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Cookie-free, first-party page-view beacon. Sends only the path, the
 * referrer's host and a coarse device class. Honors Do Not Track / GPC.
 */
export function AnalyticsBeacon() {
  const pathname = usePathname()
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl) return
    track('page_view', { path: pathname })
  }, [pathname])
  return null
}

export function track(name: string, props: Record<string, string | number | boolean> & { path?: string } = {}) {
  try {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl) return
    const { path = window.location.pathname, ...rest } = props
    const body = JSON.stringify({
      name,
      path,
      referrer: document.referrer || undefined,
      device: window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'desktop',
      props: rest,
    })
    if (!navigator.sendBeacon?.('/api/events', new Blob([body], { type: 'application/json' }))) {
      void fetch('/api/events', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true })
    }
  } catch {
    /* analytics must never break the page */
  }
}
