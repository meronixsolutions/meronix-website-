import Link from 'next/link'
import { company, puneCoordinates } from '@content/company'
import { LogoMark } from '@/components/brand/Logo'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { ArrowUpRight } from '@/components/ui/Icons'
import { Placeholder } from '@/components/ui/Placeholder'
import type { Service, SiteSettings } from '@/lib/content/schemas'
import { legalNav, toolsNav } from '@/lib/site'
import { PuneClock } from './LocalTime'
import { RegionSelect } from './RegionSelect'

const socialLabels: Record<keyof SiteSettings['social'], string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  x: 'X',
  facebook: 'Facebook',
  youtube: 'YouTube',
}

export function SiteFooter({ services, settings }: { services: Service[]; settings: SiteSettings }) {
  const socials = (Object.keys(socialLabels) as (keyof SiteSettings['social'])[]).filter((k) => settings.social[k])
  const year = new Date().getFullYear()

  return (
    <footer data-site-footer className="theme-night relative overflow-hidden border-t border-line bg-void pt-24">
      <div className="container-page">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label text-fg-subtle">Philosophy</p>
            <p className="mt-5 font-display text-[clamp(1.9rem,3.2vw,3.2rem)] leading-[1.02] font-medium tracking-display text-fg">
              Your business.
              <br />
              Our expertise.
              <br />
              <span className="font-serif font-normal text-accent-text italic">Shared growth.</span>
            </p>
            <div className="mt-12 max-w-md">
              <p className="label mb-2 text-fg-subtle">Perspectives, occasionally</p>
              <NewsletterForm source="footer" />
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="label text-fg-subtle">Services</p>
              <ul className="mt-5 space-y-2.5 text-[0.95rem]">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="text-fg-muted transition-colors hover:text-fg">
                      {s.shortName === 'Performance' ? 'Performance Marketing' : s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label text-fg-subtle">Company</p>
              <ul className="mt-5 space-y-2.5 text-[0.95rem]">
                {[
                  { label: 'About', href: '/about' },
                  { label: 'Approach', href: '/approach' },
                  { label: 'Industries', href: '/industries' },
                  { label: 'Work', href: '/work' },
                  { label: 'Insights', href: '/insights' },
                  { label: 'Contact', href: '/contact' },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-fg-muted transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="label text-fg-subtle">Tools</p>
              <ul className="mt-5 space-y-2.5 text-[0.95rem]">
                {toolsNav.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-fg-muted transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="label mt-10 text-fg-subtle">Contact</p>
              <address className="mt-5 space-y-2 text-[0.95rem] text-fg-muted not-italic">
                <p>
                  {company.headquarters.city}, {company.headquarters.region}, {company.headquarters.country}
                  <span className="block text-xs text-fg-subtle">{settings.officeNote || 'Headquarters'}</span>
                </p>
                <p>
                  {settings.contactEmail ? (
                    <a className="hover:text-fg" href={`mailto:${settings.contactEmail}`}>
                      {settings.contactEmail}
                    </a>
                  ) : (
                    <Placeholder show={settings.showPlaceholders} label="Contact email" />
                  )}
                </p>
                <p>
                  {settings.contactPhone ? (
                    <a className="hover:text-fg" href={`tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`}>
                      {settings.contactPhone}
                    </a>
                  ) : (
                    <Placeholder show={settings.showPlaceholders} label="Phone number" />
                  )}
                </p>
              </address>
              {socials.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {socials.map((k) => (
                    <li key={k}>
                      <a href={settings.social[k]} rel="noopener noreferrer me" target="_blank" className="flex items-center gap-1 text-fg-muted hover:text-fg">
                        {socialLabels[k]} <ArrowUpRight className="h-3 w-3" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </nav>
        </div>

        {/* Monumental wordmark: the horizon the page ends on */}
        <div className="relative mt-24 select-none" aria-hidden>
          <div className="flex items-end justify-between gap-6 border-b border-line pb-6 text-fg-subtle">
            <span className="label text-[0.65rem]">{puneCoordinates}</span>
            <span className="label text-[0.65rem]">
              Pune <PuneClock />
            </span>
          </div>
          <p className="pointer-events-none mt-4 text-center font-display text-[20.5vw] leading-[0.78] font-semibold tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_rgba(243,238,230,0.16)] [font-variation-settings:'wdth'_125] 3xl:text-[17rem]">
            MERONIX
          </p>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void to-transparent" />
        </div>

        <div className="flex flex-col gap-6 border-t border-line py-8 text-sm text-fg-subtle md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="h-5 w-5 text-fg-muted" />
            <span>
              © {year} {company.legalName}. {company.promise}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <RegionSelect />
            <ul className="flex gap-5">
              {legalNav.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-fg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
