'use client'

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'

const lines = [
  { word: 'Your business.', note: 'Your goals, your market and your constraints define the work. Not a template.' },
  { word: 'Our expertise.', note: 'Strategy, brand, content, media and lead generation under one accountable roof.' },
  { word: 'Shared growth.', note: 'We measure our success by yours, and report on it honestly.' },
]

/**
 * The signature typographic moment: each line of the philosophy physically
 * widens (Archivo's width axis, 62 → 125) as it scrolls through the
 * viewport, so the words themselves grow. Static at full width for reduced motion.
 */
export function Philosophy() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  return (
    <section ref={ref} aria-labelledby="philosophy-title" className="relative overflow-hidden border-y border-line py-28 md:py-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_120%,rgba(255,91,31,0.14),transparent_70%)]" />
      <div className="container-page relative">
        <p className="label flex items-center gap-3 text-fg-subtle">
          <span className="text-accent-text">03</span>
          <span aria-hidden className="h-px w-8 bg-line-strong" />
          <span id="philosophy-title">Our philosophy</span>
        </p>
        <ol className="mt-14 flex flex-col gap-8 md:gap-4">
          {lines.map((l, i) => (
            <PhilosophyLine key={l.word} index={i} progress={scrollYProgress} reduce={Boolean(reduce)} {...l} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function PhilosophyLine({ word, note, index, progress, reduce }: { word: string; note: string; index: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = 0.12 + index * 0.1
  const width = useTransform(progress, [start, start + 0.32], [62, 125])
  const tracking = useTransform(progress, [start, start + 0.32], [-0.045, -0.02])
  const settings = useTransform(width, (w) => `'wdth' ${w.toFixed(1)}`)
  const letter = useTransform(tracking, (t) => `${t}em`)
  const isLast = index === lines.length - 1

  return (
    <li className="grid items-end gap-4 border-b border-line pb-6 md:grid-cols-12 md:gap-8">
      <motion.p
        className={`font-display text-[clamp(2.8rem,9.2vw,10.5rem)] leading-[0.86] font-semibold md:col-span-9 ${isLast ? 'text-accent-text' : 'text-fg'}`}
        style={reduce ? { fontVariationSettings: "'wdth' 110" } : { fontVariationSettings: settings, letterSpacing: letter }}
      >
        {word}
      </motion.p>
      <p className="max-w-xs pb-2 text-fg-muted md:col-span-3">{note}</p>
    </li>
  )
}
