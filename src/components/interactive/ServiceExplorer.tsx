'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { challenges, scoreServices } from '@content/challenges'
import { ArrowUpRight, Check } from '@/components/ui/Icons'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

type ServiceLite = { slug: string; name: string; index: string; summary: string }

/**
 * Service Explorer: visitors pick the challenges they recognise and see which
 * Meronix capabilities address them, with the reasoning shown. The mapping is
 * transparent editorial judgement (content/challenges.ts), not a black box.
 */
export function ServiceExplorer({ services, compact = false }: { services: ServiceLite[]; compact?: boolean }) {
  const [selected, setSelected] = useState<string[]>([])
  const reduce = usePrefersReducedMotion()
  const results = useMemo(() => scoreServices(selected), [selected])
  const max = results[0]?.score ?? 1

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const list = compact ? challenges.slice(0, 8) : challenges

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <fieldset className="lg:col-span-6">
        <legend className="label text-fg-subtle">Select everything that sounds familiar</legend>
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {list.map((c) => {
            const on = selected.includes(c.id)
            return (
              <li key={c.id}>
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2.5 text-[0.95rem] transition-all duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                    on ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong text-fg-muted hover:border-fg hover:text-fg',
                  )}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(c.id)} />
                  <span
                    aria-hidden
                    className={cn('flex h-4 w-4 items-center justify-center rounded-full border transition-colors', on ? 'border-accent-fg' : 'border-current')}
                  >
                    {on && <Check className="h-3 w-3" />}
                  </span>
                  {c.label}
                </label>
              </li>
            )
          })}
        </ul>
        {selected.length > 0 && (
          <button type="button" onClick={() => setSelected([])} className="mt-6 text-sm text-fg-subtle underline underline-offset-4 hover:text-fg">
            Clear selection
          </button>
        )}
      </fieldset>

      <div className="lg:col-span-6" aria-live="polite">
        {selected.length === 0 ? (
          <div className="flex h-full min-h-56 flex-col justify-center border border-dashed border-line-strong p-8 text-fg-muted">
            <p className="font-serif text-xl text-fg italic">Your recommended mix will appear here.</p>
            <p className="mt-3 text-sm">
              We’ll show which services address the challenges you choose, and why. It’s a starting point for a conversation, not a diagnosis.
            </p>
          </div>
        ) : (
          <div>
            <p className="label text-fg-subtle">
              {results.length} {results.length === 1 ? 'capability' : 'capabilities'} for {selected.length} {selected.length === 1 ? 'challenge' : 'challenges'}
            </p>
            <ol className="mt-5 space-y-3">
              <AnimatePresence initial={false}>
                {results.map((r, i) => {
                  const svc = services.find((s) => s.slug === r.slug)
                  if (!svc) return null
                  const strength = r.score / max
                  return (
                    <motion.li
                      key={r.slug}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 20 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="border border-line bg-canvas-raised"
                    >
                      <Link href={`/services/${svc.slug}`} className="group block p-5">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="flex items-baseline gap-3">
                            <span className="font-mono text-xs text-accent-text">{svc.index}</span>
                            <span className="font-display text-xl font-medium">{svc.name}</span>
                          </span>
                          <span className="flex items-center gap-2 text-xs text-fg-subtle">
                            {i === 0 ? 'Strongest fit' : strength > 0.6 ? 'Strong fit' : 'Supporting'}
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                        <div aria-hidden className="mt-4 h-px w-full bg-line">
                          <div className="h-px bg-accent transition-[width] duration-700 ease-out-expo" style={{ width: `${Math.max(12, strength * 100)}%` }} />
                        </div>
                        <ul className="mt-4 space-y-1.5 text-sm text-fg-muted">
                          {r.reasons.map((reason) => (
                            <li key={reason.challenge}>
                              <span className="text-fg">{reason.why}</span>
                            </li>
                          ))}
                        </ul>
                      </Link>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href={`/start-a-project?services=${encodeURIComponent(results.slice(0, 3).map((r) => r.slug).join(','))}&challenges=${encodeURIComponent(selected.join(','))}`}
                className="inline-flex h-12 items-center rounded-full bg-accent px-6 font-medium text-accent-fg transition-colors hover:bg-fg hover:text-canvas"
              >
                Discuss this mix with us
              </Link>
              <span className="text-xs text-fg-subtle">Your selections carry over to the project brief.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
