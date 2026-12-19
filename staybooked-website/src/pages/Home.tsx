import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import ProofBand from '@/components/sections/ProofBand'
import ServicesMenu from '@/components/sections/ServicesMenu'
import Problems from '@/components/sections/Problems'
import FitCheck from '@/components/sections/FitCheck'
import WhyUs from '@/components/sections/WhyUs'
import SpeedEvidence from '@/components/sections/SpeedEvidence'
import SeeWhatWeCanDo from '@/components/sections/SeeWhatWeCanDo'
import Founders from '@/components/sections/Founders'
import Faq from '@/components/sections/Faq'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'

/**
 * The one-page site at "/" (restructured 12/18). Within one scroll a visitor
 * knows who we are (hero), sees the proof (band), and sees the menu. Then the
 * problems we solve with the fit-check chat, why us with the speed research,
 * how we work, the founders, questions, and the close. No intro animation.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <ProofBand />
      <ServicesMenu />
      <Problems />
      <FitCheck />
      <WhyUs />
      <SpeedEvidence />
      <SeeWhatWeCanDo />
      <Founders />
      <Faq />
      <Contact>
        <Footer />
      </Contact>
    </>
  )
}
