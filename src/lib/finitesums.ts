/** Finite sums over equal subintervals: the engine of the widgets of the article "Area and Estimating with Finite Sums".
 *
 *  A sum picks one point c in each subinterval and adds f(c)·Δx. `left`, `right` and `mid` fix the point; `upper` and
 *  `lower` take the largest and the smallest value on the subinterval, which for the curves here is found among the two
 *  ends and the listed turning points. Checked by tools/check-finitesums.mjs. */

export type Rule = 'left' | 'right' | 'mid' | 'upper' | 'lower'
export const RULES: Rule[] = ['left', 'right', 'mid', 'upper', 'lower']

export type CurveKey = 'parabola' | 'hill' | 'quarter' | 'sine' | 'square'

export interface Curve {
  key: CurveKey
  tex: string
  /** The same formula as plain text, for labels of the picture. */
  text: string
  a: number
  b: number
  /** The interval as TeX. */
  span: string
  f: (x: number) => number
  /** The points strictly inside [a, b] where the graph turns: a largest or smallest value may sit there. */
  turns: number[]
  /** The exact area under the curve, and its TeX. */
  area: number
  areaTex: string
  /** The top of the picture. */
  top: number
}

export const CURVES: Record<CurveKey, Curve> = {
  parabola: { key: 'parabola', tex: '9-x^2', text: '9 − x²', a: 0, b: 3, span: '[0,3]', f: (x) => 9 - x * x, turns: [], area: 18, areaTex: '18', top: 9.6 },
  hill: { key: 'hill', tex: '4x-x^2', text: '4x − x²', a: 0, b: 4, span: '[0,4]', f: (x) => 4 * x - x * x, turns: [2], area: 32 / 3, areaTex: '\\tfrac{32}{3}', top: 4.6 },
  quarter: { key: 'quarter', tex: '\\sqrt{1-x^2}', text: '√(1 − x²)', a: 0, b: 1, span: '[0,1]', f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), turns: [], area: Math.PI / 4, areaTex: '\\tfrac{\\pi}{4}', top: 1.1 },
  sine: { key: 'sine', tex: '\\sin x', text: 'sin x', a: 0, b: Math.PI, span: '[0,\\pi]', f: (x) => Math.sin(x), turns: [Math.PI / 2], area: 2, areaTex: '2', top: 1.15 },
  square: { key: 'square', tex: 'x^2', text: 'x²', a: 0, b: 2, span: '[0,2]', f: (x) => x * x, turns: [], area: 8 / 3, areaTex: '\\tfrac{8}{3}', top: 4.3 },
}
export const CURVE_KEYS = Object.keys(CURVES) as CurveKey[]

export interface Rect {
  x0: number
  x1: number
  /** The point whose value is the height. */
  c: number
  h: number
}

/** The n rectangles of a rule. */
export function rects(curve: Curve, n: number, rule: Rule): Rect[] {
  const dx = (curve.b - curve.a) / n
  const out: Rect[] = []
  for (let k = 0; k < n; k++) {
    const x0 = curve.a + k * dx
    const x1 = k === n - 1 ? curve.b : curve.a + (k + 1) * dx
    let c = x0
    if (rule === 'right') c = x1
    else if (rule === 'mid') c = (x0 + x1) / 2
    else if (rule === 'upper' || rule === 'lower') {
      const better = rule === 'upper' ? (p: number, q: number) => p > q : (p: number, q: number) => p < q
      for (const x of [x1, ...curve.turns.filter((t) => t > x0 && t < x1)]) if (better(curve.f(x), curve.f(c))) c = x
    }
    out.push({ x0, x1, c, h: curve.f(c) })
  }
  return out
}

export const total = (list: Rect[]): number => list.reduce((s, r) => s + r.h * (r.x1 - r.x0), 0)
export const sum = (curve: Curve, n: number, rule: Rule): number => total(rects(curve, n, rule))

export interface Bounds {
  lower: number
  upper: number
  /** upper − lower: no estimate between the two can be further than this from the area. */
  gap: number
  /** The middle of the two, never further than gap/2 from the area. */
  middle: number
}

export function bounds(curve: Curve, n: number): Bounds {
  const lower = sum(curve, n, 'lower')
  const upper = sum(curve, n, 'upper')
  return { lower, upper, gap: upper - lower, middle: (lower + upper) / 2 }
}

/** The smallest n up to `limit` whose error is at most `tol`, or null. What "error" means is the caller's choice; it
 *  must not grow with n, which holds for the errors used here on the curves that only rise or only fall. */
export function smallest(error: (n: number) => number, tol: number, limit = 1_000_000): number | null {
  const fits = (n: number) => error(n) <= tol * (1 + 1e-9)
  if (!fits(limit)) return null
  let lo = 1
  let hi = limit
  while (lo < hi) {
    const m = Math.floor((lo + hi) / 2)
    if (fits(m)) hi = m
    else lo = m + 1
  }
  return lo
}

/** For a curve that only rises or only falls: n so that upper − lower ≤ tol. */
export const rectanglesForGap = (curve: Curve, tol: number): number | null =>
  curve.turns.length ? null : smallest((n) => (Math.abs(curve.f(curve.b) - curve.f(curve.a)) * (curve.b - curve.a)) / n, tol)

/** n so that the midpoint sum is within tol of the area (used on the curves that only fall or rise). */
export const rectanglesForMidpoint = (curve: Curve, tol: number): number | null => (curve.turns.length ? null : smallest((n) => Math.abs(sum(curve, n, 'mid') - curve.area), tol, 20_000))

/* ------------------------------------------------------------------ readings: only the values at some moments are known */

export interface Readings {
  /** The moments or places, equally spaced. */
  at: number[]
  value: number[]
}

/** A motorbike leaving a traffic light: speed in m/s every 2 s. */
export const BIKE: Readings = { at: [0, 2, 4, 6, 8, 10, 12], value: [0, 6, 10, 13, 15, 16, 16] }
/** A pond: its width in meters every 4 m along its length. */
export const POND: Readings = { at: [0, 4, 8, 12, 16, 20, 24], value: [0, 7, 11, 12, 10, 6, 0] }

export function readingSum(r: Readings, rule: 'left' | 'right'): number {
  let s = 0
  for (let k = 0; k + 1 < r.at.length; k++) s += (rule === 'left' ? r.value[k] : r.value[k + 1]) * (r.at[k + 1] - r.at[k])
  return s
}

/** Uses every second reading as the middle of a strip twice as wide. Needs an even number of strips. */
export function readingMidSum(r: Readings): number {
  let s = 0
  for (let k = 1; k + 1 < r.at.length; k += 2) s += r.value[k] * (r.at[k + 1] - r.at[k - 1])
  return s
}

/* ------------------------------------------------------------------ motion that turns back */

/** A ball thrown straight up, with g rounded to 10 m/s²: v(t) = 30 − 10t. */
export const THROW = { v0: 30, g: 10, end: 5 }
export const velocity = (t: number): number => THROW.v0 - THROW.g * t
export const height = (t: number): number => THROW.v0 * t - (THROW.g / 2) * t * t

export interface Trip {
  displacement: number
  distance: number
}

/** The exact displacement and distance from time 0 to T. */
export function exactTrip(T: number): Trip {
  const top = THROW.v0 / THROW.g
  const displacement = height(T)
  const distance = T <= top ? displacement : 2 * height(top) - displacement
  return { displacement, distance }
}

export interface Step {
  x0: number
  x1: number
  c: number
  v: number
}

export function tripSteps(T: number, n: number, rule: 'left' | 'right' | 'mid'): Step[] {
  const dt = T / n
  return Array.from({ length: n }, (_, k) => {
    const x0 = k * dt
    const x1 = (k + 1) * dt
    const c = rule === 'left' ? x0 : rule === 'right' ? x1 : (x0 + x1) / 2
    return { x0, x1, c, v: velocity(c) }
  })
}

export const tripSum = (steps: Step[]): Trip => ({
  displacement: steps.reduce((s, p) => s + p.v * (p.x1 - p.x0), 0),
  distance: steps.reduce((s, p) => s + Math.abs(p.v) * (p.x1 - p.x0), 0),
})

/* ------------------------------------------------------------------ the average value */

/** The average of f at the midpoints of n equal subintervals: the midpoint sum divided by b − a. */
export const sampleAverage = (curve: Curve, n: number): number => rects(curve, n, 'mid').reduce((s, r) => s + r.h, 0) / n
export const exactAverage = (curve: Curve): number => curve.area / (curve.b - curve.a)

/** The air temperature in the middle of each 4-hour block of one day, in °C (an invented but plausible day). */
export const DAY_TEMPS = [24, 23, 27, 32, 31, 26]
export const mean = (xs: number[]): number => xs.reduce((s, x) => s + x, 0) / xs.length
export const midrange = (xs: number[]): number => (Math.max(...xs) + Math.min(...xs)) / 2
