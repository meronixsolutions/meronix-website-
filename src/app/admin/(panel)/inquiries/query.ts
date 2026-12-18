import 'server-only'
import { and, eq, ilike, ne, or, type SQL } from 'drizzle-orm'
import { inquiries } from '@/server/db/schema'
import { inquiryStatuses, inquiryTypes } from '@/server/admin/labels'

export type InquiryFilters = { status?: string; type?: string; q?: string }

/** Builds the WHERE clause shared by the list and the CSV export. Spam is hidden unless asked for. */
export function inquiryWhere({ status, type, q }: InquiryFilters): SQL | undefined {
  const parts: (SQL | undefined)[] = []
  if (status && (inquiryStatuses as readonly string[]).includes(status)) parts.push(eq(inquiries.status, status as (typeof inquiryStatuses)[number]))
  else parts.push(ne(inquiries.status, 'spam'))
  if (type && (inquiryTypes as readonly string[]).includes(type)) parts.push(eq(inquiries.type, type as (typeof inquiryTypes)[number]))
  const term = q?.trim().slice(0, 100)
  if (term) {
    const like = `%${term.replace(/[%_\\]/g, (c) => '\\' + c)}%`
    parts.push(or(ilike(inquiries.name, like), ilike(inquiries.email, like), ilike(inquiries.company, like), ilike(inquiries.reference, like)))
  }
  return and(...parts)
}

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
