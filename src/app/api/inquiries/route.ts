import { inquiryRequest } from '@/lib/validation/inquiry'
import { apiError, BodyError, fieldErrors, json, readJson } from '@/server/api'
import { rateLimit } from '@/server/security/rate-limit'
import { clientIp, hashIp, isSameOrigin, referrerHost, userAgent } from '@/server/security/request'
import { heuristicSpamCheck, verifyTurnstile } from '@/server/security/spam'
import { InquiryUnavailableError, submitInquiry } from '@/server/services/inquiries'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return apiError(403, 'This form can only be submitted from the Meronix website.')

  const ip = clientIp(req)
  const ipHash = hashIp(ip)
  const limit = await rateLimit(`inquiry:${ipHash}`, 5, 60 * 10)
  if (!limit.ok) return apiError(429, 'Too many submissions. Please wait a few minutes and try again.', undefined, { 'Retry-After': String(limit.retryAfterSeconds) })

  let body: unknown
  try {
    body = await readJson(req)
  } catch (e) {
    return e instanceof BodyError ? apiError(e.status, e.message) : apiError(400, 'The request could not be read.')
  }

  const parsed = inquiryRequest.safeParse(body)
  if (!parsed.success) return apiError(422, 'Please check the highlighted fields.', { fieldErrors: fieldErrors(parsed.error) })
  const input = parsed.data

  if (!(await verifyTurnstile(input.turnstileToken, ip))) return apiError(400, 'We could not verify that you are human. Please try again.')

  const text = [('message' in input && input.message) || '', ('challenge' in input && input.challenge) || ''].join(' ')
  const verdict = heuristicSpamCheck({ website_url: input.website_url, elapsedMs: input.elapsedMs, text })

  try {
    const { reference } = await submitInquiry(input, {
      ipHash,
      userAgent: userAgent(req),
      referrerHost: referrerHost(req.headers.get('referer')),
      sourcePath: input.sourcePath,
      utm: input.utm,
      timeZone: input.timeZone,
      spam: verdict.spam,
    })
    // Spam receives the same response as a real submission, so bots learn nothing.
    return json({ reference }, { status: 201 })
  } catch (err) {
    if (err instanceof InquiryUnavailableError) {
      return apiError(503, 'Our form is temporarily unavailable. Please try again later.')
    }
    console.error('[inquiries] failed to submit', (err as Error).message)
    return apiError(500, 'Something went wrong on our side. Please try again.')
  }
}
