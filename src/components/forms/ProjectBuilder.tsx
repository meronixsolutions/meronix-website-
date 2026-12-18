'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Controller, useForm, type FieldPath } from 'react-hook-form'
import type { z } from 'zod'
import { track } from '@/components/layout/AnalyticsBeacon'
import { Button } from '@/components/ui/Button'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { postJson } from '@/lib/http'
import { budgetBands, formatBudgetBand, regions, type RegionCode } from '@/lib/region/regions'
import { useRegion } from '@/lib/region/RegionProvider'
import { cn } from '@/lib/utils'
import { projectInquiry, timelineLabels, timelineValues } from '@/lib/validation/inquiry'
import { ContactFields } from './ContactFields'
import { Checkbox, ChoiceGroup, Honeypot, SelectField, TextArea } from './fields'
import { FormError, FormSuccess } from './FormSuccess'
import { useFormMeta } from './useFormMeta'

type In = z.input<typeof projectInquiry>
type Out = z.output<typeof projectInquiry>
type Option = { value: string; label: string }

const stages = [
  { value: 'starting', label: 'Just starting out' },
  { value: 'growing', label: 'Growing steadily' },
  { value: 'established', label: 'Established, looking for the next step' },
  { value: 'repositioning', label: 'Changing direction' },
] as const

const assets = ['Website', 'Brand guidelines', 'Social media accounts', 'Advertising accounts', 'CRM', 'Analytics and tracking', 'Customer research', 'Sales materials']

const steps: { title: string; caption: string; fields: FieldPath<In>[] }[] = [
  { title: 'What do you need?', caption: 'Services', fields: ['brief.services'] },
  { title: 'Where are you now?', caption: 'Situation', fields: ['brief.challenges', 'brief.industry', 'brief.stage'] },
  { title: 'Where do you want to go?', caption: 'Ambition', fields: ['brief.goals', 'brief.successMeasures', 'brief.markets', 'brief.existingAssets'] },
  { title: 'Scope and timing', caption: 'Shape', fields: ['brief.budgetRange', 'brief.timeline', 'brief.notes'] },
  { title: 'Who should we talk to?', caption: 'You', fields: ['name', 'email', 'company', 'website', 'country', 'phone', 'consent'] },
]

/**
 * Project Inquiry Builder. Five short steps; each answer is written into a
 * live brief beside the form, so visitors see exactly what they are sending.
 * Prefills from query parameters set by the service explorer and industry atlas.
 */
export function ProjectBuilder({
  services,
  challenges,
  industries,
  initial,
}: {
  services: Option[]
  challenges: Option[]
  industries: Option[]
  initial: { services: string[]; challenges: string[]; industry?: string }
}) {
  const reduce = usePrefersReducedMotion()
  const { region } = useRegion()
  const meta = useFormMeta()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)

  const {
    register,
    control,
    handleSubmit,
    trigger,
    watch,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(projectInquiry),
    mode: 'onTouched',
    defaultValues: {
      type: 'project',
      brief: { services: initial.services, challenges: initial.challenges, industry: initial.industry, markets: [], existingAssets: [] },
      marketingOptIn: false,
    },
  })

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    headingRef.current?.focus()
  }, [step])

  const brief = watch('brief')
  const contact = watch(['name', 'company', 'country'])
  const label = (list: Option[], v?: string) => list.find((o) => o.value === v)?.label ?? v

  const next = async () => {
    const ok = await trigger(steps[step]!.fields)
    if (ok) {
      track('brief_step', { step: step + 1 })
      setStep((s) => Math.min(steps.length - 1, s + 1))
    }
  }

  const onSubmit = handleSubmit(
    async (values) => {
      setError(null)
      const res = await postJson<{ reference: string }>('/api/inquiries', { ...values, website_url: hp, ...meta() })
      if (res.ok) {
        track('inquiry_submitted', { type: 'project' })
        setDone(res.data.reference)
        return
      }
      if (res.fieldErrors) for (const [k, v] of Object.entries(res.fieldErrors)) setFieldError(k as FieldPath<In>, { message: v[0] })
      setError(res.error)
    },
    (errs) => {
      // Jump back to the first step that has an error.
      const flat = JSON.stringify(Object.keys(errs.brief ?? {}).map((k) => `brief.${k}`).concat(Object.keys(errs)))
      const idx = steps.findIndex((s) => s.fields.some((f) => flat.includes(`"${f}"`)))
      if (idx >= 0 && idx !== step) setStep(idx)
    },
  )

  if (done) {
    return (
      <FormSuccess title="Your brief is with us." reference={done}>
        <p>Thank you. We will read it carefully and reply by email with questions or a suggested next step. Nothing is agreed or committed until we have spoken.</p>
        <p className="mt-4">
          <Link href="/insights" className="underline underline-offset-4 hover:text-fg">
            Read our latest insights
          </Link>{' '}
          while you wait.
        </p>
      </FormSuccess>
    )
  }

  const current = steps[step]!

  return (
    <div className="grid gap-14 lg:grid-cols-12">
      <form
        onSubmit={(e) => {
          if (step < steps.length - 1) {
            e.preventDefault()
            void next()
            return
          }
          void onSubmit(e)
        }}
        noValidate className="relative lg:col-span-7" aria-labelledby="builder-step-title">
        <input type="hidden" {...register('type')} />
        <Honeypot register={{ name: 'website_url', value: hp, onChange: (e) => setHp(e.target.value) }} />

        {/* Step rail */}
        <ol className="flex gap-2" aria-label="Progress">
          {steps.map((s, i) => (
            <li key={s.caption} className="flex-1">
              <button
                type="button"
                onClick={() => i < step && setStep(i)}
                disabled={i > step}
                aria-current={i === step ? 'step' : undefined}
                className="group w-full text-left disabled:cursor-default"
              >
                <span className={cn('block h-0.5 transition-colors duration-500', i <= step ? 'bg-accent' : 'bg-line-strong')} />
                <span className={cn('label mt-3 block text-[0.6rem]', i === step ? 'text-fg' : i < step ? 'text-fg-muted group-hover:text-fg' : 'text-fg-subtle')}>
                  <span className="text-accent-text">0{i + 1}</span> <span className="hidden sm:inline">{s.caption}</span>
                  <span className="sr-only">{i < step ? ' (completed)' : i === step ? ' (current)' : ''}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <h2 ref={headingRef} tabIndex={-1} id="builder-step-title" className="mt-12 font-display text-display-sm font-medium tracking-display outline-none">
          {current.title}
        </h2>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reduce ? 0.1 : 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 space-y-10"
          >
            {step === 0 && (
              <Controller
                control={control}
                name="brief.services"
                render={({ field }) => (
                  <ChoiceGroup
                    legend="Services"
                    hint="Choose everything you think is relevant. We will tell you honestly if something else would serve you better."
                    name="services"
                    options={services}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.brief?.services}
                  />
                )}
              />
            )}

            {step === 1 && (
              <>
                <Controller
                  control={control}
                  name="brief.challenges"
                  render={({ field }) => (
                    <ChoiceGroup legend="Which of these sound familiar?" name="challenges" options={challenges} value={field.value ?? []} onChange={field.onChange} optional />
                  )}
                />
                <SelectField label="Industry" optional {...register('brief.industry', { setValueAs: (v) => v || undefined })}>
                  <option value="">Select an industry</option>
                  {industries.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                  <option value="other">Something else</option>
                </SelectField>
                <Controller
                  control={control}
                  name="brief.stage"
                  render={({ field }) => (
                    <ChoiceGroup legend="Business stage" type="radio" name="stage" options={stages.map((s) => ({ ...s }))} value={field.value} onChange={field.onChange} optional />
                  )}
                />
              </>
            )}

            {step === 2 && (
              <>
                <TextArea
                  label="What do you want to achieve?"
                  placeholder="For example: build a steady flow of qualified enquiries from mid-sized manufacturers in Germany within a year."
                  rows={5}
                  maxChars={3000}
                  {...register('brief.goals')}
                  error={errors.brief?.goals}
                />
                <TextArea label="How will you know it has worked?" optional rows={3} maxChars={1500} placeholder="The measures that matter to you." {...register('brief.successMeasures')} error={errors.brief?.successMeasures} />
                <Controller
                  control={control}
                  name="brief.markets"
                  render={({ field }) => (
                    <ChoiceGroup
                      legend="Which markets matter?"
                      name="markets"
                      options={(Object.keys(regions) as RegionCode[]).map((k) => ({ value: k, label: regions[k].label }))}
                      value={field.value ?? []}
                      onChange={field.onChange}
                      optional
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="brief.existingAssets"
                  render={({ field }) => (
                    <ChoiceGroup legend="What do you already have?" name="assets" options={assets.map((a) => ({ value: a, label: a }))} value={field.value ?? []} onChange={field.onChange} optional />
                  )}
                />
              </>
            )}

            {step === 3 && (
              <>
                <SelectField label={`Approximate budget (${region.currency})`} optional hint="Monthly or for the whole project. A range is enough." {...register('brief.budgetRange', { setValueAs: (v) => v || undefined })}>
                  <option value="">Prefer not to say</option>
                  {budgetBands[region.currency].map((b) => (
                    <option key={b.value} value={b.value}>
                      {formatBudgetBand(b, region.currency, region.locale)}
                    </option>
                  ))}
                  <option value="not-sure">Not sure yet</option>
                </SelectField>
                <Controller
                  control={control}
                  name="brief.timeline"
                  render={({ field }) => (
                    <ChoiceGroup
                      legend="Timing"
                      type="radio"
                      name="timeline"
                      options={timelineValues.map((v) => ({ value: v, label: timelineLabels[v] }))}
                      value={field.value}
                      onChange={field.onChange}
                      optional
                    />
                  )}
                />
                <TextArea label="Anything else?" optional rows={4} maxChars={3000} placeholder="Constraints, previous agencies, internal team, deadlines…" {...register('brief.notes')} />
              </>
            )}

            {step === 4 && (
              <>
                <ContactFields register={register} errors={errors} />
                <div className="space-y-4 border-t border-line pt-8">
                  <Checkbox
                    label={
                      <>
                        I agree that Meronix Solutions may use these details to respond to my brief, as described in the{' '}
                        <Link href="/privacy" className="underline underline-offset-2">
                          privacy policy
                        </Link>
                        .
                      </>
                    }
                    {...register('consent')}
                    error={errors.consent}
                  />
                  <Checkbox label="Send me occasional insights by email." {...register('marketingOptIn')} />
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 space-y-6">
          <FormError message={error} />
          <div className="flex flex-wrap items-center gap-4">
            {step > 0 && (
              <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            {step < steps.length - 1 ? (
              <Button key="continue" onClick={next} arrow>
                Continue
              </Button>
            ) : (
              <Button key="submit" type="submit" arrow disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send the brief'}
              </Button>
            )}
            <span className="text-sm text-fg-subtle">
              Step {step + 1} of {steps.length}
            </span>
          </div>
        </div>
      </form>

      {/* Live brief */}
      <aside className="lg:col-span-5" aria-label="Your brief so far">
        <div className="relative overflow-hidden border border-line bg-canvas-raised lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgba(184,166,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(184,166,255,0.06)_1px,transparent_1px)] bg-[size:22px_22px]" />
          <div className="relative p-6 md:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <p className="label text-fg-subtle">Project brief</p>
              <p className="font-mono text-[0.65rem] text-fg-subtle">DRAFT · {new Date().getFullYear()}</p>
            </div>
            <p className="mt-6 font-display text-2xl font-medium tracking-tight">{contact[1] || contact[0] || 'Your business'}</p>
            <p className="text-sm text-fg-muted">
              {[label(industries, brief?.industry), contact[2]].filter(Boolean).join(' · ') || 'Industry and location'}
            </p>
            <BriefRow n="01" title="Services" filled={(brief?.services?.length ?? 0) > 0}>
              {(brief?.services ?? []).map((s) => label(services, s)).join(', ')}
            </BriefRow>
            <BriefRow n="02" title="Situation" filled={(brief?.challenges?.length ?? 0) > 0 || Boolean(brief?.stage)}>
              {[label([...stages], brief?.stage), ...(brief?.challenges ?? []).map((c) => label(challenges, c))].filter(Boolean).join('. ')}
            </BriefRow>
            <BriefRow n="03" title="Ambition" filled={Boolean(brief?.goals)}>
              {brief?.goals}
              {(brief?.markets?.length ?? 0) > 0 && <span className="mt-2 block text-fg-subtle">Markets: {brief!.markets!.map((m) => regions[m as RegionCode].label).join(', ')}</span>}
            </BriefRow>
            <BriefRow n="04" title="Shape" filled={Boolean(brief?.timeline || brief?.budgetRange)}>
              {[brief?.timeline ? timelineLabels[brief.timeline as keyof typeof timelineLabels] : null, brief?.budgetRange ? budgetLabel(brief.budgetRange, region.locale) : null].filter(Boolean).join(' · ')}
            </BriefRow>
          </div>
        </div>
      </aside>
    </div>
  )
}

function budgetLabel(value: string, locale: string) {
  if (value === 'not-sure') return 'Budget to be discussed'
  for (const [currency, bands] of Object.entries(budgetBands)) {
    const b = bands.find((x) => x.value === value)
    if (b) return formatBudgetBand(b, currency as keyof typeof budgetBands, locale)
  }
  return value
}

function BriefRow({ n, title, filled, children }: { n: string; title: string; filled: boolean; children: ReactNode }) {
  return (
    <div className="mt-6 border-t border-dashed border-line pt-4">
      <p className="label flex items-center gap-3 text-[0.6rem] text-fg-subtle">
        <span className={filled ? 'text-accent-text' : ''}>{n}</span>
        {title}
      </p>
      {filled ? (
        <p className="mt-2 text-sm leading-relaxed text-fg">{children}</p>
      ) : (
        <span aria-hidden className="mt-3 block space-y-1.5">
          <span className="block h-1.5 w-11/12 bg-line" />
          <span className="block h-1.5 w-2/3 bg-line" />
        </span>
      )}
    </div>
  )
}
