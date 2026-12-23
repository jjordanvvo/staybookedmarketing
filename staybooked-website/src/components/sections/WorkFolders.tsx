import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * HOW WE WORK (home, 12/21 v2). Kolby's reference: stacked file folders, each with a tab number and a big
 * title, so three ideas fit in little space. Click a folder to open it; one open at a time.
 * 01 Strategy, 02 Technology, 03 Our commitment (names and copy from Kolby, 12/23).
 */
type Folder = { name: string; lead: string; items: { h: string; p: string }[]; link?: { to: string; label: string } }
type Props = {
  /** On /services the folders sit on the services page itself, so the 'See every service' link is hidden. */
  onServices?: boolean
}

/** The heading and paragraphs over the three parts (12/23, Kolby's words): home, /services and the prerender. */
export const HOW = {
  title: 'Built Around Your Business. Designed for Growth.',
  paragraphs: [
    "No two businesses grow the same way, and their marketing strategies shouldn't either.",
    "We take the time to understand your goals, your customers, and what drives your revenue. From there, we develop a tailored approach that combines the right marketing strategies and AI-powered systems to support your business's growth.",
    'No generic solutions. Just a strategy built around you.',
  ],
}

export const FOLDERS: Folder[] = [
  {
    name: 'Strategy',
    lead: 'Every successful campaign starts with understanding your business.',
    items: [
      { h: 'Understand Your Business', p: 'We learn how your business operates, who your ideal customers are, and what drives your revenue. This allows us to develop a strategy tailored to your goals.' },
      { h: 'Research Your Market', p: 'We analyze your competitors, study customer behavior, and identify opportunities to position your business in front of the right audience.' },
      { h: 'Test, Optimize & Scale', p: 'We test campaigns, messaging, and follow-up systems to identify what delivers results. Then we refine our approach and scale the strategies that perform best.' },
    ],
  },
  {
    name: 'Technology',
    lead: 'Smarter technology. More efficient growth.',
    items: [
      { h: 'Targeted Advertising', p: 'We leverage leading advertising platforms like Meta, Google, YouTube, and TikTok to reach your ideal customers, optimize campaign performance, and generate qualified leads.' },
      { h: 'CRM & Automation', p: "Our automated systems organize leads, streamline communication, and manage follow-ups through email, SMS, and appointment reminders, helping ensure valuable opportunities aren't overlooked." },
      { h: 'AI-Powered Solutions', p: 'From intelligent AI receptionists to automated lead engagement and campaign optimization, we use AI to streamline operations, improve response times, and create a more efficient customer acquisition process.' },
    ],
    link: { to: '/services', label: 'Explore All Services' },
  },
  {
    name: 'Our commitment',
    lead: 'Your success matters. We back that up with accountability.',
    items: [
      { h: '90-Day Performance Guarantee', p: "We establish clear, measurable goals together. If we don't reach those targets within 90 days, we continue working at no additional agency fee until we do, subject to our service agreement." },
      { h: 'Complete Ownership & Transparency', p: 'Your advertising accounts, audiences, and leads remain yours. You maintain control of your marketing assets, and advertising platforms bill you directly.' },
      { h: 'No Setup Fees. Flexible Commitments.', p: 'No upfront setup fees. Choose a month-to-month plan or a longer-term partnership based on your business needs.' },
    ],
  },
]

export default function WorkFolders({ onServices = false }: Props) {
  const [open, setOpen] = useState(0)
  // 12/21: on phones every folder starts closed (Kolby); desktop keeps Strategy open
  useEffect(() => {
    if (window.matchMedia('(max-width: 760px)').matches) setOpen(-1)
  }, [])
  const uid = useId()

  return (
    <section className="hww" id="how" aria-label="How we work">
      {/* 12/21: the 'How we work' title became a short intro paragraph (Kolby) */}
      <p className="hww-intro">{HOW.paragraphs.join(' ')}</p>

      <div className="hww-stack">
        {FOLDERS.map((f, i) => {
          const isOpen = open === i
          return (
            <article key={f.name} className={`fold fold-${i + 1}${isOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="fold-head"
                aria-expanded={isOpen}
                aria-controls={`${uid}-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="fold-tab" aria-hidden="true">0{i + 1}.</span>
                <span className="fold-name">{f.name}</span>
                <span className="fold-toggle" aria-hidden="true">{isOpen ? 'Close' : 'Open'}</span>
              </button>
              <div className="fold-body" id={`${uid}-${i}`} role="region" aria-label={f.name}>
                <div className="fold-inner">
                  <p className="fold-lead">{f.lead}</p>
                  <ul className="fold-items">
                    {f.items.map((it) => (
                      <li key={it.h}>
                        <h3>{it.h}</h3>
                        <p>{it.p}</p>
                      </li>
                    ))}
                  </ul>
                  {f.link && !onServices && (
                    <Link className="fold-link" to={f.link.to}>
                      {f.link.label}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
