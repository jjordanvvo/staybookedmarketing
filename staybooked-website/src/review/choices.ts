/**
 * TEMPORARY review switcher (12/18): logo options Kolby flips through
 * with ?logo=N. Production builds always
 * get option 1. Delete this folder once he picks.
 */
/** On in dev, or in a build made with VITE_REVIEW=1 for Kolby's review. */
export const REVIEW = import.meta.env.DEV || import.meta.env.VITE_REVIEW === '1'

export function pick(key: 'logo', count: number): number {
  if (!REVIEW || typeof window === 'undefined') return 1
  const n = Number(new URLSearchParams(window.location.search).get(key) ?? '1')
  return n >= 1 && n <= count ? n : 1
}

export const LOGO_NAMES = ['Sun on a baseline', 'Tan tile', 'Bookmark', 'Sprout', 'Bold tile', 'Big S', 'Tan serif']
