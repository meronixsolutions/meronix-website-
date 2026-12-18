import { analyticsEvent } from '@/lib/validation/inquiry'
import { getDb } from '@/server/db/client'
import { analyticsEvents } from '@/server/db/schema'
import { rateLimit } from '@/server/security/rate-limit'
import { clientIp, hashIp, isSameOrigin, referrerHost } from '@/server/security/request'

/**
 * Cookie-free, first-party analytics. Stores the event name, path, referrer
 * host, a coarse device class and optional props. No IPs, no identifiers.
 * Respects Do Not Track and Global Privacy Control.
 */
export async function POST(req: Request) {
  const dnt = req.headers.get('dnt') === '1' || req.headers.get('sec-gpc') === '1'
  if (dnt || !isSameOrigin(req)) return new Response(null, { status: 204 })
  const db = getDb()
  if (!db) return new Response(null, { status: 204 })
  const limit = await rateLimit(`events:${hashIp(clientIp(req))}`, 120, 60)
  if (!limit.ok) return new Response(null, { status: 204 })

  const body = await req.json().catch(() => null)
  const parsed = analyticsEvent.safeParse(body)
  if (!parsed.success) return new Response(null, { status: 204 })

  const ua = req.headers.get('user-agent') ?? ''
  const device = /mobile|iphone|android(?!.*tablet)/i.test(ua) ? 'mobile' : /ipad|tablet/i.test(ua) ? 'tablet' : 'desktop'
  const ref = referrerHost(parsed.data.referrer)
  const own = req.headers.get('host')
  try {
    await db.insert(analyticsEvents).values({
      name: parsed.data.name,
      path: parsed.data.path.split('?')[0]!.slice(0, 300),
      referrerHost: ref && ref !== own ? ref : null,
      country: req.headers.get('x-vercel-ip-country') ?? req.headers.get('cf-ipcountry') ?? null,
      device,
      props: parsed.data.props,
    })
  } catch (err) {
    console.error('[events] insert failed', (err as Error).message)
  }
  return new Response(null, { status: 204 })
}
