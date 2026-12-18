import { count, desc } from 'drizzle-orm'
import Link from 'next/link'
import { AdminHeader, Badge, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { inquiryStatuses, inquiryTypeLabel, inquiryTypes, statusLabel } from '@/server/admin/labels'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { inquiries } from '@/server/db/schema'
import { inquiryWhere, one } from './query'

export const metadata = { title: 'Inquiries' }
const PAGE_SIZE = 25

export default async function InquiriesPage(props: PageProps<'/admin/inquiries'>) {
  await requireAdmin()
  const db = getDb()
  if (!db) return <NoDatabase />
  const sp = await props.searchParams
  const filters = { status: one(sp.status), type: one(sp.type), q: one(sp.q) }
  const page = Math.max(1, Number(one(sp.page)) || 1)
  const where = inquiryWhere(filters)
  const [rows, totals] = await Promise.all([
    db.select().from(inquiries).where(where).orderBy(desc(inquiries.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(inquiries).where(where),
  ])
  const n = totals[0]?.n ?? 0
  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE))
  const qs = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams(Object.entries({ ...filters, ...extra }).filter(([, v]) => v !== undefined && v !== '') as [string, string][])
    return `?${p.toString()}`
  }

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Inquiries"
        description="Every contact request, consultation request, project brief and shared assessment, in one pipeline."
        actions={
          <a href={`/admin/inquiries/export${qs({})}`} className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm hover:bg-white/5">
            Export CSV
          </a>
        }
      />
      <form className="flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="q" className="label text-[0.65rem] text-fg-muted">
            Search
          </label>
          <input id="q" name="q" defaultValue={filters.q} placeholder="Name, email, company, reference" className="field-input w-72 text-base" />
        </div>
        <div>
          <label htmlFor="status" className="label text-[0.65rem] text-fg-muted">
            Status
          </label>
          <select id="status" name="status" defaultValue={filters.status ?? ''} className="field-input text-base">
            <option value="">All except spam</option>
            {inquiryStatuses.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="type" className="label text-[0.65rem] text-fg-muted">
            Type
          </label>
          <select id="type" name="type" defaultValue={filters.type ?? ''} className="field-input text-base">
            <option value="">All types</option>
            {inquiryTypes.map((t) => (
              <option key={t} value={t}>
                {inquiryTypeLabel(t)}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="h-10 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg">
          Filter
        </button>
        <p className="ml-auto text-sm text-fg-muted" aria-live="polite">
          {n} {n === 1 ? 'inquiry' : 'inquiries'}
        </p>
      </form>

      <Table head={['Received', 'Reference', 'Who', 'Type', 'Services', 'Status']} empty={rows.length === 0}>
        {rows.map((i) => (
          <tr key={i.id} className="hover:bg-white/[0.02]">
            <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(i.createdAt)}</td>
            <td className="px-4 py-3 font-mono text-xs">
              <Link href={`/admin/inquiries/${i.id}`} className="underline underline-offset-4">
                {i.reference}
              </Link>
            </td>
            <td className="px-4 py-3">
              {i.name}
              <span className="block text-xs text-fg-subtle">{[i.company, i.country].filter(Boolean).join(' · ')}</span>
            </td>
            <td className="px-4 py-3 text-fg-muted">{inquiryTypeLabel(i.type)}</td>
            <td className="px-4 py-3 text-xs text-fg-muted">{i.serviceInterests.join(', ') || '–'}</td>
            <td className="px-4 py-3">
              <Badge tone={i.status === 'new' ? 'accent' : i.status === 'won' ? 'good' : i.status === 'spam' ? 'warn' : 'neutral'}>{statusLabel(i.status)}</Badge>
            </td>
          </tr>
        ))}
      </Table>

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-4 text-sm">
          {page > 1 && <Link href={qs({ page: page - 1 })}>← Newer</Link>}
          <span className="text-fg-muted">
            Page {page} of {pages}
          </span>
          {page < pages && <Link href={qs({ page: page + 1 })}>Older →</Link>}
        </nav>
      )}
    </div>
  )
}
