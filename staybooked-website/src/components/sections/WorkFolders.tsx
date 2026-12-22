import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * HOW WE WORK (home, 12/21 v2). Kolby's reference: stacked file folders, each with a tab number and a big
 * title, so three ideas fit in little space. Click a folder to open it; one open at a time.
 * 01 Strategy (the homework), 02 Tools (12/21: the modern systems we run: ad platforms, GoHighLevel, AI), 03 Results (the guarantee and terms that used to scroll in the strip).
 */
type Folder = { name: string; lead: string; items: { h: string; p: string }[]; link?: { to: string; label: string } }
type Props = {
  /** On /services the folders sit on the services page itself, so the 'See every service' link is hidden. */
  onServices?: boolean
}

export const FOLDERS: Folder[] = [
  {
    name: 'Strategy',
    lead: 'Before we spend a dollar, we sit down with you.',
    items: [
      { h: 'Learn your business', p: "We meet with you to learn how you make money, who your best customers are and what's worked before. That tells us the right approach and the right tools for the job." },
      { h: 'Study the market', p: "We read your competitors' ads, offers and reviews, and learn what your customers worry about, in the words they use." },
      { h: 'Test, then scale', p: "We test everything: the ads, the pages, the offers and the follow-up. We don't stop at more clicks. We track what turns into customers, adjust until the numbers are at their best, then scale what works." },
    ],
  },
  {
    name: 'Tools',
    lead: 'Modern systems, run by people who use them every day.',
    items: [
      { h: 'Ad platforms', p: 'Meta, Google, YouTube, TikTok and AI ads on the new AI platforms, set up with tracking that tells each platform who actually became a customer, so it finds more people like them.' },
      { h: 'CRM and automation', p: 'GoHighLevel keeps every lead in one place. Texts, emails and reminders go out on their own until the lead books or says no.' },
      { h: 'AI that does real work', p: "AI receptionists answer calls and texts when you can't, and AI helps us make and test more ads in less time." },
    ],
    link: { to: '/services', label: 'See every service' },
  },
  {
    name: 'Results',
    lead: 'We put our own pay on the line.',
    items: [
      { h: '90-day guarantee', p: "If we don't hit the goal we set together, we work free until we do." },
      { h: 'You own everything', p: 'Ad accounts, audiences and leads stay in your name. The platforms bill you directly.' },
      { h: 'No startup fee', p: 'You pay for the program, not the setup. Month to month, or sign on longer, your choice.' },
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
      <p className="hww-intro">
        Every business is different. A clinic, a contractor and an online store don't win customers the same
        way, so we don't hand anyone a template. We start by learning how your business actually makes money,
        then build the plan around it. Here's what that looks like.
      </p>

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
