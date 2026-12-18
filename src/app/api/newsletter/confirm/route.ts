import { absoluteUrl } from '@/lib/site'
import { confirmSubscription } from '@/server/services/newsletter'

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token') ?? ''
  const ok = await confirmSubscription(token.slice(0, 100)).catch(() => false)
  return Response.redirect(absoluteUrl(`/newsletter?status=${ok ? 'confirmed' : 'invalid'}`), 303)
}
