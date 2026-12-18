/** Slow typographic band of the seven disciplines. Decorative: hidden from assistive tech, paused on hover. */
export function Marquee({ items }: { items: string[] }) {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((it) => (
        <span key={it} className="flex items-center">
          <span className="px-8 font-display text-[clamp(2.4rem,6vw,5.5rem)] leading-none font-medium tracking-display text-transparent [-webkit-text-stroke:1px_rgba(243,238,230,0.35)] [font-variation-settings:'wdth'_115]">
            {it}
          </span>
          <span className="h-3 w-3 rotate-45 bg-accent" />
        </span>
      ))}
    </div>
  )
  return (
    <div aria-hidden className="marquee overflow-hidden border-y border-line bg-ink py-8">
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </div>
  )
}
