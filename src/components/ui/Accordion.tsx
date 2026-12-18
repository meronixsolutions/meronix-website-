import type { Faq } from '@/lib/content/schemas'
import { Plus } from './Icons'

/**
 * FAQ accordion on native <details>/<summary>: keyboard and screen-reader
 * accessible with zero JavaScript, and searchable with find-in-page.
 */
export function FaqList({ faqs, className }: { faqs: Faq[]; className?: string }) {
  return (
    <div className={className}>
      {faqs.map((f) => (
        <details key={f.q} className="group border-b border-line first:border-t">
          <summary className="flex items-start justify-between gap-6 py-6 text-left text-lg text-fg transition-colors hover:text-accent-text md:text-xl [&::-webkit-details-marker]:hidden">
            <span className="font-display font-medium tracking-tight">{f.q}</span>
            <span aria-hidden className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-strong transition-transform duration-500 ease-out-expo group-open:rotate-45 group-open:border-accent group-open:text-accent-text">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </summary>
          <div className="max-w-3xl pb-7 text-fg-muted">
            <p>{f.a}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
