import { desc, eq } from 'drizzle-orm'
import { AdminHeader, NoDatabase, Table, dateTime } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { adminUsers, auditLog } from '@/server/db/schema'

export const metadata = { title: 'Audit log' }

export default async function AuditPage() {
  await requireAdmin('owner')
  const db = getDb()
  if (!db) return <NoDatabase />
  const rows = await db
    .select({ id: auditLog.id, action: auditLog.action, entity: auditLog.entity, entityId: auditLog.entityId, meta: auditLog.meta, createdAt: auditLog.createdAt, actor: adminUsers.name })
    .from(auditLog)
    .leftJoin(adminUsers, eq(adminUsers.id, auditLog.actorId))
    .orderBy(desc(auditLog.createdAt))
    .limit(300)
  return (
    <div className="space-y-8">
      <AdminHeader title="Audit log" description="Sign-ins, exports and every change made in the admin, newest first (last 300)." />
      <Table head={['When', 'Who', 'Action', 'What', 'Details']} empty={rows.length === 0}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-4 py-3 whitespace-nowrap text-fg-muted">{dateTime(r.createdAt)}</td>
            <td className="px-4 py-3">{r.actor ?? 'System or removed user'}</td>
            <td className="px-4 py-3 font-mono text-xs">{r.action}</td>
            <td className="px-4 py-3 font-mono text-xs text-fg-muted">
              {r.entity}
              {r.entityId && <span className="block text-fg-subtle">{r.entityId}</span>}
            </td>
            <td className="px-4 py-3 font-mono text-[0.65rem] text-fg-subtle">{r.meta ? JSON.stringify(r.meta) : ''}</td>
          </tr>
        ))}
      </Table>
    </div>
  )
}
