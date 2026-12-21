import { Link } from 'react-router-dom'
import { STEPS } from './HowWeWork'
import { serviceById } from '@/lib/services'
import PaperPlane from '@/components/ui/PaperPlane'
import find from '@/assets/wwd/find.webp'
import qualify from '@/assets/wwd/qualify.webp'
import book from '@/assets/wwd/book.webp'

/**
 * WHAT WE DO (home, 12/21). Same words as before, no scroll effects: each step sits in its own coloured box,
 * paired with an abstract artwork, in an edge-to-edge checkerboard (box | art, art | box, box | art).
 * Art is a code-drawn placeholder (creative/sbm-site-art) until the ChatGPT/Firefly finals land.
 */
const ART = [find, qualify, book]
const TONE = ['wwd-tone-blue', 'wwd-tone-green', 'wwd-tone-plum']

export default function WhatWeDo() {
  return (
    <section className="wwd" id="services">
      {/* 12/21: the title and its line are printed on a paper plane that crosses from the hero into this section.
          The real h2/p stay for search and screen readers; the plane's text is decorative. */}
      <header className="wwd-head wwd-head-plane">
        <h2 className="sr-only">What we do</h2>
        <p className="sr-only">One team runs all of it: we find your customers, answer them, and put them on your calendar.</p>
        <PaperPlane
          title={['What we', 'do']}
          line={['One team runs all of it:', 'we find your customers, answer them,', 'and put them on your calendar.']}
        />
        <p className="body wwd-sub wwd-sub-mobile" aria-hidden="true">
          One team runs all of it: we find your customers, answer them, and put them on your calendar.
        </p>
      </header>

      <div className="wwd-grid">
        {STEPS.map(({ num, word, desc, services }, i) => (
          <div key={num} className={`wwd-row${i % 2 ? ' wwd-flip' : ''}`}>
            <div className={`wwd-box ${TONE[i]}`}>
              <span className="wwd-num">{num}</span>
              <h3 className="wwd-word">{word}</h3>
              <p className="wwd-desc">{desc}</p>
              <ul className="wwd-svcs">
                {services.map((id) => (
                  <li key={id}>
                    <Link to={`/services#${id}`}>{serviceById(id).name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`wwd-art ${TONE[i]}`}>
              <img src={ART[i]} alt="" loading="lazy" width={1000} height={1000} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
