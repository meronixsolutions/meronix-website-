'use client'

import { useActionState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { cn } from '@/lib/utils'

export type ActionState = { ok?: string; error?: string; fieldErrors?: Record<string, string[]> }
type Action = (prev: ActionState, form: FormData) => Promise<ActionState>

/** A form bound to a server action, with an accessible status line for success and errors. */
export function ActionForm({ action, children, className, submitLabel = 'Save', danger, confirm }: { action: Action; children?: ReactNode; className?: string; submitLabel?: string; danger?: boolean; confirm?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, {})
  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault()
      }}
    >
      {children}
      {state.fieldErrors && (
        <ul role="alert" className="mt-4 space-y-1 border border-[#ff8d7f]/60 bg-[#ff8d7f]/10 p-3 text-sm">
          {Object.entries(state.fieldErrors).map(([k, v]) => (
            <li key={k}>
              <span className="font-mono text-xs text-fg-subtle">{k}</span>: {v.join(' ')}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Submit label={submitLabel} danger={danger} />
        <p role="status" aria-live="polite" className={cn('text-sm', state.error ? 'text-[#ff8d7f]' : 'text-fg-muted')}>
          {state.error ?? state.ok ?? ''}
        </p>
      </div>
    </form>
  )
}

function Submit({ label, danger }: { label: string; danger?: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn('h-10 rounded-full px-5 text-sm font-medium transition-opacity disabled:opacity-50', danger ? 'border border-[#ff8d7f]/70 text-[#ff8d7f] hover:bg-[#ff8d7f]/10' : 'bg-accent text-accent-fg')}
    >
      {pending ? 'Working…' : label}
    </button>
  )
}
