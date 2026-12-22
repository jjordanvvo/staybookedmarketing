import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Bloom from '@/components/ui/Bloom'
import { EASE } from '@/components/ui/Reveal'
import SiteSearch from '@/components/ui/SiteSearch'

type NavbarProps = {
  /** Held offscreen until the intro curtains start lifting. */
  revealed?: boolean
  /** Entrance delay in seconds (longer after the intro so the hero lands first). */
  delay?: number
}

// Section anchors on the home page. Off "/" they route to /#id and the
// ScrollToTop handler in App.tsx finishes the scroll once the section mounts.
const ANCHORS = [
  { label: 'Services', id: 'services', page: '/services' },
  { label: 'How we work', id: 'how' },
  { label: 'About us', id: 'about' },
  { label: 'FAQ', id: 'faq' },
  { label: 'Contact', id: 'contact' },
] as { label: string; id: string; page?: string }[]

// Waving hand in the nav button (Phosphor icons, hand-waving-fill)
const HAND =
  'M219.31 98.46a88 88 0 1 1-152.23 88.31l-40.93-70.89a16 16 0 0 1 27.69-16L72.4 132a8 8 0 0 0 13.86-8L47 56a16 16 0 0 1 27.69-16L114 108a8 8 0 1 0 13.85-8l-30-52a16 16 0 0 1 27.71-16L166 102.12A48.25 48.25 0 0 0 152 136a47.6 47.6 0 0 0 9.6 28.8a8 8 0 1 0 12.79-9.61a32 32 0 0 1 6.61-44.93a8 8 0 0 0 2.17-10.43L171.71 80a16 16 0 0 1 27.71-16zm-29.37-57A43.74 43.74 0 0 1 216.74 62l.33.57a8 8 0 0 0 13.86-8l-.33-.57a59.64 59.64 0 0 0-36.54-28a8 8 0 0 0-4.12 15.46M79.58 225.72A103.6 103.6 0 0 1 53.93 196a8 8 0 0 0-13.86 8a119.6 119.6 0 0 0 29.6 34.28a8 8 0 0 0 9.91-12.56'

/**
 * The one site-wide navigation bar — identical on every page. Desktop shows
 * the full link row; mobile collapses to logo + Talk With Us + hamburger, with
 * the links in a drop-down sheet under the bar (grid 0fr → 1fr collapse,
 * Escape and link-tap both close it).
 */
export default function Navbar({ revealed = true, delay = 0 }: NavbarProps) {
  const reduce = useReducedMotion()
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Leaving the page always retires the menu.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const anchor = (a: (typeof ANCHORS)[number]) =>
    a.page ? (
      <Link to={a.page} onClick={close}>{a.label}</Link>
    ) : onHome ? (
      <a href={`#${a.id}`} onClick={close}>{a.label}</a>
    ) : (
      <Link to={`/#${a.id}`} onClick={close}>{a.label}</Link>
    )

  return (
    <motion.nav
      className="nav"
      aria-label="Main navigation"
      initial={reduce ? false : { y: -18, opacity: 0 }}
      animate={reduce || revealed ? { y: 0, opacity: 1 } : undefined}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      <div className="nav-left">
        {onHome ? (
          <a href="#hero" className="nav-logo-link" aria-label="Stay Booked Marketing home">
            <Bloom className="nav-logo" />
          </a>
        ) : (
          <Link to="/" className="nav-logo-link" aria-label="Stay Booked Marketing home">
            <Bloom className="nav-logo" />
          </Link>
        )}
      </div>
      <div className="nav-right">
        <ul className="nav-links">
          {ANCHORS.map((a) => (
            <li key={a.id}>{anchor(a)}</li>
          ))}
        </ul>
        {/* Site search sits directly left of the CTA on every width */}
        <SiteSearch />
        {/* The nav CTA goes straight to the booking calendar — same link as
            every other booking button on the site. */}
        <a className="nav-cta nav-talk anim-btn" href="/book">
          <span className="ab-text">Talk With Us.</span>
          <svg className="nav-hand" viewBox="0 0 256 256" aria-hidden="true">
            <path d={HAND} />
          </svg>
          <span className="ab-circle" aria-hidden="true" />
        </a>
        <button
          type="button"
          className={`nav-burger${open ? ' nav-burger-open' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Mobile drop-down sheet — lives inside the fixed nav so it tracks it */}
      <div id="nav-menu" className={`nav-menu${open ? ' nav-menu-open' : ''}`}>
        <ul className="nav-menu-inner">
          {ANCHORS.map((a) => (
            <li key={a.id}>{anchor(a)}</li>
          ))}
        </ul>
      </div>
    </motion.nav>
  )
}
