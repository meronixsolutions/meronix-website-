import { NextResponse, type NextRequest } from 'next/server'

/**
 * Optimistic gate for the admin area: without a session cookie, go straight
 * to the login page. The real check (session lookup, role) happens on the
 * server in every admin page and action; this only saves a round trip.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname === '/admin/login') return NextResponse.next()
  const hasCookie = req.cookies.has('__Host-mx_admin') || req.cookies.has('mx_admin')
  if (!hasCookie) {
    const url = req.nextUrl.clone()
    url.pathname = '/admin/login'
    url.search = ''
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = { matcher: ['/admin/:path*'] }
