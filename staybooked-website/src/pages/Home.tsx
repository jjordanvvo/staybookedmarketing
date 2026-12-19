import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import TermsMarquee from '@/components/sections/TermsMarquee'
import HowWeWork from '@/components/sections/HowWeWork'
import Problems from '@/components/sections/Problems'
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
 * do (the Find / Qualify / Book rows, each listing its services). Then the
 * problems we solve with the fit-check chat, the speed research, how we work,
 * the system teaser, the founders, questions, and the close. No intro.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <TermsMarquee />
      <HowWeWork home />
      <Problems />
      <FitCheck />
      <SpeedEvidence />
      <SeeWhatWeCanDo />
      <SystemTeaser />
      <Founders />
      <Faq />
      <Contact>
        <Footer />
      </Contact>
    </>
  )
}
