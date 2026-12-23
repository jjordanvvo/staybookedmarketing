import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Reveal, RevealItem } from '@/components/ui/Reveal'
import { AdScene, CalendarScene, ChatScene } from './StepScenes'
import { serviceById } from '@/lib/services'

// 12/21 (Kolby): Find / Qualify / Book became Strategize / Advertise / Convert. Qualifying now lives inside Convert,
// and Convert covers any next step (call, visit, checkout), not only appointments.
export const STEPS: { num: string; word: string; lead: string; desc: string; short?: string; services: string[]; cta?: { to: string; label: string }; Scene: typeof AdScene }[] = [
  {
    num: '01',
    word: 'Strategize',
    lead: 'Every successful marketing system starts with the right strategy.',
    desc: 'We take the time to understand your business, identify your ideal customers, and develop a tailored growth strategy. From targeting the right audience to selecting the right AI-powered tools, every decision is designed to help your business attract qualified leads and create more opportunities for growth.',
    short: 'A growth strategy tailored to your business and your ideal customers.',
    services: [],
    cta: { to: '/book', label: 'Book a strategy call' },
    Scene: CalendarScene,
  },
  {
    num: '02',
    word: 'Attract',
    lead: 'Get seen by the people who matter most.',
    desc: 'We put your business in front of people most likely to need your services. Through targeted advertising, strategic social media marketing, and AI-powered optimization, we turn online attention into high-quality leads and real business opportunities.',
    short: 'We put your business in front of people most likely to need your services.',
    services: ['ads', 'seo'],
    Scene: AdScene,
  },
  {
    num: '03',
    word: 'Convert',
    lead: 'Stop letting potential customers slip through the cracks.',
    desc: 'Getting leads means nothing if nobody follows up. Our AI-powered systems engage new prospects, automate follow-ups, and help move qualified leads toward booked appointments and sales, so your business can focus on serving customers instead of chasing them.',
    // phones only (12/21): the full line is too tall for a half-width box
    short: 'AI-powered systems that engage, follow up and move leads toward a sale.',
    services: ['lead-systems', 'voice-agents', 'crm'],
    Scene: ChatScene,
  },
]

/** What the home page's service links say (12/23, Kolby); the services page keeps its own longer names. */
export const SERVICE_LINKS: Record<string, string> = {
  ads: 'Paid Advertising',
  seo: 'SEO & AI Search',
  'lead-systems': 'Lead Generation Systems',
  'voice-agents': 'AI Voice Agents',
  crm: 'Email, SMS & CRM Automation',
}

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
