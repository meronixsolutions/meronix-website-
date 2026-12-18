import type { Metadata } from 'next'
import Link from 'next/link'
import { ContactForms } from '@/components/forms/ContactForms'
import { PuneClock } from '@/components/layout/LocalTime'
import { PageHero } from '@/components/layout/PageHero'
import { ArrowUpRight } from '@/components/ui/Icons'
import { Placeholder } from '@/components/ui/Placeholder'
import { Section } from '@/components/ui/Section'
import { getServices, getSiteSettings } from '@/server/repositories/content'

export const metadata: Metadata = {
  title: 'Contact Meronix: Book a Consultation',
  description:
    'Talk to Meronix Solutions about your business. Request a consultation or send a message. We work with SMEs in India, the US, the UK and Europe from our headquarters in Pune.',
  alternates: { canonical: '/contact' },
}

const steps = [
  { title: 'We read your message', body: 'A member of the team reviews what you have shared before replying.' },
  { title: 'A first conversation', body: 'We ask about your business, goals and constraints, and you ask us anything.' },
  { title: 'An honest view', body: 'We tell you whether and how we can help. If we are not the right fit, we say so.' },
]

export default async function ContactPage({ searchParams }: PageProps<'/contact'>) {
  const sp = await searchParams
  const [services, settings] = await Promise.all([getServices(), getSiteSettings()])
  const requested = typeof sp.service === 'string' ? sp.service : undefined
  const initialService = services.some((s) => s.slug === requested) ? requested : undefined
  const initialMode = sp.mode === 'message' ? 'contact' : 'consultation'
  const show = settings.showPlaceholders
  const whatsapp = settings.whatsappNumber.replace(/[^\d]/g, '')

  return (
    <>
      <PageHero
        size="lg"
        crumbs={[{ name: 'Contact', path: '/contact' }]}
        eyebrow="Contact"
        title={
          <>
            One call away <span className="font-serif font-light text-accent-text italic">from a solution.</span>
          </>
        }
        lead="Tell us about your business and what you want to achieve. The first conversation is about understanding, not selling."
      />
      <Section className="pt-16 md:pt-20">
        <div className="container-page grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForms services={services.map(({ slug, name }) => ({ slug, name }))} initialService={initialService} initialMode={initialMode} />
          </div>

          <aside className="space-y-12 lg:col-span-4 lg:col-start-9" aria-label="Other ways to reach us">
            <div className="border border-line bg-canvas-raised p-6">
              <p className="label text-fg-subtle">Headquarters</p>
              <p className="mt-3 font-display text-2xl font-medium">Pune, Maharashtra, India</p>
              <div className="mt-4 text-fg-muted">
                <PuneClock />
              </div>
              <p className="mt-4 text-sm text-fg-subtle">We work with businesses in India, the United States, the United Kingdom and Europe, and arrange calls across time zones.</p>
            </div>

            <dl className="space-y-6">
              <div>
                <dt className="label text-fg-subtle">Email</dt>
                <dd className="mt-2">
                  {settings.contactEmail ? (
                    <a href={`mailto:${settings.contactEmail}`} className="text-lg underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                      {settings.contactEmail}
                    </a>
                  ) : (
                    <Placeholder show={show} label="Contact email (set in Admin → Settings)" />
                  )}
                </dd>
              </div>
              <div>
                <dt className="label text-fg-subtle">Phone</dt>
                <dd className="mt-2">
                  {settings.contactPhone ? (
                    <a href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`} className="text-lg underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                      {settings.contactPhone}
                    </a>
                  ) : (
                    <Placeholder show={show} label="Phone number (set in Admin → Settings)" />
                  )}
                </dd>
              </div>
              {(whatsapp || show) && (
                <div>
                  <dt className="label text-fg-subtle">WhatsApp</dt>
                  <dd className="mt-2">
                    {whatsapp ? (
                      <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-lg underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                        Message us on WhatsApp <ArrowUpRight />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      <Placeholder show={show} label="WhatsApp number (optional)" />
                    )}
                  </dd>
                </div>
              )}
              {(settings.responseTimeNote || show) && (
                <div>
                  <dt className="label text-fg-subtle">Response time</dt>
                  <dd className="mt-2 text-fg-muted">{settings.responseTimeNote || <Placeholder show={show} label="Typical response time (to be confirmed)" />}</dd>
                </div>
              )}
            </dl>

            <div>
              <p className="label text-fg-subtle">What happens next</p>
              <ol className="mt-5 space-y-5">
                {steps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="font-mono text-xs text-accent-text">0{i + 1}</span>
                    <span>
                      <span className="block font-medium">{s.title}</span>
                      <span className="text-sm text-fg-muted">{s.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border-t border-line pt-8">
              <p className="label text-fg-subtle">Prefer to think it through first?</p>
              <ul className="mt-4 space-y-3">
                <li>
                  <Link href="/start-a-project" className="inline-flex items-center gap-2 hover:text-accent-text">
                    Build a project brief <ArrowUpRight />
                  </Link>
                </li>
                <li>
                  <Link href="/growth-assessment" className="inline-flex items-center gap-2 hover:text-accent-text">
                    Take the growth assessment <ArrowUpRight />
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}
