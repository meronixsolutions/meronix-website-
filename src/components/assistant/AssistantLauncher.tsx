'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { track } from '@/components/layout/AnalyticsBeacon'
import { usePrefersReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

type Msg = { role: 'user' | 'assistant'; content: string; links?: { label: string; href: string }[]; error?: boolean }
type Mode = 'ai' | 'guided' | 'unknown'

const suggestions = ['What does Meronix do?', 'How do you work with clients?', 'Which service fits a lead problem?', 'How much does it cost?']

/** Turns site paths such as /contact in plain text into links. */
function linkify(text: string): ReactNode[] {
  const parts = text.split(/(\/(?:[a-z0-9-]+)(?:\/[a-z0-9-]+)*(?:#[a-z-]+)?(?:\?[a-z0-9=&,-]+)?)/gi)
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <Link key={i} href={p} className="text-accent-text underline underline-offset-2">
        {p}
      </Link>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  )
}

/**
 * The site assistant. It is honest about what it is: with an AI provider
 * configured it says it is an AI that can make mistakes; otherwise it says it
 * is a guided assistant with fixed answers, not AI.
 */
export function AssistantLauncher() {
  const pathname = usePathname()
  const reduce = usePrefersReducedMotion()
  const id = useId()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('unknown')
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!open || mode !== 'unknown') return
    fetch('/api/assistant')
      .then((r) => r.json())
      .then((j: { data?: { mode?: Mode } }) => setMode(j.data?.mode ?? 'guided'))
      .catch(() => setMode('guided'))
  }, [open, mode])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages, reduce])

  const close = useCallback(() => {
    setOpen(false)
    abortRef.current?.abort()
    buttonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  const send = async (text: string) => {
    const content = text.trim().slice(0, 1200)
    if (!content || busy) return
    const history: Msg[] = [...messages.filter((m) => !m.error), { role: 'user', content }]
    setMessages([...history, { role: 'assistant', content: '' }])
    setInput('')
    setBusy(true)
    if (history.length === 1) track('assistant_started')
    const ctrl = new AbortController()
    abortRef.current = ctrl
    const update = (patch: Partial<Msg>) =>
      setMessages((all) => {
        const copy = [...all]
        copy[copy.length - 1] = { ...copy[copy.length - 1]!, ...patch }
        return copy
      })
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-12).map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      })
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string }
        update({ content: j.error ?? 'Something went wrong. Please try again.', error: true })
        return
      }
      if (res.headers.get('X-Assistant-Mode') === 'ai' && res.body) {
        setMode('ai')
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let acc = ''
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          acc += decoder.decode(value, { stream: true })
          update({ content: acc })
        }
      } else {
        const j = (await res.json()) as { data: { mode: Mode; text: string; links: Msg['links'] } }
        setMode(j.data.mode)
        update({ content: j.data.text, links: j.data.links })
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') update({ content: 'We could not reach the assistant. Check your connection and try again.', error: true })
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  if (pathname?.startsWith('/admin')) return null

  const label = mode === 'ai' ? 'AI assistant' : mode === 'guided' ? 'Guided assistant · not AI' : 'Assistant'

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        className={cn(
          'group fixed right-4 bottom-4 z-[70] flex h-14 items-center gap-3 rounded-full border border-line-strong bg-ink/90 pr-5 pl-4 text-sm text-bone shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur transition-colors hover:border-accent md:right-6 md:bottom-6',
          open && 'border-accent',
        )}
      >
        <span aria-hidden className="relative flex h-6 w-6 items-center justify-center">
          <span className={cn('absolute h-3 w-3 rotate-45 bg-accent transition-transform duration-500', open ? 'scale-75 rotate-[225deg]' : 'group-hover:rotate-[135deg]')} />
          {!reduce && !open && <span className="absolute h-3 w-3 rotate-45 animate-ping bg-accent/40" />}
        </span>
        {open ? 'Close assistant' : 'Ask Meronix'}
      </button>

      <AnimatePresence>
        {open && (
          <motion.section
            id={`${id}-panel`}
            role="dialog"
            aria-modal="false"
            aria-labelledby={`${id}-title`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: reduce ? 0.1 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="theme-night fixed right-4 bottom-22 z-[70] flex max-h-[min(40rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-md origin-bottom-right flex-col overflow-hidden border border-line-strong bg-ink text-fg shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] md:right-6 md:bottom-24"
          >
            <header className="relative border-b border-line px-5 py-4">
              <div aria-hidden className="absolute -top-16 -right-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,91,31,0.35),transparent)]" />
              <h2 id={`${id}-title`} className="relative font-display text-lg font-medium">
                Ask Meronix
              </h2>
              <p className="relative mt-1 flex items-center gap-2 font-mono text-[0.65rem] tracking-wide text-fg-subtle uppercase">
                <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', mode === 'ai' ? 'bg-lilac' : 'bg-apricot')} />
                {label}
              </p>
            </header>

            <div ref={logRef} role="log" aria-live="polite" aria-relevant="additions text" className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {messages.length === 0 && (
                <div>
                  <p className="text-sm text-fg-muted">
                    {mode === 'ai'
                      ? 'Ask about our services, the way we work or how to get started. I am an AI assistant and can make mistakes, so the team can confirm anything important.'
                      : 'Ask about our services, pricing, the way we work or how to get started. Answers come from a fixed set written by the Meronix team.'}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <li key={s}>
                        <button type="button" onClick={() => void send(s)} className="rounded-full border border-line-strong px-3 py-1.5 text-left text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg">
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div className={cn('max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap', m.role === 'user' ? 'rounded-2xl rounded-br-sm bg-bone px-4 py-2.5 text-void' : m.error ? 'text-[#ff8d7f]' : 'text-fg')}>
                    <span className="sr-only">{m.role === 'user' ? 'You said: ' : 'Assistant: '}</span>
                    {m.role === 'assistant' && !m.content && busy && i === messages.length - 1 ? (
                      <span aria-label="Writing" className="inline-flex gap-1">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-subtle" style={{ animationDelay: `${d * 150}ms` }} />
                        ))}
                      </span>
                    ) : m.role === 'assistant' ? (
                      linkify(m.content)
                    ) : (
                      m.content
                    )}
                    {m.links && m.links.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {m.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} onClick={close} className="inline-block rounded-full border border-accent/60 px-3 py-1 text-xs text-accent-text hover:bg-accent hover:text-accent-fg">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={onSubmit} className="border-t border-line p-3">
              <div className="flex items-end gap-2">
                <label htmlFor={`${id}-input`} className="sr-only">
                  Your question
                </label>
                <textarea
                  ref={inputRef}
                  id={`${id}-input`}
                  rows={1}
                  maxLength={1200}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void send(input)
                    }
                  }}
                  placeholder="Ask a question"
                  className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none"
                />
                <button type="submit" disabled={busy || !input.trim()} className="h-11 rounded-full bg-accent px-4 text-sm font-medium text-accent-fg transition-opacity disabled:opacity-40">
                  Send
                </button>
              </div>
              <p className="px-3 pt-2 text-[0.68rem] text-fg-subtle">
                {mode === 'ai' ? 'Messages are sent to our AI provider to answer you and are not stored by Meronix. ' : ''}Please don’t share sensitive information.{' '}
                <Link href="/contact" onClick={close} className="underline">
                  Talk to a person
                </Link>
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
