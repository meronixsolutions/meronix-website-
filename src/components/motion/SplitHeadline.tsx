import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Headline whose lines rise out of masks, staggered. Pure CSS (driven by the
 * global reveal observer), so it costs no client JavaScript and the text is
 * present in the HTML for search engines and screen readers.
 */
export function SplitHeadline({
  lines,
  as: Tag = 'h2',
  className,
  id,
  stagger = 90,
  baseDelay = 0,
}: {
  lines: ReactNode[]
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  id?: string
  stagger?: number
  baseDelay?: number
}) {
  return (
    <Tag id={id} className={className} data-reveal="fade">
      {lines.map((line, i) => (
        <span key={i} className="line-mask" style={{ ['--line-delay' as string]: baseDelay + i * stagger }}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  )
}

export function Reveal({ children, delay = 0, className, as: Tag = 'div', mode }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'p' | 'span' | 'section'; mode?: 'fade' | 'clip' }) {
  return (
    <Tag data-reveal={mode ?? ''} className={cn(className)} style={{ ['--reveal-delay' as string]: delay }}>
      {children}
    </Tag>
  )
}
