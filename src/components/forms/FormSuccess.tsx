'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Replaces a form after submission. Focus moves here so screen readers announce it. */
export function FormSuccess({ title, reference, children }: { title: string; reference?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div ref={ref} tabIndex={-1} role="status" className="relative overflow-hidden border border-accent/60 bg-accent/8 p-8 outline-none md:p-12">
      <div aria-hidden className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(255,91,31,0.35),transparent)]" />
      <p className="label text-accent-text">Received</p>
      <h3 className="mt-4 font-display text-display-sm font-medium tracking-display">{title}</h3>
      {reference && (
        <p className="mt-4 text-fg-muted">
          Your reference is <span className="font-mono text-fg">{reference}</span>. Keep it handy if you write to us about this.
        </p>
      )}
      {children && <div className="mt-6 text-fg-muted">{children}</div>}
    </div>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="border border-[#ff8d7f]/60 bg-[#ff8d7f]/10 px-4 py-3 text-sm text-fg">
      {message}
    </p>
  )
}
