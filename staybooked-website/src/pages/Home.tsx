import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import Intro from '@/components/sections/Intro'
import WhatWeDo from '@/components/sections/WhatWeDo'
import WorkFolders from '@/components/sections/WorkFolders'
import FitCheck from '@/components/sections/FitCheck'
import SystemTeaser from '@/components/sections/SystemTeaser'
import Founders from '@/components/sections/Founders'
import Faq from '@/components/sections/Faq'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'

/**
 * The one-page site at "/" (restructured 12/18, trimmed 12/21). Hero, then what we do (Find / Qualify / Book
 * boxes beside artwork), then how we work as three folders (Strategy, Tools, Results), the system teaser,
 * founders, the fit-check chat, questions and the close. 12/21: the terms strip, the speed research and the
 * old 'How we work' block came out; Kolby has new sections planned for that space.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Intro />
      <WhatWeDo />
      <WorkFolders />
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
