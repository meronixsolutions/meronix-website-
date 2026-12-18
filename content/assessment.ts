/**
 * GROWTH ASSESSMENT
 * A short self-assessment. Scoring is deliberately simple and shown to the
 * visitor in full: each answer scores 0 to 3, each dimension is the average
 * of its answers, and the lowest dimensions become the suggested priorities.
 * It is a conversation starter, not a diagnosis.
 */

export type DimensionId = 'direction' | 'positioning' | 'visibility' | 'demand' | 'conversion' | 'measurement'

export type Dimension = {
  id: DimensionId
  name: string
  /** Shown when the dimension is a priority. */
  priority: string
  services: string[]
}

export const dimensions: Dimension[] = [
  {
    id: 'direction',
    name: 'Direction',
    priority: 'Agree a written marketing strategy tied to business objectives, with priorities, budgets and measures, so every activity has a reason to exist.',
    services: ['marketing-strategy'],
  },
  {
    id: 'positioning',
    name: 'Positioning',
    priority: 'Sharpen what makes you different and say it consistently. Clear positioning makes every channel work harder.',
    services: ['branding', 'graphic-design'],
  },
  {
    id: 'visibility',
    name: 'Visibility',
    priority: 'Build a reliable presence where your customers already pay attention, starting with one or two channels done properly.',
    services: ['social-media-management', 'content-creation'],
  },
  {
    id: 'demand',
    name: 'Demand',
    priority: 'Create a more predictable flow of enquiries that does not depend on referrals or a single channel.',
    services: ['b2b-lead-generation', 'performance-marketing'],
  },
  {
    id: 'conversion',
    name: 'Conversion',
    priority: 'Look at what happens after someone shows interest: landing pages, follow-up and the sales process. Often the quickest gains are here.',
    services: ['performance-marketing', 'marketing-strategy'],
  },
  {
    id: 'measurement',
    name: 'Measurement',
    priority: 'Set up tracking and simple reporting so you can see what produces customers before spending more.',
    services: ['performance-marketing', 'marketing-strategy'],
  },
]

export type Question = {
  id: string
  dimension: DimensionId | null
  prompt: string
  help?: string
  options: { value: string; label: string; score?: 0 | 1 | 2 | 3 }[]
}

export const questions: Question[] = [
  {
    id: 'model',
    dimension: null,
    prompt: 'Who do you mainly sell to?',
    options: [
      { value: 'b2b', label: 'Other businesses' },
      { value: 'b2c', label: 'Consumers' },
      { value: 'both', label: 'Both' },
    ],
  },
  {
    id: 'plan',
    dimension: 'direction',
    prompt: 'How would you describe your marketing plan?',
    options: [
      { value: 'none', label: 'We don’t really have one', score: 0 },
      { value: 'head', label: 'It’s in someone’s head', score: 1 },
      { value: 'written', label: 'It’s written down but rarely revisited', score: 2 },
      { value: 'living', label: 'Written, owned and reviewed regularly', score: 3 },
    ],
  },
  {
    id: 'goals',
    dimension: 'direction',
    prompt: 'Are your marketing goals connected to business numbers such as revenue, customers or margin?',
    options: [
      { value: 'no', label: 'Not really', score: 0 },
      { value: 'loosely', label: 'Loosely', score: 1 },
      { value: 'mostly', label: 'Mostly', score: 2 },
      { value: 'yes', label: 'Yes, explicitly', score: 3 },
    ],
  },
  {
    id: 'difference',
    dimension: 'positioning',
    prompt: 'After one visit to your website, could a new customer explain what makes you different?',
    options: [
      { value: 'no', label: 'Probably not', score: 0 },
      { value: 'vaguely', label: 'Vaguely', score: 1 },
      { value: 'mostly', label: 'Mostly', score: 2 },
      { value: 'clearly', label: 'Clearly', score: 3 },
    ],
  },
  {
    id: 'consistency',
    dimension: 'positioning',
    prompt: 'How consistent does your brand look and sound across your website, social media and sales materials?',
    options: [
      { value: 'patchwork', label: 'It’s a patchwork', score: 0 },
      { value: 'some', label: 'Some things match', score: 1 },
      { value: 'mostly', label: 'Mostly consistent', score: 2 },
      { value: 'system', label: 'Consistent, with guidelines', score: 3 },
    ],
  },
  {
    id: 'channels',
    dimension: 'visibility',
    prompt: 'How do most new customers find you?',
    options: [
      { value: 'referrals', label: 'Almost only referrals and word of mouth', score: 0 },
      { value: 'one', label: 'One main channel', score: 1 },
      { value: 'few', label: 'A few channels, unevenly', score: 2 },
      { value: 'balanced', label: 'Several channels we actively manage', score: 3 },
    ],
  },
  {
    id: 'presence',
    dimension: 'visibility',
    prompt: 'How active and useful is your presence online (website content, social media, search)?',
    options: [
      { value: 'minimal', label: 'Minimal or outdated', score: 0 },
      { value: 'occasional', label: 'Occasional activity', score: 1 },
      { value: 'regular', label: 'Regular, but without a clear plan', score: 2 },
      { value: 'planned', label: 'Regular and planned', score: 3 },
    ],
  },
  {
    id: 'predictability',
    dimension: 'demand',
    prompt: 'How predictable is the flow of new enquiries?',
    options: [
      { value: 'feast', label: 'Feast or famine', score: 0 },
      { value: 'uneven', label: 'Uneven', score: 1 },
      { value: 'steady', label: 'Fairly steady', score: 2 },
      { value: 'planned', label: 'Predictable enough to plan around', score: 3 },
    ],
  },
  {
    id: 'fit',
    dimension: 'conversion',
    prompt: 'What share of your enquiries are a good fit and turn into customers?',
    options: [
      { value: 'unknown', label: 'We don’t know', score: 0 },
      { value: 'low', label: 'Few of them', score: 1 },
      { value: 'some', label: 'A reasonable share', score: 2 },
      { value: 'high', label: 'Most of them, and we know the rate', score: 3 },
    ],
  },
  {
    id: 'attribution',
    dimension: 'measurement',
    prompt: 'Could you say which marketing activity produced last month’s new customers?',
    options: [
      { value: 'no', label: 'No', score: 0 },
      { value: 'guess', label: 'We could guess', score: 1 },
      { value: 'partly', label: 'For some channels', score: 2 },
      { value: 'yes', label: 'Yes, from our data', score: 3 },
    ],
  },
  {
    id: 'goal',
    dimension: null,
    prompt: 'What matters most over the next twelve months?',
    options: [
      { value: 'leads', label: 'More and better enquiries' },
      { value: 'brand', label: 'A stronger, clearer brand' },
      { value: 'efficiency', label: 'Getting more from current spend' },
      { value: 'markets', label: 'Entering new markets' },
      { value: 'direction', label: 'A clear plan' },
    ],
  },
]

/** The visitor's stated goal nudges which dimension is listed first when scores tie. */
const goalDimension: Record<string, DimensionId> = {
  leads: 'demand',
  brand: 'positioning',
  efficiency: 'measurement',
  markets: 'direction',
  direction: 'direction',
}

export type AssessmentResult = {
  dimensions: { id: DimensionId; name: string; score: number }[]
  overall: number
  profile: { name: string; description: string }
  priorities: { id: DimensionId; name: string; text: string; services: string[] }[]
  services: string[]
  answered: number
}

const profiles = [
  { max: 1.2, name: 'Laying foundations', description: 'The basics that make marketing effective are not yet in place. That is common, and it means the right first steps can make a visible difference.' },
  { max: 2, name: 'Building the structure', description: 'Some foundations exist, but gaps are holding growth back. Closing the most important ones first will make the rest of your effort count.' },
  { max: 2.6, name: 'Ready to climb', description: 'You have solid foundations. The opportunity now is focus: improving the few areas that limit growth and doing more of what works.' },
  { max: Infinity, name: 'Ready to scale', description: 'Your marketing is in good shape. The next step is extending what works into new audiences, offers or markets without losing what got you here.' },
]

export function scoreAssessment(answers: Record<string, string>): AssessmentResult {
  const byDim = new Map<DimensionId, number[]>()
  let answered = 0
  for (const q of questions) {
    const a = answers[q.id]
    if (!a) continue
    answered++
    if (!q.dimension) continue
    const score = q.options.find((o) => o.value === a)?.score
    if (score === undefined) continue
    byDim.set(q.dimension, [...(byDim.get(q.dimension) ?? []), score])
  }
  const dims = dimensions.map((d) => {
    const scores = byDim.get(d.id) ?? []
    return { id: d.id, name: d.name, score: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0 }
  })
  const overall = dims.reduce((a, d) => a + d.score, 0) / dims.length
  const profile = profiles.find((p) => overall < p.max)!
  const favoured = goalDimension[answers.goal ?? '']
  const priorities = [...dims]
    .filter((d) => d.score < 2.5)
    .sort((a, b) => a.score - b.score || (a.id === favoured ? -1 : b.id === favoured ? 1 : 0))
    .slice(0, 3)
    .map((d) => {
      const def = dimensions.find((x) => x.id === d.id)!
      return { id: d.id, name: d.name, text: def.priority, services: def.services }
    })
  const services = [...new Set(priorities.flatMap((p) => p.services))].slice(0, 4)
  return { dimensions: dims, overall, profile: { name: profile.name, description: profile.description }, priorities, services, answered }
}
