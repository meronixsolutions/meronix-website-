/**
 * THE MERONIX GROWTH FRAMEWORK
 * A working framework describing how Meronix engagements are structured.
 * It is not presented as a certified or proprietary methodology.
 */

export type FrameworkStage = {
  id: 'discover' | 'diagnose' | 'strategize' | 'execute' | 'optimize' | 'scale'
  number: string
  name: string
  verb: string
  summary: string
  description: string
  questions: string[]
  outputs: string[]
  meronixRole: string
  clientRole: string
  /** Which floor band of the 3D structure represents this stage. */
  altitude: string
}

export const framework: FrameworkStage[] = [
  {
    id: 'discover',
    number: '01',
    name: 'Discover',
    verb: 'Understand',
    summary: 'Understand the business, market, customers, competition and objectives.',
    description:
      'Every engagement starts by listening. We learn how your business makes money, who your best customers are, how you compete and what you want to achieve, before forming any opinion about marketing.',
    questions: [
      'What are the business objectives for the next one to three years?',
      'Who are the most valuable customers, and why do they buy?',
      'Who else do customers consider, and why?',
      'What has been tried before, and what happened?',
    ],
    outputs: ['Stakeholder interviews', 'Market and competitor scan', 'Data and channel review', 'Agreed objectives'],
    meronixRole: 'Leads workshops, interviews and research.',
    clientRole: 'Shares context, data and access to the people who know the business.',
    altitude: 'Foundation',
  },
  {
    id: 'diagnose',
    number: '02',
    name: 'Diagnose',
    verb: 'Identify',
    summary: 'Identify growth barriers, opportunities and strategic weaknesses.',
    description:
      'We separate symptoms from causes. A shortage of leads might be a positioning problem, a conversion problem or a capacity problem. Diagnosis makes sure effort goes where it will make a difference.',
    questions: [
      'Where does the customer journey lose the most people?',
      'Is the constraint awareness, conversion, retention or capacity?',
      'Which opportunities are large enough to matter?',
      'What is working that we should protect?',
    ],
    outputs: ['Growth barrier analysis', 'Opportunity map', 'Priority recommendations'],
    meronixRole: 'Analyses findings and presents an honest diagnosis.',
    clientRole: 'Challenges and validates the findings.',
    altitude: 'Ground floor',
  },
  {
    id: 'strategize',
    number: '03',
    name: 'Strategize',
    verb: 'Design',
    summary: 'Build a customised business and marketing strategy.',
    description:
      'We turn the diagnosis into a plan: positioning, priorities, channels, campaigns, resources and measures. It is specific enough to act on and flexible enough to change as we learn.',
    questions: [
      'Where should we focus first, and what should we stop?',
      'What do we say, to whom, and where?',
      'What does success look like, and how will we measure it?',
      'What resources and timeline are realistic?',
    ],
    outputs: ['Positioning and messaging', 'Channel and campaign plan', 'Roadmap', 'Measurement framework'],
    meronixRole: 'Builds and documents the strategy.',
    clientRole: 'Agrees priorities, budget and success measures.',
    altitude: 'The plan',
  },
  {
    id: 'execute',
    number: '04',
    name: 'Execute',
    verb: 'Build',
    summary: 'Translate the strategy into campaigns, content, branding and marketing activity.',
    description:
      'This is where Meronix differs from a traditional consultancy. Our in-house team delivers the work, from brand and content to social, advertising and lead generation, so the strategy is carried out by the people who designed it.',
    questions: [
      'Are we delivering what the strategy prioritised?',
      'Is every asset on brand and on message?',
      'Is tracking in place before we launch?',
      'Are the right people informed and involved?',
    ],
    outputs: ['Campaigns', 'Content and creative', 'Brand assets', 'Channel management'],
    meronixRole: 'Delivers the work with its in-house team.',
    clientRole: 'Reviews, approves and shares feedback.',
    altitude: 'Construction',
  },
  {
    id: 'optimize',
    number: '05',
    name: 'Optimize',
    verb: 'Improve',
    summary: 'Measure performance, identify inefficiencies and improve execution.',
    description:
      'Nothing is right the first time. We measure what is happening against the agreed metrics, find what is underperforming and improve it, then report the results transparently.',
    questions: [
      'What is performing better or worse than expected?',
      'Where is budget or effort being wasted?',
      'What should we test next?',
      'What have we learned about customers?',
    ],
    outputs: ['Performance reports', 'Test results', 'Optimisation actions'],
    meronixRole: 'Measures, tests and improves continuously.',
    clientRole: 'Joins regular reviews and decisions.',
    altitude: 'Refinement',
  },
  {
    id: 'scale',
    number: '06',
    name: 'Scale',
    verb: 'Expand',
    summary: 'Develop sustainable opportunities for continued growth.',
    description:
      'Once something works reliably, we look for ways to extend it: new audiences, new markets, new channels or new offers, while keeping what already works healthy.',
    questions: [
      'Which proven activities can grow with more investment?',
      'Which new markets or audiences are ready to approach?',
      'What capabilities does the business need next?',
      'How do we keep growth sustainable?',
    ],
    outputs: ['Scaling plan', 'New market or channel tests', 'Updated roadmap'],
    meronixRole: 'Identifies and plans the next growth opportunities.',
    clientRole: 'Sets ambition and invests in what works.',
    altitude: 'The summit',
  },
]

/** Illustrative scenarios for the Growth Journey explorer. They describe how the framework would be applied; they are not client stories. */
export type JourneyScenario = {
  id: string
  label: string
  situation: string
  steps: Record<FrameworkStage['id'], string>
}

export const journeyScenarios: JourneyScenario[] = [
  {
    id: 'inconsistent-leads',
    label: 'Leads are unpredictable',
    situation: 'A B2B services firm wins most work through referrals, and the pipeline swings between too busy and too quiet.',
    steps: {
      discover: 'Interview the founders and sales team, review past wins and losses, and map how buyers currently find the firm.',
      diagnose: 'Find that the firm has no defined ideal customer and no way to reach prospects beyond its network.',
      strategize: 'Define the ideal customer profile, sharpen the value proposition and plan an outbound and content programme.',
      execute: 'Build prospect lists, write outreach sequences, create supporting content and launch the programme.',
      optimize: 'Track responses and meetings by segment, refine messaging and drop segments that do not respond.',
      scale: 'Extend the proven approach to a second segment or market once results are consistent.',
    },
  },
  {
    id: 'brand-outgrown',
    label: 'Our brand no longer fits',
    situation: 'A growing consumer business has expanded its range, but its identity and messaging still reflect where it started.',
    steps: {
      discover: 'Talk to customers and the team about how the brand is perceived today and where the business is heading.',
      diagnose: 'Identify where the current brand creates confusion and which elements are worth keeping.',
      strategize: 'Define the new positioning, brand idea and messaging hierarchy.',
      execute: 'Develop the visual identity, guidelines and launch assets, and roll them out across channels.',
      optimize: 'Monitor recognition, engagement and feedback, and refine applications that are not working.',
      scale: 'Use the stronger brand to support new product lines or new markets.',
    },
  },
  {
    id: 'ads-not-converting',
    label: 'Ad spend isn’t converting',
    situation: 'A business spends steadily on paid advertising but cannot say which campaigns produce customers.',
    steps: {
      discover: 'Review ad accounts, tracking, landing pages, sales data and the customer journey.',
      diagnose: 'Find gaps in conversion tracking and landing pages that do not match the ads’ promise.',
      strategize: 'Rebuild the campaign structure around clear objectives, audiences and a test plan.',
      execute: 'Fix tracking, launch restructured campaigns and new landing pages.',
      optimize: 'Shift budget towards proven campaigns and keep testing creative and audiences.',
      scale: 'Increase investment in what works and test adjacent audiences or platforms.',
    },
  },
  {
    id: 'invisible-online',
    label: 'We’re invisible online',
    situation: 'A well-regarded local business has little digital presence and is losing ground to newer competitors.',
    steps: {
      discover: 'Understand the business’s strengths, customers and the competitors winning attention online.',
      diagnose: 'Identify which channels matter most to its customers and the gaps in its presence.',
      strategize: 'Plan a focused digital presence: website improvements, content pillars and one or two social platforms.',
      execute: 'Produce content and design, and manage publishing and community.',
      optimize: 'Review what content earns attention and enquiries, and adjust the plan.',
      scale: 'Add channels or paid promotion once the foundations are working.',
    },
  },
]
