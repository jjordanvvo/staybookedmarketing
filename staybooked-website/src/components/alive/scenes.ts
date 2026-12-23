/**
 * One pose of the stage per home section (12/22, v2). Each section also names the shape the logo becomes there
 * (SCENE_SHAPE): the director closes the ribbon into a ring between sections and opens it as the next shape.
 *
 * x / y: where the shape's centre sits, as a share of the viewport. s: its radius as a share of viewport height.
 * rx / ry / rz: tilt, turn, roll (radians). spin: roll speed, used where the logo turns freely (free = 1).
 * sway: how far it rocks side to side. depth: how far the loops lift. butter: 0 white, 1 the logo's colour.
 * The rest are strengths (0..1) of the small drawings that explain each shape.
 * b1 / b2: the clay and sky blooms at the edges of the page. They do not travel between scenes (they would cross the
 * words): each fades out where it is and comes back where the next scene wants it.
 */
export type Scene = {
  x: number; y: number; s: number
  rx: number; ry: number; rz: number; spin: number; free: number; sway: number
  depth: number; butter: number; pen: number
  hud: number; embers: number; aim: number; cast: number; funnel: number; tab: number; flow: number; team: number; typing: number
  b1x: number; b1y: number; b1s: number; b1a: number
  b2x: number; b2y: number; b2s: number; b2a: number
}

const base: Scene = {
  x: 0.72, y: 0.52, s: 0.3, rx: 0.2, ry: -0.3, rz: 0, spin: 0, free: 0, sway: 0.13,
  depth: 1, butter: 0, pen: 0,
  hud: 0, embers: 0, aim: 0, cast: 0, funnel: 0, tab: 0, flow: 0, team: 0, typing: 0,
  b1x: 1, b1y: 0.1, b1s: 0.2, b1a: 0, b2x: 0.5, b2y: 1.05, b2s: 0.2, b2a: 0,
}
const scene = (o: Partial<Scene>): Scene => ({ ...base, ...o })

export const SCENES: Record<string, Scene> = {
  // the logo, alive: a white ribbon turning in space, the pen still running round it
  hero: scene({ x: 0.74, y: 0.53, s: 0.33, rx: 0.42, ry: -0.34, spin: 0.11, free: 1, sway: 0.07, pen: 1, hud: 1, b1x: 0.985, b1y: 0.1, b1s: 0.15, b1a: 1, b2x: 0.5, b2y: 1.04, b2s: 0.17, b2a: 1 }),
  // "old way": what we are burning, as a flame
  why: scene({ x: 0.74, y: 0.52, s: 0.28, rx: 0.16, ry: -0.3, embers: 1, b1x: 1.0, b1y: 0.9, b1s: 0.16, b1a: 1, b2x: 0.53, b2y: 1.05, b2s: 0.13, b2a: 1 }),
  // strategize: a target, three rings deep
  plan: scene({ x: 0.71, y: 0.51, s: 0.25, rx: 0.22, ry: -0.46, aim: 1, b1x: 1.0, b1y: 0.13, b1s: 0.1, b1a: 1, b2x: 0.47, b2y: 1.05, b2s: 0.14, b2a: 1 }),
  // advertise: a megaphone, the message going out to the people in front of it
  cast: scene({ x: 0.59, y: 0.52, s: 0.185, rx: 0.1, ry: -0.16, rz: -0.14, sway: 0.08, cast: 1, b1x: 1.0, b1y: 0.96, b1s: 0.15, b1a: 1, b2x: 0.4, b2y: 1.06, b2s: 0.12, b2a: 1 }),
  // convert: a funnel, leads in at the top, customers out of the bottom
  convert: scene({ x: 0.72, y: 0.42, s: 0.2, rx: 0.14, ry: -0.24, sway: 0.1, funnel: 1, b1x: 0.985, b1y: 0.08, b1s: 0.13, b1a: 1, b2x: 0.46, b2y: 1.05, b2s: 0.15, b2a: 1 }),
  // how we work: the open part decides the shape (magnifier, gear, rising line)
  how: scene({ x: 0.76, y: 0.5, s: 0.2, rx: 0.2, ry: -0.36, tab: 1, b1x: 1.0, b1y: 0.97, b1s: 0.14, b1a: 1, b2a: 0 }),
  // the system: a loop that keeps running, leads riding it
  system: scene({ x: 0.74, y: 0.5, s: 0.26, rx: 0.36, ry: -0.3, flow: 1, b1x: 0.985, b1y: 0.06, b1s: 0.13, b1a: 1, b2x: 0.53, b2y: 1.05, b2s: 0.15, b2a: 1 }),
  // about: the logo again, straight on, the people at each loop and you in the middle
  about: scene({ x: 0.725, y: 0.5, s: 0.235, rx: 0, ry: 0, sway: 0.03, depth: 0.3, team: 1, b1x: 1.0, b1y: 0.94, b1s: 0.15, b1a: 1, b2x: 0.52, b2y: 1.06, b2s: 0.12, b2a: 1 }),
  // the chat: a speech bubble, parked small so the question bar leads
  fit: scene({ x: 0.87, y: 0.27, s: 0.1, rx: 0.1, ry: -0.3, typing: 1, b1a: 0, b2x: 0.99, b2y: 0.98, b2s: 0.1, b2a: 1 }),
  // questions: a question mark beside the list
  faq: scene({ x: 0.83, y: 0.52, s: 0.2, rx: 0.14, ry: -0.36, b1x: 1.0, b1y: 0.1, b1s: 0.12, b1a: 1, b2a: 0 }),
  // booked: the logo lands in the sentence as its full stop, in its own butter
  contact: scene({ x: 0.8, y: 0.8, s: 0.1, rx: 0, ry: 0, spin: 0.3, free: 1, sway: 0.03, butter: 1, depth: 0.5, b1a: 0, b2x: 1.0, b2y: 0.9, b2s: 0.13, b2a: 1 }),
}

/** The shape the logo becomes in each section ("how" follows the open part, see HOW_SHAPES). */
export const SCENE_SHAPE: Record<string, string> = {
  hero: 'bloom', why: 'flame', plan: 'target', cast: 'megaphone', convert: 'funnel', how: 'search',
  system: 'cycle', about: 'bloom', fit: 'bubble', faq: 'question', contact: 'bloom',
}
export const HOW_SHAPES = ['search', 'gear', 'chart']

const KEYS = Object.keys(base) as (keyof Scene)[]
export function blend(a: Scene, b: Scene, t: number, out: Scene) {
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t
  return out
}
export const blank = (): Scene => ({ ...base })

/** What the page tells the stage outside of scroll (which How-we-work part is open; -1 = none). */
export const stageBus = { howTab: 0 }
