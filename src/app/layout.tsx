import type { Metadata, Viewport } from 'next'
import { archivo, newsreader, plexMono } from './fonts'
import { site, siteUrl } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Meronix Solutions | Growth Marketing & Business Strategy Consultancy, Pune',
    template: '%s | Meronix Solutions',
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  publisher: site.name,
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_GB',
    url: siteUrl,
    title: 'Meronix Solutions | Growth doesn’t happen by accident',
    description: site.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Meronix Solutions | Growth doesn’t happen by accident',
    description: site.description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  alternates: { canonical: '/', types: { 'application/rss+xml': `${siteUrl}/insights/rss.xml` } },
  category: 'business',
}

export const viewport: Viewport = {
  themeColor: '#0e0c14',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
}

/**
 * Runs before first paint:
 * - flags JS availability, so reveal animations never hide content for no-JS visitors;
 * - decides whether the homepage intro plays (first visit this session, motion allowed,
 *   not a crawler, headless or automated browser, not the ?gl=off test mode; ?intro=1 forces it).
 *   A failsafe ends it even if the page's scripts never load.
 */
const jsFlag = `(function(){var d=document.documentElement;d.classList.remove('no-js');d.classList.add('js');try{var u=navigator.userAgent;var q=location.search,force=/[?&]intro=1/.test(q);if(location.pathname==='/'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(force||(!sessionStorage.getItem('mx-intro')&&!navigator.webdriver&&!/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview/i.test(u)&&!/[?&]gl=off/.test(q)))){d.setAttribute('data-intro','in');setTimeout(function(){if(d.getAttribute('data-intro')==='in'){d.setAttribute('data-intro','out');setTimeout(function(){d.removeAttribute('data-intro')},1300)}},4500)}}catch(e){}})();`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`no-js ${archivo.variable} ${newsreader.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body className="grain">{children}</body>
    </html>
  )
}
