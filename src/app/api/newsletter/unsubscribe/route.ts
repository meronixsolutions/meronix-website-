import { absoluteUrl } from '@/lib/site'
import { unsubscribe } from '@/server/services/newsletter'

async function handle(req: Request) {
  const sp = new URL(req.url).searchParams
  const ok = await unsubscribe((sp.get('id') ?? '').slice(0, 36), (sp.get('sig') ?? '').slice(0, 100)).catch(() => false)
  return ok
}

/** Link in emails: GET shows a result page. */
export async function GET(req: Request) {
  const ok = await handle(req)
  return Response.redirect(absoluteUrl(`/newsletter?status=${ok ? 'unsubscribed' : 'invalid'}`), 303)
}

/** RFC 8058 one-click unsubscribe from mail clients. */
export async function POST(req: Request) {
  await handle(req)
  return new Response(null, { status: 204 })
}
