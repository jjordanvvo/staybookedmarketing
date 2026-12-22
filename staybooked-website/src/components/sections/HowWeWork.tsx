import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { AdScene, CalendarScene, ChatScene } from './StepScenes'
import { serviceById } from '@/lib/services'

// 12/21 (Kolby): Find / Qualify / Book became Strategize / Advertise / Convert. Qualifying now lives inside Convert,
// and Convert covers any next step (call, visit, checkout), not only appointments.
export const STEPS: { num: string; word: string; desc: string; short?: string; services: string[]; cta?: { to: string; label: string }; Scene: typeof AdScene }[] = [
  {
    num: '01',
    word: 'Strategize',
    desc: 'We sit down with you, learn how your business makes money, and build the plan around it: who to go after, what to offer them, and which tools will get it done.',
    short: 'We learn your business and build the plan around it.',
    services: [],
    cta: { to: '/book', label: 'Book a strategy call' },
    Scene: CalendarScene,
  },
  {
    num: '02',
    word: 'Advertise',
    desc: 'We put you in front of people already looking for what you sell, wherever they spend their time: Meta, Google, YouTube, TikTok and the new AI platforms.',
    short: 'We put you in front of people already looking for you.',
    services: ['ads', 'seo', 'content', 'influencers'],
    Scene: AdScene,
  },
  {
    num: '03',
    word: 'Convert',
    desc: 'A lead is only worth something if it turns into a customer. Every one hears back in minutes, by text or by our AI receptionist, and the ones who are a fit get a clear next step: a booked call, a visit or a checkout. The follow-up keeps going until each lead buys or says no.',
    // phones only (12/21): the full line is too tall for a half-width box
    short: 'Every lead hears back fast, and we follow up until they buy.',
    services: ['lead-systems', 'voice-agents', 'crm'],
    Scene: ChatScene,
  },
]

/**
 * WHAT WE DO (home) / HOW A LEAD SYSTEM WORKS (/services): three steps that alternate sides, each paired with a small
 * looping scene. A spine down the middle draws itself as you scroll, and a
 * "lead" dot rides it from Advertise to Book, lighting each step's node as it
 * passes.
 */
type Props = {
  /** Home: "What we do", each step lists its services and the software line closes it. */
  home?: boolean
}

export default function HowWeWork({ home = false }: Props) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })
  const draw = useTransform(p, [0, 1], [0, 1])
  const dotTop = useTransform(p, [0, 1], ['0%', '100%'])

  return (
    <section className="hw2" id={home ? 'services' : 'lead-system'} ref={ref}>
      <div className="hw2-inner">
        <Reveal amount={0.3} className="hw2-head">
          <RevealItem as="h2" className="title">{home ? 'What we do' : 'How a lead system works'}</RevealItem>
          <RevealItem as="p" className="body hw2-sub">
            {home
              ? 'One team runs all of it: we find your customers, answer them, and put them on your calendar.'
              : 'The front end and the back end working together, every day, nights and weekends included.'}
          </RevealItem>
        </Reveal>

        <div className="hw2-rows">
          <div className="hw2-spine" aria-hidden="true">
            <motion.span className="hw2-spine-fill" style={reduce ? { scaleY: 1 } : { scaleY: draw }} />
            {!reduce && <motion.span className="hw2-lead" style={{ top: dotTop }} />}
          </div>

          {STEPS.map(({ num, word, desc, services, Scene }, i) => (
            <div key={num} className={`hw2-row${i % 2 ? ' hw2-flip' : ''}`}>
              <Reveal className="hw2-text" amount={0.35} stagger={0}>
                <RevealItem as="span" className="hw2-num" delay={0.12}>{num}</RevealItem>
                <RevealItem as="h3" className="hw2-word">{word}</RevealItem>
                <RevealItem as="p" className="hw2-desc" delay={0.18}>{desc}</RevealItem>
                {home && (
                  <RevealItem as="ul" className="hw2-svcs" delay={0.24}>
                    {services.map((id) => {
                      const sv = serviceById(id)
                      return (
                        <li key={id}>
                          <Link to={`/services#${id}`}>{sv.name}</Link>
                        </li>
                      )
                    })}
                  </RevealItem>
                )}
              </Reveal>
              <span className="hw2-node" aria-hidden="true" />
              <Reveal className="hw2-scene" amount={0.25}>
                <RevealItem>
                  <Scene />
                </RevealItem>
              </Reveal>
            </div>
          ))}
        </div>

        {home && (
          <Reveal className="hw2-soft" amount={0.4}>
            <RevealItem as="p" className="hw2-soft-line">And when off-the-shelf software doesn't fit, we build it.</RevealItem>
            <RevealItem as="p" className="hw2-soft-body">
              Websites, booking flows, client portals and custom tools, wired into your CRM, calendar and ad accounts.
            </RevealItem>
            <RevealItem as="p" className="hw2-soft-more">
              <Link to="/services">See every service and how we do it</Link>
            </RevealItem>
          </Reveal>
        )}
      </div>
    </section>
  )
}
