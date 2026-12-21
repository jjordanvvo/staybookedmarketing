import { useEffect, useState } from 'react'
import { LOGO_NAMES, pick } from './choices'

/**
 * Colour palettes Kolby sent 12/20 (from Pinterest boards). Roles per palette:
 * page = main background, panel = second colour (cards, tags, highlights on the dark strip),
 * ink = text and dark strip, btn = action colour, btnInk = text on the button.
 * Hex codes come from the boards; butter yellow had none, and the agate board's "muted blue" code
 * was wrong (#ad360b is rust), so those were sampled from the photo.
 */
type Pal = { name: string; page: string; panel: string; ink: string; btn: string; btnInk: string }
const PALETTES: Pal[] = [
  { name: 'Now: Latte + red', page: '#C7A88A', panel: '#A38A71', ink: '#141414', btn: '#DE3A26', btnInk: '#141414' },
  { name: 'Wild orchid', page: '#EDE288', panel: '#E5D5E1', ink: '#4A0C29', btn: '#771441', btnInk: '#FFFFFF' },
  { name: 'Muted monarch', page: '#EEE9C1', panel: '#8DA28C', ink: '#3A230A', btn: '#A4530C', btnInk: '#FFFFFF' },
  { name: 'Ripe fig', page: '#EFE7CA', panel: '#C9A9A3', ink: '#473439', btn: '#5B2018', btnInk: '#EFE7CA' },
  { name: 'Pearl oatmilk (papaya)', page: '#F9F6F1', panel: '#B7AD76', ink: '#181B17', btn: '#D07E42', btnInk: '#181B17' },
  { name: 'Pavlova (carmine + river bed)', page: '#E5E8E1', panel: '#C9AE84', ink: '#2E3A47', btn: '#A94228', btnInk: '#FFFFFF' },
  { name: 'Butter yellow + dusty blue', page: '#FFF6CC', panel: '#C6DAF7', ink: '#3A1F0B', btn: '#EDB648', btnInk: '#3A1F0B' },
  { name: 'Agate (rust, mustard, blue)', page: '#DDC7A7', panel: '#7BA3BE', ink: '#3E2C20', btn: '#C54D0F', btnInk: '#FFFFFF' },
  { name: 'Lemonade + sea blue', page: '#FBD271', panel: '#89A377', ink: '#372516', btn: '#0F4E77', btnInk: '#FFFFFF' },
  { name: 'Saffron forest', page: '#F8C662', panel: '#41644A', ink: '#2C263F', btn: '#595082', btnInk: '#FFFFFF' },
  { name: 'Sage meadow', page: '#C3C88C', panel: '#80B9B1', ink: '#30253E', btn: '#638872', btnInk: '#FFFFFF' },
]
const KEY = 'rv-pal'
const TKEY = 'rv-txt'
/** Headline depth treatments, styled in index.css under html[data-txt]. */
const TEXTS = ['Flat', 'Pressed', 'Raised', 'Lifted', 'Block', 'Sunlit']

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Blends hex a toward hex b by t (0..1). */
const mix = (a: string, b: string, t: number) => {
  const B = rgb(b)
  return '#' + rgb(a).map((c, i) => Math.round(c + (B[i] - c) * t).toString(16).padStart(2, '0')).join('')
}

const rgba = (hex: string, a: number) => `rgba(${rgb(hex).join(', ')}, ${a})`

/** Sets every colour token from one palette, live, without a reload. */
function applyPalette(p: Pal) {
  const s = document.documentElement.style
  const deep = mix(p.page, '#FFFFFF', 0.35)
  const set: Record<string, string> = {
    '--page-bg': p.page, '--page': p.page, '--offwhite': p.page,
    '--nav-bg': rgba(p.page, 0.92),
    '--alt-bg': mix(p.page, p.ink, 0.06),
    '--deep-bg': deep,
    '--white-surface': rgba(deep, 0.85),
    '--ink': p.ink, '--text': p.ink, '--logo-blue': p.ink, '--accent': p.ink, '--footer-bg': p.ink,
    '--text-2': mix(p.ink, p.page, 0.18),
    '--border': rgba(p.ink, 0.18), '--rule': rgba(p.ink, 0.18), '--card-border': rgba(p.ink, 0.18),
    '--logo-fill': p.panel,
    '--tan-ink': p.ink,
    '--green': p.btn, '--green-hover': mix(p.btn, '#000000', 0.14), '--green-ink': p.ink, '--btn-ink': p.btnInk,
  }
  for (const [k, v] of Object.entries(set)) s.setProperty(k, v)
}
/** Floating panel on the dev server only. Logo options reload the page; palettes apply live and stick across pages. */
export default function Picker() {
  const logo = pick('logo', LOGO_NAMES.length)
  const [pal, setPal] = useState(0)
  const [txt, setTxt] = useState(6)
  useEffect(() => {
    const saved = Number(window.localStorage.getItem(KEY) ?? '0')
    if (saved > 0 && saved < PALETTES.length) {
      setPal(saved)
      applyPalette(PALETTES[saved])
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
  const choose = (i: number) => {
    setPal(i)
    applyPalette(PALETTES[i])
    window.localStorage.setItem(KEY, String(i))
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
  return (
    <div className="rv">
      {row('Logo', 'logo', logo, LOGO_NAMES)}
      <div className="rv-row">
        <span className="rv-label">Colour</span>
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" title={p.name} className={'rv-pal' + (pal === i ? ' is-on' : '')} onClick={() => choose(i)}>
            <i style={{ background: p.page }} /><i style={{ background: p.panel }} /><i style={{ background: p.btn }} /><i style={{ background: p.ink }} />
            <b>{i === 0 ? 'Now' : i}</b>
          </button>
        ))}
      </div>
      <div className="rv-now">{PALETTES[pal].name}</div>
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
        .rv button.rv-pal{width:44px;height:44px;padding:0;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;position:relative;border-color:transparent}
        .rv button.rv-pal i{display:block}
        .rv button.rv-pal b{position:absolute;inset:auto 0 0 auto;background:#141414;color:#fff;font-size:10px;line-height:1;padding:3px 4px;border-top-left-radius:6px}
        .rv button.rv-pal.is-on{outline:2px solid #A6DA84;outline-offset:2px;background:transparent}
        .rv-label{min-width:48px}
        .rv-now{padding-left:48px;font-weight:500;opacity:.85}
      `}</style>
    </div>
  )
}
