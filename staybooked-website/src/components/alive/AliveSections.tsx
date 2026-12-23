import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Word, { MOBILE_MAX } from './Word'
import { stageBus } from './scenes'
import { STEPS } from '@/components/sections/HowWeWork'
import { FOLDERS } from '@/components/sections/WorkFolders'
import FitCheck from '@/components/sections/FitCheck'
import LeadForm from '@/components/ui/LeadForm'
import { ABOUT } from '@/lib/about'
import { FAQS } from '@/lib/faqs'
import { serviceById } from '@/lib/services'

/**
 * The home page's sections (12/22 rebuild). Same words as before: label, title and copy as one block on the left,
 * so the ribbon on the right can turn into the thing each one is about. Every section names its scene
 * (data-scene, see scenes.ts) and leaves a window (data-slot) where the drawing sits on phones. The wording still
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
  // "your marketing agency." is set to exactly the width of FIRE, so the two read as one block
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
        <span className="lv-sr">Fire your marketing agency.</span>
        <Word text="FIRE" fill={0.38} fillM={0.78} cap={40} capM={70} className="lv-fire" onFit={fitAgency} />
        <span className="lv-agency" ref={agency} aria-hidden="true">your marketing agency.</span>
      </h1>
      <Slot />
      <div className="lv-hero-foot">
        <p className="lv-body lv-body-lg">Modern advertising, built to scale your business.</p>
        <div className="lv-btns">
          <a className="lv-btn" href="/book">Talk with us</a>
          <a className="lv-btn lv-btn-ghost" href="#services">See what we do</a>
        </div>
      </div>
    </header>
  )
}

export function WhyScene() {
  return (
    <section className="lv-sec lv-why" id="pitch" data-scene="why">
      <div className="lv-left">
        <Word text="WHY" className="lv-word-clay" />
        <div className="lv-copy lv-copy-wide">
          <h2 className="lv-lead lv-rv">
            We've made quite the claim, we know. <span>Allow us to explain.</span>
          </h2>
          <div className="lv-cols">
            <p className="lv-body lv-rv">
              Most businesses hand their marketing team a check and hope for the best. But online advertising isn't
              the same as it was in 2010, and most agencies can't keep up with how fast it keeps changing. We don't
              blame them, but that's exactly why we take a different approach.
            </p>
            <p className="lv-body lv-rv">
              StayBooked was started by a group of <a className="lv-link" href="#about">young entrepreneurs</a> who
              grew up inside this new world of marketing. Through modern advertising strategies, we turn a massive
              amount of exposure into real customers, with one goal: to scale your business, no matter the niche.
            </p>
          </div>
        </div>
      </div>
      <Slot />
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
          <span>What we do</span>
        </p>
        <Word text={s.word.toUpperCase()} />
        <div className="lv-copy">
          <h3 className="lv-sr">{s.word}</h3>
          <p className="lv-body lv-body-lg lv-rv">{s.desc}</p>
          {s.cta && (
            <Link className="lv-btn lv-rv" to={s.cta.to}>
              <span>{s.cta.label}</span>
              <Arrow />
            </Link>
          )}
          {s.services.length > 0 && (
            <ul className="lv-pills lv-rv">
              {s.services.map((id) => (
                <li key={id}>
                  <Link to={`/services#${id}`}>{serviceById(id).name}</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <Slot />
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
          <p className="lv-body lv-body-lg lv-rv">
            Every business is different. A clinic, a contractor and an online store don't win customers the same
            way, so we don't hand anyone a template. We start by learning how your business actually makes money,
            then build the plan around it. Here's what that looks like.
          </p>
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
      <Slot />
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
            People are always asking how we built this system. <span>Here's how.</span>
          </h2>
          <Link className="lv-btn lv-btn-ghost lv-rv" to="/the-system">
            <span>See the system behind the scenes</span>
            <Arrow />
          </Link>
        </div>
      </div>
      <Slot />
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
      <Slot />
    </section>
  )
}

export function FitScene() {
  return (
    <div className="lv-fit" data-scene="fit">
      <Slot />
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
      <Slot />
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
