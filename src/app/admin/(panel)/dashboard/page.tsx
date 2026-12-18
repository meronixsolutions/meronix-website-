import { and, count, desc, eq, gte, ne, sql } from 'drizzle-orm'
import Link from 'next/link'
import { AdminHeader, Badge, Card, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { env } from '@/lib/env'
import { siteUrl } from '@/lib/site'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { analyticsEvents, articles, caseStudies, inquiries, newsletterSubscribers } from '@/server/db/schema'
import { getSiteSettings } from '@/server/repositories/content'
import { inquiryTypeLabel } from '@/server/admin/labels'

export const metadata = { title: 'Dashboard' }

/** Server components render once per request, so reading the clock here is safe. */
function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 3600 * 1000)
}

export default async function Dashboard(props: PageProps<'/admin/dashboard'>) {
  const user = await requireAdmin()
  const { denied } = await props.searchParams
  const db = getDb()
  if (!db) return <NoDatabase />

  const since = daysAgo(30)
  const [openRows, recentRows, subRows, publishedRows, workRows, recent, topPages, settings] = await Promise.all([
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, 'new')),
    db
      .select({ n: count() })
      .from(inquiries)
      .where(and(gte(inquiries.createdAt, since), ne(inquiries.status, 'spam'))),
    db.select({ n: count() }).from(newsletterSubscribers).where(eq(newsletterSubscribers.status, 'confirmed')),
    db.select({ n: count() }).from(articles).where(eq(articles.status, 'published')),
    db
      .select({ n: count(), demo: sql<number>`count(*) filter (where ${caseStudies.isDemo})`.mapWith(Number) })
      .from(caseStudies)
      .where(eq(caseStudies.status, 'published')),
    db.query.inquiries.findMany({ where: ne(inquiries.status, 'spam'), orderBy: desc(inquiries.createdAt), limit: 8 }),
    db
      .select({ path: analyticsEvents.path, views: count() })
      .from(analyticsEvents)
      .where(and(eq(analyticsEvents.name, 'page_view'), gte(analyticsEvents.createdAt, since)))
      .groupBy(analyticsEvents.path)
      .orderBy(desc(count()))
      .limit(8),
    getSiteSettings(),
  ])

  const n = (rows: { n: number }[]) => rows[0]?.n ?? 0
  const demoCount = workRows[0]?.demo ?? 0
  const e = env()
  const readiness: { label: string; ok: boolean; note: string; optional?: boolean }[] = [
    { label: 'Database connected', ok: true, note: 'Inquiries, content and the admin are stored in Postgres.' },
    { label: 'AUTH_SECRET set', ok: Boolean(e.AUTH_SECRET && e.AUTH_SECRET.length >= 32), note: 'At least 32 random characters. Used to hash IP addresses.' },
    { label: 'Email delivery', ok: Boolean(e.RESEND_API_KEY && e.EMAIL_FROM), note: 'RESEND_API_KEY and EMAIL_FROM, on a verified sending domain.' },
    { label: 'Inquiry notifications', ok: Boolean(e.INQUIRY_NOTIFICATION_EMAIL), note: 'INQUIRY_NOTIFICATION_EMAIL receives every new lead.' },
    { label: 'Public contact email', ok: Boolean(settings.contactEmail), note: 'Settings → Contact. Shown on the Contact page and footer.' },
    { label: 'Placeholders hidden', ok: !settings.showPlaceholders, note: 'Turn off once the legal pages and contact details are final.' },
    { label: 'Demo work hidden', ok: !settings.showDemoWork, note: 'Hide demo case studies once real, approved work is published.' },
    { label: 'HTTPS site URL', ok: siteUrl.startsWith('https://'), note: `NEXT_PUBLIC_SITE_URL is ${siteUrl}` },
    { label: 'Spam challenge', ok: Boolean(e.TURNSTILE_SECRET_KEY), note: 'Optional Cloudflare Turnstile. Honeypot and rate limits run either way.', optional: true },
    { label: 'AI assistant', ok: e.AI_PROVIDER === 'anthropic' && Boolean(e.ANTHROPIC_API_KEY), note: 'Optional. Without it the assistant runs in labelled guided mode.', optional: true },
  ]
  const required = readiness.filter((r) => !r.optional)
  const ready = required.filter((r) => r.ok).length

  const stats = [
    { label: 'New inquiries', value: n(openRows), href: '/admin/inquiries?status=new' },
    { label: 'Inquiries, last 30 days', value: n(recentRows), href: '/admin/inquiries' },
    { label: 'Confirmed subscribers', value: n(subRows), href: '/admin/subscribers' },
    { label: 'Published articles', value: n(publishedRows), href: '/admin/articles' },
    { label: 'Published case studies', value: n(workRows), href: '/admin/case-studies', note: demoCount ? `${demoCount} marked demo` : undefined },
  ]

  return (
    <div className="space-y-10">
      <AdminHeader title={`Hello, ${user.name.split(' ')[0]}`} description="What needs attention, and how close the site is to launch." />
      {denied && (
        <p role="alert" className="border border-amber-400/50 bg-amber-400/10 p-3 text-sm">
          Your role does not have access to that page.
        </p>
      )}

      <ul className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-5">
        {stats.map((s) => (
          <li key={s.label} className="bg-canvas">
            <Link href={s.href} className="block p-5 hover:bg-canvas-raised">
              <span className="block font-display text-4xl tabular-nums">{s.value}</span>
              <span className="mt-1 block text-xs text-fg-muted">{s.label}</span>
              {s.note && <span className="mt-1 block font-mono text-[0.65rem] text-fg-subtle">{s.note}</span>}
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Latest inquiries">
          <Table head={['Received', 'Who', 'Type', 'Status']} empty={recent.length === 0}>
            {recent.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(i.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/inquiries/${i.id}`} className="underline-offset-4 hover:underline">
                    {i.name}
                  </Link>
                  {i.company && <span className="text-fg-subtle"> · {i.company}</span>}
                </td>
                <td className="px-4 py-3 text-fg-muted">{inquiryTypeLabel(i.type)}</td>
                <td className="px-4 py-3">
                  <Badge tone={i.status === 'new' ? 'accent' : 'neutral'}>{i.status.replace('_', ' ')}</Badge>
                </td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title={`Launch readiness · ${ready} of ${required.length}`}>
          <ul className="space-y-3">
            {readiness.map((r) => (
              <li key={r.label} className="flex gap-3 text-sm">
                <span aria-hidden className={r.ok ? 'text-emerald-300' : r.optional ? 'text-fg-subtle' : 'text-amber-300'}>
                  {r.ok ? '●' : '○'}
                </span>
                <span>
                  <span className="text-fg">{r.label}</span>
                  <span className="sr-only">{r.ok ? ': done' : r.optional ? ': optional, not set' : ': to do'}</span>
                  <span className="block text-xs text-fg-subtle">{r.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Most viewed pages · last 30 days">
        {topPages.length === 0 ? (
          <p className="text-sm text-fg-muted">No page views recorded yet. Visitors who send Do Not Track or Global Privacy Control are never counted.</p>
        ) : (
          <ol className="space-y-2">
            {topPages.map((p) => (
              <li key={p.path} className="flex justify-between gap-4 border-b border-line pb-2 text-sm">
                <span className="truncate font-mono text-xs">{p.path}</span>
                <span className="tabular-nums text-fg-muted">{p.views}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  )
}
