import { asc } from 'drizzle-orm'
import { ActionForm } from '@/components/admin/ActionForm'
import { AdminHeader, Badge, Card, Field, NoDatabase, SelectFieldA, dateTime } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { getDb } from '@/server/db/client'
import { adminUsers } from '@/server/db/schema'
import { createUser, resetPassword, updateUser } from './actions'

export const metadata = { title: 'Users' }

const roleHelp = 'Owner: everything, including settings and users. Editor: content and inquiries. Viewer: read only.'

export default async function UsersPage() {
  const me = await requireAdmin('owner')
  const db = getDb()
  if (!db) return <NoDatabase />
  const users = await db.select().from(adminUsers).orderBy(asc(adminUsers.name))
  return (
    <div className="space-y-8">
      <AdminHeader title="Users" description={roleHelp} />
      <Card title="Add a team member">
        <ActionForm action={createUser} submitLabel="Create account" resetOnSuccess>
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Name" name="name" required maxLength={120} />
            <Field label="Email" name="email" type="email" required />
            <SelectFieldA label="Role" name="role" defaultValue="editor">
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </SelectFieldA>
          </div>
        </ActionForm>
      </Card>
      <ul className="space-y-4">
        {users.map((u) => (
          <li key={u.id}>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-base">
                    {u.name} {u.id === me.id && <span className="text-fg-subtle">(you)</span>}
                  </p>
                  <p className="text-sm text-fg-muted">{u.email}</p>
                  <p className="mt-1 text-xs text-fg-subtle">Last sign-in: {dateTime(u.lastLoginAt)}</p>
                </div>
                <div className="flex gap-2">
                  <Badge tone={u.role === 'owner' ? 'accent' : 'neutral'}>{u.role}</Badge>
                  {!u.isActive && <Badge tone="warn">deactivated</Badge>}
                  {u.lockedUntil && u.lockedUntil > new Date() && <Badge tone="warn">locked</Badge>}
                </div>
              </div>
              {u.id !== me.id && (
                <div className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-[1fr_auto]">
                  <ActionForm action={updateUser.bind(null, u.id)} submitLabel="Update">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <SelectFieldA label="Role" name="role" id={`role-${u.id}`} defaultValue={u.role}>
                        <option value="viewer">Viewer</option>
                        <option value="editor">Editor</option>
                        <option value="owner">Owner</option>
                      </SelectFieldA>
                      <SelectFieldA label="Access" name="isActive" id={`active-${u.id}`} defaultValue={u.isActive ? 'active' : 'inactive'}>
                        <option value="active">Active</option>
                        <option value="inactive">Deactivated</option>
                      </SelectFieldA>
                    </div>
                  </ActionForm>
                  <ActionForm action={resetPassword.bind(null, u.id)} submitLabel="Reset password" danger confirm={`Reset ${u.name}'s password and sign them out everywhere?`} />
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
