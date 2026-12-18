/**
 * Business challenges used by the Service Explorer and the Growth Assessment.
 * Weights express how directly a service addresses a challenge (1 = supporting, 3 = primary).
 * The mapping is editorial judgement, shown transparently to visitors.
 */

export type ServiceWeight = { slug: string; weight: 1 | 2 | 3; why: string }

export type Challenge = {
  id: string
  label: string
  description: string
  services: ServiceWeight[]
}

export const challenges: Challenge[] = [
  {
    id: 'no-clear-direction',
    label: 'We don’t have a clear marketing plan',
    description: 'Marketing happens, but without agreed priorities, measures or a link to business goals.',
    services: [
      { slug: 'marketing-strategy', weight: 3, why: 'A strategy sets priorities, channels and measures tied to your objectives.' },
      { slug: 'branding', weight: 1, why: 'Clear positioning makes every other decision easier.' },
    ],
  },
  {
    id: 'not-enough-leads',
    label: 'We aren’t getting enough enquiries',
    description: 'Demand is too low or too irregular to plan around.',
    services: [
      { slug: 'b2b-lead-generation', weight: 3, why: 'A structured pipeline programme reaches the right buyers proactively.' },
      { slug: 'performance-marketing', weight: 2, why: 'Paid campaigns can create measurable demand quickly.' },
      { slug: 'marketing-strategy', weight: 2, why: 'Diagnosis shows whether the constraint is reach, message or conversion.' },
    ],
  },
  {
    id: 'poor-lead-quality',
    label: 'Our leads are the wrong fit',
    description: 'Enquiries arrive, but too few become customers.',
    services: [
      { slug: 'b2b-lead-generation', weight: 3, why: 'Ideal customer profiling and qualification focus effort on the right prospects.' },
      { slug: 'performance-marketing', weight: 2, why: 'Audience and targeting improvements filter out poor-fit traffic.' },
      { slug: 'marketing-strategy', weight: 1, why: 'Positioning attracts the customers you actually want.' },
    ],
  },
  {
    id: 'brand-unclear',
    label: 'People don’t understand what makes us different',
    description: 'Customers compare you on price because they cannot see a clear point of difference.',
    services: [
      { slug: 'branding', weight: 3, why: 'Positioning and messaging define and communicate your difference.' },
      { slug: 'content-creation', weight: 2, why: 'Content demonstrates the difference rather than just claiming it.' },
      { slug: 'marketing-strategy', weight: 1, why: 'Competitive analysis identifies the space you can own.' },
    ],
  },
  {
    id: 'inconsistent-look',
    label: 'Our materials look inconsistent',
    description: 'Different teams and channels produce work that does not look like one business.',
    services: [
      { slug: 'graphic-design', weight: 3, why: 'Design systems and templates create consistency across materials.' },
      { slug: 'branding', weight: 2, why: 'Brand guidelines define the rules every asset should follow.' },
    ],
  },
  {
    id: 'weak-online-presence',
    label: 'We’re hard to find or follow online',
    description: 'Your digital presence does not reflect the quality of your business.',
    services: [
      { slug: 'social-media-management', weight: 3, why: 'A consistent, managed presence on the platforms your customers use.' },
      { slug: 'content-creation', weight: 2, why: 'Useful content gives people reasons to find and follow you.' },
      { slug: 'graphic-design', weight: 1, why: 'Strong visuals help your presence stand out.' },
    ],
  },
  {
    id: 'ads-wasting-money',
    label: 'Our ad spend isn’t paying back',
    description: 'You advertise, but cannot connect spend to customers.',
    services: [
      { slug: 'performance-marketing', weight: 3, why: 'Tracking, structured testing and optimisation connect spend to outcomes.' },
      { slug: 'content-creation', weight: 1, why: 'Better creative and landing page copy improve conversion.' },
    ],
  },
  {
    id: 'no-time-for-content',
    label: 'We can’t keep up with content',
    description: 'Content and posting stop whenever the team gets busy.',
    services: [
      { slug: 'content-creation', weight: 3, why: 'An in-house team produces content to a plan.' },
      { slug: 'social-media-management', weight: 2, why: 'Calendars and publishing keep your channels consistent.' },
      { slug: 'graphic-design', weight: 1, why: 'Templates speed up production.' },
    ],
  },
  {
    id: 'new-market',
    label: 'We’re entering a new market',
    description: 'Launching in a new region, segment or category where you are not yet known.',
    services: [
      { slug: 'marketing-strategy', weight: 3, why: 'Market research and a go-to-market plan reduce risk.' },
      { slug: 'branding', weight: 2, why: 'Positioning may need adapting for a new audience.' },
      { slug: 'b2b-lead-generation', weight: 2, why: 'Targeted outreach builds early pipeline in a new market.' },
    ],
  },
  {
    id: 'growth-stalled',
    label: 'Growth has stalled and we’re not sure why',
    description: 'Results have plateaued and the cause is unclear.',
    services: [
      { slug: 'marketing-strategy', weight: 3, why: 'A business-wide diagnosis finds the real constraint.' },
      { slug: 'performance-marketing', weight: 1, why: 'Data from existing campaigns often reveals where growth leaks.' },
    ],
  },
]

/** Score services for a set of selected challenges. Pure and deterministic, so it is unit tested. */
export function scoreServices(selectedIds: string[]) {
  const scores = new Map<string, { score: number; reasons: { challenge: string; why: string }[] }>()
  for (const id of selectedIds) {
    const challenge = challenges.find((c) => c.id === id)
    if (!challenge) continue
    for (const s of challenge.services) {
      const entry = scores.get(s.slug) ?? { score: 0, reasons: [] }
      entry.score += s.weight
      entry.reasons.push({ challenge: challenge.label, why: s.why })
      scores.set(s.slug, entry)
    }
  }
  return [...scores.entries()]
    .map(([slug, v]) => ({ slug, ...v }))
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
}
