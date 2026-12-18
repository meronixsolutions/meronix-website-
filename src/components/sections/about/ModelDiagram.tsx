/**
 * "The hand-off problem": the original visual story of the consulting
 * philosophy. Top: the traditional model, where strategy stops, a gap opens
 * and execution starts lower down. Bottom: Meronix, one continuous ascending
 * line from diagnosis to growth. Drawn in SVG; the lines draw themselves in
 * when revealed (CSS), and the meaning is also given in text.
 */
export function ModelDiagram() {
  return (
    <figure className="border border-line bg-canvas-raised p-6 md:p-10">
      <div className="grid gap-12">
        <div>
          <p className="label text-fg-subtle">The traditional model</p>
          <svg viewBox="0 0 800 160" className="mt-4 w-full" role="img" aria-labelledby="trad-title">
            <title id="trad-title">Strategy stops at a hand-off gap; execution starts lower and drifts.</title>
            <path d="M20 120 L300 60" stroke="var(--fg-subtle)" strokeWidth="2" fill="none" className="draw-line" />
            <text x="20" y="150" fill="var(--fg-subtle)" fontSize="13" fontFamily="var(--font-plex-mono)">CONSULTANCY · STRATEGY</text>
            <g className="draw-fade">
              <line x1="320" y1="40" x2="320" y2="150" stroke="var(--line-strong)" strokeDasharray="4 6" />
              <line x1="420" y1="40" x2="420" y2="150" stroke="var(--line-strong)" strokeDasharray="4 6" />
              <text x="370" y="30" textAnchor="middle" fill="var(--accent-text)" fontSize="13" fontFamily="var(--font-plex-mono)">HAND-OFF</text>
            </g>
            <path d="M440 110 C 540 100, 640 112, 780 96" stroke="var(--fg-subtle)" strokeWidth="2" fill="none" className="draw-line" />
            <text x="780" y="150" textAnchor="end" fill="var(--fg-subtle)" fontSize="13" fontFamily="var(--font-plex-mono)">AGENCY · EXECUTION</text>
          </svg>
        </div>
        <div>
          <p className="label text-accent-text">The Meronix model</p>
          <svg viewBox="0 0 800 160" className="mt-4 w-full" role="img" aria-labelledby="mx-title">
            <title id="mx-title">One continuous line from diagnosis through strategy and execution to growth, owned by one team.</title>
            <path d="M20 140 C 200 130, 330 100, 430 72 S 650 20, 780 12" stroke="var(--accent)" strokeWidth="3" fill="none" className="draw-line" />
            {[
              [20, 140, 'DISCOVER'],
              [190, 128, 'DIAGNOSE'],
              [330, 100, 'STRATEGIZE'],
              [470, 62, 'EXECUTE'],
              [620, 30, 'OPTIMIZE'],
              [770, 13, 'SCALE'],
            ].map(([x, y, label]) => (
              <g key={label as string} className="draw-fade">
                <circle cx={x as number} cy={y as number} r="5" fill="var(--canvas-raised)" stroke="var(--accent)" strokeWidth="2" />
                <text x={x as number} y={(y as number) + 24} textAnchor={x === 20 ? 'start' : x === 770 ? 'end' : 'middle'} fill="var(--fg-muted)" fontSize="12" fontFamily="var(--font-plex-mono)">
                  {label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
      <figcaption className="mt-8 max-w-2xl text-fg-muted">
        When strategy and execution sit with different firms, intent leaks away at the hand-off. At Meronix the people who diagnose the problem are accountable for the work that follows, so there is no gap to fall through.
      </figcaption>
    </figure>
  )
}
