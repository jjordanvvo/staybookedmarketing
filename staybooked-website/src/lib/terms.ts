/**
 * The guarantee in one sentence (12/23, Kolby: it has to say the same thing everywhere). It matches "90-Day Performance
 * Guarantee" in the home page's Our commitment (WorkFolders.tsx). The website chat states it too (staybooked-lead-api, api/fit.ts).
 */
export const GUARANTEE =
  "If we don't reach the goals we set together within 90 days, we keep working at no additional agency fee until we do, subject to our service agreement."
export const GUARANTEE_SHORT = "If we don't reach the goals we set together, we keep working at no additional agency fee until we do, subject to our service agreement"

/** Our guarantee and pricing terms: the why-us section, the search index and the prerender. */
export const TERMS = [
  { strong: '90-day performance guarantee', rest: GUARANTEE_SHORT },
  { strong: 'No startup fee', rest: 'You pay for the program, not the setup' },
  { strong: 'Quoted in one call', rest: 'A real number after a free 15-minute strategy call' },
  { strong: 'Month to month', rest: 'Or sign on longer, your choice' },
  { strong: 'Your data stays yours', rest: 'Ad accounts, audiences and leads go with you' },
  { strong: 'Ad spend never touches us', rest: 'The platforms bill you directly' },
]
