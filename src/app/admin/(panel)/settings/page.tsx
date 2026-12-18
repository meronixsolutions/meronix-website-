import { ActionForm } from '@/components/admin/ActionForm'
import { AdminHeader, Card, Field, TextAreaField } from '@/components/admin/ui'
import { requireAdmin } from '@/server/auth/session'
import { getSiteSettings } from '@/server/repositories/content'
import { saveSettings } from './actions'

export const metadata = { title: 'Settings' }

function Toggle({ name, label, hint, checked }: { name: string; label: string; hint: string; checked: boolean }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-1 h-4 w-4" />
      <span>
        {label}
        <span className="block text-xs text-fg-subtle">{hint}</span>
      </span>
    </label>
  )
}

export default async function SettingsPage() {
  await requireAdmin('owner')
  const s = await getSiteSettings()
  return (
    <div className="space-y-8">
      <AdminHeader title="Site settings" description="Contact details, visibility switches, navigation and search defaults. Leave a contact field empty to show a labelled placeholder (or nothing, once placeholders are off)." />
      <ActionForm action={saveSettings} submitLabel="Save settings" className="space-y-6">
        <Card title="Contact">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Public email" name="contactEmail" type="email" defaultValue={s.contactEmail} />
            <Field label="Phone (international format)" name="contactPhone" defaultValue={s.contactPhone} placeholder="+91 …" />
            <Field label="WhatsApp number" name="whatsappNumber" defaultValue={s.whatsappNumber} placeholder="+91 …" />
            <Field label="Response time note" name="responseTimeNote" defaultValue={s.responseTimeNote} hint="Only promise what the team can keep, e.g. 'Within one working day (IST)'." maxLength={200} />
            <Field label="Office note" name="officeNote" defaultValue={s.officeNote} hint="Shown under the Pune address, e.g. 'Meetings by appointment'." maxLength={200} />
          </div>
        </Card>
        <Card title="Social profiles">
          <div className="grid gap-5 md:grid-cols-2">
            {(['linkedin', 'instagram', 'x', 'facebook', 'youtube'] as const).map((k) => (
              <Field key={k} label={k === 'x' ? 'X' : k[0]!.toUpperCase() + k.slice(1)} name={`social.${k}`} type="url" defaultValue={s.social[k]} placeholder="https://" />
            ))}
          </div>
        </Card>
        <Card title="Visibility">
          <div className="space-y-4">
            <Toggle name="showPlaceholders" label="Show placeholders" hint="Labelled boxes where facts are still missing (contact details, legal entity). Turn off before launch." checked={s.showPlaceholders} />
            <Toggle name="showDemoWork" label="Show demo case studies" hint="Demo projects are always labelled. Hide them once real, approved work is published." checked={s.showDemoWork} />
            <Toggle name="assistantEnabled" label="Enable the site assistant" hint="Runs on Claude when ANTHROPIC_API_KEY is set; otherwise in labelled guided mode." checked={s.assistantEnabled} />
          </div>
        </Card>
        <Card title="Announcement bar">
          <div className="space-y-4">
            <Toggle name="announcement.enabled" label="Show the announcement bar" hint="A single line above the header on every page." checked={s.announcement.enabled} />
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Text" name="announcement.text" defaultValue={s.announcement.text} maxLength={160} />
              <Field label="Link (optional)" name="announcement.href" defaultValue={s.announcement.href} placeholder="/insights/…" maxLength={200} />
            </div>
          </div>
        </Card>
        <Card title="Main navigation">
          <TextAreaField label="One item per line · label | /path | yes or no" name="primaryNav" rows={8} defaultValue={s.primaryNav.map((n) => `${n.label} | ${n.href} | ${n.visible ? 'yes' : 'no'}`).join('\n')} hint="Order here is the order in the header. 'no' hides an item without deleting it." />
        </Card>
        <Card title="Search defaults">
          <div className="space-y-5">
            <Field label="Default title" name="seo.defaultTitle" defaultValue={s.seo.defaultTitle} required maxLength={70} />
            <TextAreaField label="Default description" name="seo.defaultDescription" defaultValue={s.seo.defaultDescription} required rows={3} maxLength={170} />
          </div>
        </Card>
      </ActionForm>
    </div>
  )
}
