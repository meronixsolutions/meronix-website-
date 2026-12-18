'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Industry } from '@content/industries'
import type { Service } from '@/lib/content/schemas'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'
import { ArrowUpRight } from '@/components/ui/Icons'

const SIZE = 640
const C = SIZE / 2
const R_OUTER = 270
const R_INNER = 118

function polar(r: number, i: number, n: number, offset = -Math.PI / 2) {
  const a = offset + (i / n) * Math.PI * 2
  return { x: C + Math.cos(a) * r, y: C + Math.sin(a) * r, a }
}

/** A curved thread from a sector to a service, bowed gently towards the core. */
function thread(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const cx = C + (mx - C) * 0.35
  const cy = C + (my - C) * 0.35
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

/**
 * Industry Atlas: ten sectors orbit seven services. Selecting a sector draws
 * the threads to the services that usually matter most for it. The SVG is
 * a visual mirror of the accessible tab list beside it.
 *
 * These are sectors Meronix is equipped to support, not a client list.
 */
export function IndustryAtlas({ industries, services }: { industries: Industry[]; services: Pick<Service, 'slug' | 'name' | 'shortName'>[] }) {
  const id = useId()
  const reduce = usePrefersReducedMotion()
  const [active, setActive] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const shown = hover ?? active
  const industry = industries[active]!
  const shownIndustry = industries[shown]!

  const servicePos = services.map((s, i) => ({ ...s, ...polar(R_INNER, i, services.length, -Math.PI / 2 + Math.PI / services.length) }))
  const industryPos = industries.map((ind, i) => ({ ...ind, ...polar(R_OUTER, i, industries.length) }))

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = industries.length
    let next = i
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % n
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    else return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      {/* Tab list */}
      <div className="lg:col-span-3">
        <div role="tablist" aria-label="Industries" aria-orientation="vertical" className="flex flex-col border-t border-line">
          {industries.map((ind, i) => {
            const selected = i === active
            return (
              <button
                key={ind.slug}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                role="tab"
                id={`${id}-tab-${ind.slug}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className={cn(
                  'group flex items-baseline gap-4 border-b border-line py-3.5 text-left transition-colors duration-300',
                  selected ? 'text-fg' : 'text-fg-muted hover:text-fg',
                )}
              >
                <span className={cn('font-mono text-[0.7rem]', selected ? 'text-accent-text' : 'text-fg-subtle')}>{String(i + 1).padStart(2, '0')}</span>
                <span className={cn('font-display tracking-tight transition-all duration-500', selected ? 'text-xl font-medium' : 'text-base')}>{ind.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Orbital diagram */}
      <div className="relative lg:col-span-5" aria-hidden>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto w-full max-w-[34rem]">
          <defs>
            <radialGradient id={`${id}-core`}>
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="var(--accent)" stopOpacity="0.08" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={C} cy={C} r={R_INNER - 34} fill={`url(#${id}-core)`} />
          <circle cx={C} cy={C} r={R_OUTER} fill="none" stroke="var(--line)" />
          <circle cx={C} cy={C} r={R_INNER} fill="none" stroke="var(--line)" strokeDasharray="2 6" />
          {/* rotating tick ring */}
          <g className={cn(!reduce && 'origin-center animate-[spin_120s_linear_infinite]')} style={{ transformOrigin: `${C}px ${C}px` }}>
            {Array.from({ length: 120 }, (_, i) => {
              const p1 = polar(R_OUTER + 14, i, 120)
              const p2 = polar(R_OUTER + (i % 10 === 0 ? 26 : 19), i, 120)
              return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--line-strong)" strokeWidth={i % 10 === 0 ? 1.2 : 0.6} />
            })}
          </g>

          {/* threads */}
          {industryPos.map((ind, i) =>
            servicePos.map((s) => {
              const linked = ind.services.includes(s.slug)
              if (!linked) return null
              const on = i === shown
              const primary = ind.services[0] === s.slug
              return (
                <motion.path
                  key={`${ind.slug}-${s.slug}`}
                  d={thread(ind, s)}
                  fill="none"
                  stroke={on ? 'var(--accent)' : 'var(--line)'}
                  strokeWidth={on ? (primary ? 2.4 : 1.4) : 0.6}
                  initial={false}
                  animate={{ pathLength: on ? 1 : 0.999, opacity: on ? 1 : 0.35 }}
                  transition={{ duration: reduce ? 0 : 0.8, ease: [0.16, 1, 0.3, 1] }}
                />
              )
            }),
          )}

          {/* services (inner ring) */}
          {servicePos.map((s) => {
            const on = shownIndustry.services.includes(s.slug)
            const lx = C + Math.cos(s.a) * (R_INNER + 22)
            const ly = C + Math.sin(s.a) * (R_INNER + 22)
            const anchor = Math.abs(Math.cos(s.a)) < 0.3 ? 'middle' : Math.cos(s.a) > 0 ? 'start' : 'end'
            return (
              <g key={s.slug}>
                <rect
                  x={s.x - 7}
                  y={s.y - 7}
                  width={14}
                  height={14}
                  transform={`rotate(45 ${s.x} ${s.y})`}
                  fill={on ? 'var(--accent)' : 'var(--canvas)'}
                  stroke={on ? 'var(--accent)' : 'var(--line-strong)'}
                  style={{ transition: 'fill .5s, stroke .5s' }}
                />
                <text x={lx} y={ly + 4 + (Math.abs(Math.cos(s.a)) < 0.3 ? Math.sign(Math.sin(s.a)) * 8 : 0)} textAnchor={anchor} fontSize="12" fontFamily="var(--font-plex-mono)" letterSpacing="1" fill={on ? 'var(--fg)' : 'var(--fg-subtle)'} style={{ transition: 'fill .5s' }}>
                  {s.shortName.toUpperCase()}
                </text>
              </g>
            )
          })}

          {/* industries (outer ring) */}
          {industryPos.map((ind, i) => {
            const on = i === shown
            return (
              <g key={ind.slug} className="cursor-pointer" onClick={() => setActive(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <circle cx={ind.x} cy={ind.y} r={22} fill="transparent" />
                <circle cx={ind.x} cy={ind.y} r={on ? 9 : 5} fill={on ? 'var(--accent)' : 'var(--fg-subtle)'} style={{ transition: 'r .5s, fill .5s' }} />
                {on && <circle cx={ind.x} cy={ind.y} r={18} fill="none" stroke="var(--accent)" strokeOpacity="0.5" />}
                <text
                  x={C + (ind.x - C) * 1.0 + Math.cos(ind.a) * 38}
                  y={C + (ind.y - C) * 1.0 + Math.sin(ind.a) * 38 + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="var(--font-plex-mono)"
                  fill={on ? 'var(--accent-text)' : 'var(--fg-subtle)'}
                >
                  {String(i + 1).padStart(2, '0')}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Detail panel */}
      <div className="lg:col-span-4">
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${industry.slug}`} aria-live="polite" className="min-h-[26rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={industry.slug}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="label text-fg-subtle">{industry.short}</p>
              <h3 className="mt-4 font-display text-display-sm font-medium tracking-display">{industry.name}</h3>
              <p className="mt-5 font-serif text-xl leading-relaxed italic">{industry.context}</p>

              <p className="label mt-8 text-fg-subtle">Common challenges</p>
              <ul className="mt-3 space-y-2">
                {industry.challenges.map((c) => (
                  <li key={c} className="flex gap-3 text-fg-muted">
                    <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-accent" />
                    {c}
                  </li>
                ))}
              </ul>

              <p className="label mt-8 text-fg-subtle">How we would approach it</p>
              <p className="mt-3 text-fg">{industry.approach}</p>

              <p className="label mt-8 text-fg-subtle">Services that usually matter most</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {industry.services.map((slug) => {
                  const s = services.find((x) => x.slug === slug)
                  if (!s) return null
                  return (
                    <li key={slug}>
                      <Link href={`/services/${slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg">
                        {s.name}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <Link
                href={`/start-a-project?industry=${industry.slug}&services=${industry.services.join(',')}`}
                className="mt-10 inline-flex items-center gap-2 text-accent-text underline decoration-1 underline-offset-[0.3em] hover:text-fg"
              >
                Start a {industry.name.toLowerCase()} brief
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
