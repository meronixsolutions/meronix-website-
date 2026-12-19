import { ViewTransition } from 'react'

/**
 * Re-mounts on every navigation. With view transitions (Chromium, Safari,
 * recent Firefox) the next page opens as a widening lens from the point
 * that was clicked while the previous page sinks back and blurs; see the
 * mx-page-in / mx-page-out styles. Elsewhere it falls back to a short,
 * CSS-only rise. Never delays content.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="mx-page-in" exit="mx-page-out" default="none">
      <div className="page-enter">{children}</div>
    </ViewTransition>
  )
}
