/** The ellipse, for the "Ellipse" article's widgets: its parts from the semi-axes, the general equation
 *  Ax² + Cy² + Dx + Ey + F = 0 solved exactly by completing the square, square roots kept exact when they can be,
 *  the area and the perimeter (exact by the arithmetic-geometric mean, and the usual approximations), the reflection
 *  at the boundary, and orbits by Kepler's laws.
 *
 *  Checked by tools/check-ellipse.mjs against SymPy and mpmath. */

/* ------------------------------------------------------------------------------------------ exact fractions */

/** A fraction n/d in lowest terms with d > 0. */
export interface Fr {
  n: bigint
  d: bigint
}
const babs = (x: bigint) => (x < 0n ? -x : x)
const gcd = (a: bigint, b: bigint): bigint => {
  a = babs(a)
  b = babs(b)
  while (b) [a, b] = [b, a % b]
  return a
}
export function fr(n: bigint | number, d: bigint | number = 1n): Fr {
  let N = BigInt(n)
  let D = BigInt(d)
  if (D === 0n) throw new Error('zero denominator')
  if (D < 0n) {
    N = -N
    D = -D
  }
  const g = gcd(N, D) || 1n
  return { n: N / g, d: D / g }
}
export const add = (a: Fr, b: Fr) => fr(a.n * b.d + b.n * a.d, a.d * b.d)
export const sub = (a: Fr, b: Fr) => fr(a.n * b.d - b.n * a.d, a.d * b.d)
export const mul = (a: Fr, b: Fr) => fr(a.n * b.n, a.d * b.d)
export const div = (a: Fr, b: Fr) => fr(a.n * b.d, a.d * b.n)
export const sign = (a: Fr) => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0)
export const num = (a: Fr) => Number(a.n) / Number(a.d)
export const isZero = (a: Fr) => a.n === 0n

/** TeX of a fraction: 3, -\frac{1}{2}. */
export const frTex = (a: Fr): string => (a.d === 1n ? `${a.n}` : `${a.n < 0n ? '-' : ''}\\frac{${babs(a.n)}}{${a.d}}`)

/** The largest k with k² dividing n (n > 0), by trial division; n stays small in the widgets. */
function squarePart(n: bigint): bigint {
  let k = 1n
  let m = n
  for (let p = 2n; p * p <= m; p++) {
    while (m % (p * p) === 0n) {
      m /= p * p
      k *= p
    }
    if (p > 100000n) break
  }
  return k
}

/** √(n/d) for n/d ≥ 0 written as (p/q)·√r with r square-free: √(5/4) = (1/2)√5, √(9/4) = 3/2, √(1/2) = (1/2)√2. */
export interface Surd {
  /** the rational factor in front */
  k: Fr
  /** the square-free number under the root, 1 when the root is rational */
  r: bigint
}
export function sqrtFr(a: Fr): Surd {
  if (a.n < 0n) throw new Error('negative under the root')
  if (a.n === 0n) return { k: fr(0), r: 1n }
  // √(n/d) = √(n·d)/d
  const m = a.n * a.d
  const s = squarePart(m)
  return { k: fr(s, a.d), r: m / (s * s) }
}
export const surdNum = (s: Surd) => num(s.k) * Math.sqrt(Number(s.r))
/** TeX of a surd: 3, \sqrt{5}, 2\sqrt{3}, \frac{\sqrt{6}}{2}, \frac{3\sqrt{2}}{4}. */
export function surdTex(s: Surd): string {
  if (s.r === 1n) return frTex(s.k)
  const { n, d } = s.k
  const top = `${babs(n) === 1n ? '' : babs(n)}\\sqrt{${s.r}}`
  return `${n < 0n ? '-' : ''}${d === 1n ? top : `\\frac{${top}}{${d}}`}`
}

/* ------------------------------------------------------------------------------------------ the parts */

export type Pt = [number, number]

/** An ellipse with axes parallel to the coordinate axes: center (h, k), half-widths rx along x and ry along y. */
export interface Ellipse {
  h: number
  k: number
  rx: number
  ry: number
}

export interface Parts {
  /** the major axis is along x (a circle counts as horizontal) */
  horizontal: boolean
  /** semi-major and semi-minor axes, a ≥ b > 0 */
  a: number
  b: number
  /** center to focus, c² = a² − b² */
  c: number
  /** eccentricity c/a */
  e: number
  vertices: [Pt, Pt]
  coVertices: [Pt, Pt]
  foci: [Pt, Pt]
  /** the length of a latus rectum, the chord through a focus across the major axis: 2b²/a */
  latus: number
  /** distance from the center to each directrix, a/e = a²/c; Infinity for a circle */
  directrix: number
  area: number
}

export function parts(el: Ellipse): Parts {
  const horizontal = el.rx >= el.ry
  const a = Math.max(el.rx, el.ry)
  const b = Math.min(el.rx, el.ry)
  const c = Math.sqrt(Math.max(0, a * a - b * b))
  const along = (t: number): Pt => (horizontal ? [el.h + t, el.k] : [el.h, el.k + t])
  const across = (t: number): Pt => (horizontal ? [el.h, el.k + t] : [el.h + t, el.k])
  return {
    horizontal,
    a,
    b,
    c,
    e: c / a,
    vertices: [along(-a), along(a)],
    coVertices: [across(-b), across(b)],
    foci: [along(-c), along(c)],
    latus: (2 * b * b) / a,
    directrix: c === 0 ? Infinity : (a * a) / c,
    area: Math.PI * a * b,
  }
}

/** The point at parameter t (the eccentric angle) of the ellipse x²/a² + y²/b² = 1, centered at the origin. */
export const pointAt = (a: number, b: number, t: number): Pt => [a * Math.cos(t), b * Math.sin(t)]

/** Distances from a point of x²/a² + y²/b² = 1 (a ≥ b) to the left and right foci: a + ex and a − ex. */
export function focalRadii(a: number, b: number, x: number): [number, number] {
  const e = Math.sqrt(Math.max(0, 1 - (b * b) / (a * a)))
  return [a + e * x, a - e * x]
}

/* ------------------------------------------------------------------------------------------ the general equation */

export type Kind = 'ellipse' | 'circle' | 'point' | 'empty' | 'parabola' | 'hyperbola' | 'none'

export interface General {
  kind: Kind
  /** for A·C > 0: the center (−D/2A, −E/2C) and K in A(x − h)² + C(y − k)² = K */
  h?: Fr
  k?: Fr
  K?: Fr
  /** for an ellipse or circle: the squared half-widths K/A along x and K/C along y */
  rx2?: Fr
  ry2?: Fr
}

/** Classify Ax² + Cy² + Dx + Ey + F = 0 (whole-number or fractional coefficients, no xy term) by completing the
 *  square. With A·C > 0 it is A(x + D/2A)² + C(y + E/2C)² = D²/4A + E²/4C − F = K: an ellipse when K has the sign of A,
 *  a single point when K = 0, no point at all otherwise. Opposite signs give a hyperbola (or two crossing lines), one
 *  of A, C zero a parabola (or lines), and both zero no conic at all. */
export function general(A: Fr, C: Fr, D: Fr, E: Fr, F: Fr): General {
  if (isZero(A) && isZero(C)) return { kind: 'none' }
  if (isZero(A) || isZero(C)) return { kind: 'parabola' }
  if (sign(A) !== sign(C)) return { kind: 'hyperbola' }
  const two = fr(2)
  const four = fr(4)
  const h = div(fr(-D.n, D.d), mul(two, A))
  const k = div(fr(-E.n, E.d), mul(two, C))
  const K = sub(add(div(mul(D, D), mul(four, A)), div(mul(E, E), mul(four, C))), F)
  if (isZero(K)) return { kind: 'point', h, k, K }
  if (sign(K) !== sign(A)) return { kind: 'empty', h, k, K }
  const rx2 = div(K, A)
  const ry2 = div(K, C)
  return { kind: rx2.n * ry2.d === ry2.n * rx2.d ? 'circle' : 'ellipse', h, k, K, rx2, ry2 }
}

/** The general equation of the ellipse (x − h)²/p + (y − k)²/q = 1, multiplied by p·q (all whole numbers in, whole out):
 *  q x² + p y² − 2qh x − 2pk y + q h² + p k² − p q = 0. */
export function toGeneral(h: number, k: number, p: number, q: number): [number, number, number, number, number] {
  return [q, p, -2 * q * h, -2 * p * k, q * h * h + p * k * k - p * q]
}

/* ------------------------------------------------------------------------------------------ area and perimeter */

/** The arithmetic-geometric mean of x and y. */
export function agm(x: number, y: number): number {
  for (let i = 0; i < 60 && Math.abs(x - y) > 1e-15 * x; i++) [x, y] = [(x + y) / 2, Math.sqrt(x * y)]
  return (x + y) / 2
}

/** The exact perimeter of an ellipse with semi-axes a and b, by Gauss's arithmetic-geometric mean:
 *  P = 2π/M · (a² − Σ 2^(n−1) cₙ²), with c₀² = a² − b², cₙ = (aₙ₋₁ − bₙ₋₁)/2, and M = AGM(a, b). */
export function perimeter(a: number, b: number): number {
  if (a < b) [a, b] = [b, a]
  if (b === 0) return 4 * a
  let x = a
  let y = b
  let sum = (a * a - b * b) / 2 // n = 0: 2^(−1) c₀²
  let w = 0.5
  for (let i = 0; i < 60; i++) {
    const cn = (x - y) / 2
    w *= 2
    sum += w * cn * cn
    ;[x, y] = [(x + y) / 2, Math.sqrt(x * y)]
    if (cn < 1e-16 * a) break
  }
  return ((2 * Math.PI) / ((x + y) / 2)) * (a * a - sum)
}

/** Ramanujan's first approximation (1914): π[3(a + b) − √((3a + b)(a + 3b))]. */
export const ramanujan1 = (a: number, b: number) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)))
/** Ramanujan's second approximation: π(a + b)(1 + 3h/(10 + √(4 − 3h))), h = ((a − b)/(a + b))². */
export function ramanujan2(a: number, b: number): number {
  const h = ((a - b) / (a + b)) ** 2
  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
}
/** The two guesses students make: the circle of the mean radius, π(a + b), and of the root mean square, 2π√((a² + b²)/2). */
export const meanCircle = (a: number, b: number) => Math.PI * (a + b)
export const rmsCircle = (a: number, b: number) => 2 * Math.PI * Math.sqrt((a * a + b * b) / 2)

/* ------------------------------------------------------------------------------------------ reflection */

export interface Reflection {
  P: Pt
  /** unit normal pointing out of the ellipse */
  normal: Pt
  /** the angles, in radians, between the normal and the lines from P to each focus */
  angle1: number
  angle2: number
  /** the length of the path focus → P → other focus, always 2a */
  path: number
}

/** The reflection at the point of parameter t of x²/a² + y²/b² = 1 (a ≥ b): the ray from one focus leaves along the
 *  line to the other, because the normal bisects the angle F₁PF₂. */
export function reflectAt(a: number, b: number, t: number): Reflection {
  const P = pointAt(a, b, t)
  const c = Math.sqrt(Math.max(0, a * a - b * b))
  // the gradient of x²/a² + y²/b² is (2x/a², 2y/b²)
  let nx = P[0] / (a * a)
  let ny = P[1] / (b * b)
  const len = Math.hypot(nx, ny)
  nx /= len
  ny /= len
  const ang = (fx: number) => {
    const ux = fx - P[0]
    const uy = -P[1]
    const l = Math.hypot(ux, uy)
    // the angle between the inward normal and the direction to the focus
    return Math.acos(Math.max(-1, Math.min(1, (-(nx * ux) - ny * uy) / l)))
  }
  return { P, normal: [nx, ny], angle1: ang(-c), angle2: ang(c), path: Math.hypot(P[0] + c, P[1]) + Math.hypot(P[0] - c, P[1]) }
}

/** The tangent at (x0, y0) on x²/a² + y²/b² = 1 is x·x0/a² + y·y0/b² = 1. */
export const tangentAt = (a: number, b: number, x0: number, y0: number): [number, number, number] => [x0 / (a * a), y0 / (b * b), 1]

/* ------------------------------------------------------------------------------------------ orbits */

/** One astronomical unit in millions of kilometers. */
export const AU_MKM = 149.6
/** Earth's mean orbital speed in km/s, which sets the speed at 1 AU on a circular orbit around the Sun. */
export const V_EARTH = 29.78

export interface Body {
  key: string
  en: string
  id: string
  /** semi-major axis in AU */
  a: number
  /** eccentricity */
  e: number
}
/** Rounded values from NASA's fact sheets. */
export const BODIES: Body[] = [
  { key: 'earth', en: 'Earth', id: 'Bumi', a: 1.0, e: 0.0167 },
  { key: 'mercury', en: 'Mercury', id: 'Merkurius', a: 0.387, e: 0.2056 },
  { key: 'mars', en: 'Mars', id: 'Mars', a: 1.524, e: 0.0934 },
  { key: 'jupiter', en: 'Jupiter', id: 'Jupiter', a: 5.203, e: 0.0484 },
  { key: 'pluto', en: 'Pluto', id: 'Pluto', a: 39.48, e: 0.2488 },
  { key: 'halley', en: 'Halley’s comet', id: 'Komet Halley', a: 17.8, e: 0.967 },
]

/** Kepler's third law with the Sun: the period in years is a^(3/2) for a in AU. */
export const period = (a: number) => a ** 1.5
export const perihelion = (a: number, e: number) => a * (1 - e)
export const aphelion = (a: number, e: number) => a * (1 + e)

/** Solve Kepler's equation E − e sin E = M for the eccentric anomaly E (0 ≤ e < 1), by Newton's method. */
export function keplerE(M: number, e: number): number {
  const twoPi = 2 * Math.PI
  const m = ((M % twoPi) + twoPi) % twoPi
  let E = e < 0.8 ? m : Math.PI
  for (let i = 0; i < 100; i++) {
    const f = E - e * Math.sin(E) - m
    const step = f / (1 - e * Math.cos(E))
    E -= step
    if (Math.abs(step) < 1e-15) break
  }
  return E + (M - m)
}

export interface OrbitPoint {
  /** position with the Sun at the origin and perihelion on the positive x-axis, in AU */
  x: number
  y: number
  /** distance from the Sun in AU */
  r: number
  /** speed in km/s, by the vis-viva equation v² = GM(2/r − 1/a) */
  v: number
}

/** Where the body is a fraction `f` of a period after perihelion. */
export function orbitAt(a: number, e: number, f: number): OrbitPoint {
  const E = keplerE(2 * Math.PI * f, e)
  const b = a * Math.sqrt(1 - e * e)
  const x = a * (Math.cos(E) - e)
  const y = b * Math.sin(E)
  const r = a * (1 - e * Math.cos(E))
  return { x, y, r, v: V_EARTH * Math.sqrt(2 / r - 1 / a) }
}
