'use client'

import { useId, useState } from 'react'
import { ArrowRight } from '@/components/ui/Icons'
import { postJson } from '@/lib/http'

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; message: string } | { kind: 'error'; message: string }

/** Double opt-in newsletter signup. The server sends a confirmation link; nobody is subscribed without confirming. */
export function NewsletterForm({ source = 'footer' }: { source?: string }) {
  const id = useId()
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [startedAt] = useState(() => Date.now())

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState({ kind: 'error', message: 'Please enter a valid email address.' })
      return
    }
    setState({ kind: 'sending' })
    const res = await postJson('/api/newsletter', { email, source, website_url: String(form.get('website_url') ?? ''), elapsedMs: Date.now() - startedAt })
    if (res.ok) setState({ kind: 'done', message: 'Almost there. Check your inbox to confirm your subscription.' })
    else setState({ kind: 'error', message: res.error })
  }

  if (state.kind === 'done') {
    return (
      <p role="status" className="text-fg-muted">
        {state.message}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative" aria-describedby={`${id}-help`}>
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      <div className="flex items-end gap-3 border-b border-line-strong focus-within:border-accent">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          aria-invalid={state.kind === 'error'}
          aria-describedby={state.kind === 'error' ? `${id}-error` : undefined}
          className="w-full bg-transparent py-3 text-lg text-fg placeholder:text-fg-subtle focus:outline-none"
        />
        <button
          type="submit"
          disabled={state.kind === 'sending'}
          className="mb-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fg text-canvas transition-colors hover:bg-accent hover:text-accent-fg disabled:opacity-50"
          aria-label="Subscribe"
        >
          <ArrowRight />
        </button>
      </div>
      {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
      <div aria-hidden className="absolute h-0 w-0 overflow-hidden opacity-0" style={{ left: '-10000px' }}>
        <label>
          Website
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p id={`${id}-help`} className="mt-3 text-xs text-fg-subtle">
        Occasional perspectives on growth. Unsubscribe any time.
      </p>
      {state.kind === 'error' && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#ff8a7a]">
          {state.message}
        </p>
      )}
    </form>
  )
}
