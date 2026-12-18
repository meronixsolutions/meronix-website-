import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function AdminHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-display">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function AdminButtonLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn('inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg', className)} {...props} />
}

export function Card({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('border border-line bg-canvas-raised p-5', className)}>
      {title && <h2 className="label mb-4 text-fg-subtle">{title}</h2>}
      {children}
    </section>
  )
}

export function Field({ label, name, hint, className, id = name, ...props }: { label: string; name: string; hint?: string } & ComponentProps<'input'>) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label text-[0.65rem] text-fg-muted">
        {label}
      </label>
      <input id={id} name={name} className="field-input text-base" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-fg-subtle">
          {hint}
        </p>
      )}
    </div>
  )
}

export function TextAreaField({ label, name, hint, className, id = name, ...props }: { label: string; name: string; hint?: string } & ComponentProps<'textarea'>) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label text-[0.65rem] text-fg-muted">
        {label}
      </label>
      <textarea id={id} name={name} className="field-input text-base" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-fg-subtle">
          {hint}
        </p>
      )}
    </div>
  )
}

export function SelectFieldA({ label, name, children, className, id = name, ...props }: { label: string; name: string } & ComponentProps<'select'>) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label text-[0.65rem] text-fg-muted">
        {label}
      </label>
      <select id={id} name={name} className="field-input text-base" {...props}>
        {children}
      </select>
    </div>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'good' | 'warn' }) {
  const tones = { neutral: 'border-line-strong text-fg-muted', accent: 'border-accent/70 text-accent-text', good: 'border-emerald-400/60 text-emerald-300', warn: 'border-amber-400/60 text-amber-300' }
  return <span className={cn('inline-flex rounded-full border px-2 py-0.5 font-mono text-[0.65rem] tracking-wide uppercase', tones[tone])}>{children}</span>
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-canvas-raised">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="label px-4 py-3 text-[0.62rem] font-normal text-fg-subtle">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty && <p className="p-6 text-sm text-fg-muted">Nothing here yet.</p>}
    </div>
  )
}

export function NoDatabase() {
  return (
    <Card title="Database not configured">
      <p className="text-sm text-fg-muted">Set DATABASE_URL, then run pnpm db:migrate and pnpm db:seed. See docs/SETUP.md.</p>
    </Card>
  )
}

export const dateTime = (d: Date | string | null | undefined) =>
  d ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(d)) + ' IST' : '–'
