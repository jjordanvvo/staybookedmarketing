/**
 * What we sell, in one place (12/18). The home menu, the /services page, the
 * problems section, the search index and the prerender all read from here,
 * so a service is named the same way everywhere.
 */

export type Service = {
  id: string
  name: string
  /** One line: what it gets the customer. */
  line: string
  /** How we actually do it: concrete steps, the credibility part. */
  how: string[]
}

export type ServiceGroup = {
  id: string
  tag: string
  title: string
  intro: string
  services: Service[]
}

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'front-end',
    tag: 'The front end',
    title: 'Bring customers in',
    intro: 'Find the people who want what you sell, and get them to raise their hand.',
    services: [
      {
        id: 'ads',
        name: 'Paid ads on every platform',
        line: 'Facebook, Instagram, Google, YouTube and more, aimed at people already shopping for what you sell.',
        how: [
          "We pull your competitors' live ads and study what they're promising before we write anything",
          'We write and design the ads ourselves and test new angles every week',
          'Every lead traces back to the ad that brought it in, so the budget moves to what works',
        ],
      },
      {
        id: 'seo',
        name: 'SEO and AI search',
        line: 'Show up when someone searches Google, or asks ChatGPT, for a business like yours.',
        how: [
          'We fix the technical problems that keep your site off the first page',
          'We write pages that answer the questions your customers actually type',
          'We get your business named in answers from ChatGPT, Gemini and Perplexity',
        ],
      },
      {
        id: 'content',
        name: 'Organic content',
        line: 'Posts and short videos that keep you in front of people between purchases.',
        how: [
          'A monthly calendar planned around your busy seasons',
          'We plan, script and edit the posts',
          'Posting handled on every account you use',
        ],
      },
      {
        id: 'influencers',
        name: 'Influencer campaigns',
        line: 'Creators your customers already follow, talking about you.',
        how: [
          'We find creators whose followers look like your buyers',
          'Outreach, briefs and contracts handled for you',
          'Each creator gets their own link or code, so you can see who actually sells',
        ],
      },
    ],
  },
  {
    id: 'back-end',
    tag: 'The back end',
    title: 'Turn leads into customers',
    intro: 'Answer every lead in minutes, follow up until they decide, and put them on your calendar.',
    services: [
      {
        id: 'lead-systems',
        name: 'Lead generation systems',
        line: 'The whole path from first click to booked appointment, built and run for you.',
        how: [
          'Landing pages and forms written to turn visitors into leads',
          'Every lead gets a reply and a few screening questions within minutes',
          'Qualified people land on your calendar, or go straight to your phone',
        ],
      },
      {
        id: 'voice-agents',
        name: 'AI voice agents',
        line: 'A receptionist that answers every call, nights and weekends included, and books the job.',
        how: [
          'Trained on your services, hours, prices and policies',
          'Answers questions, screens callers and books appointments',
          'Sends you a summary of every call and passes urgent ones straight to you',
        ],
      },
      {
        id: 'crm',
        name: 'Email, SMS and CRM automation',
        line: 'Follow-up that never forgets a lead, in a CRM you own.',
        how: [
          'Your pipeline set up in GoHighLevel, so you can see every lead and where it stands',
          'Texts and emails go out within minutes, and reminders cut no-shows',
          'Old leads and past customers get a reason to come back',
        ],
      },
    ],
  },
  {
    id: 'build',
    tag: 'Software',
    title: 'Build what you need',
    intro: "When off-the-shelf software doesn't fit how you work.",
    services: [
      {
        id: 'software',
        name: 'Software and apps',
        line: 'Websites, apps and custom tools, connected to everything above.',
        how: [
          'Websites, booking flows, client portals and internal tools',
          'Hooked into your CRM, your calendar and your ad accounts',
          'The chat on our home page that tells you if we fit is one of ours',
        ],
      },
    ],
  },
]

export const ALL_SERVICES: Service[] = SERVICE_GROUPS.flatMap((g) => g.services)
const byId = (id: string) => ALL_SERVICES.find((s) => s.id === id)!

/** Problems we solve: general on purpose, so a visitor finds theirs. */
export const PROBLEMS = [
  {
    problem: 'Not enough people know about you.',
    fix: 'We put you in front of buyers who are already looking, with paid ads, search, content and creators.',
    uses: ['ads', 'seo', 'content', 'influencers'].map(byId),
  },
  {
    problem: "Leads come in but don't buy.",
    fix: 'We answer them in minutes, ask the right questions, and book the good ones onto your calendar.',
    uses: ['lead-systems', 'crm'].map(byId),
  },
  {
    problem: 'Calls go to voicemail and old leads go cold.',
    fix: 'An AI receptionist picks up every call, and your CRM keeps following up until each person buys or says no.',
    uses: ['voice-agents', 'crm'].map(byId),
  },
  {
    problem: "Your tools don't fit how you work.",
    fix: 'We build the site, app or tool you actually need and connect it to the rest.',
    uses: ['software'].map(byId),
  },
]

/** The proof band under the hero. */
export const PROOF = [
  { big: 'Stanford and Penn', small: 'Five founders run every account. No account managers.' },
  { big: '90 days', small: "If we don't hit the goal we set together, we keep working free until we do." },
  { big: 'Minutes', small: 'How fast a new lead hears back from you, nights and weekends included.' },
  { big: 'You own it', small: 'Ad accounts, data and leads stay in your name.' },
]

/** Business types we have built for. No client names until we have permission. */
export const BUILT_FOR = ['private schools', 'psychiatry practices', 'real estate teams', 'water delivery', 'home cleaning']

export const WHY = [
  {
    head: 'One team for the whole job.',
    body: 'The people who run your ads also build your follow-up, so nothing gets lost between two agencies.',
  },
  {
    head: 'You talk to the founders.',
    body: 'No account managers and no ticket queue. The people who build your system answer your texts.',
  },
  {
    head: 'We get paid to hit a number.',
    body: "Before launch we agree on a goal. Miss it in 90 days and we keep working for free until we hit it.",
  },
  {
    head: 'No startup fee, no lock-in.',
    body: 'Month to month or longer, your choice. Ad spend goes straight to the platforms, never through us.',
  },
]
