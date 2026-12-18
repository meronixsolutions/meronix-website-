import type { Metadata } from 'next'
import { generalFaqs } from '@content/faqs'
import { ConsultationCta } from '@/components/sections/ConsultationCta'
import { Capabilities } from '@/components/sections/home/Capabilities'
import { Challenges } from '@/components/sections/home/Challenges'
import { Faq } from '@/components/sections/home/Faq'
import { Hero } from '@/components/sections/home/Hero'
import { LatestInsights } from '@/components/sections/home/LatestInsights'
import { Methodology } from '@/components/sections/home/Methodology'
import { Philosophy } from '@/components/sections/home/Philosophy'
import { Positioning } from '@/components/sections/home/Positioning'
import { SelectedWork } from '@/components/sections/home/SelectedWork'
import { WhoWeAre } from '@/components/sections/home/WhoWeAre'
import { WhyMeronix } from '@/components/sections/home/WhyMeronix'
import { Marquee } from '@/components/sections/Marquee'
import { JsonLd } from '@/components/seo/JsonLd'
import { faqJsonLd, organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld'
import { getArticles, getCaseStudies, getServices, getSiteSettings } from '@/server/repositories/content'

export const revalidate = 300

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const [services, articles, studies, settings] = await Promise.all([getServices(), getArticles(), getCaseStudies(), getSiteSettings()])
  const sameAs = Object.values(settings.social).filter(Boolean)

  return (
    <>
      <JsonLd data={[organizationJsonLd({ contactEmail: settings.contactEmail, contactPhone: settings.contactPhone, sameAs }), websiteJsonLd(), faqJsonLd(generalFaqs)]} />
      <Hero />
      <Marquee items={services.map((s) => (s.slug === 'performance-marketing' ? 'Performance Marketing' : s.name))} />
      <Positioning />
      <WhoWeAre serviceCount={services.length} />
      <Philosophy />
      <Capabilities services={services} />
      <WhyMeronix />
      <Methodology />
      <Challenges services={services} />
      <SelectedWork studies={studies} />
      <LatestInsights articles={articles} />
      <Faq faqs={generalFaqs} />
      <ConsultationCta />
    </>
  )
}
