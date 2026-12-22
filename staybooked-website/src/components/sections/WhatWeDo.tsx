import { Link } from 'react-router-dom'
import { STEPS } from './HowWeWork'
import { serviceById } from '@/lib/services'
import find from '@/assets/wwd/find.webp'
import advertise from '@/assets/wwd/advertise.webp'
import convert from '@/assets/wwd/convert.webp'

/**
 * WHAT WE DO (home, 12/21). Same words as before, no scroll effects: each step sits in its own coloured box,
 * paired with an abstract artwork, in an edge-to-edge checkerboard (box | art, art | box, box | art).
 * Art is a code-drawn placeholder (creative/sbm-site-art) until the ChatGPT/Firefly finals land.
 */
// 12/21: Strategize keeps the lens rings; Advertise = beam over a crowd (new); Convert = the old Qualify funnel on plum
const ART = [find, advertise, convert]
const TONE = ['wwd-tone-blue', 'wwd-tone-green', 'wwd-tone-plum']
// 12/21: short button labels for phones, so each box stays square at half the screen width
const SHORT_LABEL: Record<string, string> = {
  ads: 'Paid ads', seo: 'SEO + AI search', content: 'Content', influencers: 'Influencers',
  'lead-systems': 'Lead systems', 'voice-agents': 'AI voice agents', crm: 'CRM + SMS',
  '/book': 'Strategy call',
}
const Label = ({ full, short }: { full: string; short?: string }) =>
  short ? (<><span className="wwd-long">{full}</span><span className="wwd-short">{short}</span></>) : <>{full}</>

export default function WhatWeDo() {
  return (
    <section className="wwd" id="services">
      {/* 12/21: the 'What we do' title moved into the section above (Intro.tsx); its subline was dropped (Kolby) */}
      <div className="wwd-grid">
        {STEPS.map(({ num, word, desc, short, services, cta }, i) => (
          <div key={num} className={`wwd-row${i % 2 ? ' wwd-flip' : ''}`}>
            <div className={`wwd-box ${TONE[i]}`}>
              <span className="wwd-num">{num}</span>
              <h3 className="wwd-word">{word}</h3>
              <p className="wwd-desc">
                {short ? (
                  <>
                    <span className="wwd-long">{desc}</span>
                    <span className="wwd-short">{short}</span>
                  </>
                ) : (
                  desc
                )}
              </p>
              <ul className="wwd-svcs">
                {services.map((id) => (
                  <li key={id}>
                    <Link to={`/services#${id}`}><Label full={serviceById(id).name} short={SHORT_LABEL[id]} /></Link>
                  </li>
                ))}
                {cta && (
                  <li>
                    <Link to={cta.to}><Label full={cta.label} short={SHORT_LABEL[cta.to]} /></Link>
                  </li>
                )}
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
