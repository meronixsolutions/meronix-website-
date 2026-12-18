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

/** Flags JS availability before first paint so reveal animations never hide content for no-JS visitors. */
const jsFlag = `document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');`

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
