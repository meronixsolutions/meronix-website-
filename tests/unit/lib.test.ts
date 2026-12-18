import { describe, expect, it } from 'vitest'
import { csvCell, toCsv } from '@/lib/csv'
import { parseFrontMatter } from '@/lib/content/frontmatter'
import { convertWallTime, guessRegion } from '@/lib/region/regions'
import { clamp, escapeHtml, formatBytes, readingTime, slugify, truncate } from '@/lib/utils'
import { inquiryRequest } from '@/lib/validation/inquiry'
import { fromIstInput, toIstInput } from '@/server/admin/time'

describe('utils', () => {
  it('slugifies headings for anchors', () => {
    expect(slugify('Why “brand” isn’t a logo!')).toMatch(/^[a-z0-9-]+$/)
    expect(slugify('  Paid Ads & ROI  ')).toBe('paid-ads-roi')
  })
  it('estimates reading time with a one-minute floor', () => {
    expect(readingTime('word')).toBe(1)
    expect(readingTime(Array(660).fill('word').join(' '))).toBe(3)
  })
  it('escapes HTML, truncates, clamps and formats bytes', () => {
    expect(escapeHtml('<a href="x">&</a>')).not.toContain('<')
    expect(truncate('abcdefghij', 5).length).toBeLessThanOrEqual(5)
    expect(clamp(12, 0, 10)).toBe(10)
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.0 MB')
  })
})

describe('regions and time zones', () => {
  it('never assumes India for unknown visitors', () => {
    expect(guessRegion(undefined)).toBe('INTL')
    expect(guessRegion('Asia/Tokyo')).toBe('INTL')
    expect(guessRegion('Asia/Kolkata')).toBe('IN')
    expect(guessRegion('Europe/London')).toBe('UK')
    expect(guessRegion('Europe/Berlin')).toBe('EU')
    expect(guessRegion('America/New_York')).toBe('US')
  })
  it('converts a London morning to Pune time across daylight saving', () => {
    expect(convertWallTime('2026-01-15', '10:00', 'Europe/London', 'Asia/Kolkata')).toMatchObject({ date: '2026-01-15', time: '15:30' })
    expect(convertWallTime('2026-07-15', '10:00', 'Europe/London', 'Asia/Kolkata')).toMatchObject({ time: '14:30' })
  })
  it('crosses the date line when needed', () => {
    expect(convertWallTime('2026-12-21', '20:00', 'America/Los_Angeles', 'Asia/Kolkata')).toMatchObject({ date: '2026-12-22', time: '09:30' })
  })
  it('rejects malformed input', () => {
    expect(convertWallTime('21/12/2026', '10:00', 'UTC', 'Asia/Kolkata')).toBeNull()
  })
  it('round-trips admin IST date-time inputs', () => {
    const d = fromIstInput('2026-12-18T09:30')!
    expect(d.toISOString()).toBe('2026-12-18T04:00:00.000Z')
    expect(toIstInput(d)).toBe('2026-12-18T09:30')
    expect(fromIstInput('nonsense')).toBeNull()
  })
})

describe('front matter', () => {
  it('parses strings, quotes and arrays', () => {
    const { data, body } = parseFrontMatter('---\ntitle: "Hello: world"\ntags: [a, b]\n---\n# Body')
    expect(data.title).toBe('Hello: world')
    expect(data.tags).toEqual(['a', 'b'])
    expect(body.trim()).toBe('# Body')
  })
  it('returns the whole source when there is no front matter', () => {
    expect(parseFrontMatter('plain').body).toBe('plain')
  })
})

describe('CSV export', () => {
  it('quotes separators and neutralises spreadsheet formulas', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(csvCell('+44 20')).toBe("'+44 20")
    expect(csvCell(null)).toBe('')
    expect(toCsv(['a'], [[1]])).toBe('\uFEFFa\r\n1\r\n')
  })
})

describe('inquiry validation', () => {
  const base = { type: 'contact', name: 'Asha Rao', email: ' ASHA@Example.COM ', consent: true, message: 'We need help with our positioning.', elapsedMs: 9000 }
  it('accepts a valid message and normalises the email', () => {
    const r = inquiryRequest.safeParse(base)
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.email).toBe('asha@example.com')
  })
  it('requires consent and a real email', () => {
    expect(inquiryRequest.safeParse({ ...base, consent: false }).success).toBe(false)
    expect(inquiryRequest.safeParse({ ...base, email: 'nope' }).success).toBe(false)
  })
  it('rejects unknown inquiry types', () => {
    expect(inquiryRequest.safeParse({ ...base, type: 'quote' }).success).toBe(false)
  })
  it('validates phone numbers with a country code format', () => {
    expect(inquiryRequest.safeParse({ ...base, phone: '+44 20 7946 0000' }).success).toBe(true)
    expect(inquiryRequest.safeParse({ ...base, phone: 'call me' }).success).toBe(false)
  })
})
