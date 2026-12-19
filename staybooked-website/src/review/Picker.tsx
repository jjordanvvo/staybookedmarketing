import { useEffect, useState } from 'react'
import { LOGO_NAMES, pick } from './choices'

/** Page browns Kolby is choosing between (12/18). First one is the current default in index.css. */
const BROWNS: [string, string][] = [
  ['Tan', '#CFB48E'],
  ['Biscuit', '#E0CDAE'],
  ['Sand', '#D9C4A3'],
  ['Khaki', '#C3B091'],
  ['Latte', '#C7A88A'],
  ['Taupe', '#B8A692'],
  ['Driftwood', '#AF9A82'],
  ['Camel', '#C19A6B'],
  ['Toffee', '#B5895B'],
  ['Caramel', '#C68E4F'],
  ['Clay', '#B98D72'],
  ['Mocha', '#A98B6F'],
]
const KEY = 'rv-bg'
const TKEY = 'rv-txt'
/** Headline depth treatments, styled in index.css under html[data-txt]. */
const TEXTS = ['Flat', 'Pressed', 'Raised', 'Lifted', 'Block', 'Sunlit']

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (hex: string, to: number, t: number) =>
  '#' + rgb(hex).map((c) => Math.round(c + (to - c) * t).toString(16).padStart(2, '0')).join('')

/** Sets the page colour and the surfaces derived from it, live, without a reload. */
function applyBrown(hex: string) {
  const s = document.documentElement.style
  const [r, g, b] = rgb(hex)
  const light = mix(hex, 255, 0.24)
  const [lr, lg, lb] = rgb(light)
  s.setProperty('--page-bg', hex)
  s.setProperty('--page', hex)
  s.setProperty('--offwhite', hex)
  s.setProperty('--nav-bg', `rgba(${r}, ${g}, ${b}, 0.92)`)
  s.setProperty('--alt-bg', mix(hex, 0, 0.07))
  s.setProperty('--deep-bg', light)
  s.setProperty('--white-surface', `rgba(${lr}, ${lg}, ${lb}, 0.85)`)
  s.setProperty('--logo-fill', mix(hex, 0, 0.18))
}

/** Floating panel on the dev server only. Logo options reload the page; browns apply live and stick across pages. */
export default function Picker() {
  const logo = pick('logo', LOGO_NAMES.length)
  const [bg, setBg] = useState('#C7A88A')
  const [txt, setTxt] = useState(6)
  useEffect(() => {
    const saved = window.localStorage.getItem(KEY)
    if (saved && BROWNS.some(([, h]) => h === saved)) {
      setBg(saved)
      applyBrown(saved)
    }
    const t = Number(window.localStorage.getItem(TKEY) ?? '6')
    const n = t >= 1 && t <= TEXTS.length ? t : 6
    setTxt(n)
    document.documentElement.dataset.txt = String(n)
  }, [])
  const chooseText = (n: number) => {
    setTxt(n)
    document.documentElement.dataset.txt = String(n)
    window.localStorage.setItem(TKEY, String(n))
  }
  const choose = (hex: string) => {
    setBg(hex)
    applyBrown(hex)
    window.localStorage.setItem(KEY, hex)
  }
  const go = (k: string, v: number) => {
    const u = new URL(window.location.href)
    u.searchParams.set(k, String(v))
    window.location.href = u.toString()
  }
  const row = (label: string, k: string, cur: number, names: string[]) => (
    <div className="rv-row">
      <span className="rv-label">{label}</span>
      {names.map((n, i) => (
        <button key={n} type="button" title={n} className={cur === i + 1 ? 'is-on' : ''} onClick={() => go(k, i + 1)}>
          {i + 1}
        </button>
      ))}
    </div>
  )
  const name = BROWNS.find(([, h]) => h === bg)?.[0]
  return (
    <div className="rv">
      {row('Logo', 'logo', logo, LOGO_NAMES)}
      <div className="rv-row">
        <span className="rv-label">Page</span>
        {BROWNS.map(([n, h], i) => (
          <button key={h} type="button" title={`${n} ${h}`} className={'rv-sw' + (bg === h ? ' is-on' : '')} style={{ background: h }} onClick={() => choose(h)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="rv-now">{name} {bg}</div>
      <div className="rv-row">
        <span className="rv-label">Text</span>
        {TEXTS.map((n, i) => (
          <button key={n} type="button" title={n} className={txt === i + 1 ? 'is-on' : ''} onClick={() => chooseText(i + 1)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="rv-now">{TEXTS[txt - 1]}</div>
      <style>{`
        .rv{position:fixed;left:16px;bottom:16px;z-index:9999;background:#141414;color:#fff;border-radius:14px;padding:10px 12px;font:600 13px 'DM Sans',sans-serif;display:grid;gap:8px;box-shadow:0 12px 30px -12px rgba(0,0,0,.5);max-width:calc(100vw - 32px)}
        .rv-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
        .rv-label{width:42px;opacity:.7}
        .rv button{width:30px;height:30px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:inherit;cursor:pointer}
        .rv button.is-on{background:#A6DA84;border-color:#A6DA84;color:#141414}
        .rv button.rv-sw{color:#141414;border-color:transparent}
        .rv button.rv-sw.is-on{outline:2px solid #fff;outline-offset:2px}
        .rv-now{padding-left:48px;font-weight:500;opacity:.85}
      `}</style>
    </div>
  )
}
