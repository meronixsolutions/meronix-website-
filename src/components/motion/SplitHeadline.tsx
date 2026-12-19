import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { kinetic, plainText } from './kinetic'

/**
 * Headline whose lines rise out of masks, staggered, then stay alive: the
 * letters lift and glow as the pointer passes (data-kinetic) and the whole
 * headline leans with scroll speed (data-skew). The reveal is pure CSS
 * driven by the global reveal observer; the text is in the HTML for search
 * engines, and screen readers get the plain sentence (headings use
 * aria-label, other tags a visually hidden copy).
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
  const text = plainText(lines)
  const heading = Tag !== 'p'
  const lengths = lines.map((line) => plainText(line).replace(/\s/g, '').length)
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0))
  return (
    <Tag id={id} className={cn('relative', className)} data-reveal="fade" data-kinetic data-skew aria-label={heading ? text : undefined}>
      {!heading && <span className="sr-only">{text}</span>}
      {lines.map((line, i) => (
        <span key={i} aria-hidden className="line-mask" style={{ ['--line-delay' as string]: baseDelay + i * stagger }}>
          <span>{kinetic(line, starts[i])}</span>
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
