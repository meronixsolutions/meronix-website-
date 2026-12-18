'use client'

import { useMemo, useState } from 'react'
import type { CaseStudy } from '@/lib/content/schemas'
import { cn } from '@/lib/utils'
import { CaseStudyCard } from './CaseStudyCard'

/** Case-study grid with a service filter. Filtering is client-side; every study is in the HTML for crawlers and no-JS visitors. */
export function WorkGrid({ studies, services }: { studies: CaseStudy[]; services: { slug: string; name: string }[] }) {
  const [filter, setFilter] = useState<string | null>(null)
  const used = useMemo(() => services.filter((s) => studies.some((st) => st.services.includes(s.slug))), [services, studies])
  const shown = filter ? studies.filter((s) => s.services.includes(filter)) : studies

  return (
    <div>
      {used.length > 1 && (
        <div role="group" aria-label="Filter by service" className="flex flex-wrap gap-2">
          {[{ slug: null, name: 'All' }, ...used].map((s) => {
            const on = filter === s.slug
            return (
              <button
                key={s.slug ?? 'all'}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(s.slug)}
                className={cn(
                  'rounded-full border px-4 py-2 text-sm transition-colors',
                  on ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong text-fg-muted hover:border-fg hover:text-fg',
                )}
              >
                {s.name}
              </button>
            )
          })}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        Showing {shown.length} of {studies.length} projects
      </p>
      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <li key={s.slug}>
            <CaseStudyCard study={s} index={studies.indexOf(s)} />
          </li>
        ))}
      </ul>
    </div>
  )
}
