import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal, RevealItem, EASE } from '@/components/ui/Reveal'
import Navbar from '@/components/sections/Navbar'
import Bloom from '@/components/ui/Bloom'
import { SPEED_EVIDENCE } from '@/lib/evidence'
import { COMPANY } from '@/lib/company'

export const STEPS = [
  {
    num: '01',
    word: 'Advertise',
    desc: 'Targeted ads put your practice in front of people in your area actively seeking mental health care.',
  },
  {
    num: '02',
    word: 'Qualify',
    desc: 'Every lead is contacted and screened within minutes, so you only see real, qualified patients.',
  },
  {
    num: '03',
    word: 'Book',
    desc: 'Qualified patients are booked straight onto your calendar, ready for their appointment.',
  },
]

// Sourced 2026 speed-to-lead research (see src/lib/evidence.ts). The figures
// are pulled out as the big editorial numbers; sources link to the study.
export const SPEED_STATS = SPEED_EVIDENCE

export const WHY_POINTS = [
  'Flexible terms. Month to month or longer, whatever fits your practice. We earn your business either way.',
  'We handle everything: ads, follow-up, qualification, and booking.',
  'You focus on your patients. We keep them coming.',
]

/**
 * /free-call — single-purpose ad landing page for psychiatric and mental
 * health practices. One job: convert ad traffic into a booked strategy call.
 * Carries the site-wide nav; every CTA is the booking calendar. Sourced
 * 2026 speed-to-lead research makes the case for fast follow-up.
 *
 * Hero: headline lines rise from behind masks, then the copy and the button follow.
 */
export default function FreeCall() {
  const reduce = useReducedMotion()

  useEffect(() => {
    document.title = 'Book a Free Call | Stay Booked Marketing'
    return () => {
      document.title = 'Modern advertising, built to scale your business | StayBooked Marketing'
    }
  }, [])

  return (
    <>
      {/* 1. The one site-wide nav; the spacer keeps the hero clear of the fixed bar */}
      <Navbar />
      <div className="nav-spacer" aria-hidden="true" />

      {/* 2. Hero — bold statement + primary CTA */}
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <h1 className="lp-headline">
            <span className="lp-line-mask">
              <motion.span
                className="lp-line"
                initial={reduce ? false : { y: '115%', rotate: 2.5 }}
                animate={{ y: '0%', rotate: 0 }}
                transition={{ delay: 0.05, duration: 0.95, ease: EASE }}
              >
                More Patients for Your Practice.
              </motion.span>
            </span>
            <span className="lp-line-mask">
              <motion.span
                className="lp-line"
                initial={reduce ? false : { y: '115%', rotate: 2.5 }}
                animate={{ y: '0%', rotate: 0 }}
                transition={{ delay: 0.18, duration: 0.95, ease: EASE }}
              >
                Without the Chasing.
              </motion.span>
            </span>
          </h1>

          <motion.p
            className="body lp-support"
            initial={reduce ? false : { opacity: 0, y: 24, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.4, duration: 0.8, ease: EASE }}
          >
            We help psychiatric and mental health practices fill their calendars with qualified patients, using targeted ads and instant, automated follow-up. You focus on care. We keep the appointments coming.
          </motion.p>

          <motion.a
            className="contact-book-btn btn-tan lp-cta-hero"
            href="/book"
            initial={reduce ? false : { opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              opacity: { delay: 0.55, duration: 0.5, ease: EASE },
              y: { type: 'spring', stiffness: 90, damping: 14, delay: 0.55 },
              scale: { type: 'spring', stiffness: 90, damping: 14, delay: 0.55 },
            }}
            whileTap={reduce ? undefined : { scale: 0.98 }}
          >
            Book a Free Strategy Call
          </motion.a>
        </div>
      </section>

      {/* 3. The problem (section ids from here down are search-result anchors) */}
      {/* 4. The problem / hook — short and punchy */}
      <section className="section section-offwhite lp-hook" id="gap">
        <Reveal className="wrap lp-narrow" amount={0.35}>
          <RevealItem as="h2" className="title">Getting interest is easy. Booking patients isn't.</RevealItem>
          <RevealItem as="p" className="body lp-hook-body">
            Most practices lose potential patients in the gap between interest and follow-up. Someone reaches out, waits, hears nothing for hours, and books with whoever responds first. We close that gap completely.
          </RevealItem>
        </Reveal>
      </section>

      {/* 5. Speed-to-lead proof — sourced stats in the editorial number style */}
      <section className="section section-light lp-proof" id="why-it-works">
        <Reveal className="wrap" amount={0.35}>
          <RevealItem as="p" className="label">Why It Works</RevealItem>
          <RevealItem as="h2" className="title">Speed wins patients. We're built for speed.</RevealItem>
        </Reveal>
        <Reveal as="div" className="wrap lp-stat-rows" amount={0.2}>
          {SPEED_STATS.map((s) => (
            <RevealItem as="article" className="lp-stat-row" key={s.figure}>
              <span className="lp-stat-figure" aria-hidden="true">{s.figure}</span>
              <div>
                <p className="lp-stat-text">{s.text}</p>
                <p className="lp-stat-source">
                  <a href={s.url} target="_blank" rel="noopener noreferrer">{s.source}</a>
                </p>
              </div>
            </RevealItem>
          ))}
        </Reveal>
        <Reveal className="wrap" amount={0.5}>
          <RevealItem as="p" className="body lp-proof-close">
            Our system contacts every lead in minutes, automatically. That's the difference between a full calendar and a missed opportunity.
          </RevealItem>
        </Reveal>
      </section>

      {/* 6. How it works — the site's signature numbered editorial rows */}
      <section className="howwework lp-how" id="how-it-works">
        <div className="howwework-inner">
          <Reveal amount={0.3}>
            <RevealItem as="p" className="label">How it works</RevealItem>
          </Reveal>
          <div className="hw-rows">
            {STEPS.map((step) => (
              <Reveal key={step.num} className="hw-row" amount={0.35} stagger={0}>
                <RevealItem as="span" className="hw-num" delay={0.16}>{step.num}</RevealItem>
                <div className="hw-main">
                  <RevealItem className="hw-word">{step.word}</RevealItem>
                  <RevealItem as="p" className="hw-desc" delay={0.22}>{step.desc}</RevealItem>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why us — practice-first promises, hairline editorial list */}
      <section className="section section-offwhite" id="why-practices">
        <Reveal className="wrap lp-narrow" amount={0.35}>
          <RevealItem as="h2" className="title">Built for practices. Run by the founders.</RevealItem>
          <RevealItem as="ul" className="lp-points">
            {WHY_POINTS.map((point) => (
              <li key={point} className="lp-point">{point}</li>
            ))}
          </RevealItem>
        </Reveal>
      </section>

      {/* 8. Final CTA */}
      <section className="section section-deep lp-final" id="ready">
        <Reveal className="wrap wrap-contact" amount={0.35}>
          <RevealItem as="h2" className="contact-headline lp-final-headline">Ready to fill your calendar?</RevealItem>
          <RevealItem as="p" className="body contact-body">
            Book a free strategy call and we'll show you exactly what this would look like for your practice, and what it would cost.
          </RevealItem>
          <RevealItem
            as="a"
            className="contact-book-btn btn-tan lp-cta-large"
            href="/book"
            delay={0.2}
          >
            Book a Free Strategy Call
          </RevealItem>
        </Reveal>
      </section>

      {/* 9. Minimal footer — logo, domain, phone, privacy. No other nav. */}
      <footer className="footer lp-footer">
        <Bloom className="footer-logo" />
        <span className="footer-domain">staybookedmarketing.com</span>
        <address className="footer-contact">
          <a className="footer-phone" href={COMPANY.phoneHref}>{COMPANY.phone}</a>
          <a className="footer-phone" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          <span className="footer-phone">{COMPANY.address}</span>
        </address>
        <div className="footer-legal">
          <span className="footer-phone">© {new Date().getFullYear()} Stay Booked Marketing LLC</span>
          <Link className="footer-privacy" to="/privacy">Privacy Policy</Link>
          <Link className="footer-privacy" to="/terms">Terms of Service</Link>
        </div>
      </footer>
    </>
  )
}
