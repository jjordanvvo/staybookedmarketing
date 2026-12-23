// Turns Lucide outline icons into the ordered pen strokes in src/components/alive/shapes.ts (the home page's ribbon).
// Not part of the build. To add or change a shape: get the icon's paths with `npx better-icons get lucide:<name>`,
// put them in ICONS below, then run (needs Edge, which measures the paths):
//   node scripts/alive-shapes/gen-shapes.mjs src/components/alive/shapes.ts
import { writeFileSync } from 'node:fs'
import { launch } from './cdp.mjs'
const out = process.argv[2]
const circle = (cx, cy, r) => `M${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}`
const ICONS = {
  flame: { nib: 0.8, hair: 1.5, strokes: [{ d: 'M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0a5 5 0 0 1 1-3a1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4', closed: 1 }] },
  target: { nib: 0.72, hair: 1.5, equal: 1, strokes: [{ d: circle(12, 12, 10), closed: 1, z: -0.16 }, { d: circle(12, 12, 6), closed: 1, z: 0 }, { d: circle(12, 12, 2), closed: 1, z: 0.16 }] },
  megaphone: { nib: 0.7, hair: 1.6, strokes: [
    { d: 'M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z', closed: 1 },
    { d: 'M6 14a12 12 0 0 0 2.4 7.2a2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14', z: -0.1 },
    { d: 'M8 6v8', z: 0.08 } ] },
  funnel: { nib: 0.78, hair: 1.5, strokes: [{ d: 'M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z', closed: 1 }] },
  // Lucide's search with the lens drawn smaller and the handle carried on to the corner: at the icon's own
  // proportions the short handle made it read as the letter Q (Kolby 12/22)
  search: { nib: 0.8, hair: 1.5, strokes: [{ d: circle(9.5, 9.5, 6.5), closed: 1, z: 0.06 }, { d: 'M14.1 14.1L22 22', z: -0.06 }] },
  gear: { nib: 0.62, hair: 1.6, strokes: [
    { d: 'M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915', closed: 1 },
    { d: circle(12, 12, 3), closed: 1, z: 0.12 } ] },
  chart: { nib: 0.8, hair: 1.5, turn: 1.5708, strokes: [{ d: 'M2 17l6.5-6.5l5 5L22 7' }, { d: 'M16 7h6v6', z: 0.06 }] },
  cycle: { nib: 0.76, hair: 1.5, strokes: [
    { d: 'M3 12a9 9 0 0 1 9-9a9.75 9.75 0 0 1 6.74 2.74L21 8' }, { d: 'M21 3v5h-5', z: 0.07 },
    { d: 'M21 12a9 9 0 0 1-9 9a9.75 9.75 0 0 1-6.74-2.74L3 16' }, { d: 'M8 16H3v5', z: 0.07 } ] },
  bubble: { nib: 0.8, hair: 1.5, strokes: [{ d: 'M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092a10 10 0 1 0-4.777-4.719', closed: 1 }] },
  // the nib is turned so the hook's tail is a full stroke; the icon's point is one dab of the pen across the nib
  question: { nib: 0.74, hair: 1.5, turn: 1.5708, strokes: [{ d: circle(12, 12, 10), closed: 1, z: -0.1 }, { d: 'M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5', z: 0.1 }, { d: 'M11.6 17.34L12.4 16.66', z: 0.1 }] },
}
const page = await launch({ width: 400, height: 300 })
await page.goto('about:blank', 300)
const sampled = await page.eval(`(() => {
  const icons = ${JSON.stringify(ICONS)}, res = {}
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); document.body.appendChild(svg)
  for (const [name, ic] of Object.entries(icons)) {
    res[name] = ic.strokes.map((s) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', s.d); svg.appendChild(p)
      const L = p.getTotalLength(), n = Math.max(8, Math.ceil(L / 0.03)), pts = []
      for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((L * i) / n); pts.push([q.x, q.y]) }
      return pts
    })
  }
  return res
})()`)

// ---- simplify (keeps corners exact, drops points on straights) ----
function rdp(pts, eps) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop(); let far = -1, fd = eps
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1e-9
    for (let i = a + 1; i < b; i++) {
      const d = l < 1e-6 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / l
      if (d > fd) { fd = d; far = i }
    }
    if (far > 0) { keep[far] = 1; stack.push([a, far], [far, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
const simplify = (pts, closed) => {
  if (!closed) return rdp(pts, 0.0012)
  const h = pts.length >> 1 // a closed line is split in two so its start and far side both survive
  return [...rdp(pts.slice(0, h + 1), 0.0012).slice(0, -1), ...rdp(pts.slice(h), 0.0012)]
}

// ---- same sampling the engine does, at low detail, to score how well an ordering wraps onto a ring ----
const lenOf = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l }
function at(p, d) {
  let acc = 0
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
    if (acc + s >= d || i === p.length - 1) { const f = s ? Math.min(1, (d - acc) / s) : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f] }
    acc += s
  }
  return p[p.length - 1]
}
function layout(strokes, N, equal) {
  const loop = strokes.length === 1 && strokes[0].closed, gp = 2, gaps = loop ? 0 : strokes.length
  const L = strokes.map((s) => lenOf(s.pts)), share = equal ? L.map(() => 1) : L, tot = share.reduce((a, b) => a + b, 0)
  const pts = []
  strokes.forEach((s, k) => {
    const n = Math.max(3, Math.round(((N - gaps * gp) * share[k]) / tot))
    for (let j = 0; j < n; j++) pts.push(at(s.pts, (loop ? j / n : j / (n - 1)) * L[k]))
    if (!loop) { const a = pts[pts.length - 1], b = strokes[(k + 1) % strokes.length].pts[0]; for (let g = 1; g <= gp; g++) pts.push([a[0] + ((b[0] - a[0]) * g) / (gp + 1), a[1] + ((b[1] - a[1]) * g) / (gp + 1)]) }
  })
  return pts
}
function score(strokes, equal, wind) {
  const pts = layout(strokes, 140, equal), n = pts.length; let best = 0
  for (const h of wind ? [wind] : [1, 2, 3]) for (const dir of [1, -1]) {
    let re = 0, im = 0
    for (let i = 0; i < n; i++) { const a = (-dir * h * 2 * Math.PI * i) / n, c = Math.cos(a), s = Math.sin(a); re += pts[i][0] * c - pts[i][1] * s; im += pts[i][0] * s + pts[i][1] * c }
    best = Math.max(best, Math.hypot(re, im) / n)
  }
  return best
}
const variants = (s) => {
  const out = [], rev = { ...s, pts: [...s.pts].reverse() }
  for (const base of [s, rev]) {
    if (!s.closed) { out.push(base); continue }
    const ring = base.pts.slice(0, -1), n = ring.length
    for (let r = 0; r < 12; r++) { const k = Math.floor((r * n) / 12), rot = [...ring.slice(k), ...ring.slice(0, k)]; out.push({ ...base, pts: [...rot, rot[0]] }) }
  }
  return out
}
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])))

const K = 1.1 / 12
let ts = `/**
 * Pen strokes for the shapes the logo turns into on the home page (12/22). GENERATED by
 * scripts/alive-shapes/gen-shapes.mjs, do not edit by hand: outline icons from Lucide
 * (ISC licence, fetched with better-icons), sampled to points, then ordered so each one wraps onto a ring with
 * the least travel. Coordinates are thousandths of the model unit, y down, centred on the icon's 24 px box.
 */
import { makeShape, type Shape } from './engine'

const s = (pts: number[], closed = false, z = 0) => ({ pts: pts.map((v) => v / 1000), closed, z })

export const SHAPES: Record<string, Shape> = {\n`
for (const [name, ic] of Object.entries(ICONS)) {
  const base = ic.strokes.map((s, k) => {
    let pts = sampled[name][k].map(([x, y]) => [(x - 12) * K, (y - 12) * K])
    pts = simplify(pts, !!s.closed)
    if (s.closed) pts[pts.length - 1] = pts[0]
    return { pts, closed: !!s.closed, z: s.z || 0 }
  })
  let best = null, bestScore = -1
  for (const order of perms(base.map((_, i) => i))) {
    let cur = order.map((i) => base[i])
    for (let sweep = 0; sweep < 3; sweep++) for (let k = 0; k < cur.length; k++) {
      let top = cur[k], topScore = score(cur, ic.equal, ic.wind)
      for (const v of variants(cur[k])) { const trial = [...cur.slice(0, k), v, ...cur.slice(k + 1)], sc = score(trial, ic.equal, ic.wind); if (sc > topScore + 1e-9) { topScore = sc; top = v } }
      cur = [...cur.slice(0, k), top, ...cur.slice(k + 1)]
    }
    const sc = score(cur, ic.equal, ic.wind)
    if (sc > bestScore + 1e-9) { bestScore = sc; best = cur }
  }
  console.log(name.padEnd(10), 'strokes', best.length, 'points', best.reduce((a, s) => a + s.pts.length, 0), 'ring fit', bestScore.toFixed(3))
  const body = best.map((s) => `    s([${s.pts.flat().map((v) => Math.round(v * 1000)).join(',')}], ${s.closed}, ${s.z})`).join(',\n')
  const opts = [`nib: ${ic.nib}`, `hair: ${ic.hair}`, ic.equal ? 'equal: true' : '', ic.wind ? `wind: ${ic.wind}` : '', ic.turn ? `turn: ${ic.turn}` : ''].filter(Boolean).join(', ')
  ts += `  ${name}: makeShape([\n${body},\n  ], { ${opts} }),\n`
}
ts += '}\n'
writeFileSync(out, ts)
console.log('wrote', out, ts.length, 'chars')
await page.close()
