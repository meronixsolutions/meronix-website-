import { beforeEach, describe, expect, it } from 'vitest'
import { guidedReply } from '@/server/assistant/guided'
import { hashPassword, passwordProblem, verifyPassword, DUMMY_HASH } from '@/server/auth/password'
import { imageSize, makeStorageKey, sniffImage } from '@/server/media'
import { memoryRateLimit, resetMemoryRateLimits } from '@/server/security/rate-limit'
import { heuristicSpamCheck, MIN_FORM_MS } from '@/server/security/spam'
import { makeReference, preferredSlot } from '@/server/services/inquiries'
import { services } from '@content/services'

describe('passwords', () => {
  it('hashes with a salt and verifies', async () => {
    const a = await hashPassword('correct horse battery')
    const b = await hashPassword('correct horse battery')
    expect(a).not.toBe(b)
    expect(a.startsWith('scrypt$')).toBe(true)
    expect(await verifyPassword('correct horse battery', a)).toBe(true)
    expect(await verifyPassword('wrong horse battery', a)).toBe(false)
  })
  it('never matches the dummy hash or malformed hashes', async () => {
    expect(await verifyPassword('anything', DUMMY_HASH)).toBe(false)
    expect(await verifyPassword('anything', 'garbage')).toBe(false)
  })
  it('requires at least 12 characters', () => {
    expect(passwordProblem('short')).not.toBeNull()
    expect(passwordProblem('a long enough passphrase')).toBeNull()
  })
})

describe('rate limiting (memory)', () => {
  beforeEach(() => resetMemoryRateLimits())
  it('allows up to the limit in a window, then blocks until it resets', () => {
    const t = 1_000_000
    expect(memoryRateLimit('k', 2, 60, t).ok).toBe(true)
    expect(memoryRateLimit('k', 2, 60, t + 1).ok).toBe(true)
    const blocked = memoryRateLimit('k', 2, 60, t + 2)
    expect(blocked.ok).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
    expect(memoryRateLimit('k', 2, 60, t + 61_000).ok).toBe(true)
    expect(memoryRateLimit('other', 2, 60, t + 2).ok).toBe(true)
  })
})

describe('spam heuristics', () => {
  it('flags the honeypot, instant submissions and link floods', () => {
    expect(heuristicSpamCheck({ website_url: 'x', elapsedMs: 10_000 })).toEqual({ spam: true, reason: 'honeypot' })
    expect(heuristicSpamCheck({ elapsedMs: MIN_FORM_MS - 1 })).toEqual({ spam: true, reason: 'too-fast' })
    expect(heuristicSpamCheck({ elapsedMs: 10_000, text: 'http://a http://b http://c http://d http://e' })).toEqual({ spam: true, reason: 'links' })
    expect(heuristicSpamCheck({ elapsedMs: 10_000, text: 'See https://example.com' })).toEqual({ spam: false })
  })
})

describe('inquiry helpers', () => {
  it('makes readable references', () => {
    expect(makeReference(new Date('2026-12-18T10:00:00Z'))).toMatch(/^MX-261218-[A-Z0-9]{4}$/)
  })
  it('stores the preferred slot in both the visitor zone and Pune time', () => {
    expect(preferredSlot({ date: '2026-12-21', time: '09:30', timeZone: 'America/New_York' })).toEqual({ localTime: '2026-12-21 09:30', timeZone: 'America/New_York', istTime: '2026-12-21 20:00' })
    expect(preferredSlot(undefined)).toBeUndefined()
  })
})

describe('guided assistant (not AI)', () => {
  const svc = services.map((s) => ({ slug: s.slug, name: s.name, summary: s.summary, keywords: s.keywords }))
  it('never quotes prices', () => {
    const r = guidedReply('How much do you charge?', svc)
    expect(r.text).not.toMatch(/[₹$£€]\s?\d/)
    expect(r.links.some((l) => l.href.startsWith('/start-a-project') || l.href.startsWith('/contact'))).toBe(true)
  })
  it('does not invent clients when asked for case studies', () => {
    const r = guidedReply('Can I see case studies and testimonials?', svc)
    expect(r.links.some((l) => l.href === '/work')).toBe(true)
  })
  it('points service questions at the right page', () => {
    const r = guidedReply('Can you help with LinkedIn lead generation for B2B?', svc)
    expect(r.links.some((l) => l.href.includes('lead-generation'))).toBe(true)
  })
})

describe('media checks', () => {
  const png = Buffer.alloc(33)
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png)
  png.writeUInt32BE(640, 16)
  png.writeUInt32BE(480, 20)
  it('identifies images by their bytes and reads dimensions', () => {
    expect(sniffImage(png)?.mime).toBe('image/png')
    expect(imageSize(png, 'image/png')).toEqual({ width: 640, height: 480 })
  })
  it('refuses SVG and other text even when named like an image', () => {
    expect(sniffImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'))).toBeNull()
    expect(sniffImage(Buffer.from('GIF8'))).toBeNull()
  })
  it('makes safe, unguessable storage keys', () => {
    const key = makeStorageKey('Team Photo (Final).JPG', 'jpg', new Date('2026-12-18T00:00:00Z'))
    expect(key).toMatch(/^2026\/12\/[0-9a-f]{10}-team-photo-final\.jpg$/)
    expect(makeStorageKey('../../etc/passwd', 'png')).not.toContain('..')
  })
})

describe('guided assistant topic routing', () => {
  const svc = services.map((s) => ({ slug: s.slug, name: s.name, summary: s.summary, keywords: s.keywords }))
  it('does not treat the word "us" as a location question', () => {
    const r = guidedReply('Can you help us with branding?', svc)
    expect(r.links[0]?.href).toBe('/services/branding')
  })
})
