/**
 * APPROVED COMPANY FACTS
 * ------------------------------------------------------------
 * This file is the single source of truth for statements the website and the
 * digital assistant may make about Meronix Solutions. Everything here was
 * supplied by Meronix in the project brief. Do NOT add history, clients,
 * awards, certifications, team sizes, results or pricing unless Meronix
 * provides and approves them.
 *
 * Facts that are not yet known (email, phone, social profiles, domain) are
 * configured in Admin → Settings and render as visible placeholders until set.
 */

export const company = {
  name: 'Meronix Solutions',
  legalName: 'Meronix Solutions',
  shortName: 'Meronix',
  category: 'Growth marketing and business strategy consultancy',
  headquarters: {
    city: 'Pune',
    region: 'Maharashtra',
    country: 'India',
    countryCode: 'IN',
    /** Public geographic coordinates of Pune city (not an office address). */
    coordinates: { lat: 18.5204, lng: 73.8567 },
    timeZone: 'Asia/Kolkata',
  },
  markets: ['India', 'United States', 'United Kingdom', 'Europe'] as const,
  audience:
    'Small and medium-sized businesses looking for strategic business development, marketing expertise, brand growth, a stronger digital presence and customer acquisition.',
  philosophy: 'Your business. Our expertise. Shared growth.',
  promise: 'One call away from a solution.',
  summary:
    'Meronix Solutions helps businesses grow their brand, their online presence and their customer base. We work as a strategic partner: we think like consultants, we carry out the work ourselves, and we stay accountable for results.',
  whoWeAre: [
    'Meronix Solutions helps businesses grow their brand, their online presence and their customer base.',
    'We aren’t a typical agency that takes a brief and hands back deliverables. We work as a strategic partner: we think like consultants, we carry out the work ourselves, and we stay accountable for results.',
    'We’re headquartered in Pune and work with SMEs in India, the US, the UK and Europe. Every business we work with gets an engagement built around its own goals and challenges. We don’t sell fixed packages that ignore context.',
  ],
  differentiators: [
    {
      key: 'executes',
      title: 'Consultancy that executes',
      body: 'We don’t stop at advice. Our in-house team puts the strategy into action.',
      detail:
        'The people who diagnose the problem are accountable for the work that follows. Strategy and execution stay in one conversation, so nothing is lost in a hand-off between an adviser and a separate agency.',
    },
    {
      key: 'business-wide',
      title: 'Business-wide thinking',
      body: 'Growth problems aren’t always marketing problems, so we look at the whole business.',
      detail:
        'A weak pipeline can come from positioning, pricing, sales follow-up or the offer itself. We look at the whole picture before recommending where marketing effort should go.',
    },
    {
      key: 'tailored',
      title: 'Tailored, not templated',
      body: 'Every engagement is shaped around where the business is and where it wants to go.',
      detail:
        'There are no fixed packages. Scope, channels and pace are set by your objectives, your market and the resources you have, and they change as we learn.',
    },
    {
      key: 'partnership',
      title: 'Partnership mindset',
      body: 'Your growth is our growth, and we measure our success by yours.',
      detail:
        'We agree what success looks like at the start, report against it honestly, and adjust when something isn’t working.',
    },
  ],
} as const

export type Company = typeof company

/** Pune coordinates formatted for decorative annotations. */
export const puneCoordinates = '18.5204° N, 73.8567° E'
