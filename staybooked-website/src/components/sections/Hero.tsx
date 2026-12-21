import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { EASE } from '@/components/ui/Reveal'
import TreeShader from '@/components/ui/TreeShader'
import HeroPetals from '@/components/ui/HeroPetals'
import { HERO_TREE_SRC } from '@/lib/heroTree'

type HeroProps = {
  /** False while the intro title card is still up. */
  revealed?: boolean
  /** Whether this page load opened with the intro. */
  intro?: boolean
}

/**
 * Hero — the offer on the left, the growth tree on the right, over a painted meadow with a
 * hand-cut white SBM behind the tree. The tree is a shader (TreeShader): it grows and sways
 * (no glow since 12/21). Scrolling away lifts the tree slightly slower than the
 * copy, so the hero hands off to the page instead of ending at a hard edge.
 */
export default function Hero({ revealed = true, intro = false }: HeroProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const treeY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90])
  const treeScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.06])

  const show = reduce || revealed
  const enter = (delay: number) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 14 },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay: (intro ? 0.3 : 0) + delay },
  })

  return (
    <header className="hero" id="hero" ref={ref}>
      {/* layers, back to front (12/21): painted meadow (CSS background), tree, petals, copy (white SBM removed 12/21) */}
      <div className="hero-inner">
        <div className="hero-copy">
          <motion.h1 className="hero-title" {...enter(0.08)}>
            <span className="hero-fire">Fire.</span>{" "}
            <span className="hero-rest">your marketing agency.</span>
          </motion.h1>
          {/* 12/21: CTA button and phone removed from the hero (Kolby); the line is longer and more personal */}
          <motion.p className="hero-pitch-line" {...enter(0.22)}>
            We're a small team, and we treat your business like it's our own. We run the ads, answer every new
            lead and keep your calendar full, so you can get on with the work in front of you. When you call, you talk to the people doing the work, not a call center.
          </motion.p>
        </div>
        <motion.div
          className="hero-tree"
          style={{ y: treeY, scale: treeScale }}
          initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
          animate={show ? { opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } } : undefined}
          transition={{ duration: 1.4, ease: EASE, delay: intro ? 0.2 : 0 }}
        >
          <TreeShader src={HERO_TREE_SRC} className="hero-tree-canvas" />
        </motion.div>
      </div>
      <HeroPetals />
    </header>
  )
}
