import { useEffect, useRef } from 'react'

/**
 * HeroPetals (12/21): a few petals and leaves come loose from the tree's crown and drift left across the
 * hero on the same slow gusts that sway the tree. Kept subtle: one every second or two, never more than nine
 * in the air. A 2D canvas over the whole hero, under the copy. Pauses offscreen and in background tabs;
 * reduced motion shows nothing.
 */
type Bit = {
  x: number; y: number; vx: number; vy: number
  rot: number; spin: number; flip: number; flipSpeed: number
  size: number; age: number; life: number; color: string; leaf: boolean; phase: number
}

const PETALS = ['#FBE3EA', '#F7D3DE', '#F2C2D1']
const LEAVES = ['#6F8F4E', '#87A35F']

export default function HeroPetals({ treeSelector = '.hero-tree' }: { treeSelector?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const g = canvas.getContext('2d')
    if (!g) return
    const host = canvas.parentElement as HTMLElement

    let W = 0, H = 0, dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    // the crown: upper part of the tree box, in hero coordinates
    const crown = () => {
      const tree = host.querySelector(treeSelector) as HTMLElement | null
      const h = host.getBoundingClientRect()
      if (!tree) return { x0: W * 0.55, x1: W * 0.95, y0: H * 0.12, y1: H * 0.5 }
      const r = tree.getBoundingClientRect()
      return {
        x0: r.left - h.left + r.width * 0.38, x1: r.left - h.left + r.width * 0.95,
        y0: r.top - h.top + r.height * 0.14, y1: r.top - h.top + r.height * 0.5,
      }
    }

    const bits: Bit[] = []
    let t = 0
    let nextSpawn = 0.6
    const gust = (time: number) => 0.55 + 0.45 * Math.sin(time * 0.21) * Math.sin(time * 0.13 + 1.7)

    const spawn = () => {
      const c = crown()
      const leaf = Math.random() < 0.3
      bits.push({
        x: c.x0 + Math.random() * (c.x1 - c.x0),
        y: c.y0 + Math.random() * (c.y1 - c.y0),
        vx: -(14 + Math.random() * 22), vy: 12 + Math.random() * 16,
        rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 1.6,
        flip: Math.random() * Math.PI * 2, flipSpeed: 1.6 + Math.random() * 2.2,
        size: leaf ? 7 + Math.random() * 3 : 5.5 + Math.random() * 2.5,
        age: 0, life: 9 + Math.random() * 6,
        color: leaf ? LEAVES[(Math.random() * LEAVES.length) | 0] : PETALS[(Math.random() * PETALS.length) | 0],
        leaf, phase: Math.random() * 10,
      })
    }

    const draw = (b: Bit) => {
      const fadeIn = Math.min(1, b.age / 0.8)
      const fadeOut = Math.min(1, (b.life - b.age) / 1.6)
      g.save()
      g.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut)) * 0.92
      g.translate(b.x * dpr, b.y * dpr)
      g.rotate(b.rot)
      // the flutter: the piece tips over as it falls, so it narrows and widens
      g.scale(dpr, dpr * (0.25 + 0.75 * Math.abs(Math.cos(b.flip))))
      g.fillStyle = b.color
      g.beginPath()
      if (b.leaf) {
        g.moveTo(-b.size, 0)
        g.quadraticCurveTo(0, -b.size * 0.55, b.size, 0)
        g.quadraticCurveTo(0, b.size * 0.55, -b.size, 0)
      } else {
        g.ellipse(0, 0, b.size, b.size * 0.68, 0, 0, Math.PI * 2)
      }
      g.fill()
      g.restore()
    }

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible || document.hidden) return
      t += dt
      nextSpawn -= dt
      if (nextSpawn <= 0 && bits.length < 9) {
        spawn()
        nextSpawn = 0.9 + Math.random() * 1.4
      }
      const wind = gust(t)
      g.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]
        b.age += dt
        b.x += (b.vx * (0.6 + wind) + Math.sin(t * 1.3 + b.phase) * 14) * dt
        b.y += (b.vy + Math.sin(t * 2.1 + b.phase) * 8) * dt
        b.rot += b.spin * dt
        b.flip += b.flipSpeed * dt
        if (b.age > b.life || b.x < -20 || b.y > H + 20) {
          bits.splice(i, 1)
          continue
        }
        draw(b)
      }
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [treeSelector])

  return <canvas ref={ref} className="hero-petals" aria-hidden="true" />
}
