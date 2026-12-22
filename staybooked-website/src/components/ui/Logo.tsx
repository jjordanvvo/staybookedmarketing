import mono from '@/assets/logo-sbm-mono.webp'

/**
 * The SBM mark: serif SBM on a baseline, sun behind the B, MKTG under.
 * 12/22: black letters + light grey sun, to go with the white and black site. The navy + orange (logo-sbm.webp)
 * and cream + orange (logo-sbm-light.webp) versions are still in src/assets.
 * Raster for now; gets redrawn as a vector before launch.
 */
export default function Logo({ className }: { className?: string }) {
  return <img className={className} src={mono} alt="StayBooked Marketing" width={720} height={276} />
}
