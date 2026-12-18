import type { CaseStudy } from '@/lib/content/schemas'

/**
 * DEMONSTRATION CASE STUDIES
 * ------------------------------------------------------------
 * These are illustrative templates that show how real case studies will be
 * presented. They describe hypothetical businesses, contain NO results,
 * metrics, logos or testimonials, and are labelled as demonstrations wherever
 * they appear. Replace them with genuine, client-approved stories in
 * Admin → Case studies, then disable "Show demonstration work" in Settings.
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: 'demo-b2b-pipeline-programme',
    clientName: 'Demonstration: Industrial components supplier',
    industry: 'Manufacturing',
    isDemo: true,
    services: ['marketing-strategy', 'b2b-lead-generation', 'content-creation'],
    summary:
      'An illustrative example of how Meronix would structure a pipeline programme for a manufacturer that relies on a small number of long-standing distributors.',
    overview:
      'This demonstration shows the structure of a B2B pipeline engagement. It describes a hypothetical manufacturer and the way the Meronix Growth Framework would be applied. It is not a record of a real project.',
    challenge:
      'The business depends on a handful of distributors for most of its orders. Leadership wants to build direct relationships with larger buyers, but has no defined target accounts, no outbound process and sales material that undersells its engineering strength.',
    initialSituation:
      'Sales are driven by relationships held by two senior people. The website explains products but not the problems they solve. There is no CRM discipline, so nobody can see where opportunities stall.',
    strategicThinking:
      'The constraint is not awareness in general but relevance to a specific set of buyers. The strategy would therefore start with an ideal customer profile built from the company’s most profitable past orders, then define messages around the engineering problems those buyers face, rather than leading with product catalogues.',
    execution:
      'Execution would include building a target account list, rewriting core sales material around buyer problems, creating technical content that demonstrates expertise, setting up a CRM pipeline with agreed stages and running a sequenced outreach programme with regular review sessions with the sales team.',
    deliverables: [
      'Ideal customer profile',
      'Target account list',
      'Positioning and messaging framework',
      'Sales deck and capability brochure',
      'Outreach sequences',
      'CRM pipeline stages and qualification criteria',
    ],
    outcomes: [
      {
        label: 'Outcomes',
        detail: 'Demonstration only. A real case study would report verified, client-approved outcomes here.',
        verified: false,
      },
    ],
    testimonial: null,
    coverImage: null,
    coverAlt: null,
    gallery: [],
    media: [],
    accent: '#ff5b1f',
    seo: {
      title: 'Demonstration: B2B Pipeline Programme',
      description: 'An illustrative case-study template showing how Meronix would structure a B2B pipeline engagement.',
    },
  },
  {
    slug: 'demo-consumer-brand-refresh',
    clientName: 'Demonstration: Growing consumer brand',
    industry: 'Consumer brands',
    isDemo: true,
    services: ['branding', 'graphic-design', 'social-media-management'],
    summary:
      'An illustrative example of a brand refresh for a consumer business whose range has outgrown its original identity.',
    overview:
      'This demonstration shows how a brand refresh engagement would be documented. The business described is hypothetical, and no results are claimed.',
    challenge:
      'The business began with one product line and has since expanded. Its name and packaging still signal the original product, its social channels look different from its packaging, and new customers struggle to understand the full range.',
    initialSituation:
      'Several freelancers have produced assets over time without shared guidelines. The tone of voice varies by channel, and the team spends a lot of time debating design choices for each new launch.',
    strategicThinking:
      'The refresh would protect the elements with genuine recognition while building a flexible system that can accommodate future product lines. Positioning would move from the product to the customer need the whole range serves.',
    execution:
      'Execution would cover brand positioning workshops, a refreshed visual identity, packaging and social templates, brand guidelines and a phased roll-out plan across channels, followed by ongoing social media management in the new identity.',
    deliverables: ['Brand positioning', 'Messaging and tone of voice', 'Visual identity system', 'Packaging templates', 'Social media templates', 'Brand guidelines'],
    outcomes: [
      {
        label: 'Outcomes',
        detail: 'Demonstration only. A real case study would report verified, client-approved outcomes here.',
        verified: false,
      },
    ],
    testimonial: null,
    coverImage: null,
    coverAlt: null,
    gallery: [],
    media: [],
    accent: '#b8a6ff',
    seo: {
      title: 'Demonstration: Consumer Brand Refresh',
      description: 'An illustrative case-study template showing how Meronix would document a brand refresh engagement.',
    },
  },
  {
    slug: 'demo-performance-rebuild',
    clientName: 'Demonstration: Education provider',
    industry: 'Education',
    isDemo: true,
    services: ['performance-marketing', 'content-creation', 'marketing-strategy'],
    summary:
      'An illustrative example of rebuilding a paid advertising programme around measurement for a training provider with seasonal enrolment.',
    overview:
      'This demonstration shows the structure of a performance marketing engagement. The organisation described is hypothetical, and the page contains no real data.',
    challenge:
      'The provider advertises before each intake, but tracking is incomplete, campaigns are rebuilt from scratch every season, and the team cannot tell which campaigns lead to enrolments.',
    initialSituation:
      'Several ad accounts exist with overlapping campaigns. Landing pages are generic, and enquiries are handled in spreadsheets, so there is no reliable link between ad spend and enrolment.',
    strategicThinking:
      'Before changing any campaign, measurement would be fixed so that every enquiry can be traced to its source and followed through to enrolment. Campaigns would then be restructured around programmes and audiences, with a test plan agreed in advance of each intake.',
    execution:
      'Execution would include a tracking audit and rebuild, consolidated account structure, programme-specific landing pages, new ad creative and copy, an enquiry handling process and weekly optimisation during each intake period.',
    deliverables: ['Tracking audit and implementation', 'Account restructure', 'Landing pages', 'Ad creative and copy', 'Reporting dashboard', 'Intake test plan'],
    outcomes: [
      {
        label: 'Outcomes',
        detail: 'Demonstration only. A real case study would report verified, client-approved outcomes here.',
        verified: false,
      },
    ],
    testimonial: null,
    coverImage: null,
    coverAlt: null,
    gallery: [],
    media: [],
    accent: '#ffae80',
    seo: {
      title: 'Demonstration: Performance Marketing Rebuild',
      description: 'An illustrative case-study template showing how Meronix would structure a performance marketing engagement.',
    },
  },
]
