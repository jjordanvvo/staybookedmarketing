import { motion, useReducedMotion } from 'framer-motion'
import { EASE } from '@/components/ui/Reveal'
import art from '@/assets/hero-dusk.webp'
import artSmall from '@/assets/hero-dusk-sm.webp'

type HeroProps = {
  /** False while the intro title card is still up. */
  revealed?: boolean
  /** Whether this page load opened with the intro. */
  intro?: boolean
}

/**
 * Hero — "Fire" top left and "your marketing agency." bottom left, on the page color.
 * 12/22 (Kolby): the meadow has no frame. Its own sky is the page color (#2A5A85) and every side fades into it, and it spills
 * into the pitch section below. Drawn by creative/sbm-site-art/make_hero_dusk.py (rerun it if the main color changes).
 * 12/22: the tree and its falling petals were removed (Kolby).
 */
export default function Hero({ revealed = true, intro = false }: HeroProps) {
  const reduce = useReducedMotion()

  const show = reduce || revealed
  const enter = (delay: number) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay: (intro ? 0.3 : 0) + delay },
  })

  return (
    <header className="hero" id="hero">
      <img className="hero-art" src={art} srcSet={`${artSmall} 1400w, ${art} 2400w`} sizes="(max-width: 760px) 200vw, 100vw" alt="" width={2400} height={1357} decoding="async" />
      <div className="hero-inner">
        <div className="hero-copy">
          <motion.h1 className="hero-title" {...enter(0.08)}>
            <span className="hero-fire">Fire</span>{" "}
            <span className="hero-rest">your<br />marketing<br />agency.</span>
          </motion.h1>
          {/* 12/21: the pitch paragraph moved to the Intro section below the hero (Kolby) */}
        </div>
      </div>
    </header>
  )
}
