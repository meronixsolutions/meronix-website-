/**
 * A short label that decodes from random glyphs when it scrolls into view
 * or is hovered (driven by the motion layer, see fx/interactions.ts).
 * The animated copy is hidden from assistive technology; a static copy is
 * read instead, so screen readers never announce the scrambling.
 */
export function Scramble({ children, className }: { children: string; className?: string }) {
  return (
    <span className={className}>
      <span aria-hidden data-scramble>
        {children}
      </span>
      <span className="sr-only">{children}</span>
    </span>
  )
}
