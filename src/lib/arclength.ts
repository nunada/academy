/** Lengths of curves: chord sums, the arc length function of a few curves and the hanging chain.
 *  Pure numbers and TeX strings, checked by tools/check-arclength.mjs. */

export type Point = [number, number]

export type CurveKey = 'parabola' | 'semicubical' | 'catenary' | 'sine' | 'circle'
export const CURVE_KEYS: CurveKey[] = ['parabola', 'semicubical', 'catenary', 'sine', 'circle']

export interface Curve {
  a: number
  b: number
  aTex: string
  bTex: string
  f: (x: number) => number
  /** y = ... */
  tex: string
  /** what stands under the integral sign */
  integrandTex: string
  /** the exact length */
  length: number
  lengthTex: string
  /** the length from a to x */
  upTo: (x: number) => number
}

const root = (q: number): number => Math.sqrt(Math.max(0, q))

/** Simpson's rule, for the one curve whose length has no formula. */
function simpson(f: (x: number) => number, a: number, b: number, n = 200): number {
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h)
  return (s * h) / 3
}

const parabolaUpTo = (x: number): number => (x * Math.sqrt(1 + 4 * x * x)) / 2 + Math.asinh(2 * x) / 4
const semiUpTo = (x: number): number => (8 / 27) * ((1 + (9 * x) / 4) ** 1.5 - 1)
const sineUpTo = (x: number): number => simpson((t) => Math.sqrt(1 + Math.cos(t) ** 2), 0, x)

export const CURVES: Record<CurveKey, Curve> = {
  parabola: { a: 0, b: 1, aTex: '0', bTex: '1', f: (x) => x * x, tex: 'x^2', integrandTex: '\\sqrt{1+4x^2}', length: parabolaUpTo(1), lengthTex: '\\frac{\\sqrt5}{2}+\\frac{\\ln(2+\\sqrt5)}{4}', upTo: parabolaUpTo },
  semicubical: { a: 0, b: 4, aTex: '0', bTex: '4', f: (x) => x * root(x), tex: 'x^{3/2}', integrandTex: '\\sqrt{1+\\frac{9x}{4}}', length: semiUpTo(4), lengthTex: '\\frac{8}{27}\\left(10\\sqrt{10}-1\\right)', upTo: semiUpTo },
  catenary: { a: 0, b: 2, aTex: '0', bTex: '2', f: (x) => (Math.exp(x) + Math.exp(-x)) / 2, tex: '\\frac{e^x+e^{-x}}{2}', integrandTex: '\\frac{e^x+e^{-x}}{2}', length: Math.sinh(2), lengthTex: '\\frac{e^2-e^{-2}}{2}', upTo: Math.sinh },
  sine: { a: 0, b: Math.PI, aTex: '0', bTex: '\\pi', f: Math.sin, tex: '\\sin x', integrandTex: '\\sqrt{1+\\cos^2x}', length: sineUpTo(Math.PI), lengthTex: '', upTo: sineUpTo },
  circle: { a: 0, b: 1, aTex: '0', bTex: '1', f: (x) => root(1 - x * x), tex: '\\sqrt{1-x^2}', integrandTex: '\\frac{1}{\\sqrt{1-x^2}}', length: Math.PI / 2, lengthTex: '\\frac{\\pi}{2}', upTo: (x) => Math.asin(Math.min(1, Math.max(0, x))) },
}

/* ------------------------------------------------------------------------ 1. chords */

/** The ends of n chords over equal steps in x. */
export function chordPoints(c: Curve, n: number): Point[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = i === n ? c.b : c.a + ((c.b - c.a) * i) / n
    return [x, c.f(x)]
  })
}
export const distance = (p: Point, q: Point): number => Math.hypot(q[0] - p[0], q[1] - p[1])
export const polylineLength = (pts: Point[]): number => pts.slice(1).reduce((s, p, i) => s + distance(pts[i], p), 0)

/* ------------------------------------------------------------------------ 2. equal distances along a curve */

/** The x at distance s along the curve from its start, by halving the interval. */
export function xAt(c: Curve, s: number): number {
  if (s <= 0) return c.a
  if (s >= c.length) return c.b
  let lo = c.a
  let hi = c.b
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2
    if (c.upTo(m) < s) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

/* ------------------------------------------------------------------------ 3. the hanging chain */

/** y = a (cosh(x/a) − 1): the shape with its lowest point at the origin. */
export const chainY = (a: number, x: number): number => a * (Math.cosh(x / a) - 1)
/** The length of that chain between two supports a distance `span` apart. */
export const chainLength = (a: number, span: number): number => 2 * a * Math.sinh(span / (2 * a))

/** The a of the chain of the given length over the given span; the length must exceed the span. */
export function chainParameter(span: number, length: number): number {
  // a long a means a nearly straight chain, so the length falls as a grows
  let lo = span / 100
  let hi = span * 1000
  for (let i = 0; i < 200; i++) {
    const m = Math.sqrt(lo * hi)
    if (chainLength(m, span) > length) lo = m
    else hi = m
  }
  return Math.sqrt(lo * hi)
}

/** The length of the parabola with the same supports and the same sag. */
export function parabolaLength(span: number, sag: number): number {
  const k = (8 * sag) / (span * span)
  const half = span / 2
  if (k === 0) return span
  return half * Math.sqrt(1 + (k * half) ** 2) + Math.asinh(k * half) / k
}
