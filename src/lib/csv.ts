/**
 * RFC 4180 CSV with a UTF-8 BOM so Excel opens non-English names correctly.
 * Cells that start with = + - @ (or tab/CR) are prefixed with an apostrophe so
 * that a spreadsheet never evaluates text a visitor typed as a formula.
 */
type Cell = string | number | boolean | null | undefined

export function csvCell(v: Cell): string {
  if (v === null || v === undefined) return ''
  let s = String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(head: string[], rows: Cell[][]): string {
  return '\uFEFF' + [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}
