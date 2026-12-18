import Link from 'next/link'
import type { Category } from '@/lib/content/schemas'
import { cn } from '@/lib/utils'

/** Category navigation and search for the insights hub. Plain links and a GET form: works without JavaScript. */
export function InsightsNav({ categories, active, query }: { categories: Category[]; active?: string; query?: string }) {
  return (
    <div className="flex flex-col gap-8 border-y border-line py-6 lg:flex-row lg:items-center lg:justify-between">
      <nav aria-label="Insight categories">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              href="/insights"
              aria-current={!active && !query ? 'page' : undefined}
              className={cn('inline-block rounded-full border px-4 py-2 text-sm transition-colors', !active && !query ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong text-fg-muted hover:border-fg hover:text-fg')}
            >
              All
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/insights/category/${c.slug}`}
                aria-current={active === c.slug ? 'page' : undefined}
                className={cn('inline-block rounded-full border px-4 py-2 text-sm transition-colors', active === c.slug ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong text-fg-muted hover:border-fg hover:text-fg')}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <form action="/insights/search" method="get" role="search" className="flex w-full max-w-sm items-center gap-2 lg:w-auto">
        <label htmlFor="insights-q" className="sr-only">
          Search insights
        </label>
        <input id="insights-q" name="q" type="search" defaultValue={query} maxLength={120} placeholder="Search insights" className="field-input h-11 flex-1" />
        <button type="submit" className="h-11 rounded-full border border-line-strong px-5 text-sm transition-colors hover:border-fg">
          Search
        </button>
      </form>
    </div>
  )
}
