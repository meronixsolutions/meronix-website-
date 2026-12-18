import { ActionForm } from '@/components/admin/ActionForm'
import { AdminHeader, Card, Field } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { changePassword } from './actions'

export const metadata = { title: 'Account' }

export default async function AccountPage() {
  const user = await requireAdmin()
  return (
    <div className="max-w-xl space-y-8">
      <AdminHeader title="Your account" description={`${user.name} · ${user.email} · ${user.role}`} />
      <Card title="Change password">
        <ActionForm action={changePassword} submitLabel="Change password" resetOnSuccess>
          <div className="space-y-5">
            <Field label="Current password" name="current" type="password" autoComplete="current-password" required />
            <Field label="New password" name="next" type="password" autoComplete="new-password" required minLength={12} hint="At least 12 characters. A long passphrase is best." />
            <Field label="Repeat new password" name="confirm" type="password" autoComplete="new-password" required minLength={12} />
          </div>
        </ActionForm>
      </Card>
    </div>
  )
}
