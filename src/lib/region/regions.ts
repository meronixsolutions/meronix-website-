/**
 * Regional experience. Meronix serves India, the US, the UK and Europe from
 * its Pune headquarters. Region only personalises formats (currency, phone
 * hints, time zones, default country); it never changes facts or claims, and
 * no visitor is assumed to be in India.
 */
export type RegionCode = 'IN' | 'US' | 'UK' | 'EU' | 'INTL'

export type Region = {
  code: RegionCode
  label: string
  currency: 'INR' | 'USD' | 'GBP' | 'EUR'
  locale: string
  defaultCountry: string
  dialCode: string
  phoneExample: string
  timeZone: string
}

export const regions: Record<RegionCode, Region> = {
  IN: { code: 'IN', label: 'India', currency: 'INR', locale: 'en-IN', defaultCountry: 'India', dialCode: '+91', phoneExample: '+91 98765 43210', timeZone: 'Asia/Kolkata' },
  US: { code: 'US', label: 'United States', currency: 'USD', locale: 'en-US', defaultCountry: 'United States', dialCode: '+1', phoneExample: '+1 415 555 0132', timeZone: 'America/New_York' },
  UK: { code: 'UK', label: 'United Kingdom', currency: 'GBP', locale: 'en-GB', defaultCountry: 'United Kingdom', dialCode: '+44', phoneExample: '+44 20 7946 0958', timeZone: 'Europe/London' },
  EU: { code: 'EU', label: 'Europe', currency: 'EUR', locale: 'en-IE', defaultCountry: '', dialCode: '+', phoneExample: '+49 30 901820', timeZone: 'Europe/Berlin' },
  INTL: { code: 'INTL', label: 'International', currency: 'USD', locale: 'en-GB', defaultCountry: '', dialCode: '+', phoneExample: '+00 000 000 0000', timeZone: 'UTC' },
}

export const MERONIX_TIME_ZONE = 'Asia/Kolkata'

/** Best-effort region guess from the browser's time zone. Visitors can always change it. */
export function guessRegion(timeZone: string | undefined): RegionCode {
  if (!timeZone) return 'INTL'
  if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') return 'IN'
  if (timeZone === 'Europe/London' || timeZone === 'Europe/Belfast') return 'UK'
  if (timeZone.startsWith('Europe/')) return 'EU'
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise|Juneau|Adak|Metlakatla|Nome|Sitka|Yakutat|Menominee|North_Dakota)/.test(timeZone) || timeZone === 'Pacific/Honolulu') return 'US'
  return 'INTL'
}

/** Budget bands shown in the project builder, formatted per currency. Ranges are for scoping only. */
export const budgetBands: Record<Region['currency'], { value: string; min: number; max: number | null }[]> = {
  INR: [
    { value: 'inr-lt-1l', min: 0, max: 100000 },
    { value: 'inr-1l-3l', min: 100000, max: 300000 },
    { value: 'inr-3l-10l', min: 300000, max: 1000000 },
    { value: 'inr-10l-plus', min: 1000000, max: null },
  ],
  USD: [
    { value: 'usd-lt-2k', min: 0, max: 2000 },
    { value: 'usd-2k-5k', min: 2000, max: 5000 },
    { value: 'usd-5k-15k', min: 5000, max: 15000 },
    { value: 'usd-15k-plus', min: 15000, max: null },
  ],
  GBP: [
    { value: 'gbp-lt-1500', min: 0, max: 1500 },
    { value: 'gbp-1500-4k', min: 1500, max: 4000 },
    { value: 'gbp-4k-12k', min: 4000, max: 12000 },
    { value: 'gbp-12k-plus', min: 12000, max: null },
  ],
  EUR: [
    { value: 'eur-lt-2k', min: 0, max: 2000 },
    { value: 'eur-2k-5k', min: 2000, max: 5000 },
    { value: 'eur-5k-15k', min: 5000, max: 15000 },
    { value: 'eur-15k-plus', min: 15000, max: null },
  ],
}

export function formatMoney(amount: number, currency: Region['currency'], locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0, notation: currency === 'INR' && amount >= 100000 ? 'standard' : 'standard' }).format(amount)
}

export function formatBudgetBand(band: { min: number; max: number | null }, currency: Region['currency'], locale: string): string {
  if (band.max === null) return `${formatMoney(band.min, currency, locale)}+`
  if (band.min === 0) return `Under ${formatMoney(band.max, currency, locale)}`
  return `${formatMoney(band.min, currency, locale)} to ${formatMoney(band.max, currency, locale)}`
}

/**
 * Convert a wall-clock time in one zone to another, for showing visitors when
 * their preferred slot falls in Pune (IST). Uses Intl only; no date library.
 */
export function convertWallTime(date: string, time: string, fromZone: string, toZone: string): { date: string; time: string; label: string } | null {
  const m = `${date}T${time}`.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/)
  if (!m) return null
  const [, y, mo, d, h, mi] = m.map(Number) as [number, number, number, number, number, number]
  // Find the UTC instant whose wall time in `fromZone` equals the input.
  const guess = Date.UTC(y, mo - 1, d, h, mi)
  const offset = zoneOffsetMinutes(guess, fromZone)
  let instant = guess - offset * 60_000
  const offset2 = zoneOffsetMinutes(instant, fromZone)
  if (offset2 !== offset) instant = guess - offset2 * 60_000
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: toZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(instant))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const label = new Intl.DateTimeFormat('en-GB', { timeZone: toZone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(instant))
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}`, label }
}

export function zoneOffsetMinutes(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(utcMs))
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  const asUtc = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second'))
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60_000)
}
