export const GUIDES = [
  {
    path: '/guides/cost-per-lead',
    title: 'How to calculate cost per lead',
    description: 'Divide campaign spend by the number of new leads the campaign generated. If $600 in ads brings in 30 new inquiries, each lead costs $20.',
    sections: [
      {
        heading: 'Count each person once',
        text: 'Imagine a homeowner fills out your estimate form on Monday and calls on Tuesday. Your ad dashboard may show two conversions. Match the phone number or email in your contact list and count one new lead.',
      },
      {
        heading: 'Check who you can serve',
        text: 'Suppose 10 of those 30 inquiries came from outside your service area. That leaves 20 local leads. Divide $600 by 20 and you get $30 per local lead. Keep both figures so you can see what location targeting costs you.',
      },
      {
        heading: 'Compare the next campaign',
        text: 'Use the same definition of a new lead for both campaigns. If one brings in cheaper inquiries, check how many people from each group actually schedule an estimate before you shift your budget.',
      },
    ],
  },
  {
    path: '/guides/cost-per-booked-appointment',
    title: 'How to calculate cost per booked appointment',
    description: 'Divide campaign spend by the number of appointments booked by leads from that campaign. If $600 in ads generates 12 bookings, each booking costs $50.',
    sections: [
      {
        heading: 'Match bookings to the original leads',
        text: 'Start with the people who responded to your ads in a given week. Give each person the same amount of time to book, such as 14 days. Include a Friday lead who schedules the following Monday. Count a rescheduled visit once.',
      },
      {
        heading: 'Check how many people showed up',
        text: 'Suppose three of those 12 bookings were no-shows. You held nine appointments, so each attended appointment cost $66.67. Tracking both figures tells you how much empty calendar slots cost the business.',
      },
      {
        heading: 'Find where bookings drop off',
        text: 'Look at the last ten inquiries that never made it onto your calendar. Did they miss the first call, ask for times you could not offer, or stop at the booking form? Start with the most common reason and test one change.',
      },
    ],
  },
]

export function GuideLinks() {
  return (
    <section className="section section-offwhite">
      <div className="wrap">
        <h2 className="title">Measure your ad spend</h2>
        {GUIDES.map(guide => (
          <p className="body" key={guide.path}><a className="underline" href={guide.path}>{guide.title}</a></p>
        ))}
      </div>
    </section>
  )
}

export function GuideArticle({ guide }: { guide: typeof GUIDES[number] }) {
  return (
    <main className="legal">
      <article className="legal-inner">
        <h1 className="legal-title">{guide.title}</h1>
        <p className="legal-body">{guide.description}</p>
        {guide.sections.map(section => (
          <section key={section.heading} className="legal-section">
            <h2 className="legal-heading">{section.heading}</h2>
            <p className="legal-body">{section.text}</p>
          </section>
        ))}
        <a className="contact-book-btn btn-tan mt-8" href="/book">Book a free strategy call</a>
      </article>
    </main>
  )
}
