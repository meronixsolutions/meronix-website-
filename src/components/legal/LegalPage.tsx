import type { ReactNode } from 'react'
import { PageHero } from '@/components/layout/PageHero'
import { Placeholder } from '@/components/ui/Placeholder'
import { Section } from '@/components/ui/Section'
import { formatDate } from '@/lib/utils'

/**
 * Shared frame for legal pages. While placeholders are shown, a banner makes
 * clear the text is a draft awaiting professional review, so nobody mistakes
 * it for finished legal advice.
 */
export function LegalPage({
  title,
  path,
  lead,
  updated,
  showPlaceholders,
  sections,
}: {
  title: string
  path: string
  lead: string
  updated: string
  showPlaceholders: boolean
  sections: { id: string; title: string; body: ReactNode }[]
}) {
  return (
    <>
      <PageHero size="lg" crumbs={[{ name: title, path }]} eyebrow="Legal" title={title} lead={lead} />
      <Section className="pt-14 md:pt-20">
        <div className="container-page grid gap-14 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav aria-label="On this page" className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="label text-fg-subtle">On this page</p>
              <ol className="mt-4 space-y-2 border-l border-line pl-4 text-sm">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-fg-muted hover:text-fg">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-xs text-fg-subtle">Last updated {formatDate(updated)}</p>
            </nav>
          </aside>
          <div className="lg:col-span-8 lg:col-start-5">
            {showPlaceholders && (
              <div className="mb-12 border border-dashed border-accent/70 p-5 text-sm text-fg-muted">
                <Placeholder show label="Draft for review" /> This text describes how the website actually handles data, but it has not yet been reviewed by a legal professional. Items marked as placeholders must be completed before launch.
              </div>
            )}
            <div className="prose-meronix">
              {sections.map((s) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-[calc(var(--header-h)+2rem)]">
                  <h2 id={`${s.id}-h`}>{s.title}</h2>
                  {s.body}
                </section>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
