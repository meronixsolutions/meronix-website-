import type { CaseStudy } from '@/lib/content/schemas'
import { Field, SelectFieldA, TextAreaField } from './ui'

type Props = {
  c?: CaseStudy
  status?: string
  sortOrder?: number
  services: { slug: string; name: string }[]
  images: { url: string; name: string }[]
}

/**
 * Case study editor. Lists use one line per item, with parts separated by "|",
 * so the document stays editable without a heavy rich-text editor.
 */
export function CaseStudyFields({ c, status = 'draft', sortOrder = 0, services, images }: Props) {
  const story: [keyof CaseStudy, string, number][] = [
    ['summary', 'Summary (cards)', 3],
    ['overview', 'Overview', 5],
    ['challenge', 'The challenge', 5],
    ['initialSituation', 'Where they started', 5],
    ['strategicThinking', 'Strategic thinking', 7],
    ['execution', 'Execution', 7],
  ]
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Client name" name="clientName" defaultValue={c?.clientName} required maxLength={120} hint="Only with the client's written permission. Otherwise describe them, e.g. 'A Pune-based manufacturer'." />
          <Field label="Industry" name="industry" defaultValue={c?.industry} required maxLength={80} />
          <Field label="Slug" name="slug" defaultValue={c?.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} />
          <Field label="Year" name="year" defaultValue={c?.year} maxLength={12} />
        </div>
        {story.map(([key, label, rows]) => (
          <TextAreaField key={key} label={label} name={key} defaultValue={(c?.[key] as string) ?? ''} rows={rows} required />
        ))}
        <TextAreaField label="Deliverables · one per line" name="deliverables" defaultValue={c?.deliverables.join('\n')} rows={5} />
        <TextAreaField
          label="Outcomes · label | detail | verified"
          name="outcomes"
          defaultValue={c?.outcomes.map((o) => `${o.label} | ${o.detail} | ${o.verified ? 'yes' : 'no'}`).join('\n')}
          rows={5}
          hint="Write 'yes' only when Meronix and the client have confirmed the result. Unverified outcomes are labelled on the site."
        />
        <fieldset className="space-y-4 border border-line p-4">
          <legend className="label px-2 text-[0.65rem] text-fg-muted">Testimonial</legend>
          <TextAreaField label="Quote" name="testimonialQuote" defaultValue={c?.testimonial?.quote} rows={3} hint="Leave empty for none. Never paraphrase or invent a quote." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="testimonialName" defaultValue={c?.testimonial?.name} />
            <Field label="Role" name="testimonialRole" defaultValue={c?.testimonial?.role} />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" name="testimonialApproved" defaultChecked={c?.testimonial?.approved} className="h-4 w-4 accent-[var(--color-accent)]" />
            The client approved this quote for publication (it is hidden until ticked)
          </label>
        </fieldset>
        <TextAreaField label="Gallery · image path | alt text | caption" name="gallery" defaultValue={c?.gallery.map((g) => [g.src, g.alt, g.caption].filter(Boolean).join(' | ')).join('\n')} rows={4} hint="Paths from the Media library, e.g. /media/2026/12/abc-name.webp" />
        <TextAreaField label="Media links · video|link|document | https://… | title" name="media" defaultValue={c?.media.map((m) => `${m.kind} | ${m.url} | ${m.title}`).join('\n')} rows={3} />
      </div>
      <div className="space-y-5">
        <SelectFieldA label="Status" name="status" defaultValue={status}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </SelectFieldA>
        <label className="flex items-start gap-3 border border-amber-400/40 p-3 text-sm">
          <input type="checkbox" name="isDemo" defaultChecked={c?.isDemo ?? true} className="mt-1 h-4 w-4" />
          <span>
            Demo project
            <span className="block text-xs text-fg-subtle">Shown with a Demo label and hidden from search engines. Untick only for real, client-approved work.</span>
          </span>
        </label>
        <Field label="Order" name="sortOrder" type="number" min={0} max={999} defaultValue={sortOrder} />
        <fieldset>
          <legend className="label text-[0.65rem] text-fg-muted">Services involved</legend>
          <div className="mt-2 space-y-2">
            {services.map((s) => (
              <label key={s.slug} className="flex items-center gap-3 text-sm">
                <input type="checkbox" name="services" value={s.slug} defaultChecked={c?.services.includes(s.slug)} className="h-4 w-4" />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>
        <SelectFieldA label="Cover image" name="coverImage" defaultValue={c?.coverImage ?? ''}>
          <option value="">Generated cover</option>
          {images.map((m) => (
            <option key={m.url} value={m.url}>
              {m.name}
            </option>
          ))}
        </SelectFieldA>
        <Field label="Cover alt text" name="coverAlt" defaultValue={c?.coverAlt ?? ''} maxLength={300} />
        <Field label="Accent colour" name="accent" defaultValue={c?.accent ?? ''} placeholder="#ff5b1f" pattern="#[0-9a-fA-F]{6}" />
        <Field label="SEO title" name="seoTitle" defaultValue={c?.seo.title} required maxLength={70} />
        <TextAreaField label="SEO description" name="seoDescription" defaultValue={c?.seo.description} required rows={3} maxLength={170} />
      </div>
    </div>
  )
}
