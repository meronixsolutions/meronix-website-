/* ==========================================================================
   MERONIX SOLUTIONS — site content
   Everything a non-developer is likely to edit lives in this file.
   app.js reads these objects and renders the repeated parts of the site.
   ========================================================================== */

window.MERONIX = {

  /* ---- Contact details and connections ----------------------------------
     formEndpoint : the web app address of the Google Apps Script that saves each
                    enquiry to the Google Sheet and emails it. The script is in
                    the Meronix Google account. While this is null the form validates, builds the
                    brief and tells the visitor plainly that nothing was sent.
     contactEmail, phones : shown on the contact page and in the footer. */
  config: {
    formEndpoint: "https://script.google.com/macros/s/AKfycbyyk9euiPcBhlLqJQo9FospWsNoYFyc_Dk70smf6ChdKT3us6dETYTbBvCLqsCSLLPM/exec",
    contactEmail: "meronixsolutions@gmail.com",
    phones: ["+91 98989 43656", "+91 86687 36899"]
  },

  /* ---- Page metadata (title + description swap on every route change) --- */
  pages: {
    "home":       { label: "Home",          title: "Meronix Solutions | Business growth consultancy and creative studio",
                    description: "Meronix Solutions works out what is holding a business back, then builds the strategy, content, campaigns and systems that fix it." },
    "what-we-do": { label: "What we do",    title: "What we do | Meronix Solutions",
                    description: "Brand and marketing strategy, content, digital presence, customer acquisition, sales conversion and business consulting, combined around your problem." },
    "approach":   { label: "Our approach",  title: "Our approach | Meronix Solutions",
                    description: "How Meronix works: discovery, business diagnosis, opportunity identification, strategy, execution, and measurement." },
    "work":       { label: "Selected work", title: "Selected work | Meronix Solutions",
                    description: "Concept studies showing how Meronix would approach real business problems in events, services, ecommerce and hospitality." },
    "about":      { label: "About",         title: "About | Meronix Solutions",
                    description: "Meronix Solutions is a consultancy and a creative studio under one roof, built on the belief that businesses deserve better thinking." },
    "contact":    { label: "Contact",       title: "Start a conversation | Meronix Solutions",
                    description: "Tell Meronix what is happening in your business. A short brief so the first conversation starts in the right place." }
  },

  /* ---- The six capabilities ---------------------------------------------
     `key` is the patch letter used by the switchboard and the studies.      */
  capabilities: [
    {
      key: "A", id: "strategy", short: "Strategy",
      title: "Brand and marketing strategy",
      line: "Decide who you're for and what you're known for, before spending money on being seen.",
      problem: "The business is hard to describe, easy to compare on price, and marketed a little differently every month.",
      approach: "We talk to the people who run the business and, where we can, the people who buy from it. Then we write down a position you can use: who it's for, what it replaces, and why it's worth the money.",
      involves: ["Customer conversations and a market review", "A positioning and messaging document", "A marketing plan with priorities, budget logic and a calendar"],
      deliverables: ["Brand positioning", "Market and competitor research", "Marketing strategy and planning", "Customer and audience understanding", "Brand communication", "Go-to-market planning"],
      benefits: "Businesses that are launching, repositioning, or tired of competing on price.",
      feeds: "Sets the audience and the message that the studio, the channels and the campaigns all work from."
    },
    {
      key: "B", id: "studio", short: "Studio",
      title: "Creative and content studio",
      line: "Ideas, words and film that are made to do a job.",
      problem: "Content goes out on schedule and nothing happens. It looks fine and says nothing in particular.",
      approach: "Every piece starts from the strategy: one audience, one message, one thing we want them to do next. Then we make it worth watching.",
      involves: ["A content strategy with themes and formats", "Regular production of posts, reels and campaign assets", "Campaign concepts for launches and key dates"],
      deliverables: ["Social media content", "Short-form video and reels", "Creative concepts and campaigns", "Copywriting and storytelling", "Visual communication", "Content strategy and production"],
      benefits: "Brands with something good to say and no team to say it consistently.",
      feeds: "Makes the content and campaigns that the channels publish and the ad budget promotes."
    },
    {
      key: "C", id: "presence", short: "Presence",
      title: "Digital presence and growth",
      line: "Be easy to find, and worth following once you're found.",
      problem: "The business is good in person and invisible online. Or it's visible and forgettable.",
      approach: "We look at every place a customer might meet you online and fix the weakest one first. Then we manage the channels that matter and leave the rest alone.",
      involves: ["A review of your profiles, website and search presence", "Ongoing social media management", "A website or landing-page plan your developer can build from"],
      deliverables: ["Social media management", "Organic audience growth", "Digital brand presence", "Website and landing-page strategy", "Search and discoverability strategy, where relevant"],
      benefits: "Owner-led businesses with no in-house marketing team.",
      feeds: "Builds the audience and the pages that paid campaigns send people to."
    },
    {
      key: "D", id: "acquisition", short: "Acquisition",
      title: "Customer acquisition",
      line: "A repeatable way to bring in the right enquiries, at a cost you can live with.",
      problem: "Money goes into ads and nobody can say what came back.",
      approach: "We start with the numbers: what a customer is worth and what you can afford to pay for one. Campaigns are then built, tested and tuned against that figure.",
      involves: ["Paid campaign setup and management", "Landing pages built to convert one audience", "Lead capture, qualification and tracking you can read"],
      deliverables: ["Paid marketing strategy and campaign management", "Lead generation", "Campaign development", "Audience targeting", "Landing-page optimisation", "Lead qualification and acquisition systems"],
      benefits: "Businesses spending on marketing without a clear view of the return.",
      feeds: "Brings in the enquiries that the sales process has to convert."
    },
    {
      key: "E", id: "conversion", short: "Conversion",
      title: "Sales and conversion",
      line: "Turn more of the interest you already have into customers.",
      problem: "Enquiries arrive, then go quiet. Follow-up depends on who remembers.",
      approach: "We walk the path a buyer takes from first message to payment and time every step. The gaps are usually obvious once someone looks.",
      involves: ["A mapped customer journey with the drop-off points marked", "Follow-up sequences and scripts", "Changes to offers, pages and handovers, tested one at a time"],
      deliverables: ["Customer journey analysis", "Lead-to-customer conversion", "Sales funnel improvement", "Follow-up systems", "Conversion optimisation"],
      benefits: "Teams with steady leads and disappointing sales.",
      feeds: "Turns enquiries into revenue, which is what performance work measures."
    },
    {
      key: "F", id: "performance", short: "Performance",
      title: "Business consulting and performance",
      line: "Find where the business is losing money, time or momentum, and fix that first.",
      problem: "Revenue looks healthy and the bank balance disagrees.",
      approach: "We read the business like an outsider with access: numbers, processes, people, customers. You get a short list of what to change, in order, with the reasoning shown.",
      involves: ["A diagnostic of revenue, costs and operations", "A prioritised improvement plan", "Working sessions with the people who will carry it out"],
      deliverables: ["Business problem diagnosis", "Revenue and profitability analysis", "Identification of avoidable costs and inefficiencies", "Process and operational improvement", "Growth planning", "Strategic recommendations"],
      benefits: "Established businesses that have stopped improving, and founders planning the next stage.",
      feeds: "Shows what is paying back, which resets the strategy."
    }
  ],

  /* ---- Problem section: what it looks like / what it might be ----------- */
  disguises: [
    { symptom: "We need to post more.",          note: "Or nobody has decided who the posts are for." },
    { symptom: "Our ads stopped working.",       note: "Or the page they land on never answered the buyer's first question." },
    { symptom: "We need more leads.",            note: "Or the leads you have are waiting three days for a reply." },
    { symptom: "Sales are up, so we're fine.",   note: "Or margin is leaking through costs nobody has checked this year." },
    { symptom: "We need a rebrand.",             note: "Or the product is good and the right people haven't heard of it." }
  ],

  /* ---- The Switchboard ---------------------------------------------------
     `routes` lists capability keys in the order we would likely involve them. */
  challenges: [
    { id: "customers", say: "We need more customers.", routes: ["D", "C", "A"],
      look: "Where your current customers came from, and what one costs you today.",
      work: "Audience targeting, paid and organic acquisition, and the pages people land on.",
      ask:  "If enquiries doubled tomorrow, could you serve them profitably?" },
    { id: "marketing", say: "Our marketing isn't working.", routes: ["A", "B", "C"],
      look: "What “working” was supposed to mean. Most marketing fails a goal nobody wrote down.",
      work: "Positioning, content strategy, and choosing fewer channels to do properly.",
      ask:  "Which of your last ten customers came from marketing, and how do you know?" },
    { id: "brand", say: "Our brand needs a new direction.", routes: ["A", "B"],
      look: "How customers describe you when you're not in the room, next to how you describe yourself.",
      work: "Positioning, brand communication, and the visual and verbal style of everything you publish.",
      ask:  "What should people stop believing about you?" },
    { id: "convert", say: "We get leads but struggle to convert.", routes: ["E", "D", "F"],
      look: "The journey from first enquiry to first payment, timed step by step.",
      work: "Follow-up systems, funnel repair, and qualifying leads before they reach sales.",
      ask:  "How long does a new lead wait before a person replies?" },
    { id: "profit", say: "The business isn't profitable enough.", routes: ["F", "E"],
      look: "Revenue by product and customer type, set against what each one costs to deliver.",
      work: "Profitability analysis, avoidable costs, pricing and process.",
      ask:  "Which part of the business would you not start again today?" },
    { id: "growth", say: "We need a better growth strategy.", routes: ["F", "A", "D"],
      look: "Where growth has come from so far, and whether that source can carry the next stage.",
      work: "Growth planning, go-to-market, and acquisition systems that scale with you.",
      ask:  "What would have to be true for next year to be twice this one?" }
  ],

  /* ---- The Meronix Line (five moves) ------------------------------------ */
  moves: [
    { name: "Understand", text: "We learn the business before we have opinions about it. The numbers, the customers, the history, the things that keep you up.", note: "the business as we find it" },
    { name: "Diagnose",   text: "We separate symptoms from causes and name the two or three issues that explain most of the problem.", note: "symptom, cause, opportunity" },
    { name: "Design",     text: "We write a practical plan: what to do, in what order, what it should cost, and how we'll know it worked.", note: "the plan, step by step" },
    { name: "Execute",    text: "We do the work. Strategy, content, campaigns and systems are built by the people who planned them.", note: "work in market" },
    { name: "Improve",    text: "We measure against the plan, keep what works, change what doesn't, and go round again.", note: "go round again" }
  ],

  /* ---- Approach page: six stages ---------------------------------------- */
  stages: [
    { name: "Discovery", move: "Understand",
      what: "We listen first. Conversations with you and your team, then a look through the numbers, the website, the ad accounts and the reviews.",
      ask:  "What does a good year look like? Where does the money come from? What have you already tried?",
      get:  "A written summary of the business as we understand it. If we've got something wrong, this is where you'll catch it." },
    { name: "Business diagnosis", move: "Diagnose",
      what: "We look for causes. Why enquiries slowed, where customers drop out, which costs grew quietly.",
      ask:  "When did this start? What changed around then? Who notices first when it goes wrong?",
      get:  "A diagnosis in plain language: the few issues that explain most of the problem." },
    { name: "Opportunity identification", move: "Diagnose",
      what: "Problems are half the picture. We also look for what is being underused: an audience, a product, a channel, a price.",
      ask:  "What sells without effort? Who are your best customers, and what do they have in common?",
      get:  "A ranked list of opportunities, with the effort and likely value of each." },
    { name: "Strategy development", move: "Design",
      what: "We turn the diagnosis into a plan with an order of work, owners, budget logic and measures of success.",
      ask:  "What can the team realistically carry? What is the budget protecting?",
      get:  "A strategy you could hand to a new hire, and they would know what to do on Monday." },
    { name: "Execution", move: "Execute",
      what: "We carry the plan out: content, campaigns, pages, follow-up systems, process changes. One team from start to finish.",
      ask:  "What needs your sign-off, and what can we just get on with?",
      get:  "Work in market, with regular updates on what is live and what is next." },
    { name: "Measurement and improvement", move: "Improve",
      what: "We compare results with the plan and say plainly what worked. Then we adjust and repeat.",
      ask:  "Knowing what we know now, what would we do differently?",
      get:  "Reports you can read without a glossary, and the next round of improvements." }
  ],

  /* ---- Selected work ------------------------------------------------------
     To add a real project, copy an entry and set:
       kind:     "Case study"            (anything other than "Concept study")
       client:   "Client name"           (only with permission)
       outcomes: ["Verified result one", "Verified result two"]
       image:    "assets/project-name.jpg"  (optional; the drawn plate is the fallback)
     Leave `outcomes` null and no results block is claimed.                  */
  projects: [
    {
      id: "late-sellout", kind: "Concept study", client: null,
      title: "The event that fills up late",
      sector: "Events and community",
      caps: ["A", "B", "D", "F"],
      plate: { motif: "tickets", bg: "#FFB000", fg: "#17122B", accent: "#2A35F5" },
      image: null,
      challenge: "A community events business runs gatherings people love, but tickets only move in the final week. Every event is a gamble on cash flow, and nobody is sure which promotion did the selling.",
      thinking: [
        "Late sales usually mean people like the event and feel no reason to commit early. We'd treat it as a positioning and timing problem before treating it as an advertising problem.",
        "The audience already exists. Past attendees are the cheapest route to the next full room, so we'd start with them.",
        "Profit per event matters more than attendance. We'd cost each format and find out which ones deserve more dates."
      ],
      work: ["Positioning for the community and each event format", "An awareness calendar that starts weeks earlier", "Content built around past attendees and their stories", "Paid and referral acquisition for new audiences", "A simple profitability view for every event"],
      outcomes: null
    },
    {
      id: "quiet-pipeline", kind: "Concept study", client: null,
      title: "Plenty of enquiries, not enough clients",
      sector: "Professional services",
      caps: ["E", "B", "F"],
      plate: { motif: "pipeline", bg: "#2A35F5", fg: "#E9E6F0", accent: "#FFB000" },
      image: null,
      challenge: "A services firm gets steady enquiries from referrals and search. Most go quiet after the first call, and the partners have concluded they need more leads.",
      thinking: [
        "More leads into a leaking funnel is an expensive way to stay the same size. We'd time the path from enquiry to proposal first.",
        "People buying expertise want evidence of thinking. Follow-up should teach them something useful each time.",
        "The firm probably can't see where deals stall. A simple pipeline view changes the conversation among the partners."
      ],
      work: ["Journey mapping from first enquiry to signed engagement", "A follow-up sequence built around useful content", "A review of how proposals and pricing are presented", "A pipeline view the partners can read at a glance"],
      outcomes: null
    },
    {
      id: "hidden-product", kind: "Concept study", client: null,
      title: "A good product nobody has heard of",
      sector: "D2C and ecommerce",
      caps: ["A", "B", "C", "D"],
      plate: { motif: "signal", bg: "#17122B", fg: "#E9E6F0", accent: "#FFB000" },
      image: null,
      challenge: "A small consumer brand has repeat customers and strong reviews. New customer numbers are flat, and advertising costs keep climbing.",
      thinking: [
        "Repeat purchase says the product is right. The gap is discovery, so we'd study how the loyal customers first found it.",
        "Rising ad costs often trace back to vague targeting and a page that makes the buyer work. We'd fix the page before raising the budget.",
        "The brand's story is doing less than it could. Reviews and customer language are raw material for content."
      ],
      work: ["Audience research with existing customers", "A positioning and message refresh", "A landing-page rebuild plan", "Short-form video drawn from customer stories", "Paid campaigns tested against a target cost per customer"],
      outcomes: null
    },
    {
      id: "full-tables", kind: "Concept study", client: null,
      title: "Full tables, thin margins",
      sector: "Hospitality and lifestyle",
      caps: ["F", "E", "C"],
      plate: { motif: "tables", bg: "#E8320F", fg: "#17122B", accent: "#E9E6F0" },
      image: null,
      challenge: "A neighbourhood restaurant group is busy most nights. The owners work harder every year and take home about the same.",
      thinking: [
        "A full room hides a lot. We'd break revenue down by dish, time of day and channel, then set it against what each costs to deliver.",
        "Delivery platforms, discounts and waste are the usual places margin escapes. We'd measure each one before cutting anything.",
        "Once the profitable core is clear, marketing has a sharper job: sell more of that."
      ],
      work: ["Revenue and cost analysis by product and channel", "A list of avoidable costs, with the effort to fix each", "Menu and offer changes", "Marketing refocused on the highest-margin occasions"],
      outcomes: null
    }
  ],

  /* ---- Who we work with ---------------------------------------------------- */
  sectors: [
    { name: "Retail and consumer brands",        stuck: "Customers who visit once and don't come back." },
    { name: "Hospitality and lifestyle",         stuck: "Busy rooms, thin margins." },
    { name: "Professional services",             stuck: "Referrals that have stopped being enough." },
    { name: "Events and experiences",            stuck: "Tickets that sell too late." },
    { name: "D2C and ecommerce",                 stuck: "Ad costs rising faster than orders." },
    { name: "Startups and emerging businesses",  stuck: "A product that is ahead of its story." },
    { name: "Service and growing businesses",    stuck: "Growth that outran the systems." }
  ],

  /* ---- Why Meronix: the brief as sent / the brief as returned ------------- */
  briefs: [
    { sent: "Run our ads.",              back: "Find out why the last ads didn't pay back. Then run better ones." },
    { sent: "Post three times a week.",  back: "Decide what you want people to do. Then post what gets them there." },
    { sent: "Redesign the logo.",        back: "Check whether the logo is the problem. It rarely is." },
    { sent: "Get us more leads.",        back: "Convert the leads you have. Then add more." }
  ],

  principles: [
    { name: "Understanding before execution",       text: "We don't recommend anything until we can explain your business back to you." },
    { name: "Creativity with commercial purpose",   text: "Every idea has a job. If we can't say what it's for, it doesn't go out." },
    { name: "Strategy connected to implementation", text: "The people who write the plan also do the work, so the plan has to be doable." },
    { name: "Solutions shaped around the business", text: "We combine capabilities to fit the problem. You never buy a service you don't need." },
    { name: "Continuous improvement",               text: "We measure, report plainly and adjust. The first version is where the learning starts." }
  ],

  /* ---- About: beliefs + team ------------------------------------------------
     Add real people to `team` and their profiles appear:
       { name: "Full name", role: "Role", bio: "Two honest sentences.", image: "assets/name.jpg" } */
  beliefs: [
    "Understand first. Opinions later.",
    "A campaign can't fix a business model.",
    "Creative work should earn its keep.",
    "Plans belong to the people who carry them out.",
    "Say what the numbers say."
  ],
  team: [],

  /* ---- Contact form options --------------------------------------------- */
  countries: ["India", "United States", "United Kingdom", "Germany", "France", "Netherlands", "Ireland", "Spain", "Italy", "United Arab Emirates", "Singapore", "Australia", "Canada"],
  industries: ["Retail and consumer brands", "Hospitality and lifestyle", "Professional services", "Events and experiences", "D2C and ecommerce", "Startup or emerging business", "Other service business", "Something else"]
};
