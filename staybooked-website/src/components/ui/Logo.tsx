import navy from '@/assets/logo-sbm.webp'
import light from '@/assets/logo-sbm-light.webp'

/**
 * The SBM mark: serif SBM on a baseline, sun behind the B, MKTG under.
 * Colourway picked 2026-12-21: navy letters (#1F2B47), orange sun (#E8742A).
 * `tone="light"` is the same mark with cream letters, for the plum bands (footer).
 * Raster for now; gets redrawn as a vector before launch.
 */
export default function Logo({ className, tone = 'navy' }: { className?: string; tone?: 'navy' | 'light' }) {
  return (
    <img
      className={className}
      src={tone === 'light' ? light : navy}
      alt="StayBooked Marketing"
      width={720}
      height={276}
    />
  )
}
