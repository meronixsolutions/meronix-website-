import 'server-only'
import { env } from '@/lib/env'

export type EmailMessage = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string }
export type EmailResult = { delivered: boolean; provider: 'resend' | 'log' | 'none'; id?: string; error?: string }

export function emailConfigured(): boolean {
  const e = env()
  return Boolean(e.RESEND_API_KEY && e.EMAIL_FROM)
}

/**
 * Sends through Resend's HTTP API when RESEND_API_KEY and EMAIL_FROM are set.
 * In development without credentials the message is written to the server
 * log instead, so forms can be tested end to end. In production without
 * credentials nothing is sent and the caller decides what to tell the user.
 */
export async function sendEmail(msg: EmailMessage): Promise<EmailResult> {
  const e = env()
  if (!emailConfigured()) {
    if (e.NODE_ENV !== 'production') {
      console.info(`[email:log] to=${String(msg.to)} subject="${msg.subject}"\n${msg.text}`)
      return { delivered: false, provider: 'log' }
    }
    console.warn(`[email] not configured (RESEND_API_KEY, EMAIL_FROM); message "${msg.subject}" was not sent.`)
    return { delivered: false, provider: 'none' }
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: e.EMAIL_FROM, to: msg.to, subject: msg.subject, html: msg.html, text: msg.text, reply_to: msg.replyTo }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.error('[email] provider rejected message', res.status, detail.slice(0, 300))
      return { delivered: false, provider: 'resend', error: `status ${res.status}` }
    }
    const json = (await res.json().catch(() => ({}))) as { id?: string }
    return { delivered: true, provider: 'resend', id: json.id }
  } catch (err) {
    console.error('[email] send failed', (err as Error).message)
    return { delivered: false, provider: 'resend', error: (err as Error).message }
  }
}
