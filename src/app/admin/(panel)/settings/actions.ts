'use server'

import type { ActionState } from '@/components/admin/ActionForm'
import { siteSettingsSchema } from '@/lib/content/schemas'
import { adminAction, bool, lines, refreshSite, str } from '@/server/admin/action'
import { audit } from '@/server/auth/session'
import { siteSettings } from '@/server/db/schema'

export async function saveSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  return adminAction('owner', async ({ db, user }) => {
    const value = siteSettingsSchema.parse({
      contactEmail: str(form, 'contactEmail'),
      contactPhone: str(form, 'contactPhone'),
      whatsappNumber: str(form, 'whatsappNumber'),
      responseTimeNote: str(form, 'responseTimeNote'),
      officeNote: str(form, 'officeNote'),
      social: {
        linkedin: str(form, 'social.linkedin'),
        instagram: str(form, 'social.instagram'),
        x: str(form, 'social.x'),
        facebook: str(form, 'social.facebook'),
        youtube: str(form, 'social.youtube'),
      },
      showDemoWork: bool(form, 'showDemoWork'),
      showPlaceholders: bool(form, 'showPlaceholders'),
      assistantEnabled: bool(form, 'assistantEnabled'),
      announcement: { enabled: bool(form, 'announcement.enabled'), text: str(form, 'announcement.text'), href: str(form, 'announcement.href') },
      primaryNav: lines(form, 'primaryNav').map((l) => {
        const [label = '', href = '', visible = 'yes'] = l.split('|').map((p) => p.trim())
        return { label, href, visible: !/^(no|hidden|false)$/i.test(visible) }
      }),
      seo: { defaultTitle: str(form, 'seo.defaultTitle'), defaultDescription: str(form, 'seo.defaultDescription') },
    })
    await db
      .insert(siteSettings)
      .values({ key: 'site', value, updatedBy: user.id })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedBy: user.id, updatedAt: new Date() } })
    await audit(user.id, 'update', 'settings', 'site')
    refreshSite()
    return { ok: 'Settings saved. The public site has been refreshed.' }
  })
}
