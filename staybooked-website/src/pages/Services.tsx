import { useEffect } from 'react'
import { Reveal, RevealItem } from '@/components/ui/Reveal'
import AnimatedLabel from '@/components/ui/AnimatedLabel'
import Navbar from '@/components/sections/Navbar'
import ServicesMenu from '@/components/sections/ServicesMenu'
import WorkFolders from '@/components/sections/WorkFolders'
import SystemTeaser from '@/components/sections/SystemTeaser'
import Footer from '@/components/sections/Footer'
import { GuideLinks } from '@/components/Guides'

/** /services: every service in detail, then how the lead system runs. */
export default function Services() {
  useEffect(() => {
    document.title = 'Services | Stay Booked Marketing'
    return () => {
      document.title = 'Modern advertising, built to scale your business | StayBooked Marketing'
    }
  }, [])

  return (
    <>
      <Navbar />
      <div className="nav-spacer" aria-hidden="true" />
      <header className="svc-hero">
        <Reveal className="svc-hero-inner" amount={0.3}>
          <RevealItem as="h1" className="title">Everything we do, in one place.</RevealItem>
          <RevealItem as="p" className="body svc-lede">
            Most of what we build is one system with two halves. The front end finds people who want what you sell
            and gets them to raise their hand. The back end answers them in minutes, follows up until they decide,
            and puts them on your calendar. Hire us for one half or both.
          </RevealItem>
          <RevealItem className="svc-ctas">
            <a className="contact-book-btn btn-tan anim-btn" href="/book">
              <AnimatedLabel>Book a Free Strategy Call</AnimatedLabel>
            </a>
            <a className="hero-phone" href="tel:+18134805818">or call (813) 480-5818</a>
          </RevealItem>
        </Reveal>
      </header>
      <ServicesMenu page />
      <GuideLinks />
      <WorkFolders onServices />
      <SystemTeaser />
      <Footer />
    </>
  )
}
