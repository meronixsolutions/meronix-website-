import 'server-only'
import { createHmac } from 'node:crypto'
import { authSecret, env } from '@/lib/env'
import { siteUrl } from '@/lib/site'

/**
 * Client IP, used only for rate limiting and as a salted hash. Forwarded
 * headers are trusted only when TRUST_PROXY_HEADERS=true (i.e. behind a
 * proxy that overwrites them); otherwise anyone could spoof them.
 */
export function clientIp(req: Request): string {
  if (env().TRUST_PROXY_HEADERS === 'true') {
    const fwd = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    const real = req.headers.get('x-real-ip')?.trim()
    if (fwd) return fwd
    if (real) return real
  }
  return 'unknown'
}

/** One-way, daily-rotating hash of an IP. Raw IPs are never stored. */
export function hashIp(ip: string, now = new Date()): string {
  const day = now.toISOString().slice(0, 10)
  return createHmac('sha256', authSecret()).update(`${day}:${ip}`).digest('base64url').slice(0, 32)
}

/**
 * CSRF defence for JSON endpoints: browsers always send Origin on cross-site
 * POSTs, so we accept only our own origin (or the request's own host in
 * development and preview deployments). Requests without Origin and without
 * a same-origin fetch-site hint are rejected.
 */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  const site = req.headers.get('sec-fetch-site')
  if (!origin) return site === 'same-origin' || site === 'none'
  try {
    const o = new URL(origin)
    const host = req.headers.get('host')
    if (host && o.host === host) return true
    return o.origin === new URL(siteUrl).origin
  } catch {
    return false
  }
}

export function userAgent(req: Request): string | null {
  return req.headers.get('user-agent')?.slice(0, 300) ?? null
}

export function referrerHost(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    return new URL(value).host.slice(0, 120)
  } catch {
    return null
  }
}
