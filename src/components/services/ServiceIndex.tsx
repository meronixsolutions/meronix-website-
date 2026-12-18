'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight } from '@/components/ui/Icons'
import { cn } from '@/lib/utils'

export type ServiceIndexItem = {
  slug: string
  index: string
  name: string
  tagline: string
  summary: string
  capabilities: string[]
}

/**
 * Capabilities as an editorial index rather than a card grid. Hover or focus
 * a row to reveal its detail; the preview column echoes the active service.
 * Every row is a real link, so keyboard and screen-reader use is unchanged.
 */
export function ServiceIndex({ items }: { items: ServiceIndexItem[] }) {
  const [active, setActive] = useState(0)
  const current = items[active] ?? items[0]

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ol className="lg:col-span-8" onMouseLeave={() => undefined}>
        {items.map((s, i) => {
          const isActive = i === active
          return (
            <li key={s.slug} className="border-b border-line first:border-t">
              <Link
                href={`/services/${s.slug}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-6 md:grid-cols-[4.5rem_1fr_auto] md:py-7"
              >
                <span className={cn('font-mono text-sm transition-colors', isActive ? 'text-accent-text' : 'text-fg-subtle')}>{s.index}</span>
                <span>
                  <span
                    className={cn(
                      'block font-display text-display-sm font-medium tracking-display transition-[font-variation-settings,color] duration-700 ease-out-expo',
                      isActive ? 'text-fg [font-variation-settings:"wdth"_118]' : 'text-fg-muted [font-variation-settings:"wdth"_96]',
                    )}
                  >
                    {s.name}
                  </span>
                  <span
                    className={cn(
                      'grid transition-[grid-template-rows,opacity] duration-700 ease-out-expo',
                      isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 max-lg:grid-rows-[1fr] max-lg:opacity-100',
                    )}
                  >
                    <span className="overflow-hidden">
                      <span className="block max-w-2xl pt-3 text-fg-muted">{s.summary}</span>
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className={cn('h-5 w-5 transition-all duration-500 ease-out-expo', isActive ? 'translate-x-0 text-accent-text opacity-100' : '-translate-x-2 opacity-30')}
                />
              </Link>
            </li>
          )
        })}
      </ol>

      <aside aria-hidden className="relative hidden lg:col-span-4 lg:block">
        {current && (
          <div className="sticky top-28 overflow-hidden border border-line bg-canvas-raised p-8">
            <div className="pointer-events-none absolute -top-10 -right-6 font-display text-[11rem] leading-none font-semibold text-transparent [-webkit-text-stroke:1px_rgba(255,91,31,0.45)]">
              {current.index}
            </div>
            <p className="label relative text-fg-subtle">In focus</p>
            <p key={current.slug} className="relative mt-24 font-serif text-2xl leading-snug text-fg italic">
              {current.tagline}
            </p>
            <ul className="relative mt-8 flex flex-wrap gap-2">
              {current.capabilities.slice(0, 6).map((c) => (
                <li key={c} className="rounded-full border border-line-strong px-3 py-1 text-xs text-fg-muted">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  )
}
