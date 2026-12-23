import { useEffect, useRef } from 'react'
import { BLOOM, drawFlat } from '@/components/alive/engine'

/**
 * The nav logo (12/22, Kolby: "the go to for branding"). When the site loads it starts as a plain ring and opens
 * into the logo in one motion: the same ribbon, the same move and the same beat as the home page's big drawing,
 * drawn flat in the logo's colour. It plays once per visit (going to another page does not replay it) and is
 * simply the logo when motion is turned down. The canvas keeps the old SVG's box (786 x 810), so the nav lays out
 * exactly as before.
 */
const W = 786, H = 810
const HOLD = 0.15, OPEN = 0.85 // seconds held as the ring, then seconds to open
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
/** Shared with the home page's stage, which carries the opening on from here (the logo lifts off and draws the big
 *  one): whether the opening has already run on this visit, and when it is over. */
export const navBloom = { played: false, open: HOLD + OPEN }

export default function NavBloom({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, shown = -1, size = 0, last = 0, clock = 0
    const draw = (now: number) => {
      raf = 0
      // time only counts while frames are drawn, so a tab opened in the background still gets its opening
      if (last) clock += Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      const k = reduce || navBloom.played ? 1 : smooth(Math.max(0, Math.min(1, (clock - HOLD) / OPEN)))
      if (k < 1) raf = requestAnimationFrame(draw)
      else navBloom.played = true
      const box = cv.getBoundingClientRect()
      if (!box.height) return
      const h = Math.round(box.height * Math.min(window.devicePixelRatio || 1, 3))
      if (h === size && k === shown) return
      if (h !== size) { cv.width = Math.round((h * W) / H); cv.height = h; size = h }
      shown = k
      const s = h / H
      ctx.clearRect(0, 0, cv.width, cv.height)
      drawFlat(ctx, BLOOM, {
        cx: 392.5 * s, cy: 405 * s, R: 383 * s, rz: (1 - k) * -1.1, knot: k,
        color: getComputedStyle(cv).getPropertyValue('--c-bloom').trim() || '#F2D57E',
      })
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw(performance.now())
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', queue)
    }
  }, [])

  return <canvas ref={ref} className={className} width={W} height={H} aria-hidden="true" />
}
