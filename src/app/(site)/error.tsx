'use client'

import { useEffect } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <section className="flex min-h-[70svh] items-center pt-[var(--header-h)]">
      <div className="container-page">
        <p className="label text-accent-text">Something went wrong</p>
        <h1 className="mt-6 max-w-3xl font-display text-display-lg font-medium tracking-display">
          A beam slipped. <span className="font-serif font-light italic">We are on it.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lead text-fg-muted">This part of the page could not load. Trying again usually fixes it.</p>
        {error.digest && <p className="mt-3 font-mono text-xs text-fg-subtle">Reference: {error.digest}</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href="/" variant="secondary" arrow={false}>
            Go to the homepage
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
