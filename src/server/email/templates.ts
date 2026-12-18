import 'server-only'
import { absoluteUrl } from '@/lib/site'
import { escapeHtml } from '@/lib/utils'

type Row = [label: string, value: string | undefined | null]

function layout(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#efe9df;font-family:Helvetica,Arial,sans-serif;color:#16131f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #d9d1c4">
<tr><td style="background:#07060b;padding:24px 32px;color:#f3eee6;font-size:14px;letter-spacing:4px">MERONIX <span style="color:#ff5b1f">■</span></td></tr>
<tr><td style="padding:32px"><h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${escapeHtml(title)}</h1>${bodyHtml}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #eee;font-size:12px;color:#6b6475">Meronix Solutions · Pune, India · <a href="${absoluteUrl('/')}" style="color:#6b6475">${escapeHtml(absoluteUrl('/').replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a></td></tr>
</table></td></tr></table></body></html>`
}

function table(rows: Row[]) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px">${rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#6b6475;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${escapeHtml(String(v))}</td></tr>`,
    )
    .join('')}</table>`
}

function textRows(rows: Row[]) {
  return rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
}

export function inquiryNotification(input: { reference: string; typeLabel: string; rows: Row[]; adminUrl?: string }) {
  const subject = `New ${input.typeLabel.toLowerCase()} · ${input.reference}`
  const link = input.adminUrl ? `<p style="margin-top:24px"><a href="${input.adminUrl}" style="color:#c2410c">Open in admin</a></p>` : ''
  return {
    subject,
    html: layout(`New ${input.typeLabel.toLowerCase()}`, `<p style="color:#6b6475;font-size:13px">Reference ${escapeHtml(input.reference)}</p>${table(input.rows)}${link}`),
    text: `New ${input.typeLabel} (${input.reference})\n\n${textRows(input.rows)}${input.adminUrl ? `\n\nAdmin: ${input.adminUrl}` : ''}`,
  }
}

export function inquiryConfirmation(input: { name: string; reference: string; summary: Row[] }) {
  const first = input.name.split(' ')[0] ?? input.name
  const intro = `Thank you for getting in touch, ${first}. We have received your message and a member of our team will reply personally.`
  return {
    subject: `We received your message · ${input.reference}`,
    html: layout('Thank you, we have your message', `<p style="line-height:1.6">${escapeHtml(intro)}</p><p style="color:#6b6475;font-size:13px">Your reference is <strong>${escapeHtml(input.reference)}</strong>.</p>${table(input.summary)}`),
    text: `${intro}\n\nYour reference: ${input.reference}\n\n${textRows(input.summary)}`,
  }
}

export function newsletterConfirmation(confirmUrl: string) {
  return {
    subject: 'Confirm your subscription to Meronix Insights',
    html: layout(
      'Please confirm your subscription',
      `<p style="line-height:1.6">Someone, hopefully you, asked to receive occasional articles from Meronix Solutions at this address. Confirm below and we will add you to the list. If it was not you, ignore this email and nothing will happen.</p><p style="margin:28px 0"><a href="${confirmUrl}" style="background:#ff5b1f;color:#16131f;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Confirm subscription</a></p>`,
    ),
    text: `Confirm your subscription to Meronix Insights:\n${confirmUrl}\n\nIf you did not ask for this, ignore this email.`,
  }
}
