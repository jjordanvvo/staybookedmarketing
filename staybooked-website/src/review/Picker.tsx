import { LOGO_NAMES, pick } from './choices'

/** Floating panel on the dev server only: click an option, the page reloads with it. */
export default function Picker() {
  const logo = pick('logo', LOGO_NAMES.length)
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
      <style>{`
        .rv{position:fixed;left:16px;bottom:16px;z-index:9999;background:#141414;color:#fff;border-radius:14px;padding:10px 12px;font:600 13px 'DM Sans',sans-serif;display:grid;gap:8px;box-shadow:0 12px 30px -12px rgba(0,0,0,.5)}
        .rv-row{display:flex;align-items:center;gap:6px}
        .rv-label{width:42px;opacity:.7}
        .rv button{width:30px;height:30px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:inherit;cursor:pointer}
        .rv button.is-on{background:#A6DA84;border-color:#A6DA84;color:#141414}
      `}</style>
    </div>
  )
}
