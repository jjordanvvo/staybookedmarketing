import Navbar from '@/components/sections/Navbar'
import Footer from '@/components/sections/Footer'
import AliveStage from '@/components/alive/AliveStage'
import { AboutScene, ContactScene, FaqScene, FitScene, HeroScene, HowScene, StepScene, SystemScene, WhyScene } from '@/components/alive/AliveSections'
import '@/styles/alive.css'

/**
 * The one-page site at "/" (rebuilt 12/22, Kolby). The whole page sits on the main blue. One white bloom, drawn
 * live from the logo's own pen line, stays on the right and re-poses for each section: a ring, a blueprint, a
 * rotor, a funnel, three layers, a team. Words are small on the left, with one giant word per section moving with
 * the scroll. The old section files (Hero, Intro, WhatWeDo, WorkFolders, ...) are still used by other pages and
 * the prerender, so they stay.
 */
export default function Home() {
  return (
    <div className="alive">
      <AliveStage />
      <Navbar />
      <main>
        <HeroScene />
        <WhyScene />
        <h2 className="lv-sr" id="what-we-do">What we do</h2>
        <StepScene i={0} />
        <StepScene i={1} />
        <StepScene i={2} />
        <HowScene />
        <SystemScene />
        <AboutScene />
        <FitScene />
        <FaqScene />
        <ContactScene />
      </main>
      <Footer />
    </div>
  )
}
