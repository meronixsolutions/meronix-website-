import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Visibly marks content that Meronix still needs to supply (contact email,
 * phone, response times...). Rendered only while "Show placeholders" is on in
 * Admin → Settings; otherwise the fallback (or nothing) is shown. This keeps
 * the site honest: no invented facts ever stand in for real ones.
 */
export function Placeholder({ show, label, children, className }: { show: boolean; label: string; children?: ReactNode; className?: string }) {
  if (!show) return children ? <>{children}</> : null
  return (
    <span
      className={cn('inline-flex items-center gap-2 rounded-sm border border-dashed border-accent/70 px-2 py-0.5 font-mono text-[0.72rem] tracking-wide text-accent-text', className)}
      title="Placeholder: set this in Admin → Settings"
    >
      <span aria-hidden>◇</span>
      <span>
        <span className="sr-only">Placeholder: </span>
        {label}
      </span>
    </span>
  )
}
