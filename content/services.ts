import type { Service } from '@/lib/content/schemas'

/**
 * Service portfolio — seed content.
 * The database copy (editable in Admin → Services) takes precedence once seeded.
 * Copy rules: no guarantees, no invented results, no pricing.
 */
export const services: Service[] = [
  {
    slug: 'marketing-strategy',
    name: 'Marketing Strategy',
    shortName: 'Strategy',
    index: '01',
    tagline: 'Know where growth will come from before you spend on it.',
    headline: 'A marketing strategy built from how your business actually makes money.',
    intro:
      'We start with the business, not the channels. By understanding your market, your customers, your competition and your economics, we build a marketing strategy that tells you where to focus, what to say, which channels to use and how to measure whether it is working. Then we help you put it into action.',
    summary:
      'Business and market analysis, positioning, customer research, roadmaps, channel selection, campaign planning and growth measurement.',
    problem: {
      title: 'Activity is not the same as direction.',
      body: 'Many growing businesses are busy with marketing: posting, advertising, updating the website, trying the latest platform. What is often missing is a clear view of who the best customers are, why they buy, and which few activities move the business forward. Without that, budgets spread thin, teams chase tactics and results are hard to explain.',
      signals: [
        'Marketing spend rises, but it is unclear what it returns',
        'Each channel is run in isolation, with its own message',
        'Decisions are made on instinct rather than evidence',
        'The team is busy, but growth is flat or unpredictable',
        'Nobody can say in one sentence why customers should choose you',
      ],
    },
    approach: {
      title: 'Strategy that is specific enough to act on.',
      body: 'Our strategies are working documents, not presentations. Each recommendation ties back to a business objective, has an owner and a measure, and is sequenced against the resources you actually have.',
      principles: [
        {
          title: 'Business first',
          body: 'We look at revenue model, margins, sales cycle and capacity before choosing a single channel.',
        },
        {
          title: 'Evidence over assumption',
          body: 'Customer conversations, search and market data, and your own numbers shape the plan.',
        },
        {
          title: 'Fewer, better bets',
          body: 'We prioritise the handful of moves most likely to matter, and say clearly what to stop doing.',
        },
      ],
    },
    capabilities: [
      {
        title: 'Business and marketing analysis',
        body: 'A structured review of your offer, economics, current marketing, data and the gaps between them.',
      },
      {
        title: 'Market positioning',
        body: 'Defining the space you can credibly own, and how you differ from the alternatives your buyers consider.',
      },
      {
        title: 'Customer research',
        body: 'Interviews, surveys and data analysis to understand who buys, why they buy and what stops them.',
      },
      {
        title: 'Marketing roadmaps',
        body: 'A sequenced plan of priorities across quarters, matched to budget and team capacity.',
      },
      {
        title: 'Channel selection',
        body: 'Choosing where to show up based on where your buyers are and what each channel can realistically do.',
      },
      {
        title: 'Campaign planning',
        body: 'Turning priorities into campaigns with clear audiences, messages, assets, timelines and owners.',
      },
      {
        title: 'Growth measurement',
        body: 'Agreeing the metrics that matter, setting up tracking and building reporting you can act on.',
      },
    ],
    process: [
      { title: 'Listen', body: 'Workshops and interviews with you and your team to understand objectives and constraints.' },
      { title: 'Research', body: 'Market, competitor and customer research, plus a review of your existing data.' },
      { title: 'Diagnose', body: 'We identify the real barriers to growth and the opportunities worth pursuing.' },
      { title: 'Plan', body: 'Positioning, priorities, channels, campaigns and measurement, documented and agreed.' },
      { title: 'Activate', body: 'Our team helps put the plan into action and reviews progress with you regularly.' },
    ],
    value: [
      { title: 'Clarity', body: 'A shared, written view of where growth should come from and why.' },
      { title: 'Focus', body: 'Budget and effort concentrated on the activities most likely to matter.' },
      { title: 'Accountability', body: 'Measures agreed up front, so progress can be judged honestly.' },
    ],
    faqs: [
      {
        q: 'How long does it take to build a marketing strategy?',
        a: 'It depends on the size of the business and how much research is needed. We agree a timeline during the first conversation, once we understand the scope.',
      },
      {
        q: 'Do you only write the strategy, or do you also deliver it?',
        a: 'Both. Meronix is a consultancy that executes, so our team can run the campaigns, content and channels the strategy calls for, or work alongside your own team.',
      },
      {
        q: 'We already have a marketing plan. Can you review it?',
        a: 'Yes. A review of an existing plan against your objectives and data is often a useful starting point.',
      },
      {
        q: 'Can you guarantee growth?',
        a: 'No honest consultancy can guarantee results, because outcomes depend on markets, products and many factors outside marketing. What we commit to is rigorous thinking, transparent measurement and continuous improvement.',
      },
    ],
    related: ['branding', 'performance-marketing', 'b2b-lead-generation'],
    keywords: ['marketing strategy for SMEs', 'growth marketing consultancy', 'marketing consultancy Pune', 'go-to-market planning'],
    seo: {
      title: 'Marketing Strategy Consultancy for SMEs',
      description:
        'Meronix builds marketing strategies from how your business makes money: research, positioning, channel selection, roadmaps and measurement, then helps deliver them.',
    },
  },
  {
    slug: 'branding',
    name: 'Branding',
    shortName: 'Branding',
    index: '02',
    tagline: 'Be recognised for what makes you different.',
    headline: 'Brands that make the right customers stop, understand and choose.',
    intro:
      'A brand is more than a logo. It is the sum of what people believe about your business and how consistently you show up. We help you define a clear position, express it in words and visuals, and apply it across every place customers meet you.',
    summary:
      'Brand positioning, identity development, messaging, visual identity, brand guidelines and differentiation.',
    problem: {
      title: 'When a brand is unclear, every sale works harder.',
      body: 'Businesses often outgrow the brand they started with. The offer has evolved, the audience has shifted, and the identity no longer reflects either. The result is inconsistent communication, weak recall and price pressure, because customers cannot see why you are different.',
      signals: [
        'Customers describe you differently from how you describe yourself',
        'Your visuals vary from one channel or team to the next',
        'Competitors look and sound much the same as you',
        'You struggle to justify your pricing',
        'You are entering a new market and need to be understood quickly',
      ],
    },
    approach: {
      title: 'Strategy first, then expression.',
      body: 'We define what the brand stands for before designing how it looks. Every visual and verbal choice is tested against the positioning, so the brand works commercially as well as aesthetically.',
      principles: [
        { title: 'Grounded in the business', body: 'Your brand should help you win the customers and prices your strategy needs.' },
        { title: 'Distinctive, not decorative', body: 'We look for assets people will remember and associate with you alone.' },
        { title: 'Built to be used', body: 'Guidelines and templates your team can apply without us in the room.' },
      ],
    },
    capabilities: [
      { title: 'Brand positioning', body: 'Defining audience, category, point of difference and the reasons to believe it.' },
      { title: 'Identity development', body: 'Naming support, brand architecture and the core ideas that guide the identity.' },
      { title: 'Brand messaging', body: 'Value propositions, key messages, tone of voice and narrative for each audience.' },
      { title: 'Visual identity', body: 'Logo systems, typography, colour, imagery direction and graphic language.' },
      { title: 'Brand guidelines', body: 'Clear, practical rules and templates that keep the brand consistent everywhere.' },
      { title: 'Brand differentiation', body: 'Competitive audits and strategies for standing apart in crowded categories.' },
    ],
    process: [
      { title: 'Discover', body: 'Stakeholder interviews, customer insight and a review of your market and competitors.' },
      { title: 'Define', body: 'Positioning, personality and the brand idea, agreed before any design begins.' },
      { title: 'Express', body: 'Verbal and visual identity developed, tested and refined with you.' },
      { title: 'Equip', body: 'Guidelines, templates and key assets delivered for everyday use.' },
      { title: 'Launch', body: 'Support rolling the brand out across your website, social channels and sales material.' },
    ],
    value: [
      { title: 'Recognition', body: 'A consistent identity that becomes easier to remember over time.' },
      { title: 'Clarity', body: 'Customers understand faster what you do and who it is for.' },
      { title: 'Confidence', body: 'Your team communicates with one voice across every channel.' },
    ],
    faqs: [
      {
        q: 'Do we need a full rebrand?',
        a: 'Not always. Sometimes a sharper position and better messaging do more than a new logo. We recommend the smallest change that solves the real problem.',
      },
      {
        q: 'What do we receive at the end of a branding project?',
        a: 'That depends on scope, but typically positioning and messaging documents, a visual identity system, brand guidelines and agreed core assets.',
      },
      {
        q: 'Can you work with our existing logo?',
        a: 'Yes. If your existing identity has equity worth keeping, we build around it.',
      },
      {
        q: 'How do you make sure the brand works in practice?',
        a: 'Because our team also runs social, content and campaigns, we design brands to be used every day, and we test them in real applications.',
      },
    ],
    related: ['marketing-strategy', 'graphic-design', 'content-creation'],
    keywords: ['branding services', 'brand positioning', 'brand identity India', 'brand strategy for SMEs'],
    seo: {
      title: 'Branding Services: Positioning, Identity and Messaging',
      description:
        'Brand positioning, messaging, visual identity and guidelines for growing businesses, from strategy through to everyday use. Meronix Solutions, Pune.',
    },
  },
  {
    slug: 'social-media-management',
    name: 'Social Media Management',
    shortName: 'Social',
    index: '03',
    tagline: 'Show up consistently where your customers already spend time.',
    headline: 'Social media that builds trust, conversation and demand.',
    intro:
      'Social platforms reward consistency and relevance. We plan, create, publish and manage your social presence so it reflects your brand, engages the right audience and supports your business objectives, with reporting that shows what is working.',
    summary: 'Platform strategy, content calendars, publishing, community management and performance reporting.',
    problem: {
      title: 'Posting is easy. Building a presence is not.',
      body: 'Many businesses know social media matters but struggle to keep it going. Posts become irregular, content is created at the last minute, comments go unanswered and it is unclear whether any of it supports the business.',
      signals: [
        'Posting is irregular or stops when the team gets busy',
        'Content does not reflect the quality of your work',
        'Engagement is low, or comes from the wrong audience',
        'Messages and comments are missed',
        'There is no link between social activity and business results',
      ],
    },
    approach: {
      title: 'Fewer platforms, done properly.',
      body: 'We choose platforms based on your audience and objectives, then commit to a rhythm we can sustain with quality. Each piece of content has a purpose, and we review performance to improve what comes next.',
      principles: [
        { title: 'Purpose for every post', body: 'Awareness, trust, education or conversion: each piece earns its place.' },
        { title: 'Consistency over volume', body: 'A steady, sustainable cadence beats bursts of activity.' },
        { title: 'Two-way, not broadcast', body: 'Community management is part of the work, not an afterthought.' },
      ],
    },
    capabilities: [
      { title: 'Platform strategy', body: 'Selecting and prioritising platforms, defining roles for each and setting objectives.' },
      { title: 'Content calendars', body: 'Planned monthly themes, formats and posting schedules aligned to your campaigns.' },
      { title: 'Publishing', body: 'Preparing, scheduling and publishing content in each platform’s native format.' },
      { title: 'Community management', body: 'Monitoring and responding to comments and messages in your brand voice.' },
      { title: 'Performance reporting', body: 'Regular reports on reach, engagement and outcomes, with recommendations.' },
    ],
    process: [
      { title: 'Audit', body: 'Review of your current channels, audience, competitors and content performance.' },
      { title: 'Strategy', body: 'Platform roles, content pillars, tone and cadence agreed with you.' },
      { title: 'Calendar', body: 'A monthly plan of posts and formats shared for approval in advance.' },
      { title: 'Publish and engage', body: 'Content goes live on schedule and the community is managed daily or as agreed.' },
      { title: 'Review', body: 'Monthly reporting and adjustments based on what the data shows.' },
    ],
    value: [
      { title: 'Consistency', body: 'A reliable presence that reflects your brand every week.' },
      { title: 'Relationships', body: 'More meaningful conversations with customers and prospects.' },
      { title: 'Time back', body: 'Your team focuses on the business while we manage the channels.' },
    ],
    faqs: [
      {
        q: 'Which platforms do you manage?',
        a: 'We work across the major platforms and recommend the ones that fit your audience and objectives, rather than being everywhere at once.',
      },
      {
        q: 'Do we approve content before it is published?',
        a: 'Yes. Content calendars are shared in advance for review and approval.',
      },
      {
        q: 'Do you also create the content?',
        a: 'Yes. Our content and design teams produce the posts, graphics and video the calendar requires.',
      },
      {
        q: 'How do you measure success on social media?',
        a: 'We agree metrics linked to your objectives, such as qualified engagement, website visits or enquiries, and report on them regularly.',
      },
    ],
    related: ['content-creation', 'graphic-design', 'performance-marketing'],
    keywords: ['social media management', 'social media agency Pune', 'community management', 'content calendar'],
    seo: {
      title: 'Social Media Management for Growing Businesses',
      description:
        'Platform strategy, content calendars, publishing, community management and reporting that connect your social presence to business goals.',
    },
  },
  {
    slug: 'content-creation',
    name: 'Content Creation',
    shortName: 'Content',
    index: '04',
    tagline: 'Content that explains, persuades and earns attention.',
    headline: 'Words, video and ideas that move people to act.',
    intro:
      'Good content helps the right people understand why your business matters. We plan and produce written, visual and video content grounded in your strategy and brand, built to be useful to your audience and effective for your business.',
    summary: 'Copywriting, video content, social content, campaign concepts, content strategy and brand storytelling.',
    problem: {
      title: 'Content without a strategy is just noise.',
      body: 'Producing content is easier than ever, which means audiences have more of it than they can absorb. Content made without a clear audience, message or purpose rarely gets noticed, and the effort behind it is wasted.',
      signals: [
        'You produce content, but it does not lead to enquiries',
        'Your website and materials do not explain your value clearly',
        'There is no plan for what to create or why',
        'Your expertise is not visible to potential customers',
        'Campaigns lack a strong, memorable idea',
      ],
    },
    approach: {
      title: 'Useful first, then persuasive.',
      body: 'We start from the questions your customers are asking and the decisions they need to make. Content is planned around those moments, written in your brand voice and produced in formats that suit each channel.',
      principles: [
        { title: 'Audience questions', body: 'Content answers what buyers genuinely need to know.' },
        { title: 'One idea, many formats', body: 'Strong ideas are adapted across articles, social posts and video.' },
        { title: 'Crafted to convert', body: 'Clear structure and a next step in every piece.' },
      ],
    },
    capabilities: [
      { title: 'Copywriting', body: 'Website copy, sales material, emails, ads and long-form articles.' },
      { title: 'Video content', body: 'Concepts, scripts and production of short-form and explainer video.' },
      { title: 'Social content', body: 'Platform-native posts, carousels and short videos.' },
      { title: 'Campaign concepts', body: 'Creative ideas that give campaigns a distinctive, memorable core.' },
      { title: 'Content strategy', body: 'Topics, formats, channels and calendars tied to your objectives.' },
      { title: 'Brand storytelling', body: 'Narratives that explain who you are, what you believe and why it matters.' },
    ],
    process: [
      { title: 'Brief', body: 'Objectives, audience, message and format agreed for each piece or programme.' },
      { title: 'Concept', body: 'Ideas and outlines developed and reviewed with you.' },
      { title: 'Produce', body: 'Writing, design and video production by our in-house team.' },
      { title: 'Refine', body: 'Feedback rounds to make sure every piece is accurate and on brand.' },
      { title: 'Distribute and learn', body: 'Publishing support and performance review to inform future content.' },
    ],
    value: [
      { title: 'Credibility', body: 'Your expertise becomes visible to the people who need it.' },
      { title: 'Efficiency', body: 'One strong idea works across many channels.' },
      { title: 'Momentum', body: 'A steady flow of quality content supports every other channel.' },
    ],
    faqs: [
      {
        q: 'Can you write for technical or specialist industries?',
        a: 'Yes. We work closely with your subject-matter experts and verify technical accuracy before anything is published.',
      },
      { q: 'Do you produce video?', a: 'Yes, from concept and script to production of short-form and explainer video. Scope is agreed per project.' },
      {
        q: 'Who owns the content you create?',
        a: 'Ownership terms are set out in the engagement agreement. Typically, you own the final content created for you.',
      },
      {
        q: 'Do you use AI to write content?',
        a: 'Our team may use tools to support research and drafting, but every piece is directed, written and reviewed by people who understand your business.',
      },
    ],
    related: ['social-media-management', 'branding', 'marketing-strategy'],
    keywords: ['content creation services', 'copywriting', 'video content', 'brand storytelling'],
    seo: {
      title: 'Content Creation: Copywriting, Video and Brand Storytelling',
      description:
        'Strategic content planned around your customers’ questions: copywriting, social content, video, campaign concepts and brand storytelling.',
    },
  },
  {
    slug: 'graphic-design',
    name: 'Graphic Design',
    shortName: 'Design',
    index: '05',
    tagline: 'Design that makes your message impossible to misread.',
    headline: 'Visual communication with clarity, craft and consistency.',
    intro:
      'Design shapes how quickly people understand you and how much they trust you. Our designers create digital and print material that is consistent with your brand, clear in its message and built for the channel where it will be seen.',
    summary: 'Digital design, marketing creatives, campaign graphics, brand collateral and visual communication.',
    problem: {
      title: 'Inconsistent design quietly erodes trust.',
      body: 'When materials are designed ad hoc, by different people with different tools, the brand fragments. Sales decks, social graphics and ads stop looking like they come from the same business, and the message gets harder to understand.',
      signals: [
        'Materials look inconsistent across channels',
        'Design requests pile up or are handled at the last minute',
        'Ads and posts fail to stand out',
        'Sales material does not match the quality of your work',
        'Complex information is hard to follow',
      ],
    },
    approach: {
      title: 'Design as a system, not a series of one-offs.',
      body: 'We design within your brand system and build reusable templates, so every new piece is faster to produce and more consistent than the last.',
      principles: [
        { title: 'Message first', body: 'Every layout starts from what the audience needs to understand.' },
        { title: 'Systematic', body: 'Templates and components keep quality high and turnaround fast.' },
        { title: 'Channel aware', body: 'Designed for the format, screen and context in which it will be seen.' },
      ],
    },
    capabilities: [
      { title: 'Digital design', body: 'Website graphics, landing page visuals, email design and digital assets.' },
      { title: 'Marketing creatives', body: 'Social posts, ad creatives and promotional materials.' },
      { title: 'Campaign graphics', body: 'Cohesive visual systems that carry a campaign across every touchpoint.' },
      { title: 'Brand collateral', body: 'Presentations, brochures, stationery and sales materials.' },
      { title: 'Visual communication', body: 'Infographics and diagrams that make complex information clear.' },
    ],
    process: [
      { title: 'Brief', body: 'Purpose, audience, format and deadline agreed for each request.' },
      { title: 'Direction', body: 'Initial concepts or layouts shared for feedback.' },
      { title: 'Design', body: 'Refined designs produced within your brand system.' },
      { title: 'Review', body: 'Structured feedback rounds and quality checks.' },
      { title: 'Deliver', body: 'Final files in the formats you need, organised for reuse.' },
    ],
    value: [
      { title: 'Consistency', body: 'Every touchpoint looks like it comes from the same business.' },
      { title: 'Speed', body: 'Templates and systems shorten turnaround on future requests.' },
      { title: 'Impact', body: 'Clearer, more distinctive materials that are easier to notice and understand.' },
    ],
    faqs: [
      { q: 'Do you work within existing brand guidelines?', a: 'Yes. If you have guidelines, we follow them. If you do not, we can help create them.' },
      {
        q: 'Can you handle ongoing design requests?',
        a: 'Yes. Many clients work with us on an ongoing basis for campaign and day-to-day design needs. The arrangement is shaped around your volume and priorities.',
      },
      { q: 'What file formats do you deliver?', a: 'We deliver the formats each channel requires, plus editable source files where agreed.' },
      { q: 'Do you design for print as well as digital?', a: 'Yes, including brochures, stationery and event materials.' },
    ],
    related: ['branding', 'content-creation', 'social-media-management'],
    keywords: ['graphic design services', 'marketing creatives', 'brand collateral', 'campaign design'],
    seo: {
      title: 'Graphic Design for Marketing and Brand Communication',
      description:
        'Digital design, marketing creatives, campaign graphics and brand collateral that keep your communication clear, consistent and distinctive.',
    },
  },
  {
    slug: 'performance-marketing',
    name: 'Paid Advertising and Performance Marketing',
    shortName: 'Performance',
    index: '06',
    tagline: 'Paid media run with the discipline of an investment.',
    headline: 'Advertising that is planned, measured and improved every week.',
    intro:
      'Paid advertising can reach the right customers quickly, but it can also waste money quickly. We plan campaigns around business objectives, set up the tracking needed to measure them, and optimise continuously based on what the data shows.',
    summary:
      'Campaign strategy, audience research, campaign execution, conversion tracking, performance optimisation and reporting.',
    problem: {
      title: 'Spend without measurement is a guess.',
      body: 'Many businesses run ads without reliable tracking, clear objectives or a structured approach to testing. Budgets are spent, clicks arrive, and nobody can say with confidence which campaigns produce customers and which do not.',
      signals: [
        'You cannot connect ad spend to enquiries or sales',
        'Cost per lead or acquisition keeps rising',
        'Campaigns are set up once and rarely changed',
        'Tracking is incomplete or not trusted',
        'Landing pages do not convert the traffic you pay for',
      ],
    },
    approach: {
      title: 'Measure first, then scale what works.',
      body: 'We set up tracking before we spend, start with focused tests, and scale only the campaigns that perform against agreed metrics. Reporting is transparent and tied to business outcomes, not vanity numbers.',
      principles: [
        { title: 'Tracking before spend', body: 'Conversion tracking and analytics in place from day one.' },
        { title: 'Structured testing', body: 'Audiences, messages and creative tested deliberately, one variable at a time.' },
        { title: 'Full-funnel view', body: 'Ads, landing pages and follow-up are optimised together.' },
      ],
    },
    capabilities: [
      { title: 'Campaign strategy', body: 'Objectives, budgets, platforms and structure defined for your goals.' },
      { title: 'Audience research', body: 'Identifying and building the audiences most likely to convert.' },
      { title: 'Campaign execution', body: 'Building, launching and managing campaigns across search, social and display.' },
      { title: 'Conversion tracking', body: 'Setting up and validating the tracking needed to measure real outcomes.' },
      { title: 'Performance optimisation', body: 'Ongoing bid, budget, audience, creative and landing page improvements.' },
      { title: 'Reporting', body: 'Clear reporting on spend, results and next actions, in plain language.' },
    ],
    process: [
      { title: 'Audit', body: 'Review of existing accounts, tracking, landing pages and historical data.' },
      { title: 'Plan', body: 'Objectives, budget allocation, audiences and test plan agreed.' },
      { title: 'Build', body: 'Tracking, campaigns, creative and landing pages prepared and checked.' },
      { title: 'Launch and learn', body: 'Campaigns go live with close monitoring through the learning phase.' },
      { title: 'Optimise and scale', body: 'Continuous improvement, with budget moved towards what performs.' },
    ],
    value: [
      { title: 'Visibility', body: 'A clear picture of what your advertising spend is producing.' },
      { title: 'Efficiency', body: 'Budget directed towards the campaigns and audiences that perform.' },
      { title: 'Control', body: 'Transparent reporting and decisions you can understand.' },
    ],
    faqs: [
      {
        q: 'Which advertising platforms do you work with?',
        a: 'We work across the major search and social advertising platforms and recommend the mix that suits your audience and objectives.',
      },
      {
        q: 'What budget do we need?',
        a: 'It depends on your market, objectives and the cost of reaching your audience. We discuss realistic budgets in the first conversation.',
      },
      {
        q: 'Who owns the ad accounts?',
        a: 'We recommend that you own your advertising accounts and data, with Meronix given access to manage them.',
      },
      {
        q: 'How quickly will we see results?',
        a: 'Campaigns usually need a learning period before performance stabilises. We set realistic expectations up front and report transparently throughout. We do not guarantee specific results.',
      },
    ],
    related: ['marketing-strategy', 'b2b-lead-generation', 'content-creation'],
    keywords: ['performance marketing', 'paid advertising agency', 'PPC management', 'paid social advertising'],
    seo: {
      title: 'Paid Advertising and Performance Marketing',
      description:
        'Campaign strategy, audience research, conversion tracking and continuous optimisation, with transparent reporting tied to business outcomes.',
    },
  },
  {
    slug: 'b2b-lead-generation',
    name: 'B2B Lead Generation',
    shortName: 'Lead Gen',
    index: '07',
    tagline: 'A pipeline of the right conversations, not just more contacts.',
    headline: 'Find, engage and qualify the businesses most likely to buy.',
    intro:
      'B2B growth depends on a steady flow of qualified opportunities. We help you define who you should be talking to, build the systems that reach and engage them, and qualify interest so your sales team spends time where it matters.',
    summary:
      'Ideal customer profiling, prospect research, lead generation strategy, funnel development, qualification and pipeline optimisation.',
    problem: {
      title: 'An unpredictable pipeline makes everything harder.',
      body: 'Many B2B businesses rely on referrals and personal networks. These are valuable, but hard to scale and impossible to forecast. When pipeline is irregular, hiring, investment and planning all become guesswork.',
      signals: [
        'New business depends mostly on referrals',
        'Sales spends time on leads that never convert',
        'There is no clear definition of an ideal customer',
        'Marketing and sales disagree about lead quality',
        'Pipeline swings between too busy and too quiet',
      ],
    },
    approach: {
      title: 'Precision before volume.',
      body: 'We define the accounts and decision-makers that matter, then build a joined-up system of outreach, content and follow-up to reach them. Qualification criteria are agreed with your sales team so marketing and sales work from the same definition of a good lead.',
      principles: [
        { title: 'Ideal customer first', body: 'Clear firmographic and behavioural criteria guide every activity.' },
        { title: 'Value in every touch', body: 'Outreach that is relevant and useful, not generic and repetitive.' },
        { title: 'Sales and marketing aligned', body: 'Shared definitions, hand-offs and feedback loops.' },
      ],
    },
    capabilities: [
      { title: 'Ideal customer profiling', body: 'Defining the companies and roles most likely to value and buy from you.' },
      { title: 'Prospect research', body: 'Building targeted account and contact lists from reliable sources.' },
      { title: 'Lead generation strategy', body: 'Choosing the right mix of outbound, content, events and paid channels.' },
      { title: 'Funnel development', body: 'Landing pages, offers, nurture sequences and conversion paths.' },
      { title: 'Lead qualification', body: 'Criteria and processes that separate real opportunities from noise.' },
      { title: 'Pipeline optimisation', body: 'Measuring conversion at each stage and improving where it leaks.' },
    ],
    process: [
      { title: 'Define', body: 'Ideal customer profile, value proposition and qualification criteria.' },
      { title: 'Research', body: 'Target account lists and insight into their priorities.' },
      { title: 'Build', body: 'Messaging, sequences, content and landing pages.' },
      { title: 'Engage', body: 'Multi-channel outreach and nurture, managed and monitored.' },
      { title: 'Qualify and improve', body: 'Lead qualification, hand-off to sales and continuous optimisation.' },
    ],
    value: [
      { title: 'Predictability', body: 'A more consistent flow of opportunities you can plan around.' },
      { title: 'Focus', body: 'Sales time spent on prospects who match your ideal customer.' },
      { title: 'Alignment', body: 'Marketing and sales working from the same definitions and data.' },
    ],
    faqs: [
      {
        q: 'Do you buy or sell contact lists?',
        a: 'We do not sell lists. Prospect research is built for your specific criteria, and all outreach is designed to respect applicable privacy and marketing regulations in each market.',
      },
      {
        q: 'Can you work with our CRM?',
        a: 'Yes. We work with your existing CRM where possible and can recommend improvements to how leads are tracked.',
      },
      {
        q: 'Do you generate leads in the US, UK and Europe?',
        a: 'Yes. We work with SMEs targeting India, the United States, the United Kingdom and Europe, and adapt approach and compliance to each market.',
      },
      {
        q: 'How do you define a qualified lead?',
        a: 'Together with your sales team, using criteria such as fit, need, authority and timing that reflect how your business actually sells.',
      },
    ],
    related: ['performance-marketing', 'marketing-strategy', 'content-creation'],
    keywords: ['B2B lead generation', 'lead generation agency India', 'sales pipeline', 'ideal customer profile'],
    seo: {
      title: 'B2B Lead Generation and Pipeline Development',
      description:
        'Ideal customer profiling, prospect research, outreach, funnels and qualification that build a more predictable B2B pipeline. India, US, UK and Europe.',
    },
  },
]

export const serviceSlugs = services.map((s) => s.slug)
