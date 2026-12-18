import { cn } from '@/lib/utils'

/**
 * Static rendition of "The Ascent" in CSS and SVG. It is the first paint
 * (no JavaScript needed), the fallback for devices without WebGL, for
 * Save-Data visitors and after a lost graphics context.
 */
export function WorldPoster({ className, towerSide = 'right' }: { className?: string; towerSide?: 'right' | 'center' }) {
  const floors = 22
  return (
    <div aria-hidden className={cn('absolute inset-0 overflow-hidden bg-[#07061a]', className)}>
      {/* Sky gradient */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#07061a_0%,#1a1033_32%,#3a1a45_52%,#a3384a_63%,#ff6a35_68.5%,#2a1430_68.6%,#0c0912_100%)]" />
      {/* Giant moon */}
      <div className="absolute top-[6%] left-[8%] h-[46vmin] w-[46vmin] rounded-full bg-[radial-gradient(circle_at_70%_60%,rgba(214,200,255,0.42),rgba(150,130,220,0.12)_55%,rgba(120,100,200,0.04)_72%,transparent_73%)]" />
      {/* Sun sinking into the horizon */}
      <div
        className="absolute top-[68.5%] left-[58%] h-[26vmin] w-[26vmin] -translate-x-1/2 -translate-y-[62%] rounded-full bg-[radial-gradient(circle,#fff3df_0%,#ffd2a6_38%,#ff8a4a_64%,rgba(255,90,42,0)_70%)]"
        style={{ animation: 'sun-breathe 9s ease-in-out infinite' }}
      />
      <div className="absolute top-[68.5%] left-[58%] h-[60vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgba(255,138,74,0.35),transparent_65%)] blur-xl" />
      {/* Cloud bands */}
      <div className="absolute top-[58%] right-0 left-0 h-[1.4vmin] bg-gradient-to-r from-transparent via-[#2a1433]/90 to-transparent" />
      <div className="absolute top-[62.5%] right-[10%] left-[25%] h-[0.8vmin] bg-gradient-to-r from-transparent via-[#2a1433]/80 to-transparent" />
      {/* Glitter path on the sea */}
      <div className="absolute top-[68.6%] bottom-0 left-[58%] w-[18vmin] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,200,150,0.55),rgba(255,140,80,0.08)_60%,transparent)] [mask-image:repeating-linear-gradient(180deg,#000_0_2px,transparent_2px_7px)]" />
      {/* Tower silhouette */}
      <svg
        viewBox="0 0 200 400"
        preserveAspectRatio="xMidYMax meet"
        className={cn('absolute bottom-[31.4%] h-[62%]', towerSide === 'right' ? 'left-[64%] -translate-x-1/2' : 'left-1/2 -translate-x-1/2')}
      >
        {Array.from({ length: floors }).map((_, i) => {
          const y = 390 - i * 14.5
          const taper = 1 - (i / floors) * 0.38
          const w = (i % 5 === 3 ? 150 : 118) * taper
          const skew = Math.sin(i * 0.115 * 3) * 9
          return <rect key={i} x={100 - w / 2 + skew} y={y} width={w} height={5} fill="#1a1422" stroke="#ff6a2e" strokeOpacity={0.35} strokeWidth={0.6} />
        })}
        <rect x={93} y={390 - floors * 14.5 - 24} width={14} height={14} fill="#ff7a3d" transform={`rotate(32 100 ${390 - floors * 14.5 - 17})`} />
        <rect x={99.4} y={0} width={1.2} height={Math.max(0, 390 - floors * 14.5 - 26)} fill="url(#beam)" />
        <defs>
          <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff6a2e" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ff6a2e" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      {/* Sea */}
      <div className="absolute inset-x-0 top-[68.6%] bottom-0 bg-[linear-gradient(180deg,rgba(60,22,48,0.4),rgba(7,6,12,0.9))]" />
    </div>
  )
}
