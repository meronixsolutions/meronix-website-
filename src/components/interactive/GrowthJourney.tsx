'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useState } from 'react'
import type { FrameworkStage, JourneyScenario } from '@content/framework'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

const STEP_MS = 2600

/**
 * Growth Journey: pick a situation and watch it climb the six floors of the
 * framework. Scenarios are illustrative, and the component says so.
 *
 * Accessibility: scenarios are a radio group; the climb is an ordered list
 * where the current floor carries aria-current="step". Autoplay only starts
 * on request, pauses on interaction and never runs under reduced motion.
 */
export function GrowthJourney({ stages, scenarios }: { stages: FrameworkStage[]; scenarios: JourneyScenario[] }) {
  const id = useId()
  const reduce = usePrefersReducedMotion()
  const [scenarioIndex, setScenarioIndex] = useState(0)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const scenario = scenarios[scenarioIndex]!
  const last = stages.length - 1

  useEffect(() => {
    if (!playing || step >= last) return
    const t = window.setTimeout(() => {
      const next = Math.min(last, step + 1)
      setStep(next)
      // Stop on the summit so the play button turns back into "play".
      if (next >= last) setPlaying(false)
    }, STEP_MS)
    return () => window.clearTimeout(t)
  }, [playing, step, last])

  const choose = (i: number) => {
    setScenarioIndex(i)
    setStep(0)
    setPlaying(false)
  }

  const play = () => {
    if (step >= last) setStep(0)
    setPlaying(true)
  }

  const progress = step / last

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <fieldset>
          <legend className="label text-fg-subtle">Choose a situation</legend>
          <div className="mt-5 grid gap-2">
            {scenarios.map((s, i) => {
              const checked = i === scenarioIndex
              return (
                <label
                  key={s.id}
                  className={cn(
                    'group flex cursor-pointer items-center justify-between gap-4 border px-5 py-4 transition-colors duration-300',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                    checked ? 'border-accent bg-accent/10 text-fg' : 'border-line-strong text-fg-muted hover:border-fg-muted hover:text-fg',
                  )}
                >
                  <input type="radio" name={`${id}-scenario`} value={s.id} checked={checked} onChange={() => choose(i)} className="sr-only" />
                  <span className="font-display text-lg font-medium tracking-tight">{s.label}</span>
                  <span aria-hidden className={cn('h-2.5 w-2.5 shrink-0 rotate-45 border transition-colors', checked ? 'border-accent bg-accent' : 'border-line-strong')} />
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-8 border-l-2 border-accent pl-5">
          <p className="label text-fg-subtle">The situation</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={scenario.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.3 }}
              className="mt-3 font-serif text-xl leading-relaxed italic"
            >
              {scenario.situation}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {!reduce &&
            (playing ? (
              <Button variant="secondary" onClick={() => setPlaying(false)}>
                Pause
              </Button>
            ) : (
              <Button onClick={play}>
                {step >= last ? 'Replay the climb' : step === 0 ? 'Play the climb' : 'Continue'}
              </Button>
            ))}
          <Button
            variant="secondary"
            onClick={() => {
              setPlaying(false)
              setStep((s) => Math.max(0, s - 1))
            }}
            disabled={step === 0}
          >
            Down a floor
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setPlaying(false)
              setStep((s) => Math.min(last, s + 1))
            }}
            disabled={step === last}
          >
            Up a floor
          </Button>
        </div>
        <p className="mt-6 text-sm text-fg-subtle">
          An illustrative scenario showing how the framework is applied. It is not a client story, and real engagements are shaped around each business.
        </p>
      </div>

      <div className="relative lg:col-span-7">
        <p className="sr-only" aria-live="polite">
          Stage {step + 1} of {stages.length}: {stages[step]!.name}. {scenario.steps[stages[step]!.id]}
        </p>
        {/* The shaft: a vertical rail that fills as the journey climbs */}
        <div aria-hidden className="absolute top-4 bottom-4 left-[1.1rem] w-px bg-line-strong">
          <motion.div
            className="absolute bottom-0 left-0 w-px bg-accent shadow-[0_0_18px_2px_rgba(255,91,31,0.55)]"
            animate={{ height: `${progress * 100}%` }}
            transition={{ duration: reduce ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        <ol className="relative flex flex-col-reverse gap-3">
          {stages.map((s, i) => {
            const reached = i <= step
            const current = i === step
            return (
              <li key={s.id} aria-current={current ? 'step' : undefined}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false)
                    setStep(i)
                  }}
                  className="group flex w-full items-start gap-5 text-left"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center border font-mono text-[0.65rem] transition-all duration-500',
                      current ? 'rotate-45 border-accent bg-accent text-accent-fg' : reached ? 'border-accent bg-canvas text-accent-text' : 'border-line-strong bg-canvas text-fg-subtle',
                    )}
                  >
                    <span className={cn(current && '-rotate-45')}>{s.number}</span>
                  </span>
                  <span
                    className={cn(
                      'flex-1 border-b pb-4 transition-colors duration-500',
                      // Floors not yet reached are quieter through colour, not opacity, so text keeps AA contrast.
                      current ? 'border-accent/60 text-fg' : reached ? 'border-line text-fg' : 'border-line text-fg-muted group-hover:text-fg',
                    )}
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span className={cn('font-display font-medium tracking-tight transition-all duration-500', current ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl')}>{s.name}</span>
                      <span className="label text-[0.6rem] text-fg-subtle">{s.altitude}</span>
                    </span>
                    <AnimatePresence initial={false} mode="wait">
                      {reached && (
                        <motion.span
                          key={scenario.id + s.id}
                          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(6px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                          className={cn('mt-2 block max-w-xl', current ? 'text-fg' : 'text-sm text-fg-muted')}
                        >
                          {scenario.steps[s.id]}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
