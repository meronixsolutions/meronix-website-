import { company } from '@content/company'
import { framework } from '@content/framework'
import { industries } from '@content/industries'

/**
 * Guided assistant: used when no AI provider is configured. It is NOT AI and
 * says so. It matches a question to a small set of topics written from the
 * site's approved content and points to the right page.
 */
export type GuidedService = { slug: string; name: string; summary: string; keywords: string[] }
export type GuidedReply = { text: string; links: { label: string; href: string }[] }

type Topic = { id: string; patterns: RegExp; reply: (services: GuidedService[]) => GuidedReply }

const topics: Topic[] = [
  {
    id: 'pricing',
    patterns: /\b(price|pricing|cost|fee|fees|budget|how much|rate|rates|package|packages|quote)\b/i,
    reply: () => ({
      text: 'Meronix does not publish fixed prices or packages, because every engagement is scoped around the business’s goals, stage and budget. The quickest way to get a realistic view is to share a little about your situation.',
      links: [
        { label: 'Build a project brief', href: '/start-a-project' },
        { label: 'Request a consultation', href: '/contact' },
      ],
    }),
  },
  {
    id: 'clients',
    patterns: /\b(client|clients|case stud\w*|portfolio|results|testimonials?|reviews?|worked with|examples?)\b/i,
    reply: () => ({
      text: 'Client case studies have not been published on the website yet. The Work page shows clearly labelled demonstrations of how case studies are structured. The team can talk about relevant experience directly.',
      links: [
        { label: 'See how case studies are structured', href: '/work' },
        { label: 'Ask the team', href: '/contact' },
      ],
    }),
  },
  {
    id: 'location',
    patterns: /\b(where|located|location|office|based|country|countries|india|pune|uk|usa|united states|europe|time ?zone)\b/i,
    reply: () => ({
      text: `${company.name} is headquartered in Pune, Maharashtra, India, and works with small and medium-sized businesses in India, the United States, the United Kingdom and Europe. Calls are arranged across time zones.`,
      links: [{ label: 'Contact', href: '/contact' }],
    }),
  },
  {
    id: 'process',
    patterns: /\b(process|approach|how do you work|framework|method|methodology|steps|stages)\b/i,
    reply: () => ({
      text: `Engagements follow the Meronix Growth Framework: ${framework.map((s) => s.name).join(', ')}. It starts by understanding the business and diagnosing what is really holding growth back, then moves into strategy, execution and ongoing optimisation.`,
      links: [{ label: 'Explore the framework', href: '/approach' }],
    }),
  },
  {
    id: 'difference',
    patterns: /\b(different|difference|why meronix|why you|agency|consultan\w*|unique)\b/i,
    reply: () => ({
      text: `Meronix works as a strategic partner rather than a typical agency: it thinks like a consultancy, the in-house team carries out the work, and it stays accountable for the results agreed at the start. ${company.differentiators.map((d) => d.title).join(', ')}.`,
      links: [{ label: 'About Meronix', href: '/about' }],
    }),
  },
  {
    id: 'industries',
    patterns: /\b(industry|industries|sector|sectors|b2b|retail|manufactur\w*|healthcare|education|real estate|startup|technology)\b/i,
    reply: () => ({
      text: `Meronix is equipped to support businesses across sectors including ${industries
        .slice(0, 6)
        .map((i) => i.name.toLowerCase())
        .join(', ')} and more. The Industries page shows common challenges and how each would be approached.`,
      links: [{ label: 'Explore industries', href: '/industries' }],
    }),
  },
  {
    id: 'start',
    patterns: /\b(start|begin|book|call|consult|meeting|talk|speak|contact|email|phone|reach)\b/i,
    reply: () => ({
      text: 'You can request a consultation or send a message on the contact page. If you would rather think it through first, the project brief builder takes about four minutes, and the growth assessment gives you a quick profile.',
      links: [
        { label: 'Request a consultation', href: '/contact' },
        { label: 'Build a project brief', href: '/start-a-project' },
        { label: 'Take the growth assessment', href: '/growth-assessment' },
      ],
    }),
  },
]

export function guidedReply(question: string, services: GuidedService[]): GuidedReply {
  const q = question.toLowerCase()
  // A service match is the most specific answer.
  const svc = services
    .map((s) => {
      const phrases = [s.name.toLowerCase(), ...s.keywords.map((k) => k.toLowerCase())].filter((k) => k.length > 2 && q.includes(k)).length
      // Also match when every word of the service name appears, in any order ("lead generation for B2B").
      const words = s.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && w !== 'and')
      const allWords = words.length > 0 && words.every((w) => new RegExp(`\\b${w}`).test(q)) ? 1 : 0
      return { s, hits: phrases * 2 + allWords }
    })
    .sort((a, b) => b.hits - a.hits)[0]
  const topic = topics.find((t) => t.patterns.test(q))
  if (svc && svc.hits > 0 && (!topic || ['start', 'difference', 'industries'].includes(topic.id))) {
    return { text: `${svc.s.name}: ${svc.s.summary}`, links: [{ label: `About ${svc.s.name.toLowerCase()}`, href: `/services/${svc.s.slug}` }, { label: 'Discuss it with us', href: `/contact?service=${svc.s.slug}` }] }
  }
  if (topic) return topic.reply(services)
  if (/\b(service|services|offer|do you do|what do you)\b/i.test(q)) {
    return {
      text: `Meronix offers seven services: ${services.map((s) => s.name).join(', ')}. The service explorer suggests which ones fit a particular challenge.`,
      links: [{ label: 'Find the right service', href: '/services#explorer' }],
    }
  }
  return {
    text: 'I am a guided assistant with answers on a few topics: services, pricing, the way Meronix works, industries, location and how to get started. For anything else, the team can answer directly.',
    links: [
      { label: 'See all services', href: '/services' },
      { label: 'Ask the team', href: '/contact' },
    ],
  }
}
