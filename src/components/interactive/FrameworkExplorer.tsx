'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { FrameworkStage } from '@content/framework'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

/**
 * Interactive Meronix Growth Framework.
 * An "elevation drawing" of six floating floors (Discover at the base, Scale
 * at the summit) doubles as an accessible tab list: arrow keys move between
 * stages, Home/End jump to the ends, and the panel announces the stage.
 */
export function FrameworkExplorer({ stages, variant = 'full', initial = 0 }: { stages: FrameworkStage[]; variant?: 'full' | 'compact'; initial?: number }) {
  const [active, setActive] = useState(initial)
  const reduce = usePrefersReducedMotion()
  const id = useId()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const stage = stages[active]!

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = i
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') next = Math.min(stages.length - 1, i + 1)
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') next = Math.max(0, i - 1)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = stages.length - 1
    else return
    e.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      {/* Elevation: floors as tabs, drawn top (Scale) to bottom (Discover) */}
      <div className="lg:col-span-5">
        <div role="tablist" aria-label="Growth framework stages" aria-orientation="vertical" className="relative flex flex-col-reverse gap-2">
          {stages.map((s, i) => {
            const selected = i === active
            const width = 100 - (stages.length - 1 - i) * 0 - i * 5
            return (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                role="tab"
                id={`${id}-tab-${s.id}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className="group relative flex items-center gap-4 text-left"
                style={{ paddingLeft: `${i * 3.2}%` }}
              >
                <span
                  className={cn(
                    'relative flex h-14 items-center justify-between overflow-hidden border px-5 transition-all duration-700 ease-out-expo md:h-16',
                    selected ? 'border-accent bg-accent/12 text-fg' : 'border-line-strong text-fg-muted group-hover:border-fg-muted group-hover:text-fg',
                  )}
                  style={{ width: `${width}%`, transform: selected ? 'translateX(0.75rem)' : undefined }}
                >
                  <span className="flex items-baseline gap-3">
                    <span className={cn('font-mono text-xs', selected ? 'text-accent-text' : 'text-fg-subtle')}>{s.number}</span>
                    <span className="font-display text-lg font-medium tracking-tight md:text-xl">{s.name}</span>
                  </span>
                  <span className="label hidden text-[0.6rem] text-fg-subtle sm:inline">{s.altitude}</span>
                  {selected && (
                    <motion.span
                      layoutId={`${id}-beam`}
                      className="absolute inset-y-0 left-0 w-1 bg-accent"
                      transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                </span>
              </button>
            )
          })}
        </div>
        <p className="label mt-6 text-fg-subtle">
          <span aria-hidden>↑ ↓ </span>Use the arrow keys or select a floor
        </p>
      </div>

      <div className="lg:col-span-7">
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${stage.id}`} aria-live="polite" className="relative min-h-[22rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
              transition={{ duration: reduce ? 0.1 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-baseline gap-5">
                <span className="font-display text-[clamp(4rem,9vw,8rem)] leading-none font-semibold text-transparent [-webkit-text-stroke:1px_var(--accent)]">{stage.number}</span>
                <div>
                  <p className="label text-fg-subtle">{stage.verb}</p>
                  <h3 className="font-display text-display-md font-medium tracking-display">{stage.name}</h3>
                </div>
              </div>
              <p className="mt-6 font-serif text-xl leading-relaxed text-fg italic md:text-2xl">{stage.summary}</p>
              {variant === 'full' && <p className="mt-5 max-w-2xl text-fg-muted">{stage.description}</p>}

              <div className={cn('mt-10 grid gap-10', variant === 'full' ? 'md:grid-cols-2' : 'md:grid-cols-1')}>
                {variant === 'full' && (
                  <div>
                    <p className="label text-fg-subtle">Questions we ask</p>
                    <ul className="mt-4 space-y-3">
                      {stage.questions.map((q) => (
                        <li key={q} className="flex gap-3 text-fg">
                          <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-accent" />
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  <p className="label text-fg-subtle">Typical outputs</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {stage.outputs.map((o) => (
                      <li key={o} className="rounded-full border border-line-strong px-3 py-1.5 text-sm text-fg-muted">
                        {o}
                      </li>
                    ))}
                  </ul>
                  {variant === 'full' && (
                    <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 text-sm">
                      <div>
                        <dt className="label text-fg-subtle">Meronix</dt>
                        <dd className="mt-2 text-fg-muted">{stage.meronixRole}</dd>
                      </div>
                      <div>
                        <dt className="label text-fg-subtle">You</dt>
                        <dd className="mt-2 text-fg-muted">{stage.clientRole}</dd>
                      </div>
                    </dl>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActive((a) => Math.max(0, a - 1))}
            disabled={active === 0}
            className="h-11 rounded-full border border-line-strong px-5 text-sm text-fg transition-colors hover:border-fg disabled:opacity-30"
          >
            Previous stage
          </button>
          <button
            type="button"
            onClick={() => setActive((a) => Math.min(stages.length - 1, a + 1))}
            disabled={active === stages.length - 1}
            className="h-11 rounded-full bg-fg px-5 text-sm text-canvas transition-colors hover:bg-accent hover:text-accent-fg disabled:opacity-30"
          >
            Next stage
          </button>
          <span className="ml-auto font-mono text-xs text-fg-subtle" aria-hidden>
            {stage.number} / 0{stages.length}
          </span>
        </div>
      </div>
    </div>
  )
}
