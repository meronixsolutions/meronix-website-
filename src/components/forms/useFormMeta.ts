'use client'

import { useCallback, useState } from 'react'

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']

/**
 * Collects the non-user fields every submission carries: elapsed time (spam
 * heuristic), page path, visitor time zone and any UTM tags on the URL.
 */
export function useFormMeta() {
  const [startedAt] = useState(() => Date.now())
  return useCallback(() => {
    const params = new URLSearchParams(window.location.search)
    const utm: Record<string, string> = {}
    for (const k of UTM_KEYS) {
      const v = params.get(k)
      if (v) utm[k.replace('utm_', '')] = v.slice(0, 200)
    }
    return {
      elapsedMs: Date.now() - startedAt,
      sourcePath: window.location.pathname,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(Object.keys(utm).length ? { utm } : {}),
    }
  }, [startedAt])
}
