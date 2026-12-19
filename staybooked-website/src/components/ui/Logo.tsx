import { pick } from '@/review/choices'
import mark from '@/assets/logo-sbm.webp'

const TAN = '#CFB48E'
const TAN_DEEP = '#82683F'
const INK = '#141414'
const GREEN = '#7CC35A'
const GREEN_DEEP = '#3F7A35'

/** A small leaf, pointing up-right, centred on (0,0), about 10 units long. */
const LEAF = 'M0 5 C -3.6 1.8, -2.6 -3.4, 2.6 -5 C 3.6 -1.2, 2.8 3.4, 0 5 Z'

/** The SBM mark. Tan is the brand; green is the one pop. Drawn as SVG type so it stays sharp. */
export default function Logo({ className }: { className?: string }) {
  const v = pick('logo', 7)
  const common = { className, role: 'img' as const, 'aria-label': 'StayBooked Marketing' }

  // 3: a bookmark ribbon (booked), tan, SBM in ink, green leaf on the notch side
  if (v === 3)
    return (
      <svg {...common} viewBox="0 0 44 56" height="48">
        <path d="M3 2 H41 V54 L22 42 L3 54 Z" fill={TAN} />
        <text x="22" y="31" textAnchor="middle" fontFamily="'DM Serif Display', serif" fontSize="15.5" fill={INK} letterSpacing="0.3">SBM</text>
        <path d={LEAF} fill={GREEN} transform="translate(22 11) rotate(35) scale(0.8)" />
      </svg>
    )
  // 4: tan circle, ink SBM, a green leaf sprouting off the top like the tree
  if (v === 4)
    return (
      <svg {...common} viewBox="0 0 56 58" height="50">
        <circle cx="28" cy="32" r="24" fill={TAN} />
        <text x="28" y="38.5" textAnchor="middle" fontFamily="'DM Serif Display', serif" fontSize="18" fill={INK} letterSpacing="0.3">SBM</text>
        <path d="M28 9 C 28.4 6, 29.6 4.4, 31 3.4" stroke={GREEN_DEEP} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d={LEAF} fill={GREEN} transform="translate(34.5 5) rotate(40) scale(0.9)" />
      </svg>
    )
  // 5: tan tile, heavy white sans, short green bar
  if (v === 5)
    return (
      <svg {...common} viewBox="0 0 56 52" height="46">
        <rect width="56" height="52" rx="10" fill={TAN} />
        <text x="28" y="31" textAnchor="middle" fontFamily="'Archivo', sans-serif" fontWeight="800" fontSize="20" fill="#fff" letterSpacing="-0.6">SBM</text>
        <rect x="20" y="37" width="16" height="3" rx="1.5" fill={GREEN} />
      </svg>
    )
  // 6: a big serif S on a tan square, BM set small beside it in ink, green dot
  if (v === 6)
    return (
      <svg {...common} viewBox="0 0 94 52" height="46">
        <rect width="48" height="52" rx="9" fill={TAN} />
        <text x="24" y="41" textAnchor="middle" fontFamily="'DM Serif Display', serif" fontSize="44" fill={INK}>S</text>
        <text x="55" y="41" fontFamily="'DM Serif Display', serif" fontSize="22" fill={INK} letterSpacing="0.5">BM</text>
        <circle cx="89" cy="38.5" r="3.2" fill={GREEN} />
      </svg>
    )
  // 7: no shape, deep-tan serif letters, green full stop
  if (v === 7)
    return (
      <svg {...common} viewBox="0 0 108 44" height="40">
        <text x="0" y="35" fontFamily="'Newsreader', serif" fontWeight="500" fontSize="44" fill={TAN_DEEP} letterSpacing="-1.4">SBM</text>
        <circle cx="101" cy="31.5" r="4" fill={GREEN} />
      </svg>
    )
  // 2: the old tile: tan rounded square, ink serif SBM, green leaf in the corner
  if (v === 2)
    return (
      <svg {...common} viewBox="0 0 54 54" height="46">
        <rect width="54" height="54" rx="11" fill={TAN} />
        <text x="27" y="33" textAnchor="middle" fontFamily="'DM Serif Display', serif" fontSize="20" fill={INK} letterSpacing="0.4">SBM</text>
        <path d={LEAF} fill={GREEN_DEEP} transform="translate(44 10.5) rotate(35) scale(0.85)" />
      </svg>
    )
  // 1: Kolby's pick 12/18 (canvas round 12, mark 13): serif SBM on a baseline, sun behind the B, MKTG under.
  // Raster draft cut from the concept image; gets redrawn as a vector once the logo is final.
  return <img className={className} src={mark} alt="StayBooked Marketing" width={720} height={276} />
}
