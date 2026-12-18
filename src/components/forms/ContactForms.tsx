'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useEffect, useId, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { postJson } from '@/lib/http'
import { budgetBands, convertWallTime, formatBudgetBand, MERONIX_TIME_ZONE } from '@/lib/region/regions'
import { useRegion } from '@/lib/region/RegionProvider'
import { cn } from '@/lib/utils'
import { consultationInquiry, contactInquiry, timelineLabels, timelineValues } from '@/lib/validation/inquiry'
import { track } from '@/components/layout/AnalyticsBeacon'
import { ContactFields } from './ContactFields'
import { Checkbox, ChoiceGroup, Honeypot, SelectField, TextArea } from './fields'
import { FormError, FormSuccess } from './FormSuccess'
import { useFormMeta } from './useFormMeta'

type ServiceOption = { slug: string; name: string }

const consentLabel = (
  <>
    I agree that Meronix Solutions may use these details to respond to my inquiry, as described in the{' '}
    <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
      privacy policy
    </Link>
    .
  </>
)

/** The two ways to get in touch on /contact: request a consultation, or send a message. */
export function ContactForms({ services, initialService, initialMode = 'consultation' }: { services: ServiceOption[]; initialService?: string; initialMode?: 'consultation' | 'contact' }) {
  const [mode, setMode] = useState<'consultation' | 'contact'>(initialMode)
  const id = useId()
  const tabs = [
    { key: 'consultation', label: 'Request a consultation' },
    { key: 'contact', label: 'Send a message' },
  ] as const
  return (
    <div>
      <div role="tablist" aria-label="How would you like to get in touch?" className="inline-flex rounded-full border border-line-strong p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            id={`${id}-${t.key}`}
            aria-selected={mode === t.key}
            aria-controls={`${id}-panel`}
            tabIndex={mode === t.key ? 0 : -1}
            onClick={() => setMode(t.key)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const next = mode === 'consultation' ? 'contact' : 'consultation'
                setMode(next)
                document.getElementById(`${id}-${next}`)?.focus()
              }
            }}
            className={cn('rounded-full px-5 py-2.5 text-sm transition-colors', mode === t.key ? 'bg-fg text-canvas' : 'text-fg-muted hover:text-fg')}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${mode}`} className="mt-12">
        {mode === 'consultation' ? <ConsultationForm services={services} initialService={initialService} /> : <MessageForm services={services} initialService={initialService} />}
      </div>
    </div>
  )
}

function useCountryDefault(setCountry: (c: string) => void, current: string | undefined) {
  const { region, ready } = useRegion()
  useEffect(() => {
    if (ready && !current && region.defaultCountry) setCountry(region.defaultCountry)
    // Only on first resolution of the region.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])
}

function nextDays(n: number) {
  const out: string[] = []
  const d = new Date()
  for (let i = 1; out.length < n; i++) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)
    if (day.getDay() === 0) continue
    out.push(`${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`)
  }
  return out
}

const slots = Array.from({ length: 25 }, (_, i) => {
  const mins = 8 * 60 + i * 30
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
})

type ConsultationIn = z.input<typeof consultationInquiry>
type ConsultationOut = z.output<typeof consultationInquiry>

function ConsultationForm({ services, initialService }: { services: ServiceOption[]; initialService?: string }) {
  const { region, visitorTimeZone } = useRegion()
  const meta = useFormMeta()
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const [wantsTime, setWantsTime] = useState(false)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<ConsultationIn, unknown, ConsultationOut>({
    resolver: zodResolver(consultationInquiry),
    defaultValues: { type: 'consultation', serviceInterests: initialService ? [initialService] : [], marketingOptIn: false },
  })
  useCountryDefault((c) => setValue('country', c), watch('country'))

  const days = useMemo(() => nextDays(12), [])
  const ist = wantsTime && date && time ? convertWallTime(date, time, visitorTimeZone, MERONIX_TIME_ZONE) : null
  const sameZone = visitorTimeZone === MERONIX_TIME_ZONE || visitorTimeZone === 'Asia/Calcutta'

  const onSubmit = handleSubmit(async (values) => {
    setError(null)
    const body = { ...values, preferredTime: wantsTime && date && time ? { date, time, timeZone: visitorTimeZone } : undefined, website_url: hp, ...meta() }
    const res = await postJson<{ reference: string }>('/api/inquiries', body)
    if (res.ok) {
      track('inquiry_submitted', { type: 'consultation' })
      setDone(res.data.reference)
      return
    }
    if (res.fieldErrors) {
      for (const [k, v] of Object.entries(res.fieldErrors)) setFieldError(k as keyof ConsultationIn, { message: v[0] })
    }
    setError(res.error)
  })

  if (done) {
    return (
      <FormSuccess title="Thank you. Your consultation request is with us." reference={done}>
        <p>We will reply by email to arrange a time{wantsTime && ist ? `, starting from your preferred slot (${ist.label} in Pune)` : ''}. There is no obligation, and the first conversation is about understanding your business.</p>
      </FormSuccess>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-14">
      <input type="hidden" {...register('type')} />
      <Honeypot register={{ name: 'website_url', value: hp, onChange: (e) => setHp(e.target.value) }} />

      <fieldset className="space-y-8">
        <legend className="font-display text-2xl font-medium tracking-tight">About you</legend>
        <ContactFields register={register} errors={errors} />
      </fieldset>

      <fieldset className="space-y-10">
        <legend className="font-display text-2xl font-medium tracking-tight">About the business</legend>
        <Controller
          control={control}
          name="serviceInterests"
          render={({ field }) => (
            <ChoiceGroup
              legend="What could we help with?"
              hint="Choose any that apply, or none if you are not sure yet."
              name="serviceInterests"
              options={services.map((s) => ({ value: s.slug, label: s.name }))}
              value={field.value ?? []}
              onChange={(v) => field.onChange(v)}
              optional
            />
          )}
        />
        <TextArea
          label="What is the main challenge?"
          placeholder="For example: we rely on referrals and want a more predictable pipeline in the UK."
          maxChars={3000}
          rows={5}
          {...register('challenge')}
          error={errors.challenge}
        />
        <div className="grid gap-8 md:grid-cols-2">
          <SelectField label={`Approximate budget (${region.currency})`} optional hint="Monthly or for the project. It helps us suggest a sensible scope." {...register('budgetRange', { setValueAs: (v) => v || undefined })} error={errors.budgetRange}>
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
            name="timeline"
            render={({ field }) => (
              <ChoiceGroup
                legend="When would you like to start?"
                type="radio"
                name="timeline"
                options={timelineValues.map((v) => ({ value: v, label: timelineLabels[v] }))}
                value={field.value}
                onChange={(v) => field.onChange(v)}
                optional
              />
            )}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-6">
        <legend className="font-display text-2xl font-medium tracking-tight">A time to talk</legend>
        <Checkbox label="Suggest a preferred time for a first call" checked={wantsTime} onChange={(e) => setWantsTime(e.target.checked)} />
        {wantsTime && (
          <div className="grid gap-8 border-l border-accent/60 pl-6 md:grid-cols-[1fr_1fr_1.3fr] md:items-start">
            <SelectField label="Day" value={date} onChange={(e) => setDate(e.target.value)}>
              <option value="">Choose a day</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {new Intl.DateTimeFormat(region.locale, { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(`${d}T12:00:00`))}
                </option>
              ))}
            </SelectField>
            <SelectField label="Time (your time)" value={time} onChange={(e) => setTime(e.target.value)} hint={visitorTimeZone.replace(/_/g, ' ')}>
              <option value="">Choose a time</option>
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectField>
            <p className="pt-7 text-sm text-fg-muted" aria-live="polite">
              {ist ? (
                sameZone ? (
                  <>That is {ist.label} in Pune.</>
                ) : (
                  <>
                    That is <span className="text-fg">{ist.label}</span> in Pune (IST). We will confirm a time that works for both of us.
                  </>
                )
              ) : (
                'We will show the equivalent time in Pune.'
              )}
            </p>
          </div>
        )}
        <TextArea label="Anything else we should know?" optional rows={3} maxChars={3000} {...register('message')} error={errors.message} />
      </fieldset>

      <div className="space-y-4 border-t border-line pt-10">
        <Checkbox label={consentLabel} {...register('consent')} error={errors.consent} />
        <Checkbox label="Send me occasional insights by email. You can unsubscribe at any time." {...register('marketingOptIn')} />
      </div>

      <FormError message={error} />
      <div className="flex flex-wrap items-center gap-6">
        <Button type="submit" size="lg" arrow disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Request a consultation'}
        </Button>
        <p className="text-sm text-fg-subtle">No obligation. No sales script.</p>
      </div>
    </form>
  )
}

type MessageIn = z.input<typeof contactInquiry>
type MessageOut = z.output<typeof contactInquiry>

function MessageForm({ services, initialService }: { services: ServiceOption[]; initialService?: string }) {
  const meta = useFormMeta()
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<MessageIn, unknown, MessageOut>({
    resolver: zodResolver(contactInquiry),
    defaultValues: { type: 'contact', serviceInterests: initialService ? [initialService] : [], marketingOptIn: false },
  })
  useCountryDefault((c) => setValue('country', c), watch('country'))
  const serviceName = services.find((s) => s.slug === initialService)?.name

  const onSubmit = handleSubmit(async (values) => {
    setError(null)
    const res = await postJson<{ reference: string }>('/api/inquiries', { ...values, website_url: hp, ...meta() })
    if (res.ok) {
      track('inquiry_submitted', { type: 'contact' })
      setDone(res.data.reference)
      return
    }
    if (res.fieldErrors) for (const [k, v] of Object.entries(res.fieldErrors)) setFieldError(k as keyof MessageIn, { message: v[0] })
    setError(res.error)
  })

  if (done) return <FormSuccess title="Thank you. Your message is with us." reference={done} />

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-12">
      <input type="hidden" {...register('type')} />
      <Honeypot register={{ name: 'website_url', value: hp, onChange: (e) => setHp(e.target.value) }} />
      <ContactFields register={register} errors={errors} compact />
      <TextArea
        label="Your message"
        rows={7}
        maxChars={5000}
        placeholder={serviceName ? `I would like to know more about ${serviceName.toLowerCase()}…` : 'How can we help?'}
        {...register('message')}
        error={errors.message}
      />
      <div className="space-y-4 border-t border-line pt-10">
        <Checkbox label={consentLabel} {...register('consent')} error={errors.consent} />
        <Checkbox label="Send me occasional insights by email. You can unsubscribe at any time." {...register('marketingOptIn')} />
      </div>
      <FormError message={error} />
      <Button type="submit" size="lg" arrow disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}

