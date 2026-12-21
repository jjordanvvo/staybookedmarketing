import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import TermsMarquee from '@/components/sections/TermsMarquee'
import WhatWeDo from '@/components/sections/WhatWeDo'
import HowWeDoIt from '@/components/sections/HowWeDoIt'
import FitCheck from '@/components/sections/FitCheck'
import SpeedEvidence from '@/components/sections/SpeedEvidence'
import SeeWhatWeCanDo from '@/components/sections/SeeWhatWeCanDo'
import SystemTeaser from '@/components/sections/SystemTeaser'
import Founders from '@/components/sections/Founders'
import Faq from '@/components/sections/Faq'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'

/**
 * The one-page site at "/" (restructured 12/18). Within one scroll a visitor
 * knows who we are (hero), sees the proof (the black strip), and sees what we
 * do (Find / Qualify / Book boxes beside artwork, each listing its services). Then the
 * speed research, how we work, the system teaser, the founders, the fit-check chat,
 * questions, and the close. 12/21: 'Tell us what's wrong' removed; a tools section comes after What we do later.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <TermsMarquee />
      <WhatWeDo />
      <HowWeDoIt />
      <SpeedEvidence />
      <SeeWhatWeCanDo />
      <SystemTeaser />
      <Founders />
      <FitCheck />
      <Faq />
      <Contact>
        <Footer />
      </Contact>
    </>
  )
}
