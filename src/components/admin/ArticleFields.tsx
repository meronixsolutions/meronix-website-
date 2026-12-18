import { Field, SelectFieldA, TextAreaField } from './ui'

type Option = { id: string; name: string }
export type ArticleDefaults = {
  title?: string
  slug?: string
  excerpt?: string
  body?: string
  categoryId?: string
  authorId?: string
  tags?: string[]
  status?: string
  publishedAt?: string
  coverImage?: string | null
  coverAlt?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
}

/** Shared fields for creating and editing an article. Body is Markdown (no raw HTML is rendered). */
export function ArticleFields({ d = {}, categories, authors, images }: { d?: ArticleDefaults; categories: Option[]; authors: Option[]; images: { url: string; name: string }[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <Field label="Title" name="title" defaultValue={d.title} required maxLength={160} />
        <Field label="Slug" name="slug" defaultValue={d.slug} required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="Lowercase words joined by hyphens. Changing it changes the article's address." />
        <TextAreaField label="Excerpt" name="excerpt" defaultValue={d.excerpt} required rows={3} maxLength={320} hint="Shown on cards, in search results and in social previews." />
        <TextAreaField label="Body (Markdown)" name="body" defaultValue={d.body} required rows={24} className="font-mono" hint="Use ## for section headings; they become the table of contents. Raw HTML is not rendered." />
      </div>
      <div className="space-y-5">
        <SelectFieldA label="Status" name="status" defaultValue={d.status ?? 'draft'}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </SelectFieldA>
        <Field label="Publish date (Pune time)" name="publishedAt" type="datetime-local" defaultValue={d.publishedAt} hint="A future date schedules the article. Empty + Published = now." />
        <SelectFieldA label="Category" name="categoryId" defaultValue={d.categoryId ?? ''} required>
          <option value="" disabled>
            Choose…
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectFieldA>
        <SelectFieldA label="Author" name="authorId" defaultValue={d.authorId ?? authors[0]?.id ?? ''} required>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </SelectFieldA>
        <Field label="Tags" name="tags" defaultValue={d.tags?.join(', ')} hint="Comma separated, up to 10." />
        <SelectFieldA label="Cover image" name="coverImage" defaultValue={d.coverImage ?? ''}>
          <option value="">Generated cover</option>
          {images.map((m) => (
            <option key={m.url} value={m.url}>
              {m.name}
            </option>
          ))}
        </SelectFieldA>
        <Field label="Cover alt text" name="coverAlt" defaultValue={d.coverAlt ?? ''} maxLength={300} />
        <Field label="SEO title" name="seoTitle" defaultValue={d.seoTitle ?? ''} maxLength={70} hint="Optional. Defaults to the title." />
        <TextAreaField label="SEO description" name="seoDescription" defaultValue={d.seoDescription ?? ''} rows={3} maxLength={170} hint="Optional. Defaults to the excerpt." />
      </div>
    </div>
  )
}
