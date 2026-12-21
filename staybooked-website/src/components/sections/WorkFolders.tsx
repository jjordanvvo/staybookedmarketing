import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * HOW WE WORK (home, 12/21 v2). Kolby's reference: stacked file folders, each with a tab number and a big
 * title, so three ideas fit in little space. Click a folder to open it; one open at a time.
 * 12/21: order is Strategy, Results, Tools (Kolby swapped them; each keeps its colour via `tone`).
 * 01 Strategy (the homework), 02 Tools (fewer tools, built when off-the-shelf doesn't fit; replaces the old
 * 'off-the-shelf software' line), 03 Results (the guarantee and terms that used to scroll in the strip).
 */
type Folder = { name: string; tone: number; lead: string; items: { h: string; p: string }[]; link?: { to: string; label: string } }

const FOLDERS: Folder[] = [
  {
    name: 'Strategy',
    tone: 1,
    lead: 'Before we spend a dollar, we do the homework.',
    items: [
      { h: 'Study the competition', p: "We read your competitors' ads, offers and reviews, and find the gap they leave open." },
      { h: 'Understand the customer', p: 'We learn what your customers worry about, in the words they use, and write every ad and text around it.' },
      { h: 'Test, then double down', p: 'We start small with a few angles at once. Money moves to whatever books appointments. The rest gets cut.' },
    ],
  },
  {
    name: 'Results',
    tone: 3,
    lead: 'We put our own pay on the line.',
    items: [
      { h: '90-day guarantee', p: "If we don't hit the goal we set together, we work free until we do." },
      { h: 'You own everything', p: 'Ad accounts, audiences and leads stay in your name. The platforms bill you directly.' },
      { h: 'No startup fee', p: 'You pay for the program, not the setup. Month to month, or sign on longer, your choice.' },
    ],
  },
  {
    name: 'Tools',
    tone: 2,
    lead: 'Fewer tools, set up properly.',
    items: [
      { h: 'Proven software first', p: 'We use what already works for businesses like yours, set up around how you actually run things.' },
      { h: "Built when it doesn't fit", p: "When off-the-shelf software falls short, we build it: websites, booking flows, client portals and custom tools." },
      { h: 'Wired together', p: 'Everything connects to your CRM, calendar and ad accounts, so no lead gets typed in twice.' },
    ],
    link: { to: '/services', label: 'See every service' },
  },
]

export default function WorkFolders() {
  const [open, setOpen] = useState(0)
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
            <article key={f.name} className={`fold fold-${f.tone}${isOpen ? ' is-open' : ''}`}>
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
                  {f.link && (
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
