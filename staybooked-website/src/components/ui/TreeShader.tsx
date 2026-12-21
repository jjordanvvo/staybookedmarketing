import { useEffect, useRef } from 'react'

/**
 * TreeShader — the hero's growth tree, drawn through a small WebGL shader.
 *
 * A tree is generated once (seeded, so it's the same tree every visit) from
 * the bottom-right corner of the canvas. 12/21: always full grown (the grow /
 * fade loop is gone); wind sways the crown with slow gusts, and the cursor lens
 * pushes the branches. Petals falling into the hero live in HeroPetals.
 * Pauses offscreen and in background tabs; reduced motion gets the full tree.
 */

const BG: [number, number, number] = [1, 1, 1] // --page-bg white (12/18; was cream #F5EFE2)
const INK: [number, number, number] = [84 / 255, 52 / 255, 28 / 255] // bark brown #54341C (12/13: real tree colours)
const GOLD: [number, number, number] = [1, 0.93, 0.78] // warm gold glow on the tan page (12/18 all tan; was leaf green [0.45, 0.72, 0.3] on white)


const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uHover;
uniform float uTime;
uniform float uGrow;
uniform float uFade;
uniform float uHold;
uniform float uImage;
uniform float uImgAspect;
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uGold;

void main(){
  float aspect = uRes.x / uRes.y;
  vec2 uv = vUv;
  // an image (if given) is contain-fit and anchored to the bottom-right corner
  if (uImage > 0.5) {
    if (aspect > uImgAspect) uv.x = 1.0 - (1.0 - uv.x) * aspect / uImgAspect;
    else uv.y = uv.y * uImgAspect / aspect;
  }

  // wind (12/21): the trunk barely moves, the crown sways, twigs flutter. A slow gust swell rides on top,
  // so it reads as wind moving through the tree rather than a metronome.
  vec2 fromRoot = (vUv - vec2(1.0, 0.0)) * vec2(aspect, 1.0);
  float reach = clamp(length(fromRoot) / 1.4, 0.0, 1.0);
  float r2 = reach * reach;
  float gust = 0.55 + 0.45 * sin(uTime * 0.21) * sin(uTime * 0.13 + 1.7);
  float sway = sin(uTime * 0.85 + vUv.y * 2.2) * 0.010 + sin(uTime * 1.9 + vUv.y * 6.0 + vUv.x * 3.0) * 0.0035;
  float flutter = sin(uTime * 4.3 + vUv.x * 40.0 + vUv.y * 33.0) * 0.0012 * smoothstep(0.55, 1.0, reach);
  uv.x += (sway * gust + 0.006 * gust) * r2 + flutter;
  uv.y += (sin(uTime * 0.7 + vUv.x * 3.0) * 0.0025 * gust) * r2 + flutter * 0.6;

  // cursor: a soft lens that pushes the lines outward
  vec2 d = vUv - uMouse;
  d.x *= aspect;
  float fall = exp(-dot(d, d) * 16.0) * uHover;
  uv -= normalize(d + 1e-5) * fall * 0.016;

  vec4 t = texture2D(uTex, uv);
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  float a; float g; float node;
  if (uImage > 0.5) {
    a = clamp(length(t.rgb - uBg) * 2.6, 0.0, 1.0) * inside;
    g = clamp(length((uv - vec2(1.0, 0.0)) * vec2(uImgAspect, 1.0)) / 1.3, 0.0, 1.0);
    node = 0.0;
  } else {
    a = t.r * inside;
    g = a > 0.01 ? t.g / t.r : 1.0;
    node = a > 0.01 ? t.b / t.r : 0.0;
  }

  // growth: only what the front has passed is drawn; the front itself glows
  float grown = 1.0 - smoothstep(uGrow - 0.018, uGrow, g);
  float ink = a * grown * uFade;

  // 12/21: all glow removed (growth tips, root-to-tip pulse, node light, cursor light); Kolby wants a plain painted tree
  // bark is brown; leaf dots (node) are green, deeper where the blue channel is lower
  vec3 leafC = mix(vec3(0.16, 0.34, 0.14), vec3(0.36, 0.58, 0.24), smoothstep(0.55, 1.0, node));
  // blossoms (blue 60-100): dusty pink, a touch deeper toward the petal edge
  float bloom = step(0.15, node) * (1.0 - step(0.4, node));
  // 12/21: lighter pink (Kolby)
  vec3 pinkC = mix(vec3(0.99, 0.85, 0.89), vec3(0.95, 0.72, 0.80), smoothstep(0.25, 0.38, node));
  vec3 col = mix(uBg, mix(mix(uInk, leafC, step(0.4, node)), pinkC, bloom), ink);




  // fade into the copy on the left and the sky at the top; the corner stays hard
  float edge = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.9, vUv.y);
  // transparent where nothing is drawn, so the paper texture behind the
  // canvas shows through; the rgb is un-composited so the result over the
  // cream matches the old opaque output (12/13)
  // 12/21: the edge fade now lowers opacity instead of mixing toward the white page colour, which had
  // left a white glow on the left-hand branches (Kolby). Branches keep their real colour as they fade.
  float al = clamp(length(col - uBg) * 3.0, 0.0, 1.0);
  vec3 rgb = al > 0.003 ? clamp((col - uBg * (1.0 - al)) / al, 0.0, 1.0) : vec3(0.0);
  al *= edge;
  // premultiplied output: empty pixels are exactly (0,0,0,0). Phones (iOS
  // Safari especially) drew the old un-premultiplied cream as a flat box.
  gl_FragColor = vec4(rgb * al, al);
}`

type Seg = { x1: number; y1: number; x2: number; y2: number; w: number; s: number }

/**
 * Generates the tree into a canvas sized to the hero. Channels:
 * R = coverage, G = coverage x distance-along-branches (0 root, 1 farthest tip),
 * B = coverage on node dots. Background is black (no coverage).
 */
function drawTree(W: number, H: number, dpr: number): HTMLCanvasElement {
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const segs: Seg[] = []
  const tips: { x: number; y: number; s: number; big: boolean }[] = []
  const UP = -Math.PI / 2

  // Grown in unit space from (0,0), then scaled to fit the canvas.
  const branch = (x: number, y: number, ang: number, len: number, w: number, depth: number, s: number) => {
    const steps = Math.max(3, Math.round(len / 4))
    const step = len / steps
    const bend = (rnd() - 0.5) * 0.05
    let a = ang
    for (let i = 0; i < steps; i++) {
      // gentle curve, plus a pull upward that weakens toward the twigs
      a += bend + (UP - a) * (depth === 0 ? 0.03 : depth < 3 ? 0.009 : 0.012)
      const nx = x + Math.cos(a) * step
      const ny = y + Math.sin(a) * step
      const ww = w * (1 - 0.28 * (i / steps))
      segs.push({ x1: x, y1: y, x2: nx, y2: ny, w: ww, s })
      x = nx
      y = ny
      s += step
    }
    if (depth >= 8 || len < 3.2) {
      tips.push({ x, y, s, big: false })
      return
    }
    if (depth >= 2 && depth <= 4 && rnd() > 0.55) tips.push({ x, y, s, big: true })
    const n = depth === 0 ? 3 : rnd() > 0.7 ? 3 : 2
    const spread = depth === 0 ? 0.5 : depth === 1 ? 0.48 : 0.36 + rnd() * 0.2
    // the crown leans left, away from the corner, so it stays on screen
    const lean = depth < 2 ? -0.14 : 0
    for (let k = 0; k < n; k++) {
      const off = lean + (k - (n - 1) / 2) * spread + (rnd() - 0.5) * 0.2
      const shrink = depth === 0 ? 0.5 + rnd() * 0.08 : 0.74 + rnd() * 0.08
      branch(x, y, a + off, len * shrink, w * 0.7, depth + 1, s)
    }
  }
  // trunk leans up and to the left, out of the corner
  branch(0, 0, UP - 0.12, 300, 12, 0, 0)

  let minX = 0, minY = 0, maxS = 1
  for (const sg of segs) {
    minX = Math.min(minX, sg.x2)
    minY = Math.min(minY, sg.y2)
    maxS = Math.max(maxS, sg.s)
  }
  for (const t of tips) maxS = Math.max(maxS, t.s)
  const rootX = W * 0.84
  const rootY = H * 1.01
  const k = Math.min((rootX - W * 0.03) / -minX, (rootY - H * 0.09) / -minY)
  const minW = 1.05 * dpr

  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  g.lineCap = 'round'
  // farther segments draw last so joints carry the later value
  segs.sort((p, q) => p.s - q.s)
  for (const sg of segs) {
    const gv = Math.round(Math.min(1, (sg.s + 2) / maxS) * 255)
    g.strokeStyle = `rgb(255,${gv},0)`
    g.lineWidth = Math.max(minW, (sg.w / 12) * H * 0.024)
    g.beginPath()
    g.moveTo(rootX + sg.x1 * k, rootY + sg.y1 * k)
    g.lineTo(rootX + sg.x2 * k, rootY + sg.y2 * k)
    g.stroke()
  }
  for (const t of tips) {
    // leaves: most twig tips carry one, each a small pointed oval at its own angle.
    // Blue (150-255) sets how light the green is.
    if (!t.big && rnd() > 0.8) continue
    const gv = Math.round(Math.min(1, t.s / maxS) * 255)
    const shade = Math.round(150 + rnd() * 105)
    g.fillStyle = `rgb(255,${gv},${shade})`
    const len = (t.big ? 7.5 : 4.2 + rnd() * 3) * dpr
    g.save()
    g.translate(rootX + t.x * k, rootY + t.y * k)
    g.rotate(rnd() * Math.PI * 2)
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0)
    g.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0)
    g.fill()
    g.restore()
  }
  // a few pink blossoms (12/21): five round petals at the big tips and a handful of twig tips.
  // Blue 60-100 marks a blossom (node 0.23-0.39), below the leaf range, so the shader paints it pink.
  // Own RNG so the leaf layout above stays the same.
  let fseed = 29
  const frnd = () => ((fseed = (fseed * 16807) % 2147483647) / 2147483647)
  for (const t of tips) {
    if (!(t.big ? frnd() > 0.35 : frnd() > 0.95)) continue
    const gv = Math.round(Math.min(1, t.s / maxS) * 255)
    g.fillStyle = `rgb(255,${gv},${Math.round(60 + frnd() * 40)})`
    const r = (t.big ? 2.7 : 2.1) * dpr // 12/21: smaller (Kolby)
    const cx = rootX + t.x * k
    const cy = rootY + t.y * k
    const rot = frnd() * Math.PI
    for (let p = 0; p < 5; p++) {
      const a = rot + (p / 5) * Math.PI * 2
      g.beginPath()
      g.arc(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95, r * 0.78, 0, Math.PI * 2)
      g.fill()
    }
  }
  return c
}


export default function TreeShader({ src, className }: { src?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true })
    if (!gl || gl.isContextLost()) {
      canvas.style.visibility = 'hidden' // no tree beats a white box
      return
    }
    canvas.style.visibility = ''
    const onLost = () => (canvas.style.visibility = 'hidden')
    canvas.addEventListener('webglcontextlost', onLost)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const compile = (type: number, code: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, code)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = (n: string) => gl.getUniformLocation(prog, n)
    gl.uniform3fv(u('uBg'), BG)
    gl.uniform3fv(u('uInk'), INK)
    gl.uniform3fv(u('uGold'), GOLD)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    let ready = false
    let dirty = true
    let useImage = false
    const upload = (img: TexImageSource, aspect: number, image: boolean) => {
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.uniform1f(u('uImgAspect'), aspect)
      gl.uniform1f(u('uImage'), image ? 1 : 0)
      ready = true
      dirty = true
    }

    let treeW = 0
    let treeH = 0
    const regrow = () => {
      if (useImage) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      upload(drawTree(canvas.width, canvas.height, dpr), canvas.width / canvas.height, false)
      treeW = canvas.width
      treeH = canvas.height
    }

    let regrowTimer = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u('uRes'), canvas.width, canvas.height)
      dirty = true
      // redraw the tree when the box changes enough to show stretching
      const off = Math.abs(canvas.width - treeW) / (treeW || 1) + Math.abs(canvas.height - treeH) / (treeH || 1)
      if (!ready) regrow()
      else if (off > 0.06) {
        clearTimeout(regrowTimer)
        regrowTimer = window.setTimeout(regrow, 160)
      }
    }
    if (src) {
      useImage = true
      const img = new Image()
      img.onload = () => upload(img, img.naturalWidth / img.naturalHeight, true)
      img.onerror = () => {
        useImage = false
        regrow()
      }
      img.src = src
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Cursor eases toward its target so the lens trails, never snaps.
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, th: 0 }
    const host = canvas.closest('header') ?? canvas
    const onMove = (e: Event) => {
      const pe = e as PointerEvent
      const r = canvas.getBoundingClientRect()
      mouse.tx = (pe.clientX - r.left) / r.width
      mouse.ty = 1 - (pe.clientY - r.top) / r.height
      mouse.th = pe.pointerType === 'mouse' ? 1 : 0
    }
    const onLeave = () => (mouse.th = 0)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    let raf = 0
    let clock = 0 // only advances while the tree is on screen
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!ready || !visible || document.hidden) return
      if (reduce && !dirty) return
      dirty = false
      clock += dt
      // 12/21: no grow / fade loop any more (Kolby: distracting). The tree is always full; the wind does the moving.
      const grow = 1.08
      const fade = 1
      const hold = 0
      mouse.x += (mouse.tx - mouse.x) * 0.08
      mouse.y += (mouse.ty - mouse.y) * 0.08
      mouse.hover += (mouse.th - mouse.hover) * 0.06
      gl.uniform2f(u('uMouse'), mouse.x, mouse.y)
      gl.uniform1f(u('uHover'), mouse.hover)
      gl.uniform1f(u('uTime'), reduce ? 2.0 : clock)
      gl.uniform1f(u('uGrow'), grow)
      gl.uniform1f(u('uFade'), fade)
      gl.uniform1f(u('uHold'), hold)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(regrowTimer)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('webglcontextlost', onLost)
      // 12/21: free the GPU objects but never loseContext(): React (StrictMode in dev, or a remount) can
      // reuse this same canvas, and a lost context paints the whole canvas as a white block.
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [src])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
