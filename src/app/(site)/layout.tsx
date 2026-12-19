import type { Metadata } from 'next'
import { AssistantLauncher } from '@/components/assistant/AssistantLauncher'
import { FxRoot } from '@/components/fx/FxRoot'
import { Intro } from '@/components/fx/Intro'
import { AnalyticsBeacon } from '@/components/layout/AnalyticsBeacon'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { RevealObserver } from '@/components/motion/RevealObserver'
import { company } from '@content/company'
import { RegionProvider } from '@/lib/region/RegionProvider'
import { toolsNav } from '@/lib/site'
import { getServices, getSiteSettings } from '@/server/repositories/content'

/** Default title and description are editable in Admin → Settings. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteSettings()
  return {
    title: { absolute: seo.defaultTitle, template: '%s | Meronix Solutions' },
    description: seo.defaultDescription,
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [services, settings] = await Promise.all([getServices(), getSiteSettings()])
  const nav = settings.primaryNav.filter((n) => n.visible).map(({ label, href }) => ({ label, href }))

  return (
    <RegionProvider>
      <Intro />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {settings.announcement.enabled && settings.announcement.text && (
        <div className="relative z-[51] bg-accent px-4 py-2 text-center text-sm text-accent-fg">
          {settings.announcement.href ? (
            <a href={settings.announcement.href} className="underline underline-offset-4">
              {settings.announcement.text}
            </a>
          ) : (
            settings.announcement.text
          )}
        </div>
      )}
      <SiteHeader
        nav={nav}
        services={services.map((s) => ({ slug: s.slug, name: s.name, index: s.index, tagline: s.tagline }))}
        menu={{
          primary: nav,
          services: services.map((s) => ({ slug: s.slug, name: s.name, index: s.index })),
          tools: toolsNav,
          contactEmail: settings.contactEmail,
          location: `${company.headquarters.city}, ${company.headquarters.region}, ${company.headquarters.country}`,
        }}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter services={services} settings={settings} />
      <RevealObserver />
      <AnalyticsBeacon />
      {settings.assistantEnabled && <AssistantLauncher />}
      <FxRoot />
    </RegionProvider>
  )
}
