/** Volumes from cross-sections: solids on a flat base, solids of revolution and a few famous solids.
 *  Pure numbers and TeX strings, checked by tools/check-volumes.mjs. */

export const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)

/* ------------------------------------------------------------------------ fractions */

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))

export interface Frac {
  n: number
  d: number
}
export function frac(n: number, d = 1): Frac {
  const s = d < 0 ? -1 : 1
  const g = gcd(n, d) || 1
  return { n: (s * n) / g, d: (s * d) / g }
}
export const toNumber = (q: Frac): number => q.n / q.d
export const fracTex = (q: Frac): string => {
  const body = q.d === 1 ? String(Math.abs(q.n)) : `\\frac{${Math.abs(q.n)}}{${q.d}}`
  return q.n < 0 ? `-${body}` : body
}
/** A fraction times pi, written the way a book writes it: 8\pi, \frac{2\pi}{15}. */
export const piTex = (q: Frac): string => {
  if (q.n === 0) return '0'
  const top = Math.abs(q.n) === 1 ? '\\pi' : `${Math.abs(q.n)}\\pi`
  const body = q.d === 1 ? top : `\\frac{${top}}{${q.d}}`
  return q.n < 0 ? `-${body}` : body
}

/* ------------------------------------------------------------------------ 1. solids on a flat base */

export type ShapeKey = 'square' | 'semicircle' | 'equilateral' | 'rightleg' | 'righthyp'
export const SHAPE_KEYS: ShapeKey[] = ['square', 'semicircle', 'equilateral', 'rightleg', 'righthyp']

/** Every shape here has area k·s², where s is its side lying across the base. */
export const SHAPES: Record<ShapeKey, { k: number; kTex: string }> = {
  square: { k: 1, kTex: '1' },
  semicircle: { k: Math.PI / 8, kTex: '\\frac{\\pi}{8}' },
  equilateral: { k: Math.sqrt(3) / 4, kTex: '\\frac{\\sqrt3}{4}' },
  rightleg: { k: 1 / 2, kTex: '\\frac12' },
  righthyp: { k: 1 / 4, kTex: '\\frac14' },
}

export type BaseKey = 'disk' | 'parax' | 'paray' | 'triangle'
export const BASE_KEYS: BaseKey[] = ['disk', 'parax', 'paray', 'triangle']

export interface Base {
  /** the variable the slices move along */
  v: 'x' | 'y'
  a: number
  b: number
  aTex: string
  bTex: string
  /** the two edges of the base on the slice at t */
  lo: (t: number) => number
  hi: (t: number) => number
  /** s² as TeX */
  s2Tex: string
  /** the integral of s² from a to b */
  int: Frac
}

const root = (q: number): number => Math.sqrt(Math.max(0, q))

export const BASES: Record<BaseKey, Base> = {
  disk: { v: 'x', a: -2, b: 2, aTex: '-2', bTex: '2', lo: (x) => -root(4 - x * x), hi: (x) => root(4 - x * x), s2Tex: '\\left(16-4x^2\\right)', int: frac(128, 3) },
  parax: { v: 'x', a: -2, b: 2, aTex: '-2', bTex: '2', lo: () => 0, hi: (x) => 4 - x * x, s2Tex: '\\left(4-x^2\\right)^2', int: frac(512, 15) },
  paray: { v: 'y', a: 0, b: 4, aTex: '0', bTex: '4', lo: (y) => -root(4 - y), hi: (y) => root(4 - y), s2Tex: '\\left(16-4y\\right)', int: frac(32) },
  triangle: { v: 'x', a: 0, b: 3, aTex: '0', bTex: '3', lo: () => 0, hi: (x) => x, s2Tex: 'x^2', int: frac(9) },
}

export const side = (c: Base, t: number): number => c.hi(t) - c.lo(t)
export const sectionArea = (c: Base, shape: ShapeKey, t: number): number => SHAPES[shape].k * side(c, t) ** 2
export const baseVolume = (c: Base, shape: ShapeKey): number => SHAPES[shape].k * toNumber(c.int)

/** The exact volume as TeX. */
export function baseVolumeTex(c: Base, shape: ShapeKey): string {
  const q = c.int
  if (shape === 'square') return fracTex(q)
  if (shape === 'semicircle') return piTex(frac(q.n, q.d * 8))
  if (shape === 'equilateral') {
    const f = frac(q.n, q.d * 4)
    const top = f.n === 1 ? '\\sqrt3' : `${f.n}\\sqrt3`
    return f.d === 1 ? top : `\\frac{${top}}{${f.d}}`
  }
  return fracTex(frac(q.n, q.d * (shape === 'rightleg' ? 2 : 4)))
}

/** The sum of n slabs, each with the cross-section at its middle. */
export function slabSum(c: Base, shape: ShapeKey, n: number): number {
  const w = (c.b - c.a) / n
  let s = 0
  for (let i = 0; i < n; i++) s += sectionArea(c, shape, c.a + w * (i + 0.5)) * w
  return s
}

/** The outline of a cross-section standing on the segment [lo, hi], as (u, z) points counterclockwise. */
export function sectionPoints(shape: ShapeKey, lo: number, hi: number, arc = 16): [number, number][] {
  const s = hi - lo
  const mid = (lo + hi) / 2
  if (shape === 'square') return [[lo, 0], [hi, 0], [hi, s], [lo, s]]
  if (shape === 'equilateral') return [[lo, 0], [hi, 0], [mid, (s * Math.sqrt(3)) / 2]]
  if (shape === 'rightleg') return [[lo, 0], [hi, 0], [lo, s]]
  if (shape === 'righthyp') return [[lo, 0], [hi, 0], [mid, s / 2]]
  const pts: [number, number][] = [[lo, 0], [hi, 0]]
  for (let i = 1; i < arc; i++) {
    const a = (Math.PI * i) / arc
    pts.push([mid + (s / 2) * Math.cos(a), (s / 2) * Math.sin(a)])
  }
  return pts
}

/* ------------------------------------------------------------------------ 2. solids of revolution */

export type RegionKey = 'lens' | 'root' | 'bowl'
export const REGION_KEYS: RegionKey[] = ['lens', 'root', 'bowl']
/** 'h' turns about a horizontal line y = c, 'v' about a vertical line x = c. */
export type AxisKind = 'h' | 'v'

export interface Edge {
  f: (t: number) => number
  /** TeX of the edge; a constant edge also gives its number */
  tex: string
  num?: number
}
export interface Strip {
  a: number
  b: number
  lo: Edge
  hi: Edge
}
export interface Region {
  /** the region read in x (bottom and top) and in y (left and right) */
  x: Strip
  y: Strip
  area: Frac
  xbar: Frac
  ybar: Frac
}

const constant = (q: number): Edge => ({ f: () => q, tex: String(q), num: q })

export const REGIONS: Record<RegionKey, Region> = {
  lens: {
    x: { a: 0, b: 1, lo: { f: (x) => x * x, tex: 'x^2' }, hi: { f: (x) => x, tex: 'x' } },
    y: { a: 0, b: 1, lo: { f: (y) => y, tex: 'y' }, hi: { f: root, tex: '\\sqrt y' } },
    area: frac(1, 6),
    xbar: frac(1, 2),
    ybar: frac(2, 5),
  },
  root: {
    x: { a: 0, b: 4, lo: constant(0), hi: { f: root, tex: '\\sqrt x' } },
    y: { a: 0, b: 2, lo: { f: (y) => y * y, tex: 'y^2' }, hi: constant(4) },
    area: frac(16, 3),
    xbar: frac(12, 5),
    ybar: frac(3, 4),
  },
  bowl: {
    x: { a: 0, b: 2, lo: { f: (x) => x * x, tex: 'x^2' }, hi: constant(4) },
    y: { a: 0, b: 4, lo: constant(0), hi: { f: root, tex: '\\sqrt y' } },
    area: frac(16, 3),
    xbar: frac(3, 4),
    ybar: frac(12, 5),
  },
}

/** The strip the washers are read from: a horizontal axis needs x, a vertical one y. */
export const stripFor = (r: Region, kind: AxisKind): Strip => (kind === 'h' ? r.x : r.y)

/** The smallest and largest coordinate of the region across the axis. */
export function across(r: Region, kind: AxisKind): [number, number] {
  const s = kind === 'h' ? r.y : r.x
  return [s.a, s.b]
}

/** The positions of the axis offered by the widget: half steps that do not cut through the region. */
export function axisChoices(r: Region, kind: AxisKind): number[] {
  const [lo, hi] = across(r, kind)
  return range(0, 10)
    .map((i) => -2 + i * 0.5)
    .concat(range(1, 6).map((i) => 3 + i * 0.5))
    .filter((c) => c <= lo || c >= hi)
}

/** Outer and inner radius of the washer at t, for an axis that does not cut the region. */
export function radii(r: Region, kind: AxisKind, c: number, t: number): { R: number; r: number } {
  const s = stripFor(r, kind)
  const p = Math.abs(s.lo.f(t) - c)
  const q = Math.abs(s.hi.f(t) - c)
  return { R: Math.max(p, q), r: Math.min(p, q) }
}

/** The distance from the axis to an edge as TeX: c − e when the axis is beyond the region, e + |c| when it is before it.
 *  Every region starts at 0, so an axis before the region has c ≤ 0 and one beyond it has c > 0. */
export function distanceTex(e: Edge, c: number, beyond: boolean): string {
  if (e.num !== undefined) return String(Math.abs(e.num - c))
  if (beyond) return `${c}-${e.tex}`
  return c === 0 ? e.tex : `${e.tex}+${-c}`
}

export function radiiTex(r: Region, kind: AxisKind, c: number): { R: string; r: string } {
  const s = stripFor(r, kind)
  const beyond = c >= across(r, kind)[1]
  const outer = beyond ? s.lo : s.hi
  const inner = beyond ? s.hi : s.lo
  return { R: distanceTex(outer, c, beyond), r: distanceTex(inner, c, beyond) }
}

/** Volume divided by pi. A region on one side of the axis sweeps 2·pi·(distance of its centroid)·area. */
export function spinOverPi(r: Region, kind: AxisKind, c: number): Frac {
  const m = kind === 'h' ? r.ybar : r.xbar
  const k = Math.round(c * 2)
  const dist = frac(Math.abs(2 * m.n - k * m.d), 2 * m.d)
  return frac(2 * r.area.n * dist.n, r.area.d * dist.d)
}

/* ------------------------------------------------------------------------ 3. famous solids */

export type ClassicKey = 'wedge' | 'cylinders' | 'torus' | 'twist'
export const CLASSIC_KEYS: ClassicKey[] = ['wedge', 'cylinders', 'torus', 'twist']

export interface ClassicParams {
  /** radius of the wedge and the crossed cylinders */
  r: number
  /** angle of the wedge in degrees */
  angle: number
  /** tube radius and center distance of the torus */
  a: number
  b: number
  /** side, height and number of turns of the twisted column */
  s: number
  h: number
  turns: number
}
export const CLASSIC_START: ClassicParams = { r: 3, angle: 45, a: 1, b: 3, s: 2, h: 6, turns: 1 }

const rad = (deg: number): number => (deg * Math.PI) / 180

export function classicRange(k: ClassicKey, p: ClassicParams): [number, number] {
  if (k === 'wedge') return [0, p.r]
  if (k === 'cylinders') return [-p.r, p.r]
  if (k === 'torus') return [-p.a, p.a]
  return [0, p.h]
}

export function classicArea(k: ClassicKey, p: ClassicParams, t: number): number {
  if (k === 'wedge') return 2 * t * Math.tan(rad(p.angle)) * root(p.r * p.r - t * t)
  if (k === 'cylinders') return 4 * (p.r * p.r - t * t)
  if (k === 'torus') return 4 * Math.PI * p.b * root(p.a * p.a - t * t)
  return p.s * p.s
}

/** The volume from the start of the solid up to t. */
export function classicUpTo(k: ClassicKey, p: ClassicParams, t: number): number {
  if (k === 'wedge') return (2 / 3) * Math.tan(rad(p.angle)) * (p.r ** 3 - root(p.r * p.r - t * t) ** 3)
  if (k === 'cylinders') return 4 * (p.r * p.r * (t + p.r) - (t ** 3 + p.r ** 3) / 3)
  if (k === 'torus') {
    const u = Math.max(-1, Math.min(1, t / p.a))
    return 4 * Math.PI * p.b * ((t * root(p.a * p.a - t * t)) / 2 + ((p.a * p.a) / 2) * Math.asin(u) + (Math.PI * p.a * p.a) / 4)
  }
  return p.s * p.s * t
}

export function classicVolume(k: ClassicKey, p: ClassicParams): number {
  if (k === 'wedge') return (2 / 3) * p.r ** 3 * Math.tan(rad(p.angle))
  if (k === 'cylinders') return (16 / 3) * p.r ** 3
  if (k === 'torus') return 2 * Math.PI * Math.PI * p.a * p.a * p.b
  return p.s * p.s * p.h
}

export function classicTex(k: ClassicKey, p: ClassicParams): string {
  if (k === 'wedge') return `\\tfrac23\\cdot ${p.r}^3\\cdot\\tan ${p.angle}^\\circ`
  if (k === 'cylinders') return `\\tfrac{16}{3}\\cdot ${p.r}^3`
  if (k === 'torus') return `2\\pi^2\\cdot ${p.a}^2\\cdot ${p.b}`
  return `${p.s}^2\\cdot ${p.h}`
}

/** The corners of the twisted column's square at height t, turned about one of its corners. */
export function twistSquare(p: ClassicParams, t: number): [number, number][] {
  const a = 2 * Math.PI * p.turns * (t / p.h)
  const c = Math.cos(a)
  const s = Math.sin(a)
  const q: [number, number][] = [[0, 0], [p.s, 0], [p.s, p.s], [0, p.s]]
  return q.map(([x, y]) => [x * c - y * s, x * s + y * c])
}
