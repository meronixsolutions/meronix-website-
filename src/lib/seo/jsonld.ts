import { company } from '@content/company'
import type { Faq, Service } from '@/lib/content/schemas'
import { absoluteUrl, site } from '@/lib/site'

/**
 * Structured data builders (schema.org). Only facts from content/company.ts
 * are asserted; nothing about reviews, ratings or awards.
 */
type Json = Record<string, unknown>

export function organizationJsonLd(settings?: { contactEmail?: string; contactPhone?: string; sameAs?: string[] }): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${site.url}/#organization`,
    name: company.name,
    url: site.url,
    logo: absoluteUrl('/icon.svg'),
    image: absoluteUrl('/opengraph-image'),
    description: site.description,
    slogan: company.philosophy,
    address: {
      '@type': 'PostalAddress',
      addressLocality: company.headquarters.city,
      addressRegion: company.headquarters.region,
      addressCountry: company.headquarters.countryCode,
    },
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Country', name: 'United States' },
      { '@type': 'Country', name: 'United Kingdom' },
      { '@type': 'Place', name: 'Europe' },
    ],
    knowsAbout: ['Marketing strategy', 'Branding', 'Social media management', 'Content creation', 'Graphic design', 'Performance marketing', 'B2B lead generation', 'Business strategy'],
    ...(settings?.contactEmail ? { email: settings.contactEmail } : {}),
    ...(settings?.contactPhone ? { telephone: settings.contactPhone } : {}),
    ...(settings?.sameAs?.length ? { sameAs: settings.sameAs } : {}),
  }
}

export function websiteJsonLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: site.url,
    name: company.name,
    publisher: { '@id': `${site.url}/#organization` },
    inLanguage: 'en',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/insights?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function serviceJsonLd(service: Service): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': absoluteUrl(`/services/${service.slug}#service`),
    name: service.name,
    serviceType: service.name,
    description: service.intro,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: { '@id': `${site.url}/#organization` },
    areaServed: ['India', 'United States', 'United Kingdom', 'Europe'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${service.name} capabilities`,
      itemListElement: service.capabilities.map((c) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: c.title, description: c.body } })),
    },
  }
}

export function faqJsonLd(faqs: Faq[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  }
}

export function articleJsonLd(a: { slug: string; title: string; excerpt: string; publishedAt: string; updatedAt?: string; authorName: string; categoryName: string; coverImage?: string | null }): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    datePublished: a.publishedAt,
    dateModified: a.updatedAt ?? a.publishedAt,
    articleSection: a.categoryName,
    mainEntityOfPage: absoluteUrl(`/insights/${a.slug}`),
    url: absoluteUrl(`/insights/${a.slug}`),
    image: a.coverImage ? absoluteUrl(a.coverImage) : absoluteUrl(`/insights/${a.slug}/opengraph-image`),
    author: { '@type': 'Organization', name: a.authorName, url: site.url },
    publisher: { '@id': `${site.url}/#organization` },
    inLanguage: 'en',
  }
}
