import { LINE } from '@/components/ui/Bloom'

/**
 * The living ribbon (12/22, v2). The logo's own pen line lifted into 3D: a flat broad-nib tape drawn on a 2D canvas
 * (no WebGL, no libraries). Any set of pen strokes can be a shape: the logo, or an outline icon (shapes.ts).
 * Every shape shares one ring, so the ribbon can close into a circle and open into a shape: the nav logo opens that
 * way when the site loads (Kolby, 12/22).
 * Between sections the line is not closed into the ring any more (Kolby, 12/23: "it gets repetitive"). A shape can be
 * drawn part-way (Pose.from / Pose.to), so the old shape is pulled out from its start, the line runs on as one loose
 * thread (threadPath / drawThread) and draws the next shape from its start.
 */

const TAU = Math.PI * 2
const CAM = 4.4 // camera distance, in shape radii
const RING = 0.8 // radius of the circle every shape closes into
/** Points along the whole pen path: full detail, then a lighter set for phones and small drawings. */
const DETAIL = [640, 320]
const MAXN = DETAIL[0]
// the pen: a broad nib held at a fixed angle (the logo's own), plus the hairline that keeps thin parts alive
const NIB_X = 25 / 383, NIB_Y = -21 / 383, HAIR = 14.3 / 383

export type StrokeDef = { pts: number[]; closed?: boolean; z?: number }
type Level = {
  N: number
  X: Float32Array; Y: Float32Array; Z: Float32Array
  /** 1 where the pen is down between this point and the next, 0 where it lifts to the next stroke */
  V: Uint8Array
  /** open stroke ends: 1 where a stroke starts on this piece, 2 where it ends */
  E: Uint8Array
  RX: Float32Array; RY: Float32Array
  /** first index and point count of each stroke */
  runs: [number, number][]
  tips: number[]
}
export type Shape = { levels: Level[]; nib: number; hair: number; turn: number }
type Opts = {
  /** nib width and hairline weight against the logo's (1 = the logo's pen) */
  nib?: number; hair?: number
  /** turn the nib (radians) so this shape's main strokes come out broad */
  turn?: number
  /** give every stroke the same number of points (rings inside rings then close as one) */
  equal?: boolean
  /** force how many times the path wraps the ring */
  wind?: number
  /** height of the gentle wave along each stroke, so light has something to catch */
  wave?: number
  relief?: (lv: Level) => void
}

function build(strokes: StrokeDef[], N: number, o: Opts): Level {
  const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), V = new Uint8Array(N), E = new Uint8Array(N)
  const RX = new Float32Array(N), RY = new Float32Array(N)
  const loop = strokes.length === 1 && !!strokes[0].closed
  const lift = loop ? 0 : Math.max(2, Math.round(N / 110)) // hidden points where the pen travels to the next stroke
  const acc = strokes.map((s) => {
    const n = s.pts.length / 2, a = new Float32Array(n)
    for (let i = 1; i < n; i++) a[i] = a[i - 1] + Math.hypot(s.pts[i * 2] - s.pts[i * 2 - 2], s.pts[i * 2 + 1] - s.pts[i * 2 - 1])
    return a
  })
  const len = acc.map((a) => a[a.length - 1])
  const share = o.equal ? len.map(() => 1) : len
  const total = share.reduce((a, b) => a + b, 0), free = N - strokes.length * lift
  const count = share.map((s) => Math.max(4, Math.round((free * s) / total)))
  let big = 0
  count.forEach((c, i) => { if (c > count[big]) big = i })
  count[big] += free - count.reduce((a, b) => a + b, 0)

  const runs: [number, number][] = []
  const wave = o.wave ?? 0.05
  let i = 0
  strokes.forEach((s, k) => {
    const n = count[k], a = acc[k], p = s.pts, cycles = Math.max(1, Math.round(len[k] / 1.7))
    runs.push([i, n])
    let seg = 1
    for (let j = 0; j < n; j++, i++) {
      const u = loop ? j / n : j / (n - 1), d = u * len[k]
      while (seg < a.length - 1 && a[seg] < d) seg++
      const f = (d - a[seg - 1]) / (a[seg] - a[seg - 1] || 1)
      X[i] = p[seg * 2 - 2] + (p[seg * 2] - p[seg * 2 - 2]) * f
      Y[i] = p[seg * 2 - 1] + (p[seg * 2 + 1] - p[seg * 2 - 1]) * f
      Z[i] = (s.z ?? 0) + wave * Math.sin(u * cycles * TAU + k * 1.9)
      V[i] = loop || j < n - 1 ? 1 : 0
    }
    if (!s.closed) { E[i - n] = 1; E[i - 2] = 2 }
    if (!loop) {
      const e = i - 1, nx = strokes[(k + 1) % strokes.length]
      for (let g = 1; g <= lift; g++, i++) {
        const f = g / (lift + 1)
        X[i] = X[e] + (nx.pts[0] - X[e]) * f; Y[i] = Y[e] + (nx.pts[1] - Y[e]) * f
        Z[i] = Z[e] + ((nx.z ?? 0) - Z[e]) * f
      }
    }
  })
  const lv: Level = { N, X, Y, Z, V, E, RX, RY, runs, tips: [] }
  o.relief?.(lv)
  // the ring it closes into: whichever way of wrapping the path round a circle moves the points least
  let best = -1, bw = 1, bd = 1, ba = 0
  for (const w of o.wind ? [o.wind] : [1, 2, 3]) for (const dir of [1, -1]) {
    let re = 0, im = 0
    for (let j = 0; j < N; j++) {
      const a = (-dir * w * TAU * j) / N, c = Math.cos(a), s = Math.sin(a)
      re += X[j] * c - Y[j] * s; im += X[j] * s + Y[j] * c
    }
    const m = Math.hypot(re, im)
    if (m > best + 1e-6) { best = m; bw = w; bd = dir; ba = Math.atan2(im, re) }
  }
  for (let j = 0; j < N; j++) { const a = ba + (bd * bw * TAU * j) / N; RX[j] = Math.cos(a) * RING; RY[j] = Math.sin(a) * RING }
  return lv
}
export function makeShape(strokes: StrokeDef[], o: Opts = {}): Shape {
  return { levels: DETAIL.map((n) => build(strokes, n, o)), nib: o.nib ?? 1, hair: o.hair ?? 1, turn: o.turn ?? 0 }
}

// ---- the logo: its centre line, rounded off (the source is 130 straight pieces) ----
const logo: number[] = []
{
  const raw: number[] = []
  LINE.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_m, x, y) => {
    raw.push((parseFloat(x) - 483.5) / 383, (parseFloat(y) - 450) / 383)
    return ''
  })
  const n = raw.length / 2, at = (i: number, q: number) => raw[(((i % n) + n) % n) * 2 + q]
  for (let i = 0; i < n; i++) for (let s = 0; s < 8; s++) {
    const t = s / 8, t2 = t * t, t3 = t2 * t
    for (let q = 0; q < 2; q++) {
      const p0 = at(i - 1, q), p1 = at(i, q), p2 = at(i + 1, q), p3 = at(i + 2, q)
      logo.push(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3))
    }
  }
  // the line starts and ends at the tip of a loop (the upper left one), so that is where a thread leaves the logo
  // or arrives at it
  let far = 0, most = -9
  for (let i = 0; i < logo.length / 2; i++) {
    const x = logo[i * 2], y = logo[i * 2 + 1], r = Math.hypot(x, y), toward = r > 0.9 ? r + (x * -0.6 + y * -0.8) / r : -9
    if (toward > most) { most = toward; far = i }
  }
  logo.push(...logo.splice(0, far * 2))
  logo.push(logo[0], logo[1])
}
export const BLOOM = makeShape([{ pts: logo, closed: true }], {
  wave: 0,
  // each loop leaves its tip low and comes back high, so every crossing has a clear over and under
  relief: (lv) => {
    const { N, X, Y, Z, tips } = lv, r = new Float32Array(N), w = Math.round(N / 30)
    for (let i = 0; i < N; i++) r[i] = Math.hypot(X[i], Y[i])
    for (let i = 0; i < N; i++) {
      let top = r[i] > 0.9
      for (let d = 1; d <= w && top; d++) if (r[(i + d) % N] > r[i] || r[(i - d + N) % N] >= r[i]) top = false
      if (top) tips.push(i)
    }
    for (let j = 0; j < tips.length; j++) {
      const a = tips[j], b = tips[(j + 1) % tips.length], span = (b - a + N) % N || N
      for (let d = 0; d < span; d++) Z[(a + d) % N] = -0.17 * Math.sin((d / span) * TAU)
    }
  },
})

export type RGB = [number, number, number]
export const TONES: Record<string, { hi: RGB; lo: RGB }> = {
  white: { hi: [255, 255, 255], lo: [172, 199, 232] },
  butter: { hi: [245, 241, 146], lo: [185, 168, 61] },
  clay: { hi: [255, 183, 155], lo: [197, 110, 83] },
  sky: { hi: [223, 224, 251], lo: [132, 151, 212] },
}
export const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export type Pose = {
  cx: number; cy: number; R: number
  rx: number; ry: number; rz: number
  /** 0 = the ring, 1 = the shape */
  knot: number
  depth: number; alpha: number
  hi: RGB; lo: RGB
  /** the pen point travelling the line, trailing clay: its strength, and where it is (0..1) */
  pen?: number; penAt?: number
  /** the light came in along a thread: its tail is still on that thread, so it is not shortened to fit this line */
  joined?: boolean
  /** dark rim on the ribbon's edges, and the flat shadow it throws on the page */
  edge?: number; shadow?: number
  /** which detail level to draw (0 full, 1 light) */
  lod?: number
  /** how much of the line is down, as places along the whole pen path (0..1): a shape draws itself in as `to`
   *  rises, and is pulled out from its start as `from` rises. Left out, the whole line is down. */
  from?: number; to?: number
}

// scratch buffers shared by every draw call
const mx = new Float32Array(MAXN), my = new Float32Array(MAXN), mz = new Float32Array(MAXN), mk = new Float32Array(MAXN)
const ox = new Float32Array(MAXN), oy = new Float32Array(MAXN)
const lit = new Float32Array(MAXN), raw2 = new Float32Array(MAXN)
const side = new Int8Array(MAXN), rim = new Float32Array(MAXN), wid = new Float32Array(MAXN)
const shade = new Uint8Array(MAXN), ckey = new Float32Array(MAXN), corder = new Uint16Array(MAXN)
const win = new Uint8Array(MAXN) // 1 for each piece of the line that is down this frame
const BG: RGB = [115, 152, 201] // the page blue: a faded ribbon is mixed toward it instead of made see-through
const tmp = { x: 0, y: 0, z: 0, k: 1 }
/** how far pieces of tape run past each end so no seam shows: a little over half a real pixel, or it shows as nicks on sharp screens */
let lap = 0.6
const setLap = (ctx: CanvasRenderingContext2D) => { lap = 0.6 / Math.max(1, ctx.getTransform().a) }
const PAL = 40
const pal: string[] = new Array(PAL + 1)
let drawn: Level = BLOOM.levels[0]

// ---- the light that runs along the line (12/23, Kolby: the old trail read as a chain of beads next to the ribbon) ----
// It is light, not tape: soft round glows laid so close together along the exact line that they melt into one stroke,
// placed by distance back from the point, so nothing steps, beads or shimmers as it moves. Two sheets: the wide glow, and
// the bright core over it. Wherever a loop passes in front, that loop is cut out of both sheets.
const GLOW: RGB = [255, 128, 78], EMBER: RGB = [255, 142, 98], HOT: RGB = [255, 247, 232]
const TINTS = 24 // core colours from ember (the tail) to white-hot (the point)
const SPR = 128
const TRAIL = 1.4 // how long the light is, in shape radii
type Sheet = { cv: HTMLCanvasElement; cx: CanvasRenderingContext2D }
const sheet = (): Sheet => { const cv = document.createElement('canvas'); return { cv, cx: cv.getContext('2d')! } }
let glowSpr: HTMLCanvasElement | null = null, coreSpr: HTMLCanvasElement[] = []
let sheets: Sheet[] = [] // [glow, core] for the light's front half, then for its back half
/** a round glow that falls off smoothly to nothing (`flat`: how much of the middle stays full) */
function sprite(c: RGB, flat: number) {
  const { cv, cx } = sheet()
  cv.width = cv.height = SPR
  const g = cx.createRadialGradient(SPR / 2, SPR / 2, 0, SPR / 2, SPR / 2, SPR / 2)
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, v = Math.max(0, (u - flat) / (1 - flat)), e = Math.exp(-5), a = (Math.exp(-5 * v * v) - e) / (1 - e)
    g.addColorStop(u, `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(4)})`)
  }
  cx.fillStyle = g; cx.fillRect(0, 0, SPR, SPR)
  return cv
}
function sprites() {
  if (glowSpr) return
  glowSpr = sprite(GLOW, 0)
  coreSpr = Array.from({ length: TINTS }, (_, i) => sprite(mixRGB(EMBER, HOT, i / (TINTS - 1)), 0.3))
  sheets = [sheet(), sheet(), sheet(), sheet()]
}
const ease01 = (u: number) => { const v = u < 0 ? 0 : u > 1 ? 1 : u; return v * v * (3 - 2 * v) }
/** One glow of the wide light. d: how far back from the point (0..1), w: the line's own weight, gap: distance to the next. */
function stampGlow(cx: CanvasRenderingContext2D, x: number, y: number, d: number, w: number, gap: number, str: number) {
  const fade = 1 - ease01(d), r = w * (1.7 + 1.9 * fade), full = 0.62 * Math.pow(fade, 1.5) * str
  const a = 1 - Math.pow(1 - full, gap / (r * 0.78))
  if (a < 0.002) return
  cx.globalAlpha = a; cx.drawImage(glowSpr!, x - r, y - r, r * 2, r * 2)
}
/** One glow of the bright core. */
function stampCore(cx: CanvasRenderingContext2D, x: number, y: number, d: number, w: number, gap: number, str: number) {
  const fade = 1 - ease01(d), heat = Math.pow(Math.max(0, 1 - d / 0.34), 1.6), r = w * (0.3 + 0.62 * Math.pow(fade, 0.8)), full = 0.97 * Math.pow(fade, 0.9) * str
  const a = 1 - Math.pow(1 - full, gap / (r * 1.05))
  if (a < 0.002) return
  cx.globalAlpha = a; cx.drawImage(coreSpr[Math.round(heat * (TINTS - 1))], x - r, y - r, r * 2, r * 2)
}
/** The point itself: a white-hot spark in a warm bloom. */
function stampPoint(glow: CanvasRenderingContext2D, core: CanvasRenderingContext2D, x: number, y: number, w: number, str: number) {
  glow.globalAlpha = 0.6 * str; glow.drawImage(glowSpr!, x - w * 4.6, y - w * 4.6, w * 9.2, w * 9.2)
  core.globalAlpha = str; core.drawImage(coreSpr[TINTS - 1], x - w * 1.25, y - w * 1.25, w * 2.5, w * 2.5)
}
/** the light's glows this frame: place, distance back (0..1), line weight, and which length of tape each one is on */
const MAXS = 1200
const lx = new Float32Array(MAXS), ly = new Float32Array(MAXS), ld = new Float32Array(MAXS), lw_ = new Float32Array(MAXS), lc = new Int16Array(MAXS), li = new Int16Array(MAXS)

/** Model-plane point -> screen, for drawings that live in the shape's own plane. */
export function project(p: Pose, x: number, y: number, z = 0) {
  const cz = Math.cos(p.rz), sz = Math.sin(p.rz), cxr = Math.cos(p.rx), sxr = Math.sin(p.rx), cyr = Math.cos(p.ry), syr = Math.sin(p.ry)
  const x1 = x * cz - y * sz, y1 = x * sz + y * cz
  const y2 = y1 * cxr - z * sxr, z2 = y1 * sxr + z * cxr
  const x3 = x1 * cyr + z2 * syr, z3 = -x1 * syr + z2 * cyr
  const k = CAM / (CAM - z3)
  tmp.x = p.cx + x3 * p.R * k; tmp.y = p.cy + y2 * p.R * k; tmp.z = z3; tmp.k = k
  return tmp
}

/** Screen position of the line at a point along one stroke (0..1), valid after drawShape ran. */
export function pointOn(stroke: number, u: number) {
  const run = drawn.runs[Math.min(stroke, drawn.runs.length - 1)], i = run[0] + Math.round(Math.max(0, Math.min(1, u)) * (run[1] - 1))
  tmp.x = mx[i]; tmp.y = my[i]; tmp.z = mz[i]; tmp.k = mk[i]
  return tmp
}
/** Where the logo's five tips are on screen right now (after drawShape(BLOOM)). */
export function tipPoints() { return drawn.tips.map((i) => ({ x: mx[i], y: my[i], z: mz[i] })) }


export function drawShape(ctx: CanvasRenderingContext2D, shape: Shape, p: Pose) {
  if (p.alpha <= 0.004 || p.R < 2) return
  const lv = shape.levels[p.lod ?? 0], { N, X, Y, Z, V, E, RX, RY } = lv
  drawn = lv; setLap(ctx)
  const kn = p.knot, zs = p.depth * kn
  const nib = 1 + (shape.nib - 1) * kn, hairW = HAIR * (1 + (shape.hair - 1) * kn) * p.R
  // the pen lifts between strokes: those stretches only fill in once the strokes are nearly on the ring (and are
  // gone before the shape is half formed), so no stray line ever crosses a half-made shape
  const lw = Math.max(0, 1 - kn / 0.42), liftW = lw * lw * (3 - 2 * lw)
  const cz = Math.cos(p.rz), sz = Math.sin(p.rz), cxr = Math.cos(p.rx), sxr = Math.sin(p.rx), cyr = Math.cos(p.ry), syr = Math.sin(p.ry)
  // nib after the model rotation, in view space (z kept for the lighting)
  const ct = Math.cos(shape.turn * kn), st = Math.sin(shape.turn * kn), nbx = NIB_X * ct - NIB_Y * st, nby = NIB_X * st + NIB_Y * ct
  const hx1 = (nbx * cz - nby * sz) * nib, hy1 = (nbx * sz + nby * cz) * nib
  const hx = hx1 * cyr + hy1 * sxr * syr, hy = hy1 * cxr, hz = -hx1 * syr + hy1 * sxr * cyr
  for (let i = 0; i < N; i++) {
    const x = RX[i] + (X[i] - RX[i]) * kn, y = RY[i] + (Y[i] - RY[i]) * kn, z = Z[i] * zs
    const x1 = x * cz - y * sz, y1 = x * sz + y * cz
    const y2 = y1 * cxr - z * sxr, z2 = y1 * sxr + z * cxr
    const x3 = x1 * cyr + z2 * syr, z3 = -x1 * syr + z2 * cyr
    const k = CAM / (CAM - z3), s = p.R * k
    mx[i] = p.cx + x3 * s; my[i] = p.cy + y2 * s; mz[i] = z3; mk[i] = k
    ox[i] = hx * s; oy[i] = hy * s
  }
  // light per piece: the tape's normal against a lamp up and to the left, two-sided
  const hl = Math.hypot(hx, hy, hz) || 1
  for (let i = 0; i < N; i++) {
    const j = i + 1 === N ? 0 : i + 1
    const tx = (mx[j] - mx[i]) / p.R, ty = (my[j] - my[i]) / p.R, tz = mz[j] - mz[i]
    let nx = ty * hz - tz * hy, ny = tz * hx - tx * hz, nz = tx * hy - ty * hx
    const nl = Math.hypot(nx, ny, nz) || 1
    nx /= nl; ny /= nl; nz /= nl
    const facing = Math.abs(nx * -0.38 + ny * -0.52 + nz * 0.76)
    const thin = nl / (hl * (Math.hypot(tx, ty, tz) || 1)) // 0 where the nib runs along the stroke
    raw2[i] = Math.min(1, 0.16 + 1.04 * facing) * (0.8 + 0.2 * thin) + (mz[i] + mz[j]) * 0.1
    side[i] = tx * hy - ty * hx < 0 ? -1 : 1
    wid[i] = (Math.abs((mx[j] - mx[i]) * oy[i] - (my[j] - my[i]) * ox[i]) / (Math.hypot(mx[j] - mx[i], my[j] - my[i]) || 1)) * 2
  }
  // where the stroke turns past the nib's own angle the tape folds over itself: no rim there, or it would show
  // as lines inside the ribbon
  const reach = Math.max(4, Math.round(N / 56))
  let since = reach
  for (let i = -reach; i < N; i++) {
    const q = (i + N) % N
    since = side[q] !== side[(q + N - 1) % N] ? 0 : since + 1
    if (i >= 0) rim[i] = since
  }
  since = reach
  for (let i = N - 1 + reach; i >= 0; i--) {
    const q = i % N
    since = side[q] !== side[(q + 1) % N] ? 0 : since + 1
    if (i < N) rim[i] = Math.max(0, Math.min(1, (Math.min(rim[i], since) - 1) / (reach - 1))) * Math.max(0, Math.min(1, (wid[i] - hairW * mk[i]) / (hairW * 0.6)))
  }
  // the line is made of short straight pieces; average the light along it so no slats show
  const span = Math.max(3, Math.round(N / 80))
  let run = 0
  for (let d = -span; d <= span; d++) run += raw2[(d + N) % N]
  for (let i = 0; i < N; i++) {
    lit[i] = run / (span * 2 + 1)
    run += raw2[(i + span + 1) % N] - raw2[(i - span + N) % N]
  }

  // how much of the line is down. The two cut ends sit part-way along a piece, so the line grows and shrinks
  // smoothly instead of a point at a time.
  const wa = Math.max(0, Math.min(1, p.from ?? 0)) * N, wb = Math.max(0, Math.min(1, p.to ?? 1)) * N
  let cutA = -1, cutB = -1
  if (wa <= 0 && wb >= N) win.fill(1, 0, N)
  else {
    if (wb - wa < 0.01) return
    const ia = Math.min(N - 1, Math.floor(wa)), ib = Math.max(ia, Math.min(N - 1, Math.ceil(wb) - 1))
    for (let i = 0; i < N; i++) win[i] = i >= ia && i <= ib ? 1 : 0
    const ja = ia + 1 === N ? 0 : ia + 1, jb = ib + 1 === N ? 0 : ib + 1
    const fa = wa - ia, fb = wb - ib
    const ax = mx[ia] + (mx[ja] - mx[ia]) * fa, ay = my[ia] + (my[ja] - my[ia]) * fa
    const bx = mx[ib] + (mx[jb] - mx[ib]) * fb, by = my[ib] + (my[jb] - my[ib]) * fb
    if (wb < N && jb !== ia) { mx[jb] = bx; my[jb] = by; cutB = ib }
    if (wa > 0) { mx[ia] = ax; my[ia] = ay; cutA = ia }
  }

  const a = Math.min(1, p.alpha)
  for (let q = 0; q <= PAL; q++) {
    const t = q / PAL
    pal[q] = `rgb(${(BG[0] + (p.lo[0] + (p.hi[0] - p.lo[0]) * t - BG[0]) * a) | 0},${(BG[1] + (p.lo[1] + (p.hi[1] - p.lo[1]) * t - BG[1]) * a) | 0},${(BG[2] + (p.lo[2] + (p.hi[2] - p.lo[2]) * t - BG[2]) * a) | 0})`
  }

  // the flat shadow the whole shape throws on the page: one fill, so overlaps never double up
  const sh = (p.shadow ?? 0) * a
  if (sh > 0.01) {
    const dx = p.R * 0.05, dy = p.R * 0.075
    ctx.fillStyle = ctx.strokeStyle = `rgba(38,61,85,${0.3 * sh})`
    ctx.beginPath()
    for (let i = 0; i < N; i++) {
      const w = !win[i] ? 0 : V[i] ? 1 : liftW
      if (w < 0.04) continue
      const j = i + 1 === N ? 0 : i + 1
      const flip = (mx[j] - mx[i]) * oy[i] - (my[j] - my[i]) * ox[i] < 0
      const u = flip ? j : i, v = flip ? i : j
      ctx.moveTo(mx[u] - ox[u] * w + dx, my[u] - oy[u] * w + dy); ctx.lineTo(mx[u] + ox[u] * w + dx, my[u] + oy[u] * w + dy)
      ctx.lineTo(mx[v] + ox[v] * w + dx, my[v] + oy[v] * w + dy); ctx.lineTo(mx[v] - ox[v] * w + dx, my[v] - oy[v] * w + dy)
      ctx.closePath()
    }
    ctx.fill()
    ctx.lineWidth = hairW; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath()
    for (let i = 0; i < N; i++) {
      if (!V[i] || !win[i]) continue
      const j = i + 1 === N ? 0 : i + 1
      ctx.moveTo(mx[i] + dx, my[i] + dy); ctx.lineTo(mx[j] + dx, my[j] + dy)
    }
    ctx.stroke()
  }

  const edgeA = a * (p.edge ?? 0.34)
  const edgeCol = `rgba(44,64,88,${edgeA})`
  const penS = (p.pen ?? 0) * kn * kn
  const penOn = penS > 0.01
  const formed = kn > 0.96
  for (let i = 0; i < N; i++) shade[i] = Math.round(Math.max(0, Math.min(1, lit[i])) * PAL)
  // one piece of tape, added to the open path: wound the same way every time (so overlaps never cancel) and
  // run a hair past each end (so no seam shows between pieces)
  const quad = (i: number, w: number) => {
    const j = i + 1 === N ? 0 : i + 1
    let ux = mx[j] - mx[i], uy = my[j] - my[i]
    const l = Math.hypot(ux, uy) || 1
    ux = (ux / l) * lap; uy = (uy / l) * lap
    if (side[i] > 0) {
      ctx.moveTo(mx[i] - ox[i] * w - ux, my[i] - oy[i] * w - uy); ctx.lineTo(mx[i] + ox[i] * w - ux, my[i] + oy[i] * w - uy)
      ctx.lineTo(mx[j] + ox[j] * w + ux, my[j] + oy[j] * w + uy); ctx.lineTo(mx[j] - ox[j] * w + ux, my[j] - oy[j] * w + uy)
    } else {
      ctx.moveTo(mx[j] - ox[j] * w + ux, my[j] - oy[j] * w + uy); ctx.lineTo(mx[j] + ox[j] * w + ux, my[j] + oy[j] * w + uy)
      ctx.lineTo(mx[i] + ox[i] * w - ux, my[i] + oy[i] * w - uy); ctx.lineTo(mx[i] - ox[i] * w - ux, my[i] - oy[i] * w - uy)
    }
    ctx.closePath()
  }
  // Painted back to front in short lengths of tape (the order only matters where one loop crosses another).
  // Within a length, pieces of the same shade go down as one fill, and the rim as one stroke: a few hundred
  // canvas calls a frame instead of thousands.
  const CH = Math.max(2, Math.round(N / 80)), NC = Math.ceil(N / CH)
  for (let c = 0; c < NC; c++) {
    let sum = 0, cnt = 0
    for (let i = c * CH; i < Math.min(N, (c + 1) * CH); i++, cnt++) sum += mz[i] + mz[i + 1 === N ? 0 : i + 1]
    ckey[c] = sum / cnt + c * 1e-6
    corder[c] = c
  }
  corder.subarray(0, NC).sort((u, v) => ckey[u] - ckey[v])
  for (let n = 0; n < NC; n++) {
    const c0 = corder[n] * CH, c1 = Math.min(N, c0 + CH)
    let odd = false, edged = false
    for (let i = c0; i < c1; i++) {
      const c = shade[i]
      let seen = false
      for (let q = c0; q < i; q++) if (shade[q] === c) { seen = true; break }
      if (seen) continue
      ctx.fillStyle = ctx.strokeStyle = pal[c]
      ctx.beginPath()
      let any = false
      for (let q = i; q < c1; q++) {
        if (shade[q] !== c) continue
        const w = !win[q] ? 0 : V[q] ? 1 : liftW
        if (w >= 0.04) { quad(q, w); any = true }
      }
      if (any) ctx.fill()
      // the hairline only where the nib runs thin; elsewhere it is inside the tape and would poke out of its ends
      any = false
      for (let q = i; q < c1; q++) {
        if (shade[q] !== c) continue
        if (!win[q]) continue
        if (!V[q] || (E[q] && formed)) { odd = true; continue }
        if (wid[q] >= hairW * mk[q] * 1.12) continue
        if (!any) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.6, hairW * mk[q]); ctx.beginPath(); any = true }
        const j = q + 1 === N ? 0 : q + 1
        ctx.moveTo(mx[q], my[q]); ctx.lineTo(mx[j], my[j])
      }
      if (any) ctx.stroke()
    }
    if (odd) for (let i = c0; i < c1; i++) {
      // pen lifts (thinning away) and the square-cut ends of open strokes, one by one
      const w = !win[i] ? 0 : V[i] ? 1 : liftW
      if ((V[i] && !(E[i] && formed)) || w < 0.04 || wid[i] * w >= hairW * mk[i] * 1.12) continue
      const j = i + 1 === N ? 0 : i + 1
      ctx.strokeStyle = pal[shade[i]]; ctx.lineWidth = Math.max(0.6, hairW * mk[i] * w); ctx.lineCap = V[i] ? 'butt' : 'round'
      ctx.beginPath(); ctx.moveTo(mx[i], my[i]); ctx.lineTo(mx[j], my[j]); ctx.stroke()
    }
    if (edgeA > 0.01) {
      for (let i = c0; i < c1; i++) {
        if (!V[i] || !win[i]) continue
        // a cut end of the line gets the same square nib end as the end of a stroke (where the tape is broad)
        const broad = wid[i] > hairW * mk[i] * 1.6, capA = i === cutA && broad, capB = i === cutB && broad
        if (rim[i] < 0.5 && !capA && !capB) continue
        if (!edged) { ctx.strokeStyle = edgeCol; ctx.lineWidth = 0.9; ctx.lineCap = 'butt'; ctx.beginPath(); edged = true }
        const j = i + 1 === N ? 0 : i + 1
        if (rim[i] >= 0.5) {
          ctx.moveTo(mx[i] - ox[i], my[i] - oy[i]); ctx.lineTo(mx[j] - ox[j], my[j] - oy[j])
          ctx.moveTo(mx[i] + ox[i], my[i] + oy[i]); ctx.lineTo(mx[j] + ox[j], my[j] + oy[j])
        }
        if ((E[i] === 1 && formed) || capA) { ctx.moveTo(mx[i] - ox[i], my[i] - oy[i]); ctx.lineTo(mx[i] + ox[i], my[i] + oy[i]) }
        if ((E[i] === 2 && formed) || capB) { ctx.moveTo(mx[j] - ox[j], my[j] - oy[j]); ctx.lineTo(mx[j] + ox[j], my[j] + oy[j]) }
      }
      if (edged) ctx.stroke()
    }
  }
  if (penOn) light(ctx, p, N, hairW, CH, NC, penS * a, wa, cutB)
}

/** The light on a shape's line (drawShape has just laid the line out in the scratch buffers). */
function light(ctx: CanvasRenderingContext2D, p: Pose, N: number, hairW: number, CH: number, NC: number, str: number, wa: number, cutB: number) {
  sprites()
  const { V, runs } = drawn
  const at = ((((p.penAt ?? 0) % 1) + 1) % 1) * N, head = Math.floor(at) % N
  if (!V[head] || !win[head]) return
  const len = TRAIL * p.R, gap = Math.max(0.9, hairW * 0.13)
  const loop = runs.length === 1 && V[N - 1] === 1
  // walk back along the line from the point, setting a glow down every `gap` pixels
  const hj = head + 1 === N ? 0 : head + 1, hf = head === cutB ? 1 : at - Math.floor(at)
  let x = mx[head] + (mx[hj] - mx[head]) * hf, y = my[head] + (my[hj] - my[head]) * hf
  const px = x, py = y, pw = hairW * mk[head]
  let n = 0, i = head, walked = 0, next = 0, tail = head
  while (n < MAXS && walked < len) {
    const dx = mx[i] - x, dy = my[i] - y, l = Math.hypot(dx, dy)
    while (next <= walked + l && next < len && n < MAXS) {
      const u = l ? (next - walked) / l : 0
      lx[n] = x + dx * u; ly[n] = y + dy * u; ld[n] = next / len; lw_[n] = hairW * mk[i]; lc[n] = Math.floor(i / CH); li[n] = i
      n++; next += gap
    }
    walked += l; x = mx[i]; y = my[i]; tail = i
    const back = i === 0 ? N - 1 : i - 1
    if ((i === 0 && !loop) || !V[back] || !win[back] || i <= wa) break // the start of the stroke, or of what is drawn
    i = back
  }
  if (!n) return
  // a line that has only just set off gets a light as long as it is, not one cut short
  if (next < len && !p.joined) { const k = len / Math.max(next, 1); for (let q = 0; q < n; q++) ld[q] = Math.min(1, ld[q] * k) }
  const soft = p.joined ? 1 : ease01(next / (p.R * 0.12))

  // The light is longer than one loop, so it can pass in front of its own tail. It is laid down in two halves, each on
  // its own sheets and each shorter than a loop: then any tape in front of a half can simply be cut out of it. Laying
  // one sheet over the other gives exactly what one long run of glows would, so the join does not show.
  const m = ctx.getTransform(), cut = n >> 1, perStep = Math.max(0.5, walked / Math.max(1, (head - tail + N) % N))
  const near = Math.ceil((p.R * 0.3) / perStep), wide = Math.max(1, Math.round((hairW * 0.42) / gap)) // the wide glow needs fewer, stronger steps
  const box = [[0, 0, 0, 0], [0, 0, 0, 0]]
  for (let half = 0; half < 2; half++) {
    const q0 = half ? cut : 0, q1 = half ? n : cut, front = !half
    if (q1 <= q0) continue
    // the sheets cover this half and its glow, in the page canvas's own pixels, so nothing is ever resampled
    const pad = pw * (front ? 5.4 : 4) + 2
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
    for (let q = q0; q < q1; q++) { x0 = Math.min(x0, lx[q]); x1 = Math.max(x1, lx[q]); y0 = Math.min(y0, ly[q]); y1 = Math.max(y1, ly[q]) }
    const bx = Math.max(0, Math.floor((x0 - pad) * m.a + m.e)), by = Math.max(0, Math.floor((y0 - pad) * m.d + m.f))
    const bw = Math.min(ctx.canvas.width, Math.ceil((x1 + pad) * m.a + m.e)) - bx, bh = Math.min(ctx.canvas.height, Math.ceil((y1 + pad) * m.d + m.f)) - by
    if (bw < 1 || bh < 1) continue
    box[half] = [bx, by, bw, bh]
    const G = sheets[half * 2].cx, C = sheets[half * 2 + 1].cx
    for (const cx of [G, C]) {
      const cv = cx.canvas
      if (cv.width < bw || cv.height < bh) { cv.width = Math.max(cv.width, bw + 64); cv.height = Math.max(cv.height, bh + 64) }
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, cv.width, cv.height)
      cx.setTransform(m.a, 0, 0, m.d, m.e - bx, m.f - by)
      cx.lineCap = 'round'
    }
    // back to front, as the tape was: each length lays its glows down, and any other length that comes after them (so
    // passes in front) is cut out. The lengths just before and after this half are its own tape, not a crossing.
    const iTail = li[q1 - 1], span = ((li[q0] - iTail + N) % N) + near * 2
    const own = (c: number) => ((c * CH - iTail + near + N * 2) % N) <= span || ((Math.min(N, (c + 1) * CH) - 1 - iTail + near + N * 2) % N) <= span
    let begun = false
    for (let k = 0; k < NC; k++) {
      const c = corder[k], c0 = c * CH, c1 = Math.min(N, c0 + CH)
      if (own(c)) {
        for (let q = q1 - 1; q >= q0; q--) {
          if (lc[q] !== c) continue
          begun = true
          if (q % wide === 0) stampGlow(G, lx[q], ly[q], ld[q], lw_[q], gap * wide, str * soft)
          stampCore(C, lx[q], ly[q], ld[q], lw_[q], gap, str * soft)
        }
        if (front && lc[0] === c) stampPoint(G, C, px, py, pw, str * soft)
        continue
      }
      if (!begun) continue
      let seen = false
      for (let q = c0; q < c1; q++) if (V[q] && win[q] && mx[q] > x0 - pad * 2 && mx[q] < x1 + pad * 2 && my[q] > y0 - pad * 2 && my[q] < y1 + pad * 2) { seen = true; break }
      if (!seen) continue
      for (const cx of [G, C]) {
        cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = 1; cx.fillStyle = cx.strokeStyle = '#000'
        cx.beginPath()
        for (let q = c0; q < c1; q++) {
          if (!V[q] || !win[q]) continue
          // wound one way and run a hair past each end, like the tape itself, so no light leaks between pieces
          const j = q + 1 === N ? 0 : q + 1, f = side[q] > 0 ? 1 : -1
          let ux = mx[j] - mx[q], uy = my[j] - my[q]
          const l = Math.hypot(ux, uy) || 1
          ux = (ux / l) * lap; uy = (uy / l) * lap
          cx.moveTo(mx[q] - ox[q] * f - ux, my[q] - oy[q] * f - uy); cx.lineTo(mx[q] + ox[q] * f - ux, my[q] + oy[q] * f - uy)
          cx.lineTo(mx[j] + ox[j] * f + ux, my[j] + oy[j] * f + uy); cx.lineTo(mx[j] - ox[j] * f + ux, my[j] - oy[j] * f + uy); cx.closePath()
        }
        cx.fill()
        cx.lineWidth = Math.max(0.6, hairW * mk[c0]); cx.beginPath()
        for (let q = c0; q < c1; q++) {
          if (!V[q] || !win[q]) continue
          const j = q + 1 === N ? 0 : q + 1
          cx.moveTo(mx[q], my[q]); cx.lineTo(mx[j], my[j])
        }
        cx.stroke()
        cx.globalCompositeOperation = 'source-over'
      }
    }
  }
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1
  for (const [sh, half] of [[2, 1], [0, 0], [3, 1], [1, 0]]) { // both glows, then both cores, the tail first
    const [bx, by, bw, bh] = box[half]
    if (bw > 0) ctx.drawImage(sheets[sh].cv, 0, 0, bw, bh, bx, by, bw, bh)
  }
  ctx.restore()
}

/** The same ribbon as a flat one-colour mark (the nav logo): no light, no depth, one fill. */
export function drawFlat(ctx: CanvasRenderingContext2D, shape: Shape, o: { cx: number; cy: number; R: number; rz: number; knot: number; color: string; lod?: number }) {
  const { N, X, Y, V, RX, RY } = shape.levels[o.lod ?? 1]
  const kn = o.knot, c = Math.cos(o.rz), s = Math.sin(o.rz)
  const nib = (1 + (shape.nib - 1) * kn) * o.R, lw = Math.max(0, 1 - kn / 0.42), liftW = lw * lw * (3 - 2 * lw)
  const ct = Math.cos(shape.turn * kn + o.rz), st = Math.sin(shape.turn * kn + o.rz)
  const hx = (NIB_X * ct - NIB_Y * st) * nib, hy = (NIB_X * st + NIB_Y * ct) * nib
  for (let i = 0; i < N; i++) {
    const x = RX[i] + (X[i] - RX[i]) * kn, y = RY[i] + (Y[i] - RY[i]) * kn
    mx[i] = o.cx + (x * c - y * s) * o.R; my[i] = o.cy + (x * s + y * c) * o.R
  }
  ctx.fillStyle = ctx.strokeStyle = o.color
  ctx.beginPath()
  for (let i = 0; i < N; i++) {
    const w = V[i] ? 1 : liftW
    if (w < 0.04) continue
    const j = i + 1 === N ? 0 : i + 1
    const flip = (mx[j] - mx[i]) * hy - (my[j] - my[i]) * hx < 0, u = flip ? j : i, v = flip ? i : j
    ctx.moveTo(mx[u] - hx * w, my[u] - hy * w); ctx.lineTo(mx[u] + hx * w, my[u] + hy * w)
    ctx.lineTo(mx[v] + hx * w, my[v] + hy * w); ctx.lineTo(mx[v] - hx * w, my[v] - hy * w)
    ctx.closePath()
  }
  ctx.fill()
  ctx.lineWidth = HAIR * (1 + (shape.hair - 1) * kn) * o.R; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath()
  for (let i = 0; i < N; i++) {
    if (!V[i] && liftW < 0.04) continue
    const j = i + 1 === N ? 0 : i + 1
    ctx.moveTo(mx[i], my[i]); ctx.lineTo(mx[j], my[j])
  }
  ctx.stroke()
}

// ---- the thread: the loose line that carries the pen from one shape to the next ----

export type Anchor = { x: number; y: number; ox: number; oy: number; tx: number; ty: number }
export const newAnchor = (): Anchor => ({ x: 0, y: 0, ox: 0, oy: 0, tx: 1, ty: 0 })
const one = { x: 0, y: 0, ox: 0, oy: 0 }
/** One point of a shape's line on screen under a pose, with the nib's half-width there (the same sums as drawShape). */
function pointAt(lv: Level, shape: Shape, p: Pose, i: number) {
  const kn = p.knot, zs = p.depth * kn, nib = 1 + (shape.nib - 1) * kn
  const cz = Math.cos(p.rz), sz = Math.sin(p.rz), cxr = Math.cos(p.rx), sxr = Math.sin(p.rx), cyr = Math.cos(p.ry), syr = Math.sin(p.ry)
  const ct = Math.cos(shape.turn * kn), st = Math.sin(shape.turn * kn), nbx = NIB_X * ct - NIB_Y * st, nby = NIB_X * st + NIB_Y * ct
  const hx1 = (nbx * cz - nby * sz) * nib, hy1 = (nbx * sz + nby * cz) * nib
  const x = lv.RX[i] + (lv.X[i] - lv.RX[i]) * kn, y = lv.RY[i] + (lv.Y[i] - lv.RY[i]) * kn, z = lv.Z[i] * zs
  const x1 = x * cz - y * sz, y1 = x * sz + y * cz
  const y2 = y1 * cxr - z * sxr, z2 = y1 * sxr + z * cxr
  const x3 = x1 * cyr + z2 * syr, z3 = -x1 * syr + z2 * cyr
  const s = (p.R * CAM) / (CAM - z3)
  one.x = p.cx + x3 * s; one.y = p.cy + y2 * s
  one.ox = (hx1 * cyr + hy1 * sxr * syr) * s; one.oy = hy1 * cxr * s
}
/** Where a shape's line starts (end = false) or ends (end = true) on screen, the nib there, and the way the line is heading. */
export function anchorOf(shape: Shape, p: Pose, end: boolean, out: Anchor) {
  const lv = shape.levels[p.lod ?? 0], { N, runs } = lv
  const loop = runs.length === 1 && lv.V[N - 1] === 1, lastRun = runs[runs.length - 1], step = Math.max(2, Math.round(N / 200))
  const i = end ? (loop ? 0 : lastRun[0] + lastRun[1] - 1) : 0
  const nb = end ? (loop ? N - step : Math.max(lastRun[0], i - step)) : Math.min(runs[0][1] - 1, step)
  pointAt(lv, shape, p, nb)
  const qx = one.x, qy = one.y
  pointAt(lv, shape, p, i)
  const tx = end ? one.x - qx : qx - one.x, ty = end ? one.y - qy : qy - one.y, l = Math.hypot(tx, ty) || 1
  out.x = one.x; out.y = one.y; out.ox = one.ox; out.oy = one.oy; out.tx = tx / l; out.ty = ty / l
  return out
}

/** About how long a shape's whole line is on screen (px), and how long the light on it is. */
export function lineLength(shape: Shape, p: Pose) {
  const { N, X, Y, V } = shape.levels[1]
  let sum = 0
  for (let i = 0; i < N; i++) if (V[i]) { const j = i + 1 === N ? 0 : i + 1; sum += Math.hypot(X[j] - X[i], Y[j] - Y[i]) }
  return sum * p.R
}

/** Points along a thread */
export const THREAD_N = 96
/**
 * Lay a thread from a to b: it leaves along the way a's line was heading and arrives the way b's line sets off, so
 * the three read as one stroke. `wave` is the unsteady hand (a slow wander across the line, gone at both ends).
 */
export function threadPath(out: Float32Array, a: Anchor, b: Anchor, ha: number, hb: number, wave: number, seed: number) {
  const x1 = a.x + a.tx * ha, y1 = a.y + a.ty * ha, x2 = b.x - b.tx * hb, y2 = b.y - b.ty * hb
  const turns = 2 + (seed % 3), ph = seed * 1.7
  for (let i = 0; i < THREAD_N; i++) {
    const u = i / (THREAD_N - 1), v = 1 - u
    const x = v * v * v * a.x + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * b.x
    const y = v * v * v * a.y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * b.y
    const tx = 3 * v * v * (x1 - a.x) + 6 * v * u * (x2 - x1) + 3 * u * u * (b.x - x2)
    const ty = 3 * v * v * (y1 - a.y) + 6 * v * u * (y2 - y1) + 3 * u * u * (b.y - y2)
    const l = Math.hypot(tx, ty) || 1, env = Math.sin(Math.PI * u), off = wave * env * env * Math.sin(turns * Math.PI * u + ph)
    out[i * 2] = x - (ty / l) * off; out[i * 2 + 1] = y + (tx / l) * off
  }
}

export type Thread = {
  pts: Float32Array
  /** how much of it is down (0..1 along it) */
  from: number; to: number
  /** the nib's half-width at each end (it carries one into the other), and the drawing's size there (for the hairline) */
  a: Anchor; b: Anchor; Ra: number; Rb: number
  /** the tape's colours at each end */
  hi: RGB; lo: RGB; hi2: RGB; lo2: RGB
  alpha: number
  shadow?: number; edge?: number
  /** the light at the growing end */
  head?: number
  /** how far (px) the light has run on past this thread's end, into the next shape: its tail is still leaving the thread */
  past?: number
}
const TQ = THREAD_N + 2
const qx = new Float32Array(TQ), qy = new Float32Array(TQ), qox = new Float32Array(TQ), qoy = new Float32Array(TQ), qu = new Float32Array(TQ)
/** Draw a thread: the same broad-nib tape as the shapes, narrowing to a line between its ends. */
export function drawThread(ctx: CanvasRenderingContext2D, t: Thread) {
  const last = THREAD_N - 1, P = t.pts
  const wa = Math.max(0, Math.min(1, t.from)) * last, wb = Math.max(0, Math.min(1, t.to)) * last
  if (wb - wa < 0.01 || t.alpha <= 0.004) return
  const al = Math.min(1, t.alpha); setLap(ctx)
  // the points that are down, the cut ends first and last
  const ia = Math.min(last - 1, Math.floor(wa)), ib = Math.max(ia, Math.min(last - 1, Math.ceil(wb) - 1))
  let n = 0
  for (let i = ia; i <= ib + 1; i++, n++) {
    const u0 = i === ia ? wa : i === ib + 1 ? wb : i, f = u0 - Math.floor(u0), k = Math.min(last - 1, Math.floor(u0)), u = u0 / last
    const fx = u0 >= last ? 1 : f
    qx[n] = P[k * 2] + (P[k * 2 + 2] - P[k * 2]) * fx; qy[n] = P[k * 2 + 1] + (P[k * 2 + 3] - P[k * 2 + 1]) * fx
    const w = 1 - 0.7 * Math.pow(Math.sin(Math.PI * u), 0.6)
    qox[n] = (t.a.ox + (t.b.ox - t.a.ox) * u) * w; qoy[n] = (t.a.oy + (t.b.oy - t.a.oy) * u) * w; qu[n] = u
  }
  const hairAt = (u: number) => HAIR * (t.Ra + (t.Rb - t.Ra) * u)
  const quad = (i: number, dx: number, dy: number) => {
    let ux = qx[i + 1] - qx[i], uy = qy[i + 1] - qy[i]
    const l = Math.hypot(ux, uy) || 1
    ux = (ux / l) * lap; uy = (uy / l) * lap
    ctx.moveTo(qx[i] - qox[i] - ux + dx, qy[i] - qoy[i] - uy + dy); ctx.lineTo(qx[i] + qox[i] - ux + dx, qy[i] + qoy[i] - uy + dy)
    ctx.lineTo(qx[i + 1] + qox[i + 1] + ux + dx, qy[i + 1] + qoy[i + 1] + uy + dy); ctx.lineTo(qx[i + 1] - qox[i + 1] + ux + dx, qy[i + 1] - qoy[i + 1] + uy + dy)
    ctx.closePath()
  }
  const line = (from: number, to: number, dx: number, dy: number) => {
    ctx.beginPath(); ctx.moveTo(qx[from] + dx, qy[from] + dy)
    for (let i = from + 1; i <= to; i++) ctx.lineTo(qx[i] + dx, qy[i] + dy)
    ctx.stroke()
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  const sh = (t.shadow ?? 0) * al
  if (sh > 0.01) {
    const R = (t.Ra + t.Rb) / 2, dx = R * 0.05, dy = R * 0.075
    ctx.fillStyle = ctx.strokeStyle = `rgba(38,61,85,${0.3 * sh})`
    ctx.beginPath()
    for (let i = 0; i < n - 1; i++) quad(i, dx, dy)
    ctx.fill()
    ctx.lineWidth = hairAt(0.5); line(0, n - 1, dx, dy)
  }
  // the tape, a few pieces at a time so its colour can run from one end's to the other's; brighter where the nib is broad
  const tone = (u: number, lit: number) => {
    const r = t.lo[0] + (t.lo2[0] - t.lo[0]) * u, g = t.lo[1] + (t.lo2[1] - t.lo[1]) * u, b = t.lo[2] + (t.lo2[2] - t.lo[2]) * u
    const R = t.hi[0] + (t.hi2[0] - t.hi[0]) * u, G = t.hi[1] + (t.hi2[1] - t.hi[1]) * u, B = t.hi[2] + (t.hi2[2] - t.hi[2]) * u
    return `rgb(${(BG[0] + (r + (R - r) * lit - BG[0]) * al) | 0},${(BG[1] + (g + (G - g) * lit - BG[1]) * al) | 0},${(BG[2] + (b + (B - b) * lit - BG[2]) * al) | 0})`
  }
  for (let i = 0; i < n - 1; i += 4) {
    const e = Math.min(n - 1, i + 4), m = Math.min(n - 2, i + 2)
    const dx = qx[m + 1] - qx[m], dy = qy[m + 1] - qy[m], broad = Math.abs(dx * qoy[m] - dy * qox[m]) / ((Math.hypot(dx, dy) || 1) * (Math.hypot(qox[m], qoy[m]) || 1))
    ctx.fillStyle = ctx.strokeStyle = tone(qu[m], 0.7 + 0.3 * broad)
    ctx.beginPath()
    for (let q = i; q < e; q++) quad(q, 0, 0)
    ctx.fill()
    ctx.lineWidth = Math.max(0.8, hairAt(qu[m])); line(i, e, 0, 0)
  }
  const edgeA = al * (t.edge ?? 0.34)
  if (edgeA > 0.01) {
    ctx.strokeStyle = `rgba(44,64,88,${edgeA})`; ctx.lineWidth = 0.9; ctx.lineCap = 'butt'
    ctx.beginPath()
    for (let i = 0; i < n - 1; i++) {
      const dx = qx[i + 1] - qx[i], dy = qy[i + 1] - qy[i]
      if ((Math.abs(dx * qoy[i] - dy * qox[i]) / (Math.hypot(dx, dy) || 1)) * 2 < hairAt(qu[i]) * 1.7) continue
      ctx.moveTo(qx[i] - qox[i], qy[i] - qoy[i]); ctx.lineTo(qx[i + 1] - qox[i + 1], qy[i + 1] - qoy[i + 1])
      ctx.moveTo(qx[i] + qox[i], qy[i] + qoy[i]); ctx.lineTo(qx[i + 1] + qox[i + 1], qy[i + 1] + qoy[i + 1])
    }
    ctx.stroke()
    ctx.lineCap = 'round'
  }
  const hd = (t.head ?? 0) * al
  if (hd > 0.01) {
    // the same light as on the shapes, laid straight on the page (a thread never passes behind anything)
    sprites()
    const len = (TRAIL * (t.Ra + t.Rb)) / 2, past = t.past ?? 0
    const run = (step: number, each: (x: number, y: number, d: number, w: number) => void) => {
      let walked = past, next = Math.ceil(past / step) * step
      for (let i = n - 1; i > 0 && walked < len; i--) {
        const dx = qx[i - 1] - qx[i], dy = qy[i - 1] - qy[i], l = Math.hypot(dx, dy), w = hairAt(qu[i])
        for (; next <= walked + l && next < len; next += step) { const u = l ? (next - walked) / l : 0; each(qx[i] + dx * u, qy[i] + dy * u, next / len, w) }
        walked += l
      }
    }
    const w0 = hairAt(qu[n - 1]), gap = Math.max(0.9, w0 * 0.13)
    ctx.save()
    run(gap * 3, (x, y, d, w) => stampGlow(ctx, x, y, d, w, gap * 3, hd))
    if (!past) { ctx.globalAlpha = 0.6 * hd; ctx.drawImage(glowSpr!, qx[n - 1] - w0 * 4.6, qy[n - 1] - w0 * 4.6, w0 * 9.2, w0 * 9.2) }
    run(gap, (x, y, d, w) => stampCore(ctx, x, y, d, w, gap, hd))
    if (!past) { ctx.globalAlpha = hd; ctx.drawImage(coreSpr[TINTS - 1], qx[n - 1] - w0 * 1.25, qy[n - 1] - w0 * 1.25, w0 * 2.5, w0 * 2.5) }
    ctx.restore()
  }
}

/** Stroke numbers of a shape, longest first (so a drawing can ride its main lines). */
export function mainStrokes(shape: Shape) {
  return shape.levels[0].runs.map((r, i) => [i, r[1]]).sort((a, b) => b[1] - a[1]).map((r) => r[0])
}
/** Which way a stroke runs round the shape's centre: 1 clockwise on screen, -1 the other way. */
export function turnOf(shape: Shape, stroke: number) {
  const { X, Y, runs } = shape.levels[0], [a, n] = runs[stroke]
  let sum = 0
  for (let i = a; i < a + n - 1; i++) sum += X[i] * Y[i + 1] - X[i + 1] * Y[i]
  return sum >= 0 ? 1 : -1
}
