import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV !== 'production'

/**
 * Content Security Policy.
 *
 * Pages are statically generated (ISR) for performance, so a per-request nonce is
 * not available. Next.js emits inline bootstrap scripts, which means
 * `'unsafe-inline'` is required for script-src unless every page is rendered
 * dynamically. Everything else is locked down. See docs/SECURITY.md.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 75, 90],
  },
  experimental: {
    optimizePackageImports: ['motion'],
    // Admin media uploads are capped at 5 MB in src/server/media.ts; this leaves room for the form envelope.
    serverActions: { bodySizeLimit: '6mb' },
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
  async redirects() {
    return [
      // Short and legacy service URLs resolve to their canonical pages.
      { source: '/services/social-media', destination: '/services/social-media-management', permanent: true },
      { source: '/services/lead-generation', destination: '/services/b2b-lead-generation', permanent: true },
      { source: '/services/paid-advertising', destination: '/services/performance-marketing', permanent: true },
      { source: '/services/content', destination: '/services/content-creation', permanent: true },
      { source: '/services/design', destination: '/services/graphic-design', permanent: true },
      { source: '/methodology', destination: '/approach', permanent: true },
      { source: '/framework', destination: '/approach', permanent: true },
      { source: '/case-studies', destination: '/work', permanent: true },
      { source: '/case-studies/:slug', destination: '/work/:slug', permanent: true },
      { source: '/blog', destination: '/insights', permanent: true },
      { source: '/blog/:slug', destination: '/insights/:slug', permanent: true },
      { source: '/assessment', destination: '/growth-assessment', permanent: true },
      { source: '/book', destination: '/contact', permanent: false },
      { source: '/admin', destination: '/admin/dashboard', permanent: false },
    ]
  },
}

export default nextConfig
