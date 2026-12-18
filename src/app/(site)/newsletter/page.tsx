import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { ButtonLink } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'

export const metadata: Metadata = { title: 'Newsletter', robots: { index: false, follow: true } }

const messages = {
  confirmed: { title: 'You’re subscribed.', body: 'Thank you for confirming. We will email you occasionally when we publish something worth reading.' },
  unsubscribed: { title: 'You’ve been unsubscribed.', body: 'You will not receive any more newsletter emails from us. You can subscribe again at any time.' },
  invalid: { title: 'That link has expired.', body: 'The link may already have been used or is no longer valid. You can request a new one below.' },
} as const

export default async function NewsletterPage({ searchParams }: PageProps<'/newsletter'>) {
  const raw = (await searchParams).status
  const status = (typeof raw === 'string' && raw in messages ? raw : null) as keyof typeof messages | null
  const m = status ? messages[status] : { title: 'Meronix Insights by email.', body: 'Occasional, practical thinking on strategy, brand and growth. Confirm by email, unsubscribe in one click.' }
  return (
    <>
      <PageHero size="lg" crumbs={[{ name: 'Newsletter', path: '/newsletter' }]} eyebrow="Newsletter" title={m.title} lead={m.body} />
      <Section>
        <div className="container-page grid gap-12 md:grid-cols-2">
          {status !== 'confirmed' && <NewsletterForm source="newsletter-page" />}
          <div>
            <ButtonLink href="/insights" variant="secondary">
              Read the latest insights
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  )
}
