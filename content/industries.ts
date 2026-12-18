/**
 * Sectors Meronix is equipped to support.
 * These are prospective markets, NOT confirmed client industries.
 */

export type Industry = {
  slug: string
  name: string
  short: string
  context: string
  challenges: string[]
  approach: string
  services: string[]
}

export const industries: Industry[] = [
  {
    slug: 'professional-services',
    name: 'Professional services',
    short: 'Consultancies, accounting, legal and advisory firms.',
    context: 'Expertise is the product, so trust and visible authority drive new business.',
    challenges: [
      'Reliance on partner networks and referrals',
      'Difficulty differentiating from similar firms',
      'Expertise that is not visible online',
    ],
    approach:
      'Sharpen positioning around specific client problems, make expertise visible through content, and build a steady flow of qualified conversations.',
    services: ['marketing-strategy', 'content-creation', 'b2b-lead-generation'],
  },
  {
    slug: 'b2b-companies',
    name: 'B2B companies',
    short: 'Businesses selling products or services to other businesses.',
    context: 'Long sales cycles and multiple decision-makers require consistent, well-aligned marketing and sales.',
    challenges: ['Unpredictable pipeline', 'Misalignment between marketing and sales', 'Complex offers that are hard to explain'],
    approach:
      'Define the ideal customer, align sales and marketing on qualification, and build multi-channel programmes that reach decision-makers.',
    services: ['b2b-lead-generation', 'marketing-strategy', 'performance-marketing'],
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing',
    short: 'Industrial, engineering and component manufacturers.',
    context: 'Strong products are often undersold by dated brands and a reliance on trade relationships.',
    challenges: ['Dated brand and sales material', 'Limited digital presence', 'Entering export markets'],
    approach:
      'Modernise brand and collateral, explain technical strengths clearly, and support domestic and international lead generation.',
    services: ['branding', 'graphic-design', 'b2b-lead-generation'],
  },
  {
    slug: 'technology',
    name: 'Technology businesses',
    short: 'Software, IT services and technology-enabled companies.',
    context: 'Crowded categories make clear positioning and efficient acquisition essential.',
    challenges: ['Similar-sounding competitors', 'Rising acquisition costs', 'Translating features into business value'],
    approach:
      'Clarify the category and point of difference, translate features into outcomes, and build measurable acquisition channels.',
    services: ['marketing-strategy', 'performance-marketing', 'content-creation'],
  },
  {
    slug: 'retail',
    name: 'Retail',
    short: 'Physical and online retailers.',
    context: 'Competition for attention is intense, and margins depend on efficient, repeatable demand.',
    challenges: ['Paid media costs', 'Inconsistent brand across channels', 'Driving repeat purchases'],
    approach:
      'Build a consistent brand presence, run disciplined paid campaigns and create content that keeps customers coming back.',
    services: ['performance-marketing', 'social-media-management', 'graphic-design'],
  },
  {
    slug: 'healthcare',
    name: 'Healthcare businesses',
    short: 'Clinics, practices, wellness and health-related businesses.',
    context: 'Trust, accuracy and sensitivity matter more than in almost any other sector.',
    challenges: ['Building trust with patients or clients', 'Communicating responsibly and accurately', 'Local visibility'],
    approach:
      'Develop a credible, reassuring brand, create accurate and helpful content reviewed by your experts, and build local visibility.',
    services: ['branding', 'content-creation', 'social-media-management'],
  },
  {
    slug: 'education',
    name: 'Education',
    short: 'Institutes, training providers and education businesses.',
    context: 'Enrolment decisions are considered and often involve several people.',
    challenges: ['Seasonal demand', 'Standing out from similar programmes', 'Converting interest into applications'],
    approach:
      'Clarify what makes the programme distinctive, plan campaigns around decision cycles and build conversion paths for enquiries.',
    services: ['marketing-strategy', 'performance-marketing', 'content-creation'],
  },
  {
    slug: 'real-estate',
    name: 'Real estate',
    short: 'Developers, brokers and property services.',
    context: 'High-value decisions rely on trust, timing and well-qualified enquiries.',
    challenges: ['Lead quality from portals and ads', 'Project launches on tight timelines', 'Differentiating projects'],
    approach:
      'Position each project clearly, run targeted campaigns and qualify enquiries so sales teams focus on serious buyers.',
    services: ['performance-marketing', 'branding', 'graphic-design'],
  },
  {
    slug: 'consumer-brands',
    name: 'Consumer brands',
    short: 'Direct-to-consumer and consumer product businesses.',
    context: 'Brand distinctiveness and community drive long-term growth more than any single campaign.',
    challenges: ['Brand recall in crowded categories', 'Creating content at the pace platforms demand', 'Efficient customer acquisition'],
    approach:
      'Build a distinctive brand, produce content at a sustainable pace and balance brand-building with performance marketing.',
    services: ['branding', 'social-media-management', 'content-creation'],
  },
  {
    slug: 'startups',
    name: 'Emerging startups',
    short: 'Early-stage companies building their first growth engine.',
    context: 'Limited budgets mean every marketing decision needs to teach you something.',
    challenges: ['Finding product-market messaging', 'Limited budget and team', 'Choosing the right first channels'],
    approach:
      'Define positioning and early messaging, run small, measurable experiments and build foundations that can scale.',
    services: ['marketing-strategy', 'branding', 'performance-marketing'],
  },
]
