import { useEffect, useRef } from 'react'
import { BLOOM, drawShape, mainStrokes, mixRGB, pointOn, project, tipPoints, TONES, turnOf, type Pose, type Shape } from './engine'
import { SHAPES } from './shapes'
import { blank, blend, HOW_SHAPES, SCENES, SCENE_SHAPE, stageBus, type Scene } from './scenes'
import { MOBILE_MAX } from './Word'

/**
 * The stage and its director (12/22, v2). One fixed canvas sits behind the home page's words. A single animation
 * loop reads the scroll position, blends the scene poses (scenes.ts) and draws the ribbon: the logo at the top,
 * then, section by section, it closes into a ring and opens as the shape that section is about. The loop also
 * hands each title its own progress number and lets the copy ease in, so type and drawing move as one.
 *
 * How it keeps moving cleanly (12/22 motion pass):
 * - the drawing trails the scroll by a breath, so wheel steps, key presses and jumps never snap it;
 * - a shape follows the scroll into the ring and out again, but never faster than a clean close or open, and once
 *   the page rests it always finishes forming; a fast trip across several sections is flown as the ring;
 * - on phones the canvas scrolls with the page itself (it is laid out in the document, not fixed), so the drawing
 *   stays glued to its window while a thumb flicks, and it keeps its size while the address bar slides away;
 * - on phones the drawing also never travels between sections (that way runs through the copy): it fades out in
 *   one section's window and in at the next.
 */

const TAU = Math.PI * 2
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const frac = (v: number) => v - Math.floor(v)
const wrap = (a: number) => a - TAU * Math.round(a / TAU)
const CREAM = '245,241,230'
const BUTTER = '242,213,126'
const CLAY = '217,138,99'
const CLOSE = 0.34, OPEN = 0.56 // the quickest a shape may close into the ring, and open out of it (seconds)
const TALL = 2.2 // phones: the canvas is this many windows tall, and is moved along the page as it scrolls

const ALL: Record<string, Shape> = { bloom: BLOOM, ...SHAPES }
/** shapes that keep turning on their own (radians a second) */
const TURNS: Record<string, number> = { gear: 0.3, cycle: 0.42 }
// phones: each section gives the drawing its own window; how much of it the shape fills, and any nudge off centre
const SLOT: Record<string, { fit: number; dx?: number; dy?: number }> = {
  hero: { fit: 0.9 }, why: { fit: 0.66 }, plan: { fit: 0.56 }, cast: { fit: 0.36, dx: -0.25 }, convert: { fit: 0.44, dy: -0.15 },
  how: { fit: 0.56, dy: -0.06 }, system: { fit: 0.66 }, about: { fit: 0.56 }, fit: { fit: 0.72 }, faq: { fit: 0.78 }, contact: { fit: 0.92 },
}
const PLATFORMS = ['META', 'GOOGLE', 'YOUTUBE', 'TIKTOK', 'AI']
const TEAM = ['TREVOR', 'JORDAN V.', 'KOLBY', 'AUSTIN', 'JORDAN N.']
const PLAN = ['01 WHO', '02 OFFER', '03 TOOLS']
const PARTS = ['01 STRATEGY', '02 TOOLS', '03 RESULTS']

// fixed pseudo-random sets, so nothing ever jumps
const rnd = (i: number, s: number) => frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453)
const CROWD = Array.from({ length: 54 }, (_, i) => ({ a: (rnd(i, 1) - 0.5) * 1.04, r: 1.0 + rnd(i, 2) * 1.3, s: 0.6 + rnd(i, 3) * 0.8 }))
const LEADS = Array.from({ length: 30 }, (_, i) => ({ x: (rnd(i, 4) - 0.5) * 1.5, ph: rnd(i, 5), s: 0.7 + rnd(i, 6) * 0.7 }))
const EMBERS = Array.from({ length: 14 }, (_, i) => ({ x: (rnd(i, 7) - 0.5) * 0.7, ph: rnd(i, 8), s: 0.6 + rnd(i, 9) * 0.9, w: rnd(i, 10) * TAU }))
// the two long arcs of the loop, and which way to ride each so the leads go the way its arrows point
const ARCS = mainStrokes(SHAPES.cycle).slice(0, 2).map((s) => ({ s, dir: turnOf(SHAPES.cycle, s) }))

type Sec = { el: HTMLElement; key: string; c: number; slot: HTMLElement | null; always: boolean }
type Mover = { el: HTMLElement; c: number; p: number }

export default function AliveStage() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const root = cv.closest('.alive') as HTMLElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    let vw = 0, vh = 0, sx = 1, sy = 1, mobile = false
    let ch = 0, rootTop = 0, rootH = 0, anchor = -1 // phones: the canvas's height, the page's box, and where the canvas sits in it
    let ease = 1, slow = 0, fast = 0 // sharpness is stepped down (never up) if frames keep arriving late
    let secs: Sec[] = []
    let movers: Mover[] = [] // the titles: each gets its own place in the window as --p
    let waiting: { el: HTMLElement; top: number }[] = [] // copy that has not eased in yet

    const measure = () => {
      const y = window.scrollY
      const box = root.getBoundingClientRect()
      rootTop = box.top + y; rootH = box.height
      secs = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]')).map((el) => {
        const r = el.getBoundingClientRect()
        const slot = el.querySelector<HTMLElement>('[data-slot]')
        return { el, key: el.dataset.scene!, c: r.top + y + r.height / 2, slot, always: slot?.dataset.slot === 'always' }
      })
      movers = Array.from(root.querySelectorAll<HTMLElement>('[data-p]')).map((el) => {
        const r = el.getBoundingClientRect()
        return { el, c: r.top + y + r.height / 2, p: 9 }
      })
      waiting = Array.from(root.querySelectorAll<HTMLElement>('.lv-rv:not(.is-in)')).map((el) => ({ el, top: el.getBoundingClientRect().top + y }))
    }
    // the canvas is sized in whole device pixels and laid out to match exactly, so the browser never resamples it
    const resize = (force = false) => {
      const w = window.innerWidth, h = window.innerHeight
      // phone browsers resize the window each time their address bar slides away: the canvas keeps its size through that
      if (!force && mobile && w === vw && Math.abs(h - vh) < vh * 0.25) { vh = h; measure(); return }
      vw = w; vh = h; mobile = vw < MOBILE_MAX
      ch = mobile ? Math.round(vh * TALL) : vh
      const real = window.devicePixelRatio || 1
      let dpr = Math.min(real, 3)
      if (vw * ch * dpr * dpr > 9.5e6) dpr = Math.sqrt(9.5e6 / (vw * ch))
      dpr = Math.max(Math.min(1, real), dpr * ease)
      cv.width = Math.round(vw * dpr); cv.height = Math.round(ch * dpr)
      const exact = dpr === real
      cv.style.width = (exact ? cv.width / real : vw) + 'px'; cv.style.height = (exact ? cv.height / real : ch) + 'px'
      sx = exact ? real : cv.width / vw; sy = exact ? real : cv.height / ch
      cv.style.position = mobile ? 'absolute' : ''
      if (!mobile) cv.style.transform = ''
      anchor = -1
      measure()
    }
    const onResize = () => resize()
    resize(true)
    window.addEventListener('resize', onResize)
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    document.fonts?.ready.then(measure)

    let px = 0, py = 0, pxs = 0, pys = 0
    const onMove = (e: PointerEvent) => { px = (e.clientX / vw) * 2 - 1; py = (e.clientY / vh) * 2 - 1 }
    if (finePointer && !reduce) window.addEventListener('pointermove', onMove, { passive: true })

    const S: Scene = blank()
    const t0 = performance.now()
    let last = t0, spin = 0, vel = 0, lastY = window.scrollY, raf = 0
    let g = -1 // where the drawing is along the page, counted in scenes (2.4 = 40% of the way from the third to the fourth)
    let shownName = '', shownKey = '', form = 1 // the shape that is up, its scene, and how formed it is (0 = the ring)
    let rest = 0 // seconds since the page last moved
    let howTab = Math.max(0, stageBus.howTab) // how we work: the part whose shape is wanted

    const text = (s: string, x: number, y: number, align: CanvasTextAlign, a: number, col = CREAM) => {
      if (a <= 0.01) return
      ctx.font = `500 ${mobile ? 10 : 12}px "Reddit Mono", ui-monospace, monospace`
      const w = ctx.measureText(s).width, left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2
      const nudge = Math.max(10 - left, 0) + Math.min(vw - 10 - (left + w), 0) // labels never run off the side
      ctx.textAlign = align; ctx.textBaseline = 'middle'
      ctx.fillStyle = `rgba(${col},${a})`
      ctx.fillText(s, x + nudge, y)
    }
    const dot = (x: number, y: number, r: number, col: string, a: number) => {
      if (a <= 0.01) return
      ctx.fillStyle = `rgba(${col},${a})`
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill()
    }
    const arc = (p: Pose, cx: number, cy: number, r: number, from: number, to: number, z = 0, steps = 64) => {
      ctx.beginPath()
      for (let i = 0; i <= steps; i++) {
        const a = from + ((to - from) * i) / steps, q = project(p, cx + r * Math.cos(a), cy + r * Math.sin(a), z)
        if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y)
      }
      ctx.stroke()
    }
    const seg = (p: Pose, x1: number, y1: number, x2: number, y2: number, z = 0) => {
      const a = project(p, x1, y1, z), ax = a.x, ay = a.y, b = project(p, x2, y2, z)
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(b.x, b.y); ctx.stroke()
    }

    // ---- hero: a slow instrument ring round the logo ----
    const hud = (p: Pose, a: number, time: number) => {
      const q = { ...p, rz: time * 0.05 }
      ctx.lineWidth = 1
      ctx.strokeStyle = `rgba(${CREAM},${0.4 * a})`
      ctx.setLineDash([2, 7]); arc(q, 0, 0, 1.36, 0, TAU, 0, 90); ctx.setLineDash([])
      // the short ticks in cream, then the four long ones in clay
      for (const long of [false, true]) {
        ctx.beginPath()
        for (let i = 0; i < 24; i++) {
          if ((i % 6 === 0) !== long) continue
          const an = (i / 24) * TAU, r2 = long ? 1.49 : 1.4
          const a1 = project(q, 1.36 * Math.cos(an), 1.36 * Math.sin(an)), x1 = a1.x, y1 = a1.y, b1 = project(q, r2 * Math.cos(an), r2 * Math.sin(an))
          ctx.moveTo(x1, y1); ctx.lineTo(b1.x, b1.y)
        }
        if (long) { ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${CLAY},${0.95 * a})` }
        ctx.stroke()
      }
    }

    // ---- why: sparks coming off the flame ----
    const embers = (p: Pose, a: number, time: number) => {
      for (const e of EMBERS) {
        const u = frac(time * 0.16 + e.ph), q = project(p, e.x * (1 - u * 0.4) + Math.sin(u * 7 + e.w) * 0.07, -0.35 - u * 1.25, 0.12)
        const warm = u < 0.22 ? BUTTER : CLAY
        dot(q.x, q.y, Math.max(1.2, p.R * 0.014 * e.s * (1 - u * 0.6)), warm, a * Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.95)
      }
    }

    // ---- strategize: who, offer, tools, ring by ring ----
    const aim = (p: Pose, a: number, time: number) => {
      const d = p.depth * 0.16
      ctx.lineWidth = 1
      ctx.strokeStyle = `rgba(${CREAM},${0.42 * a})`
      ctx.setLineDash([3, 6]); arc(p, 0, 0, 1.22, 0, TAU, -d, 90); ctx.setLineDash([])
      for (let i = 0; i < 4; i++) { const an = (i * TAU) / 4; seg(p, 1.12 * Math.cos(an), 1.12 * Math.sin(an), 1.4 * Math.cos(an), 1.4 * Math.sin(an), -d) }
      // the centre, and a ping going out from it
      const c = project(p, 0, 0, d), cx = c.x, cy = c.y
      const u = frac(time * 0.4)
      ctx.strokeStyle = `rgba(${BUTTER},${a * (1 - u)})`
      ctx.lineWidth = 1.4; arc(p, 0, 0, 0.05 + u * 0.3, 0, TAU, d + 0.02, 40)
      dot(cx, cy, Math.max(2.5, p.R * 0.026), BUTTER, a)
      const marks: [number, number, number][] = [[0.917, -d, -0.86], [0.55, 0, -0.2], [0.183, d, 0.62]]
      ctx.lineWidth = 1
      marks.forEach(([r, z, an], i) => {
        const m = project(p, r * Math.cos(an), r * Math.sin(an), z), mx = m.x, my = m.y
        const ex = p.cx + p.R * 1.5, ey = p.cy + p.R * (-0.98 + i * 0.86)
        ctx.strokeStyle = `rgba(${CREAM},${0.75 * a})`
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(ex - 14, ey); ctx.lineTo(ex, ey); ctx.stroke()
        ctx.fillStyle = `rgba(${CLAY},${a})`
        ctx.fillRect(mx - 3.5, my - 3.5, 7, 7)
        text(PLAN[i], ex + 8, ey, 'left', a)
      })
    }

    // ---- advertise: the message going out, people lighting up, five places it runs ----
    const broadcast = (p: Pose, a: number, time: number) => {
      const ox = 0.3, oy = -0.18, half = 0.52
      const waves: [number, number][] = []
      ctx.lineWidth = 1.6
      for (let n = 0; n < 4; n++) {
        const u = frac(time * 0.2 + n / 4), r = 0.75 + u * 1.65
        waves.push([r, 1 - u])
        ctx.strokeStyle = `rgba(${CREAM},${0.95 * a * Math.pow(1 - u, 1.1) * Math.min(1, u * 8)})`
        arc(p, ox, oy, r, -half, half, 0, 28)
      }
      ctx.fillStyle = `rgba(${CREAM},${0.5 * a})`
      ctx.beginPath()
      for (const d of CROWD) {
        const q = project(p, ox + d.r * Math.cos(d.a), oy + d.r * Math.sin(d.a))
        ctx.moveTo(q.x + 1.5 * d.s, q.y); ctx.arc(q.x, q.y, 1.5 * d.s, 0, TAU)
      }
      ctx.fill()
      for (const d of CROWD) {
        let g = 0
        for (const [r, life] of waves) g = Math.max(g, Math.exp(-Math.pow((d.r - r) / 0.12, 2)) * life)
        if (g <= 0.04) continue
        const q = project(p, ox + d.r * Math.cos(d.a), oy + d.r * Math.sin(d.a))
        dot(q.x, q.y, (1.8 + 3.2 * g) * d.s, CLAY, a * Math.min(1, g * 1.5))
      }
      const on = Math.floor(frac(time * 0.11) * PLATFORMS.length)
      PLATFORMS.forEach((name, i) => {
        const an = -half + (i / (PLATFORMS.length - 1)) * half * 2
        const q = project(p, ox + 2.5 * Math.cos(an), oy + 2.5 * Math.sin(an)), qx = q.x, qy = q.y
        dot(qx, qy, i === on ? 4 : 2.5, i === on ? BUTTER : CREAM, a)
        text(name, qx + 12, qy, 'left', a, i === on ? BUTTER : CREAM)
      })
    }

    // ---- convert: leads go in at the top, customers come out of the bottom ----
    const funnel = (p: Pose, a: number, time: number) => {
      const out = project(p, 0, 0.92), ox = out.x, oy = out.y
      const cell = p.R * 0.17, gap = p.R * 0.055, cols = 5, rows = 2
      const gw = cols * cell + (cols - 1) * gap, gx = ox - gw / 2, gy = oy + p.R * 0.5
      for (const d of LEADS) {
        const u = frac(time * 0.09 + d.ph)
        let x = d.x, y: number, warm = 0
        if (u < 0.3) y = -1.8 + (u / 0.3) * 0.95
        else if (u < 0.64) { const v = (u - 0.3) / 0.34; x = d.x * (1 - 0.9 * Math.pow(v, 0.8)); y = -0.85 + v * 0.95; warm = v * 0.6 }
        else if (u < 0.8) { const v = (u - 0.64) / 0.16; x = d.x * 0.1; y = 0.1 + v * 0.82; warm = 0.6 + v * 0.4 }
        else {
          const v = (u - 0.8) / 0.2
          dot(ox + d.x * 6, oy + v * v * (gy - oy), 3 * d.s, BUTTER, a * (1 - Math.pow(v, 5)))
          continue
        }
        const q = project(p, x, y)
        ctx.fillStyle = `rgba(${245 - 28 * warm},${241 - 103 * warm},${230 - 131 * warm},${a * Math.min(1, u * 9) * (0.6 + 0.4 * warm)})` // cream warming to clay
        ctx.beginPath(); ctx.arc(q.x, q.y, (1.8 + 1.3 * warm) * d.s, 0, TAU); ctx.fill()
      }
      // the book filling up
      const n = (time * 1.25) % 14
      ctx.lineWidth = 1
      for (let i = 0; i < cols * rows; i++) {
        const x = gx + (i % cols) * (cell + gap), y = gy + Math.floor(i / cols) * (cell + gap)
        const f = clamp01(n - i) * (n > 12.5 ? clamp01((14 - n) / 1.5) : 1)
        ctx.strokeStyle = `rgba(${CREAM},${0.6 * a})`
        ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(cell), Math.round(cell))
        if (f > 0) { ctx.fillStyle = `rgba(${BUTTER},${a * f})`; ctx.fillRect(Math.round(x) + 3, Math.round(y) + 3, Math.round(cell) - 5, Math.round(cell) - 5) }
      }
      const top = project(p, -0.95, -1.5)
      text('LEADS', top.x, top.y, 'right', a)
      text('CUSTOMERS', gx + gw + 14, gy + cell + gap / 2, 'left', a, BUTTER)
    }

    // ---- how we work: which part is up ----
    const part = (p: Pose, a: number, i: number) => {
      const y = p.cy + p.R * 1.42
      ctx.lineWidth = 1
      ctx.strokeStyle = `rgba(${CREAM},${0.5 * a})`
      ctx.beginPath(); ctx.moveTo(p.cx - p.R * 0.9, y - 14); ctx.lineTo(p.cx + p.R * 0.9, y - 14)
      ctx.moveTo(p.cx - p.R * 0.9, y - 19); ctx.lineTo(p.cx - p.R * 0.9, y - 9); ctx.moveTo(p.cx + p.R * 0.9, y - 19); ctx.lineTo(p.cx + p.R * 0.9, y - 9); ctx.stroke()
      text(PARTS[i], p.cx, y + 6, 'center', a, BUTTER)
    }

    // ---- the system: leads riding the loop ----
    const flow = (p: Pose, a: number, time: number) => {
      for (const arcN of ARCS) for (let j = 0; j < 6; j++) {
        const u = frac(j / 6 + time * 0.07), q = pointOn(arcN.s, arcN.dir > 0 ? u : 1 - u)
        dot(q.x, q.y, Math.max(2.4, p.R * 0.022) * q.k, j % 2 ? CLAY : BUTTER, a * Math.sin(Math.PI * u))
      }
    }

    // ---- about: the people on the loops, you in the middle ----
    const team = (p: Pose, a: number) => {
      ctx.lineWidth = 1
      tipPoints().forEach((t, i) => {
        const dx = t.x - p.cx, dy = t.y - p.cy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d
        ctx.strokeStyle = `rgba(${CREAM},${0.7 * a})`
        ctx.beginPath(); ctx.moveTo(t.x + ux * p.R * 0.12, t.y + uy * p.R * 0.12); ctx.lineTo(t.x + ux * p.R * 0.34, t.y + uy * p.R * 0.34); ctx.stroke()
        dot(t.x + ux * p.R * 0.34, t.y + uy * p.R * 0.34, 3.5, CLAY, a)
        text(TEAM[i % TEAM.length], t.x + ux * (p.R * 0.34 + 12), t.y + uy * (p.R * 0.34 + 12), ux > 0.35 ? 'left' : ux < -0.35 ? 'right' : 'center', a)
      })
      dot(p.cx, p.cy, 4.5, BUTTER, a)
      text('YOU', p.cx, p.cy + 18, 'center', a, BUTTER)
    }

    // ---- the chat: someone typing ----
    const typing = (p: Pose, a: number, time: number) => {
      for (let i = 0; i < 3; i++) {
        const q = project(p, (i - 1) * 0.37, 0.0, 0.05), beat = Math.max(0, Math.sin(time * 3.2 - i * 0.9))
        dot(q.x, q.y - beat * p.R * 0.07, p.R * 0.075, CLAY, a)
      }
    }

    const place = (s: Sec, sc: Scene) => {
      if (s.slot && (mobile || s.always)) {
        const r = s.slot.getBoundingClientRect(), o = SLOT[s.key] ?? { fit: 0.8 }
        return { x: r.left + r.width * (0.5 + (o.dx ?? 0)), y: r.top + r.height * (0.5 + (o.dy ?? 0)), R: (Math.min(r.width, r.height) / 2) * o.fit }
      }
      return { x: sc.x * vw, y: sc.y * vh, R: Math.min(sc.s * vh, sc.s * vw * 0.6) }
    }
    const shapeOf = (key: string) => (key === 'how' ? HOW_SHAPES[howTab] : SCENE_SHAPE[key] ?? 'bloom')

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!secs.length) return
      const gapMs = now - last
      const dt = Math.min(0.05, gapMs / 1000); last = now
      // a second of late frames (under ~45 a second) and the canvas drops a step of resolution; three steps at most
      if (gapMs < 200) { if (gapMs > 22) slow++; else fast++ }
      if (slow + fast >= 60) {
        if (slow > 40 && ease > 0.62) { ease *= 0.85; resize(true) }
        slow = fast = 0
      }
      const time = reduce ? 6 : (now - t0) / 1000
      const y = window.scrollY, mid = y + vh * 0.5
      const moved = y - lastY
      vel += (moved / Math.max(dt, 0.001) - vel) * Math.min(1, dt * 5); lastY = y
      rest = Math.abs(moved) > 0.5 ? 0 : rest + dt

      // where the page is, counted in scenes; the drawing trails it by a breath, so nothing ever snaps
      const top = secs.length - 1
      let k = 0
      while (k < top - 1 && mid >= secs[k + 1].c) k++
      const G = top ? k + clamp01((mid - secs[k].c) / (secs[k + 1].c - secs[k].c)) : 0
      g = g < 0 || reduce ? G : g + (G - g) * (1 - Math.exp(-dt * 12))
      if (Math.abs(G - g) < 0.0004) g = G
      // which two scenes the drawing is between
      const ki = Math.max(0, Math.min(Math.floor(g), top - 1))
      const A = secs[ki], B = secs[Math.min(ki + 1, top)]
      const f = B === A ? 0 : clamp01(g - ki)
      const t = smooth(clamp01((f - 0.2) / 0.6))
      const sa = SCENES[A.key] ?? SCENES.hero, sb = SCENES[B.key] ?? sa
      blend(sa, sb, t, S)
      const pa = place(A, sa), pb = place(B, sb)

      // copy eases in once, as it comes into the window (done here so it stays in step with the drawing)
      if (waiting.length) {
        const line = y + vh * 0.93
        let n = 0
        for (const w of waiting) { if (w.top < line) w.el.classList.add('is-in'); else waiting[n++] = w }
        waiting.length = n
      }
      // where each title is in the window: -0.5 at the bottom edge, 0 in the middle, 0.5 at the top
      for (const m of movers) {
        const p = Math.max(-1, Math.min(1, (mid - m.c) / vh))
        if (Math.abs(p - m.p) > 0.0003) { m.p = p; m.el.style.setProperty('--p', p.toFixed(4)) }
      }

      // the shape that should be up: this scene's until halfway to the next, then the next one's
      // (how we work: the open part's)
      if (stageBus.howTab >= 0) howTab = stageBus.howTab
      const wantKey = f < 0.5 ? A.key : B.key, wantName = shapeOf(wantKey)
      // scrolling through a change closes the shape into the ring (30% to 44% of the way) and opens the next (56% to 70%)
      const scrub = shapeOf(A.key) === shapeOf(B.key) ? 1 : f < 0.5 ? clamp01((0.44 - f) / 0.14) : clamp01((f - 0.56) / 0.14)
      if (reduce || !shownName) { shownName = wantName; shownKey = wantKey; form = 1 }
      else if (wantName !== shownName) {
        // another shape is wanted: close first, and swap while it is the ring, where every shape is the same
        form -= dt / CLOSE
        if (form <= 0) { form = 0; shownName = wantName; shownKey = wantKey }
      } else {
        shownKey = wantKey
        // follow the scroll, never faster than a clean close or open; once the page rests, finish forming
        const aim = rest > 0.3 ? 1 : scrub
        const step = (aim - form) * (1 - Math.exp(-dt * 14))
        form = clamp01(form + Math.max(-dt / CLOSE, Math.min(dt / OPEN, step)))
        if (Math.abs(aim - form) < 0.002) form = aim
      }
      const name = shownName, key = shownKey
      let knot = smooth(form)
      if (!reduce) knot *= smooth(clamp01((time - 0.2) / 1.5)) // at load the logo opens out of the ring, once
      const shape = ALL[name] ?? BLOOM

      pxs += (px - pxs) * Math.min(1, dt * 3); pys += (py - pys) * Math.min(1, dt * 3)
      if (!reduce) spin = wrap(spin + S.spin * dt)
      const push = 0.3 * Math.tanh((vel * 0.00016) / 0.3) // a fast scroll tips the drawing, easing into its limit
      const twist = (name === 'bloom' ? spin * S.free : 0) + (TURNS[name] && !reduce ? wrap(time * TURNS[name]) : 0)
      // phones: the way from one section's window to the next runs through the copy, so the drawing does not travel
      // there. It fades out in its window as the ring and fades in at the next one, and never crosses the words.
      const go = mobile ? (t < 0.5 ? 0 : 1) : t
      const trip = mobile ? smooth(Math.abs(2 * t - 1)) : 1
      const R = pa.R + (pb.R - pa.R) * go
      const main: Pose = {
        cx: pa.x + (pb.x - pa.x) * go,
        cy: pa.y + (pb.y - pa.y) * go + (reduce ? 0 : Math.sin(time * 0.8) * R * 0.02),
        R,
        rx: S.rx + (reduce ? 0 : Math.sin(time * 0.47) * 0.05 + pys * 0.12) + push,
        ry: S.ry + (reduce ? 0 : Math.cos(time * 0.39) * S.sway + pxs * 0.16),
        rz: S.rz + twist * knot + (reduce ? 0 : Math.sin(time * 0.31) * 0.02),
        knot, depth: S.depth, alpha: (reduce ? 1 : smooth(clamp01(time / 0.7))) * trip,
        hi: mixRGB(TONES.white.hi, TONES.butter.hi, S.butter), lo: mixRGB(TONES.white.lo, TONES.butter.lo, S.butter),
        pen: S.pen, penAt: time * 0.085, shadow: 1, lod: mobile ? 1 : 0,
      }

      // phones: the canvas lies in the page and is moved along before the window can reach its edge. Everything is
      // still drawn in window coordinates; shift is how far down the canvas the window's top edge is right now.
      let shift = 0
      if (mobile) {
        const yy = y - rootTop, most = Math.max(0, rootH - ch), room = vh * 0.25
        if (anchor < 0 || (yy < anchor + room && anchor > 0) || (yy + vh > anchor + ch - room && anchor < most)) {
          const next = Math.round(Math.max(0, Math.min(most, yy - (ch - vh) / 2)))
          if (next !== anchor) { anchor = next; cv.style.transform = `translate3d(0,${anchor}px,0)` }
        }
        shift = yy - anchor
      }
      ctx.setTransform(sx, 0, 0, sy, 0, shift * sy); ctx.clearRect(0, -shift, vw, ch)

      // the palette's other two colours: a clay bloom and a sky bloom turning at the edges of the page
      // (not on phones, where the edges of the page are where the words are)
      const vmin = Math.min(vh, vw * 0.8)
      const sn = t < 0.5 ? sa : sb, show = smooth(Math.abs(2 * t - 1)), grow = 0.8 + 0.2 * show // fade out, move unseen, fade in
      if (!mobile && sn.b1a * show > 0.01) drawShape(ctx, BLOOM, { cx: sn.b1x * vw, cy: sn.b1y * vh + Math.sin(time * 0.5) * 8, R: sn.b1s * vmin * grow, rx: 0.8 + Math.sin(time * 0.31) * 0.2, ry: 0.5, rz: time * 0.09 + 1 + push, knot: 1, depth: 1, alpha: sn.b1a * show, hi: TONES.clay.hi, lo: TONES.clay.lo, edge: 0.3 * show, shadow: 0.8 * show, lod: 1 })
      if (!mobile && sn.b2a * show > 0.01) drawShape(ctx, BLOOM, { cx: sn.b2x * vw, cy: sn.b2y * vh + Math.cos(time * 0.43) * 9, R: sn.b2s * vmin * grow, rx: -0.7, ry: -0.5 + Math.cos(time * 0.27) * 0.2, rz: -time * 0.07 + push, knot: 1, depth: 1, alpha: sn.b2a * show, hi: TONES.sky.hi, lo: TONES.sky.lo, edge: 0.3 * show, shadow: 0.8 * show, lod: 1 })

      if (main.cy < -main.R * 3 || main.cy > vh + main.R * 3) return // parked out of the window: nothing to draw
      const on = (v: number, shapeName: string) => (name === shapeName ? v * knot * main.alpha : 0)
      // drawings that sit behind the ribbon
      const still = { ...main, rz: S.rz }
      if (on(S.hud, 'bloom') > 0.01) hud(main, on(S.hud, 'bloom'), time)
      if (on(S.cast, 'megaphone') > 0.01) broadcast(main, on(S.cast, 'megaphone'), time)

      drawShape(ctx, shape, main)

      // drawings that sit on top of it
      if (on(S.embers, 'flame') > 0.01) embers(main, on(S.embers, 'flame'), time)
      if (on(S.aim, 'target') > 0.01) aim(main, on(S.aim, 'target'), time)
      if (on(S.funnel, 'funnel') > 0.01) funnel(main, on(S.funnel, 'funnel'), time)
      if (key === 'how' && S.tab * knot * main.alpha > 0.01 && HOW_SHAPES.includes(name)) part(still, S.tab * knot * main.alpha, HOW_SHAPES.indexOf(name))
      if (on(S.flow, 'cycle') > 0.01) flow(main, on(S.flow, 'cycle'), time)
      if (on(S.team, 'bloom') > 0.01) team(main, on(S.team, 'bloom'))
      if (on(S.typing, 'bubble') > 0.01) typing(main, on(S.typing, 'bubble'), time)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="lv-cv" aria-hidden="true" />
}
