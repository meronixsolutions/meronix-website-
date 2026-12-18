import { newsletterRequest } from '@/lib/validation/inquiry'
import { apiError, BodyError, fieldErrors, json, readJson } from '@/server/api'
import { rateLimit } from '@/server/security/rate-limit'
import { clientIp, hashIp, isSameOrigin } from '@/server/security/request'
import { heuristicSpamCheck } from '@/server/security/spam'
import { NewsletterUnavailableError, requestSubscription } from '@/server/services/newsletter'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return apiError(403, 'This form can only be submitted from the Meronix website.')
  const ipHash = hashIp(clientIp(req))
  const limit = await rateLimit(`newsletter:${ipHash}`, 5, 600)
  if (!limit.ok) return apiError(429, 'Too many attempts. Please wait a few minutes.', undefined, { 'Retry-After': String(limit.retryAfterSeconds) })

  let body: unknown
  try {
    body = await readJson(req, 4096)
  } catch (e) {
    return e instanceof BodyError ? apiError(e.status, e.message) : apiError(400, 'The request could not be read.')
  }
  const parsed = newsletterRequest.safeParse(body)
  if (!parsed.success) return apiError(422, 'Please enter a valid email address.', { fieldErrors: fieldErrors(parsed.error) })

  if (heuristicSpamCheck({ website_url: parsed.data.website_url, elapsedMs: parsed.data.elapsedMs }).spam) return json({ pending: true })

  try {
    await requestSubscription(parsed.data.email, parsed.data.source)
    return json({ pending: true })
  } catch (err) {
    if (err instanceof NewsletterUnavailableError) return apiError(503, 'Newsletter sign-up is not available yet. Please check back soon.')
    console.error('[newsletter] failed', (err as Error).message)
    return apiError(500, 'Something went wrong. Please try again.')
  }
}
