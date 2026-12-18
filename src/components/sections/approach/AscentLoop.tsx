/**
 * "Every loop starts higher": the optimisation cycle drawn as a rising helix
 * seen in elevation. Strategize → Execute → Optimize repeats, but each turn
 * begins from a higher floor than the last. The geometry is computed here so
 * the curve is exact; it draws itself in on reveal (CSS) and the meaning is
 * given in the figure caption.
 */
const TURNS = 3
const W = 800
const H = 520
const CX = W / 2
const RX = 250
const RY = 46
const BOTTOM = H - 70
const RISE = 120 // vertical rise per turn

function helixPoint(t: number) {
  const a = t * Math.PI * 2 + Math.PI / 2
  return {
    x: CX + Math.cos(a) * RX,
    y: BOTTOM - t * RISE - Math.sin(a) * RY + RY,
    front: Math.sin(a) < 0,
  }
}

function segmentPaths() {
  // Split into front and back runs so the back of each turn can be drawn fainter.
  const runs: { d: string; front: boolean }[] = []
  const steps = 360
  let current: { d: string; front: boolean } | null = null
  for (let i = 0; i <= steps; i++) {
    const p = helixPoint((i / steps) * TURNS)
    if (!current || current.front !== p.front) {
      if (current) runs.push(current)
      const prev = i > 0 ? helixPoint(((i - 1) / steps) * TURNS) : p
      current = { d: `M${prev.x.toFixed(1)} ${prev.y.toFixed(1)}`, front: p.front }
    }
    current.d += ` L${p.x.toFixed(1)} ${p.y.toFixed(1)}`
  }
  if (current) runs.push(current)
  return runs
}

const labels = ['Strategize', 'Execute', 'Optimize'] as const

export function AscentLoop() {
  const runs = segmentPaths()
  const marks = Array.from({ length: TURNS * 3 }, (_, i) => {
    const t = i / 3 + 1 / 6
    return { ...helixPoint(t), label: labels[i % 3]!, turn: Math.floor(i / 3) }
  })
  const top = helixPoint(TURNS)

  return (
    <figure data-reveal className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-labelledby="loop-title loop-desc">
        <title id="loop-title">The optimisation loop rises with every turn</title>
        <desc id="loop-desc">A helix that repeats strategize, execute and optimize three times, each turn starting higher than the last and ending at a summit marker.</desc>
        <defs>
          <linearGradient id="loop-fade" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--fg-subtle)" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>

        {/* floor lines */}
        <g className="draw-fade">
          {Array.from({ length: TURNS + 1 }, (_, i) => {
            const y = BOTTOM - i * RISE + RY
            return (
              <g key={i}>
                <line x1={40} x2={W - 40} y1={y} y2={y} stroke="var(--line)" strokeDasharray="2 8" />
                <text x={40} y={y - 8} fill="var(--fg-subtle)" fontSize="11" fontFamily="var(--font-plex-mono)" letterSpacing="2">
                  {i === 0 ? 'START' : `LOOP ${i}`}
                </text>
              </g>
            )
          })}
        </g>

        {runs.map((r, i) => (
          <path
            key={i}
            d={r.d}
            fill="none"
            stroke={r.front ? 'url(#loop-fade)' : 'var(--line-strong)'}
            strokeWidth={r.front ? 2.5 : 1.25}
            strokeDasharray={r.front ? undefined : '3 5'}
            className={r.front ? 'draw-line' : 'draw-fade'}
            pathLength={r.front ? 1200 : undefined}
          />
        ))}

        <g className="draw-fade">
          {marks.map((m, i) => (
            <g key={i} opacity={m.front ? 1 : 0.55}>
              <rect x={m.x - 5} y={m.y - 5} width={10} height={10} transform={`rotate(45 ${m.x} ${m.y})`} fill={m.turn === TURNS - 1 ? 'var(--accent)' : 'var(--canvas)'} stroke="var(--accent)" />
              <text
                x={m.x + (m.x > CX ? 16 : -16)}
                y={m.y + 4}
                textAnchor={m.x > CX ? 'start' : 'end'}
                fill={m.front ? 'var(--fg)' : 'var(--fg-subtle)'}
                fontSize="13"
                fontFamily="var(--font-plex-mono)"
                letterSpacing="1.5"
              >
                {m.label.toUpperCase()}
              </text>
            </g>
          ))}
          <rect x={top.x - 9} y={top.y - 30} width={18} height={18} fill="var(--accent)" />
          <line x1={top.x} x2={top.x} y1={top.y - 30} y2={0} stroke="var(--accent)" strokeOpacity="0.35" />
          <text x={top.x + 22} y={top.y - 16} fill="var(--accent-text)" fontSize="13" fontFamily="var(--font-plex-mono)" letterSpacing="2">
            SCALE
          </text>
        </g>
      </svg>
      <figcaption className="mt-4 text-sm text-fg-muted">
        Optimisation is not the end of the process. Each cycle of planning, doing and learning starts from a better-informed position than the last.
      </figcaption>
    </figure>
  )
}
