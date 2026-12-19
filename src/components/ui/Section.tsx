import type { ReactNode } from 'react'
import { Scramble } from '@/components/motion/Scramble'
import { cn } from '@/lib/utils'

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('container-page', className)}>{children}</div>
}

/**
 * A page section. `theme` switches the semantic colour tokens for the
 * section and all of its children (night or editorial paper).
 */
export function Section({
  id,
  theme,
  className,
  children,
  labelledBy,
  as: Tag = 'section',
}: {
  id?: string
  theme?: 'night' | 'paper'
  className?: string
  children: ReactNode
  labelledBy?: string
  as?: 'section' | 'div' | 'article' | 'aside'
}) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      className={cn('relative py-24 md:py-36', theme === 'paper' && 'theme-paper', theme === 'night' && 'theme-night', className)}
    >
      {children}
    </Tag>
  )
}

/** Mono label with optional index, e.g. "03 — Capabilities". */
export function Eyebrow({ index, children, className }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn('label flex items-center gap-3 text-fg-subtle', className)}>
      {index && <span className="text-accent-text">{index}</span>}
      {index && <span aria-hidden className="h-px w-8 bg-line-strong" />}
      {typeof children === 'string' ? <Scramble>{children}</Scramble> : <span>{children}</span>}
    </p>
  )
}

/** Horizon rule with tick marks: the recurring architectural divider. */
export function HorizonRule({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn('relative flex items-center gap-4 text-fg-subtle', className)} aria-hidden>
      <span className="h-px flex-1 bg-line" />
      {label && <span className="label text-[0.65rem]">{label}</span>}
      <span className="flex gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={cn('w-px bg-line-strong', i === 2 ? 'h-3' : 'h-1.5')} />
        ))}
      </span>
    </div>
  )
}
