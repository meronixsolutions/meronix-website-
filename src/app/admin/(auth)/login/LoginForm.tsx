'use client'

import { useActionState, useTransition } from 'react'
import { login, type LoginState } from './actions'

export function LoginForm() {
  const [state, action, actionPending] = useActionState<LoginState, FormData>(login, {})
  const [transitionPending, startTransition] = useTransition()
  const pending = actionPending || transitionPending
  return (
    <form
      action={action}
      className="space-y-8"
      onSubmit={(e) => {
        // Dispatch manually so a failed attempt keeps the email field filled.
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
    >
      <div>
        <label htmlFor="email" className="label text-fg-muted">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field-input" />
      </div>
      <div>
        <label htmlFor="password" className="label text-fg-muted">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field-input" />
      </div>
      {state.error && (
        <p role="alert" className="border border-[#ff8d7f]/60 bg-[#ff8d7f]/10 px-4 py-3 text-sm">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="h-12 w-full rounded-full bg-accent font-medium text-accent-fg transition-opacity disabled:opacity-50">
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
