import { Link } from 'react-router-dom'
import { STEPS } from './HowWeWork'
import { serviceById } from '@/lib/services'
import strategize from '@/assets/wwd/strategize-shape.webp'
import advertise from '@/assets/wwd/advertise-shape.webp'
import convert from '@/assets/wwd/convert-shape.webp'

/**
 * WHAT WE DO (home). Same words as before. 12/22 (Kolby): the art is no longer square. Each step is a full-width
 * row with a large loose silhouette (transparent webp) and the headline and copy running over it, sides alternating.
 * Art is drawn by creative/sbm-site-art/make_silhouettes.py. The square versions are find/advertise/convert.webp.
 */
const ART = [strategize, advertise, convert]
// 12/21: short button labels for phones, so each box stays square at half the screen width
const SHORT_LABEL: Record<string, string> = {
  ads: 'Paid ads', seo: 'SEO + AI search',
  'lead-systems': 'Lead systems', 'voice-agents': 'AI voice agents', crm: 'CRM + SMS',
  '/book': 'Strategy call',
}
const Label = ({ full, short }: { full: string; short?: string }) =>
  short ? (<><span className="wwd-long">{full}</span><span className="wwd-short">{short}</span></>) : <>{full}</>

export default function WhatWeDo() {
  return (
    <section className="wwd" id="services">
      {/* 12/21: the 'What we do' title moved into the section above (Intro.tsx); its subline was dropped (Kolby) */}
      <div className="wdo">
        {STEPS.map(({ num, word, desc, short, services, cta }, i) => (
          <div key={num} className={`wdo-row wdo-${i + 1}`}>
            <img className="wdo-art" src={ART[i]} alt="" loading="lazy" width={1600} height={1200} />
            <div className="wdo-copy">
              <span className="wdo-num">{num}</span>
              <h3 className="wdo-word">{word}</h3>
              <p className="wdo-desc">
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
          </div>
        ))}
      </div>
    </section>
  )
}
