'use client'

import { forwardRef, useId, useState, type ComponentProps, type ReactNode } from 'react'
import type { FieldError } from 'react-hook-form'
import { cn } from '@/lib/utils'

/**
 * Accessible form primitives: every control has a visible label, hints and
 * errors are linked with aria-describedby, and invalid fields set
 * aria-invalid. Errors are text, never colour alone.
 */
type FieldShell = { label: ReactNode; hint?: ReactNode; error?: FieldError | { message?: string }; optional?: boolean; className?: string }

function describedBy(id: string, hint?: ReactNode, error?: { message?: string }) {
  return [hint ? `${id}-hint` : null, error?.message ? `${id}-error` : null].filter(Boolean).join(' ') || undefined
}

function Shell({ id, label, hint, error, optional, className, children }: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col', className)}>
      <label htmlFor={id} className="label flex items-baseline justify-between gap-3 text-fg-muted">
        <span>{label}</span>
        {optional && <span className="text-[0.6rem] text-fg-subtle normal-case tracking-normal">Optional</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-xs text-fg-subtle">
          {hint}
        </p>
      )}
      <ErrorText id={`${id}-error`} message={error?.message} />
    </div>
  )
}

export function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm text-[#ff8d7f] [.theme-paper_&]:text-[#b42318]">
      <span aria-hidden>!</span>
      {message}
    </p>
  )
}

export const TextField = forwardRef<HTMLInputElement, FieldShell & ComponentProps<'input'>>(function TextField({ label, hint, error, optional, className, id: idProp, ...props }, ref) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <input ref={ref} id={id} className="field-input" aria-invalid={error?.message ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...props} />
    </Shell>
  )
})

export const TextArea = forwardRef<HTMLTextAreaElement, FieldShell & ComponentProps<'textarea'> & { maxChars?: number }>(function TextArea(
  { label, hint, error, optional, className, id: idProp, maxChars, onChange, ...props },
  ref,
) {
  const auto = useId()
  const id = idProp ?? auto
  const [count, setCount] = useState(0)
  return (
    <Shell
      id={id}
      label={label}
      hint={
        maxChars ? (
          <span className="flex justify-between gap-4">
            <span>{hint}</span>
            <span aria-hidden className={cn(count > maxChars && 'text-[#ff8d7f]')}>
              {count}/{maxChars}
            </span>
          </span>
        ) : (
          hint
        )
      }
      error={error}
      optional={optional}
      className={className}
    >
      <textarea
        ref={ref}
        id={id}
        rows={4}
        className="field-input"
        aria-invalid={error?.message ? true : undefined}
        aria-describedby={describedBy(id, hint || maxChars, error)}
        onChange={(e) => {
          setCount(e.target.value.length)
          onChange?.(e)
        }}
        {...props}
      />
    </Shell>
  )
})

export const SelectField = forwardRef<HTMLSelectElement, FieldShell & ComponentProps<'select'>>(function SelectField({ label, hint, error, optional, className, id: idProp, children, ...props }, ref) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <select ref={ref} id={id} className="field-input" aria-invalid={error?.message ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...props}>
        {children}
      </select>
    </Shell>
  )
})

export const Checkbox = forwardRef<HTMLInputElement, { label: ReactNode; error?: { message?: string } } & Omit<ComponentProps<'input'>, 'type'>>(function Checkbox({ label, error, id: idProp, className, ...props }, ref) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-fg-muted">
        <input ref={ref} id={id} type="checkbox" className="choice-input mt-0.5" aria-invalid={error?.message ? true : undefined} aria-describedby={error?.message ? `${id}-error` : undefined} {...props} />
        <span>{label}</span>
      </label>
      <ErrorText id={`${id}-error`} message={error?.message} />
    </div>
  )
})

/** A group of pill-shaped checkboxes or radios. Native inputs, visually restyled. */
export function ChoiceGroup({
  legend,
  hint,
  error,
  options,
  type = 'checkbox',
  name,
  value,
  onChange,
  optional,
  className,
}: {
  legend: ReactNode
  hint?: ReactNode
  error?: { message?: string }
  options: { value: string; label: ReactNode }[]
  type?: 'checkbox' | 'radio'
  name: string
  value: string[] | string | undefined
  onChange: (next: string[] | string) => void
  optional?: boolean
  className?: string
}) {
  const id = useId()
  const selected = Array.isArray(value) ? value : value ? [value] : []
  return (
    <fieldset className={className} aria-describedby={[hint ? `${id}-hint` : '', error?.message ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined}>
      <legend className="label flex w-full items-baseline justify-between gap-3 text-fg-muted">
        <span>{legend}</span>
        {optional && <span className="text-[0.6rem] text-fg-subtle normal-case tracking-normal">Optional</span>}
      </legend>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-xs text-fg-subtle">
          {hint}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = selected.includes(o.value)
          return (
            <label
              key={o.value}
              className={cn(
                'cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors select-none',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                checked ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong text-fg-muted hover:border-fg hover:text-fg',
              )}
            >
              <input
                type={type}
                name={name}
                value={o.value}
                checked={checked}
                className="sr-only"
                onChange={() => {
                  if (type === 'radio') onChange(o.value)
                  else onChange(checked ? selected.filter((v) => v !== o.value) : [...selected, o.value])
                }}
              />
              {o.label}
            </label>
          )
        })}
      </div>
      <ErrorText id={`${id}-error`} message={error?.message} />
    </fieldset>
  )
}

/** Hidden from people and assistive tech; bots fill it. */
export function Honeypot({ register }: { register: ComponentProps<'input'> }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this field empty
        <input type="text" tabIndex={-1} autoComplete="off" {...register} />
      </label>
    </div>
  )
}
