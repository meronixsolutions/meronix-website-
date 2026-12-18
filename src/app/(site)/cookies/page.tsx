import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/LegalPage'
import { getSiteSettings } from '@/server/repositories/content'

export const metadata: Metadata = { title: 'Cookie Notice', description: 'The cookies and browser storage this website uses.', alternates: { canonical: '/cookies' } }

export default async function CookiesPage() {
  const s = await getSiteSettings()
  return (
    <LegalPage
      title="Cookie notice"
      path="/cookies"
      lead="Short version: the public website uses no tracking or advertising cookies, which is why there is no cookie banner."
      updated="2026-12-18"
      showPlaceholders={s.showPlaceholders}
      sections={[
        {
          id: 'cookies',
          title: 'Cookies we set',
          body: (
            <>
              <p>Visitors to the public website receive no cookies from us.</p>
              <p>People who sign in to the site’s administration area receive one strictly necessary session cookie, which keeps them signed in. It is secure, HTTP-only and expires when the session ends or after a fixed period.</p>
            </>
          ),
        },
        {
          id: 'storage',
          title: 'Browser storage',
          body: <p>If you choose a region, that choice is saved in your browser’s local storage so the site remembers it. It never leaves your device and you can clear it at any time in your browser settings.</p>,
        },
        {
          id: 'analytics',
          title: 'Analytics',
          body: (
            <p>
              We measure page views with our own cookie-free analytics, which store no identifiers and respect Do Not Track and Global Privacy Control. See the <Link href="/privacy">privacy policy</Link>.
            </p>
          ),
        },
        {
          id: 'third-party',
          title: 'Third parties',
          body: <p>Share links on articles are plain links. No third-party scripts are loaded until you click one, and then only on the site you are taken to.</p>,
        },
      ]}
    />
  )
}
