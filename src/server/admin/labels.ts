import { typeLabels } from '@/server/services/inquiries'

export const inquiryStatuses = ['new', 'in_review', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'archived', 'spam'] as const
export type InquiryStatus = (typeof inquiryStatuses)[number]
export const inquiryTypes = ['contact', 'consultation', 'project', 'assessment', 'assistant'] as const

export const statusLabel = (s: string) => s.replace('_', ' ')
export const inquiryTypeLabel = (t: string) => (typeLabels as Record<string, string>)[t] ?? (t === 'assistant' ? 'Assistant hand-off' : t)
