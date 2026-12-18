/**
 * The admin team works in Pune, so date-time inputs are read and shown in
 * India Standard Time (UTC+05:30, no daylight saving).
 */
const IST_OFFSET_MS = 330 * 60 * 1000

/** `2026-12-18T09:30` (IST) → Date. Returns null for an empty or invalid value. */
export function fromIstInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null
  const d = new Date(`${value}:00+05:30`)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Date → `2026-12-18T09:30` in IST, for a datetime-local input. */
export function toIstInput(date: Date | null | undefined): string {
  if (!date) return ''
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 16)
}
