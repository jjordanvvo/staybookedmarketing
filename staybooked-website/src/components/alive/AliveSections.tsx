import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Word, { MOBILE_MAX } from './Word'
import { stageBus } from './scenes'
import { SERVICE_LINKS, STEPS } from '@/components/sections/HowWeWork'
import { FOLDERS, HOW } from '@/components/sections/WorkFolders'
import FitCheck from '@/components/sections/FitCheck'
import LeadForm from '@/components/ui/LeadForm'
import { ABOUT } from '@/lib/about'
import { FAQS } from '@/lib/faqs'

/**
 * The home page's sections (12/22 rebuild). Same words as before: label, title and copy as one block on the left,
 * so the ribbon on the right can turn into the thing each one is about. Every section names its scene
 * (data-scene, see scenes.ts) and on phones the drawing is pinned behind the words (the hero leaves it a window, data-slot, to start in). The wording still
 * comes from the shared data files, so the prerender and the other pages stay in step.
 */

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M16.17 11 10.8 5.64l1.42-1.42L20 12l-7.78 7.78-1.42-1.42L16.17 13H4v-2z" fill="currentColor" />
  </svg>
)
const Slot = () => <div className="lv-slot" data-slot="" aria-hidden="true" />

export function HeroScene() {
  const agency = useRef<HTMLSpanElement>(null)
  // the second line is set to exactly the width of the first, so the two read as one block
  const fitAgency = (w: number) => {
    const el = agency.current
    if (!el) return
    el.style.fontSize = '100px'
    const natural = el.getBoundingClientRect().width || 1
    el.style.fontSize = `${((w / natural) * 100).toFixed(2)}px`
  }
  return (
    <header className="lv-sec lv-hero" id="hero" data-scene="hero">
      <h1 className="lv-hero-title">
        <span className="lv-sr">A new way to scale your business.</span>
        <Word text="A NEW WAY" fill={0.48} fillM={0.98} cap={40} capM={70} className="lv-fire" onFit={fitAgency} />
        <span className="lv-agency" ref={agency} aria-hidden="true">to scale your business.</span>
      </h1>
      <Slot />
      <div className="lv-hero-foot">
        <p className="lv-body lv-body-lg">We help businesses attract high-quality leads through AI-powered lead generation systems and strategic social media marketing.</p>
        <div className="lv-btns">
          <a className="lv-btn" href="/book">Talk with us</a>
          <a className="lv-btn lv-btn-ghost" href="#services">See how</a>
        </div>
      </div>
    </header>
  )
}

export function WhyScene() {
  return (
    <section className="lv-sec lv-why" id="pitch" data-scene="why">
      <div className="lv-left">
        <p className="lv-label lv-rv">
          <span>Beyond traditional marketing</span>
        </p>
        <Word text="MORE THAN LEADS." className="lv-word-clay" />
        <div className="lv-copy lv-copy-wide">
          <h2 className="lv-lead lv-rv">
            <span className="lv-sr">More Than Leads. </span>A Smarter Way to Grow.
          </h2>
          <p className="lv-body lv-body-lg lv-rv">
            Most marketing agencies focus on getting you leads. But generating interest is only half the equation.
          </p>
          <p className="lv-body lv-body-lg lv-rv">
            We combine strategic social media marketing with AI-powered lead generation and automated follow-up systems
            to help your business attract the right prospects and turn more opportunities into customers.
          </p>
        </div>
      </div>
    </section>
  )
}

const STEP_SCENE = ['plan', 'cast', 'convert']

export function StepScene({ i }: { i: number }) {
  const s = STEPS[i]
  return (
    <section className="lv-sec lv-step" id={i === 0 ? 'services' : undefined} data-scene={STEP_SCENE[i]}>
      <div className="lv-left">
        <p className="lv-label lv-rv">
          <b>{s.num}</b>
          <i />
          <span>How it works</span>
        </p>
        <Word text={s.word.toUpperCase()} />
        <div className="lv-copy">
          <h3 className="lv-lead lv-rv">
            <span className="lv-sr">{s.word}. </span>{s.lead}
          </h3>
          <p className="lv-body lv-body-lg lv-rv">{s.desc}</p>
          {s.cta && (
            <Link className="lv-btn lv-rv" to={s.cta.to}>
              <span>{s.cta.label}</span>
              <Arrow />
            </Link>
          )}
          {s.services.length > 0 && (
            <div className="lv-explore lv-rv">
              <p>Explore Our Services:</p>
              <ul className="lv-pills">
                {s.services.map((id) => (
                  <li key={id}>
                    <Link to={`/services#${id}`}>
                      <span>{SERVICE_LINKS[id]}</span>
                      <Arrow />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function HowScene() {
  // on phones every part starts closed, as the folders did; desktop keeps Strategy open. Decided before the first
  // paint: opening one and then closing it made the page 430px shorter under anyone arriving on a /#section link
  const [open, setOpen] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(`(max-width: ${MOBILE_MAX - 1}px)`).matches ? -1 : 0,
  )
  const uid = useId()
  // the stage pulls the open part's layer forward
  useEffect(() => {
    stageBus.howTab = open
  }, [open])

  return (
    <section className="lv-sec lv-how" id="how" data-scene="how" aria-label="How we work">
      <div className="lv-left lv-left-wide">
        <p className="lv-label lv-rv">
          <span>How we work</span>
        </p>
        <div className="lv-copy lv-copy-how">
          <h2 className="lv-lead lv-rv">
            Built Around Your Business. <span>Designed for Growth.</span>
          </h2>
          {HOW.paragraphs.map((p) => (
            <p className="lv-body lv-body-lg lv-rv" key={p}>{p}</p>
          ))}
        </div>
        <div className="lv-tabs">
          {FOLDERS.map((f, i) => {
            const isOpen = open === i
            return (
              <article key={f.name} className={`lv-tab${isOpen ? ' is-open' : ''}`}>
                <h3 className="lv-tab-h">
                  <button
                    type="button"
                    className="lv-tab-btn"
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="lv-tab-n" aria-hidden="true">0{i + 1}</span>
                    <span className="lv-tab-w">{f.name}</span>
                    <span className="lv-tab-t" aria-hidden="true">{isOpen ? 'Close' : 'Open'}</span>
                  </button>
                </h3>
                <div className="lv-tab-body" id={`${uid}-${i}`} role="region" aria-label={f.name}>
                  <div className="lv-tab-inner">
                    <div className="lv-tab-pad">
                      <p className="lv-tab-lead">{f.lead}</p>
                      <ul className="lv-items">
                        {f.items.map((it) => (
                          <li key={it.h}>
                            <h4>{it.h}</h4>
                            <p>{it.p}</p>
                          </li>
                        ))}
                      </ul>
                      {f.link && (
                        <Link className="lv-more" to={f.link.to}>
                          <span>{f.link.label}</span>
                          <Arrow />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function SystemScene() {
  return (
    <section className="lv-sec lv-system" id="the-system" data-scene="system">
      <div className="lv-left">
        <Word text="SYSTEM" className="lv-word-sky" />
        <div className="lv-copy">
          <h2 className="lv-lead lv-rv">
            Want to See How <span>It All Works?</span>
          </h2>
          <p className="lv-body lv-body-lg lv-rv">
            Explore the technology, automation, and marketing systems behind our approach. See how everything works
            together to attract qualified leads, streamline follow-ups, and help turn prospects into customers.
          </p>
          <Link className="lv-btn lv-btn-ghost lv-rv" to="/the-system">
            <span>Explore Our System</span>
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function AboutScene() {
  return (
    <section className="lv-sec lv-about" id="about" data-scene="about">
      <div className="lv-left">
        <Word text={ABOUT.title.toUpperCase()} className="lv-word-clay" />
        <div className="lv-copy">
          <h2 className="lv-sr">{ABOUT.title}</h2>
          <h3 className="lv-lead lv-rv">
            {ABOUT.lead[0]} <span>{ABOUT.lead[1]}</span>
          </h3>
          {ABOUT.paragraphs.map((p, i) => (
            <p className={`lv-body${i ? '' : ' lv-body-lg'} lv-rv`} key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FitScene() {
  return (
    <div className="lv-fit" data-scene="fit">
      <FitCheck />
    </div>
  )
}

export function FaqScene() {
  const [open, setOpen] = useState<number | null>(null)
  const uid = useId()
  return (
    <section className="lv-sec lv-faq" id="faq" data-scene="faq">
      <div className="lv-left lv-left-wide">
        <h2 className="lv-label lv-rv">
          <span>Questions people ask us</span>
        </h2>
        <Word text="QUESTIONS" />
        <div className="lv-faq-col">
          <div className="lv-faq-list">
            {FAQS.map((item, i) => {
              const isOpen = open === i
              return (
                <div className={`lv-faq-item${isOpen ? ' is-open' : ''}`} key={item.q}>
                  <h3 className="lv-faq-h">
                    <button
                      type="button"
                      className="lv-faq-q"
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                    >
                      <span>{item.q}</span>
                      <i className="lv-plus" aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="lv-faq-a" id={`${uid}-${i}`}>
                    <div>
                      <p className="lv-body">{item.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export function ContactScene() {
  return (
    <section className="lv-sec lv-contact" id="contact" data-scene="contact">
      <div className="lv-contact-grid">
        <div className="lv-copy">
          <h2 className="lv-lead lv-lead-xl lv-rv">Let's get you booked.</h2>
          <p className="lv-body lv-body-lg lv-rv">Book a free 15-minute call, send us a message, or call us directly.</p>
          <a className="lv-btn lv-rv" href="/book">
            <span>Book a Free Strategy Call</span>
            <Arrow />
          </a>
          <dl className="lv-alts lv-rv">
            <div>
              <dt>Email us</dt>
              <dd><a href="mailto:kolby@staybookedmarketing.com">kolby@staybookedmarketing.com</a></dd>
            </div>
            <div>
              <dt>Call direct</dt>
              <dd><a href="tel:+18134805818">(813) 480-5818</a></dd>
            </div>
          </dl>
        </div>
        <div className="lv-card lv-rv">
          <p className="lv-card-label">Or send a quick message</p>
          <LeadForm source="contact" compact />
        </div>
      </div>
      {/* the bloom lands in the gap after the word, as its full stop */}
      <Word text="BOOKED" fill={0.5} fillM={0.74} cap={12} capM={40} className="lv-word-cream">
        <span className="lv-dot" data-slot="always" />
      </Word>
    </section>
  )
}
