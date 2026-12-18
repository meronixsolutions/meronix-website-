import { cn } from '@/lib/utils'

/**
 * MERONIX WORDMARK — exploration v1 (editable, not a final official logo).
 * The mark is an asymmetric "M" whose right stroke climbs past the left one,
 * ending in an ember "summit" square: the letterform is the growth curve.
 * Change the geometry here and every placement updates. See docs/BRAND.md.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn('h-8 w-8', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <path d="M4 28V12.5L14 22.5L26 8.5V28" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter" />
      <rect x="23.4" y="1.6" width="5.2" height="5.2" fill="var(--ember)" />
    </svg>
  )
}

export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-fg', className)}>
      <LogoMark className="h-7 w-7 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-semibold tracking-[0.18em] font-wdth-125">MERONIX</span>
        {!compact && <span className="label mt-1 text-[0.56rem] tracking-[0.42em] text-fg-subtle">SOLUTIONS</span>}
      </span>
    </span>
  )
}
