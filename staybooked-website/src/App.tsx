import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import ScrollProgress from '@/components/ui/ScrollProgress'
import Home from '@/pages/Home'
import Privacy from '@/pages/Privacy'
import Terms from '@/pages/Terms'
import FreeCall from '@/pages/FreeCall'
import Healthcare from '@/pages/Healthcare'
import NicheDetail from '@/pages/NicheDetail'
import Book from '@/pages/Book'
import Analytics from '@/components/Analytics'
import NotFound from '@/pages/NotFound'
import System from '@/pages/System'
import Services from '@/pages/Services'
import { GUIDES, GuideArticle } from '@/components/Guides'
import Navbar from '@/components/sections/Navbar'
import Footer from '@/components/sections/Footer'
import SmoothScroll from '@/components/ui/SmoothScroll'

/** Route changes land at the top of the new page (browsers only restore
 *  scroll on history navigation, not on pushed links). A /#section hash keeps
 *  retrying until the target exists — home mounts its sections only after the
 *  intro reveals, so the element can appear seconds after navigation. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      let tries = 0
      let timer: number | undefined
      const attempt = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView()
        else if (++tries < 60) timer = window.setTimeout(attempt, 200)
      }
      attempt()
      return () => window.clearTimeout(timer)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollProgress />
      <SmoothScroll />
      <ScrollToTop />
      <Analytics />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/free-call" element={<FreeCall />} />
        <Route path="/healthcare" element={<Healthcare />} />
      <Route path="/niches/:id" element={<NicheDetail />} />
      {/* the team page is gone (12/22): old links land on the story in About */}
      <Route path="/team" element={<Navigate to="/#about" replace />} />
      <Route path="/book" element={<Book />} />
      <Route path="/the-system" element={<System />} />
      <Route path="/services" element={<Services />} />
      {GUIDES.map(guide => (
        <Route key={guide.path} path={guide.path} element={
          <>
            <Navbar />
            <div className="nav-spacer" aria-hidden="true" />
            <GuideArticle guide={guide} />
            <Footer />
          </>
        } />
      ))}
      <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
