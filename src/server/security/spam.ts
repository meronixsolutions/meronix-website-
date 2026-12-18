import 'server-only'
import { env } from '@/lib/env'

/** Minimum time a person plausibly needs to fill a form. Bots post instantly. */
export const MIN_FORM_MS = 2500

export type SpamVerdict = { spam: false } | { spam: true; reason: 'honeypot' | 'too-fast' | 'turnstile' | 'links' }

export function heuristicSpamCheck(input: { website_url?: string; elapsedMs: number; text?: string }): SpamVerdict {
  if (input.website_url) return { spam: true, reason: 'honeypot' }
  if (input.elapsedMs < MIN_FORM_MS) return { spam: true, reason: 'too-fast' }
  const links = (input.text?.match(/https?:\/\//gi) ?? []).length
  if (links > 4) return { spam: true, reason: 'links' }
  return { spam: false }
}

/** Cloudflare Turnstile verification. Optional: only enforced when TURNSTILE_SECRET_KEY is set. */
export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = env().TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip !== 'unknown') body.set('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body, signal: AbortSignal.timeout(5000) })
    const json = (await res.json()) as { success?: boolean }
    return Boolean(json.success)
  } catch {
    return false
  }
}
