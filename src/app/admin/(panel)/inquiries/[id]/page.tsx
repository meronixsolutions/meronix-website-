import { asc, desc, eq } from 'drizzle-orm'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/admin/ActionForm'
import { AdminHeader, Badge, Card, NoDatabase, SelectFieldA, TextAreaField, dateTime } from '@/components/admin/ui'
import { inquiryStatuses, inquiryTypeLabel, statusLabel } from '@/server/admin/labels'
import { can, requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { adminUsers, inquiries, inquiryNotes } from '@/server/db/schema'
import { addNote, deleteInquiry, updateInquiry } from '../actions'

export const metadata = { title: 'Inquiry' }

export default async function InquiryPage(props: PageProps<'/admin/inquiries/[id]'>) {
  const user = await requireAdmin()
  const { id } = await props.params
  const db = getDb()
  if (!db) return <NoDatabase />
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const inquiry = await db.query.inquiries.findFirst({ where: eq(inquiries.id, id) })
  if (!inquiry) notFound()
  const [notes, team] = await Promise.all([
    db
      .select({ id: inquiryNotes.id, body: inquiryNotes.body, createdAt: inquiryNotes.createdAt, author: adminUsers.name })
      .from(inquiryNotes)
      .leftJoin(adminUsers, eq(adminUsers.id, inquiryNotes.authorId))
      .where(eq(inquiryNotes.inquiryId, id))
      .orderBy(desc(inquiryNotes.createdAt)),
    db.select({ id: adminUsers.id, name: adminUsers.name }).from(adminUsers).where(eq(adminUsers.isActive, true)).orderBy(asc(adminUsers.name)),
  ])
  const editor = can(user, 'editor')
  const p = inquiry.payload
  const details: [string, string | null | undefined][] = [
    ['Email', inquiry.email],
    ['Phone', inquiry.phone],
    ['Company', inquiry.company],
    ['Website', inquiry.website],
    ['Country', inquiry.country],
    ['Visitor time zone', inquiry.timeZone],
    ['Services of interest', inquiry.serviceInterests.join(', ')],
    ['Budget', inquiry.budgetRange],
    ['Timeline', inquiry.timeline],
    ['Preferred time', p.preferredTime ? `${p.preferredTime.localTime} (${p.preferredTime.timeZone}) = ${p.preferredTime.istTime} in Pune` : null],
    ['Marketing opt-in', inquiry.marketingOptIn ? 'Yes' : 'No'],
    ['Sent from', inquiry.sourcePath],
    ['Referrer', inquiry.referrerHost],
    ['Campaign', inquiry.utm ? Object.entries(inquiry.utm).map(([k, v]) => `${k}=${v}`).join(' ') : null],
  ]

  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/admin/inquiries" className="text-fg-muted hover:text-fg">
          ← All inquiries
        </Link>
      </p>
      <AdminHeader
        title={inquiry.name}
        description={
          <>
            <span className="font-mono">{inquiry.reference}</span> · {inquiryTypeLabel(inquiry.type)} · received {dateTime(inquiry.createdAt)}
          </>
        }
        actions={<Badge tone={inquiry.status === 'new' ? 'accent' : 'neutral'}>{statusLabel(inquiry.status)}</Badge>}
      />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card title="Details">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[11rem_1fr]">
              {details
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-fg-subtle">{k}</dt>
                    <dd className="break-words">{k === 'Email' ? <a href={`mailto:${v}`}>{v}</a> : v}</dd>
                  </div>
                ))}
            </dl>
          </Card>
          {(inquiry.challenge || inquiry.message) && (
            <Card title="In their words">
              {inquiry.challenge && <p className="mb-4 text-sm text-fg-muted">Challenge: {inquiry.challenge}</p>}
              {inquiry.message && <p className="text-base leading-relaxed whitespace-pre-wrap">{inquiry.message}</p>}
            </Card>
          )}
          {p.brief && (
            <Card title="Project brief">
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap text-fg-muted">{JSON.stringify(p.brief, null, 2)}</pre>
            </Card>
          )}
          {p.assessment && (
            <Card title="Growth assessment">
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap text-fg-muted">{JSON.stringify(p.assessment, null, 2)}</pre>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {editor && (
            <Card title="Pipeline">
              <ActionForm action={updateInquiry.bind(null, inquiry.id)} submitLabel="Update">
                <div className="space-y-4">
                  <SelectFieldA label="Status" name="status" defaultValue={inquiry.status}>
                    {inquiryStatuses.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </SelectFieldA>
                  <SelectFieldA label="Owner" name="assignedTo" defaultValue={inquiry.assignedTo ?? ''}>
                    <option value="">Unassigned</option>
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </SelectFieldA>
                </div>
              </ActionForm>
            </Card>
          )}
          <Card title="Notes">
            {editor && (
              <ActionForm action={addNote.bind(null, inquiry.id)} submitLabel="Add note" className="mb-6" resetOnSuccess>
                <TextAreaField label="New note" name="body" rows={3} maxLength={4000} required />
              </ActionForm>
            )}
            {notes.length === 0 ? (
              <p className="text-sm text-fg-muted">No notes yet.</p>
            ) : (
              <ol className="space-y-4">
                {notes.map((n) => (
                  <li key={n.id} className="border-l border-line-strong pl-4 text-sm">
                    <p className="whitespace-pre-wrap">{n.body}</p>
                    <p className="mt-1 text-xs text-fg-subtle">
                      {n.author ?? 'Former user'} · {dateTime(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          {can(user, 'owner') && (
            <Card title="Delete">
              <p className="text-sm text-fg-muted">Removes this inquiry and its notes for good, for example after a deletion request under privacy law.</p>
              <ActionForm action={deleteInquiry.bind(null, inquiry.id)} submitLabel="Delete inquiry" danger confirm={`Delete ${inquiry.reference} permanently? This cannot be undone.`} />
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
