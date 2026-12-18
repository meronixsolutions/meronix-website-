import type { SiteSettings } from './schemas'
import { primaryNav } from '@/lib/site'

/**
 * Defaults used until Meronix saves settings in Admin → Settings.
 * Unknown facts are left empty so that they render as visible placeholders
 * rather than invented values.
 */
export const defaultSettings: SiteSettings = {
  contactEmail: '',
  contactPhone: '',
  whatsappNumber: '',
  responseTimeNote: '',
  officeNote: '',
  social: { linkedin: '', instagram: '', x: '', facebook: '', youtube: '' },
  showDemoWork: true,
  showPlaceholders: true,
  assistantEnabled: true,
  announcement: { enabled: false, text: '', href: '' },
  primaryNav: primaryNav.map((n) => ({ label: n.label, href: n.href, visible: true })),
  seo: {
    defaultTitle: 'Meronix Solutions | Growth Marketing & Strategy Consultancy, Pune',
    defaultDescription:
      'Growth marketing and business strategy consultancy in Pune, India. We think like consultants, do the work ourselves and stay accountable for results.',
  },
}
