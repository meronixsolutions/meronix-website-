'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { dimensions, questions, scoreAssessment, type AssessmentResult } from '@content/assessment'
import { ContactFields } from '@/components/forms/ContactFields'
import { Checkbox, Honeypot, TextArea } from '@/components/forms/fields'
import { FormError, FormSuccess } from '@/components/forms/FormSuccess'
import { useFormMeta } from '@/components/forms/useFormMeta'
import { track } from '@/components/layout/AnalyticsBeacon'
import { Button, ButtonLink } from '@/components/ui/Button'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { postJson } from '@/lib/http'
import { cn } from '@/lib/utils'
import { assessmentInquiry } from '@/lib/validation/inquiry'

type ServiceOption = { slug: string; name: string }

/**
 * Growth Assessment: eleven quick questions, one at a time, then a growth
 * profile drawn as a tower whose floors are as wide as each score. The
 * scoring is published beside the result. Nothing is sent unless the visitor
 * chooses to share the result.
 */
export function GrowthAssessment({ services }: { services: ServiceOption[] }) {
  const reduce = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [finished, setFinished] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const mounted = useRef(false)
  const q = questions[index]!
  const result = useMemo(() => (finished ? scoreAssessment(answers) : null), [finished, answers])

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    headingRef.current?.focus()
  }, [index, finished])

  const choose = (value: string) => {
    setAnswers((a) => ({ ...a, [q.id]: value }))
    if (index === 0) track('assessment_started')
    window.setTimeout(
      () => {
        if (index < questions.length - 1) setIndex(index + 1)
        else {
          setFinished(true)
          track('assessment_completed')
        }
      },
      reduce ? 0 : 260,
    )
  }

  if (finished && result) {
    return (
      <Results
        result={result}
        answers={answers}
        services={services}
        headingRef={headingRef}
        onRestart={() => {
          setAnswers({})
          setIndex(0)
          setFinished(false)
        }}
      />
    )
  }

  const progress = index / questions.length

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center gap-4">
        <div className="relative h-px flex-1 bg-line-strong" aria-hidden>
          <motion.div className="absolute inset-y-0 left-0 bg-accent" animate={{ width: `${progress * 100}%` }} transition={{ duration: reduce ? 0 : 0.5 }} />
        </div>
        <p className="font-mono text-xs text-fg-subtle">
          {String(index + 1).padStart(2, '0')} / {questions.length}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.fieldset
          key={q.id}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
          transition={{ duration: reduce ? 0.1 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14"
        >
          <legend className="contents">
            <h2 ref={headingRef} tabIndex={-1} className="font-display text-display-md font-medium tracking-display outline-none">
              {q.prompt}
            </h2>
          </legend>
          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            {q.options.map((o, i) => {
              const checked = answers[q.id] === o.value
              return (
                <label
                  key={o.value}
                  className={cn(
                    'group flex cursor-pointer items-center gap-5 border px-6 py-5 text-lg transition-all duration-300',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                    checked ? 'border-accent bg-accent/12 text-fg' : 'border-line-strong text-fg-muted hover:-translate-y-0.5 hover:border-fg hover:text-fg',
                  )}
                >
                  <input type="radio" name={q.id} value={o.value} checked={checked} onChange={() => choose(o.value)} className="sr-only" />
                  <span className={cn('font-mono text-xs', checked ? 'text-accent-text' : 'text-fg-subtle')}>{String.fromCharCode(65 + i)}</span>
                  <span>{o.label}</span>
                </label>
              )
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-between gap-4">
        <Button variant="ghost" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
          ← Previous question
        </Button>
        {answers[q.id] && index < questions.length - 1 && (
          <Button variant="ghost" onClick={() => setIndex(index + 1)}>
            Next →
          </Button>
        )}
      </div>
    </div>
  )
}

function Tower({ result }: { result: AssessmentResult }) {
  const reduce = usePrefersReducedMotion()
  const floors = [...result.dimensions].reverse()
  const W = 520
  const FH = 46
  const GAP = 10
  const H = floors.length * (FH + GAP) + 60
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-labelledby="tower-title">
      <title id="tower-title">Your growth profile drawn as a tower. Each floor is as wide as the score for that area, out of 3.</title>
      {/* full-width blueprint outlines */}
      {floors.map((d, i) => {
        const y = 30 + i * (FH + GAP)
        const w = Math.max(0.12, d.score / 3) * (W - 150)
        const x = (W - 150 - w) / 2 + 150
        return (
          <g key={d.id}>
            <rect x={150} y={y} width={W - 150} height={FH} fill="none" stroke="var(--line-strong)" strokeDasharray="3 5" />
            <motion.rect
              x={x}
              y={y}
              width={w}
              height={FH}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              transition={{ duration: reduce ? 0 : 1.1, delay: reduce ? 0 : (floors.length - i) * 0.12, ease: [0.16, 1, 0.3, 1] }}
              fill={d.score < 1.5 ? 'var(--accent)' : d.score < 2.5 ? '#ffae80' : 'var(--fg)'}
              fillOpacity={d.score < 1.5 ? 0.9 : 0.8}
            />
            <text x={0} y={y + FH / 2 + 5} fill="var(--fg)" fontSize="15" fontFamily="var(--font-display)">
              {d.name}
            </text>
            <text x={130} y={y + FH / 2 + 5} textAnchor="end" fill="var(--fg-subtle)" fontSize="12" fontFamily="var(--font-plex-mono)">
              {d.score.toFixed(1)}
            </text>
          </g>
        )
      })}
      <line x1={150} x2={W} y1={H - 18} y2={H - 18} stroke="var(--fg-subtle)" />
      <text x={150} y={H - 2} fill="var(--fg-subtle)" fontSize="11" fontFamily="var(--font-plex-mono)">
        0
      </text>
      <text x={W} y={H - 2} textAnchor="end" fill="var(--fg-subtle)" fontSize="11" fontFamily="var(--font-plex-mono)">
        3
      </text>
    </svg>
  )
}

type ShareIn = z.input<typeof assessmentInquiry>
type ShareOut = z.output<typeof assessmentInquiry>

function Results({
  result,
  answers,
  services,
  headingRef,
  onRestart,
}: {
  result: AssessmentResult
  answers: Record<string, string>
  services: ServiceOption[]
  headingRef: RefObject<HTMLHeadingElement | null>
  onRestart: () => void
}) {
  const [sharing, setSharing] = useState(false)
  const name = (slug: string) => services.find((s) => s.slug === slug)?.name ?? slug
  const briefHref = `/start-a-project?services=${result.services.join(',')}`

  return (
    <div className="grid gap-16 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <p className="label text-accent-text">Your growth profile</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-5 font-display text-display-lg font-medium tracking-display outline-none">
          {result.profile.name}
        </h2>
        <p className="mt-6 max-w-xl text-lead text-fg-muted">{result.profile.description}</p>
        <div className="mt-12">
          <Tower result={result} />
        </div>
        <details className="mt-10 border-t border-line pt-6 text-sm text-fg-muted">
          <summary className="cursor-pointer text-fg">How this was scored</summary>
          <div className="mt-4 space-y-3">
            <p>Each answer scores from 0 to 3. Each area’s score is the average of its questions. Areas scoring below 2.5 are candidates for priorities, lowest first; your stated goal breaks ties.</p>
            <p>The questions cover {dimensions.map((d) => d.name.toLowerCase()).join(', ')}. This is a quick self-assessment based only on your answers. It is not a diagnosis, and a conversation will always tell us more.</p>
          </div>
        </details>
      </div>

      <div className="lg:col-span-5 lg:col-start-8">
        {result.priorities.length > 0 ? (
          <>
            <p className="label text-fg-subtle">Where we would start</p>
            <ol className="mt-6 space-y-8">
              {result.priorities.map((p, i) => (
                <li key={p.id} className="border-l-2 border-accent pl-6">
                  <p className="font-mono text-xs text-accent-text">Priority {i + 1}</p>
                  <h3 className="mt-2 font-display text-2xl font-medium tracking-tight">{p.name}</h3>
                  <p className="mt-2 text-fg-muted">{p.text}</p>
                  <p className="mt-3 flex flex-wrap gap-2">
                    {p.services.map((s) => (
                      <Link key={s} href={`/services/${s}`} className="rounded-full border border-line-strong px-3 py-1 text-sm text-fg-muted hover:border-accent hover:text-fg">
                        {name(s)}
                      </Link>
                    ))}
                  </p>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="text-lead text-fg-muted">Every area scored well. The conversation worth having is about where to grow next.</p>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={briefHref}>Turn this into a brief</ButtonLink>
          <Button variant="secondary" onClick={() => setSharing((s) => !s)} aria-expanded={sharing}>
            Send my results to Meronix
          </Button>
        </div>
        <button type="button" onClick={onRestart} className="mt-6 text-sm text-fg-subtle underline underline-offset-4 hover:text-fg">
          Start again
        </button>
        <p className="mt-6 text-xs text-fg-subtle">Your answers stay in your browser unless you choose to send them.</p>
      </div>

      {sharing && (
        <div className="lg:col-span-12">
          <ShareForm result={result} answers={answers} />
        </div>
      )}
    </div>
  )
}

function ShareForm({ result, answers }: { result: AssessmentResult; answers: Record<string, string> }) {
  const meta = useFormMeta()
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShareIn, unknown, ShareOut>({
    resolver: zodResolver(assessmentInquiry),
    defaultValues: {
      type: 'assessment',
      answers,
      summary: { profile: result.profile.name, priorities: result.priorities.map((p) => p.name), services: result.services },
      marketingOptIn: false,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setError(null)
    const res = await postJson<{ reference: string }>('/api/inquiries', { ...values, website_url: hp, ...meta() })
    if (res.ok) {
      track('inquiry_submitted', { type: 'assessment' })
      setDone(res.data.reference)
    } else setError(res.error)
  })

  if (done) return <FormSuccess title="Your results are with us." reference={done}>We will reply by email with our first thoughts and, if useful, a time to talk.</FormSuccess>

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-10 border border-line bg-canvas-raised p-6 md:p-10">
      <Honeypot register={{ name: 'website_url', value: hp, onChange: (e) => setHp(e.target.value) }} />
      <div>
        <h3 className="font-display text-2xl font-medium">Send your results</h3>
        <p className="mt-2 text-fg-muted">We will see your answers and profile, and reply with our thoughts. No obligation.</p>
      </div>
      <ContactFields register={register} errors={errors} compact />
      <TextArea label="Anything you would like to add?" optional rows={3} maxChars={2000} {...register('message')} />
      <Checkbox
        label={
          <>
            I agree that Meronix Solutions may use these details and my answers to respond to me, as described in the{' '}
            <Link href="/privacy" className="underline underline-offset-2">
              privacy policy
            </Link>
            .
          </>
        }
        {...register('consent')}
        error={errors.consent}
      />
      <FormError message={error} />
      <Button type="submit" arrow disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send results'}
      </Button>
    </form>
  )
}
