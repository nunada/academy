/** The definite integral: the engine of the widgets of the article "The Definite Integral". Checked by
 *  tools/check-defint.mjs. Exact values are written down from the area formulas and antiderivatives; the checker
 *  compares each of them with numerical sums. */

import { fraction, norm, partition, pieces, range, riemann, type SampleRule } from './sigma'

/* ------------------------------------------------------------------ 1. the tolerance and the norm */

export type EpsKey = 'square' | 'line' | 'root'

export interface EpsCase {
  key: EpsKey
  tex: string
  a: number
  b: number
  f: (x: number) => number
  /** The integral, and as TeX. */
  J: number
  JTex: string
  /** f(b) − f(a) for these increasing functions: every Riemann sum is within rise · norm of the integral. */
  rise: number
}

export const EPS: Record<EpsKey, EpsCase> = {
  square: { key: 'square', tex: 'x^2', a: 0, b: 2, f: (x) => x * x, J: 8 / 3, JTex: '\\tfrac83', rise: 4 },
  line: { key: 'line', tex: 'x', a: 0, b: 3, f: (x) => x, J: 9 / 2, JTex: '\\tfrac92', rise: 3 },
  root: { key: 'root', tex: '\\sqrt{x}', a: 0, b: 1, f: (x) => Math.sqrt(Math.max(0, x)), J: 2 / 3, JTex: '\\tfrac23', rise: 1 },
}
export const EPS_KEYS = Object.keys(EPS) as EpsKey[]
export const EPSILONS = [0.5, 0.2, 0.1, 0.05, 0.01]

/** A δ that works: partitions with a norm below it give sums within ε of the integral. */
export const deltaFor = (c: EpsCase, eps: number): number => eps / c.rise

/** How many random pieces keep the norm below factor · δ (a random partition has a norm of at most 1.9 (b−a)/n). */
export const trialPieces = (c: EpsCase, eps: number, factor: number): number => Math.floor((1.9 * (c.b - c.a)) / (factor * deltaFor(c, eps))) + 1

export interface Trial {
  norm: number
  sum: number
}

export function trials(c: EpsCase, eps: number, factor: number, rule: SampleRule, count: number, seed = 1): Trial[] {
  const n = trialPieces(c, eps, factor)
  return range(0, count - 1).map((i) => {
    const s = seed * 1000 + i
    const P = partition('random', c.a, c.b, n, s)
    return { norm: norm(P), sum: riemann(pieces(c.f, P, rule, s)) }
  })
}

/* ------------------------------------------------------------------ 2. integrable or not */

export type JumpKey = 'square' | 'step' | 'dirichlet'
export const JUMP_KEYS: JumpKey[] = ['square', 'step', 'dirichlet']
export const JUMP_SPAN: Record<JumpKey, [number, number]> = { square: [0, 2], step: [0, 2], dirichlet: [0, 1] }
/** The integral, or null where there is none. */
export const JUMP_VALUE: Record<JumpKey, number | null> = { square: 8 / 3, step: 4, dirichlet: null }

export interface Cell {
  x0: number
  x1: number
  min: number
  max: number
}

/** The smallest and largest value on each of n equal pieces (the pieces include both ends).
 *  square: x². step: 1 before x = 1 and 3 from there on. dirichlet: 1 at rational x, 0 at irrational x. */
export function cells(key: JumpKey, n: number): Cell[] {
  const [a, b] = JUMP_SPAN[key]
  return range(0, n - 1).map((k) => {
    const x0 = a + ((b - a) * k) / n
    const x1 = k === n - 1 ? b : a + ((b - a) * (k + 1)) / n
    if (key === 'square') return { x0, x1, min: x0 * x0, max: x1 * x1 }
    // whole numbers decide the side of the jump, so that a piece ending at 1 is never misjudged
    if (key === 'step') return { x0, x1, min: 2 * k < n ? 1 : 3, max: 2 * (k + 1) >= n ? 3 : 1 }
    return { x0, x1, min: 0, max: 1 }
  })
}

export function darboux(key: JumpKey, n: number): { lower: number; upper: number; gap: number } {
  const list = cells(key, n)
  const lower = list.reduce((s, c) => s + c.min * (c.x1 - c.x0), 0)
  const upper = list.reduce((s, c) => s + c.max * (c.x1 - c.x0), 0)
  return { lower, upper, gap: upper - lower }
}

/* ------------------------------------------------------------------ 3. signed area */

export type SignedKey = 'line' | 'dip' | 'sine'

export interface SignedCase {
  key: SignedKey
  tex: string
  f: (x: number) => number
  F: (x: number) => number
  zeros: number[]
  /** The places a limit of integration can take, and as TeX. */
  marks: number[]
  markTex: string[]
  /** The limits shown first, as places in marks. */
  start: [number, number]
  lo: number
  hi: number
}

const halves = (from: number, to: number) => range(from * 2, to * 2).map((k) => k / 2)
const piMark = (k: number): string => {
  if (k === 0) return '0'
  const [p, q] = fraction(k, 6)
  const top = p === 1 ? '\\pi' : `${p}\\pi`
  return q === 1 ? top : `\\tfrac{${top}}{${q}}`
}

export const SIGNED: Record<SignedKey, SignedCase> = {
  line: { key: 'line', tex: 'x-1', f: (x) => x - 1, F: (x) => (x * x) / 2 - x, zeros: [1], marks: halves(0, 4), markTex: halves(0, 4).map(String), start: [0, 6], lo: -1.4, hi: 3.4 },
  dip: { key: 'dip', tex: 'x^2-4', f: (x) => x * x - 4, F: (x) => (x * x * x) / 3 - 4 * x, zeros: [-2, 2], marks: halves(-3, 3), markTex: halves(-3, 3).map(String), start: [6, 12], lo: -4.6, hi: 5.6 },
  sine: { key: 'sine', tex: '\\sin x', f: Math.sin, F: (x) => -Math.cos(x), zeros: [0, Math.PI, 2 * Math.PI], marks: range(0, 12).map((k) => (k * Math.PI) / 6), markTex: range(0, 12).map(piMark), start: [0, 12], lo: -1.3, hi: 1.3 },
}
export const SIGNED_KEYS = Object.keys(SIGNED) as SignedKey[]

export interface Signed {
  /** The integral from a to b: negative parts subtract, and swapping the limits changes the sign. */
  integral: number
  /** The areas between the graph and the axis above and below it, between the two limits. */
  above: number
  below: number
  total: number
}

export function signedArea(c: SignedCase, a: number, b: number): Signed {
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const cuts = [lo, ...c.zeros.filter((z) => z > lo && z < hi), hi]
  let above = 0
  let below = 0
  for (let i = 1; i < cuts.length; i++) {
    const v = c.F(cuts[i]) - c.F(cuts[i - 1])
    if (v > 0) above += v
    else below -= v
  }
  return { integral: c.F(b) - c.F(a), above, below, total: above + below }
}

/* ------------------------------------------------------------------ 4. integrals from geometry */

export type GeoKey = 'trapezoid' | 'vee' | 'semicircle' | 'quarter' | 'below' | 'odd'
export type Shape = 'rectangle' | 'triangle' | 'halfdisk' | 'quarterdisk' | 'curved'

export interface Region {
  shape: Shape
  x0: number
  x1: number
  top: (x: number) => number
  bottom: (x: number) => number
  /** +1 for a region above the axis, −1 for one below it. */
  sign: 1 | -1
  area: number
  areaTex: string
}

export interface GeoCase {
  key: GeoKey
  tex: string
  a: number
  b: number
  f: (x: number) => number
  regions: Region[]
  value: number
  valueTex: string
}

const zero = () => 0
const disk = (r: number) => (x: number) => Math.sqrt(Math.max(0, r * r - x * x))

export const GEO: Record<GeoKey, GeoCase> = {
  trapezoid: {
    key: 'trapezoid', tex: '2x+1', a: 1, b: 3, f: (x) => 2 * x + 1, value: 10, valueTex: '10',
    regions: [
      { shape: 'rectangle', x0: 1, x1: 3, bottom: zero, top: () => 3, sign: 1, area: 6, areaTex: '6' },
      { shape: 'triangle', x0: 1, x1: 3, bottom: () => 3, top: (x) => 2 * x + 1, sign: 1, area: 4, areaTex: '4' },
    ],
  },
  vee: {
    key: 'vee', tex: '\\left|x-1\\right|', a: 0, b: 4, f: (x) => Math.abs(x - 1), value: 5, valueTex: '5',
    regions: [
      { shape: 'triangle', x0: 0, x1: 1, bottom: zero, top: (x) => 1 - x, sign: 1, area: 0.5, areaTex: '\\tfrac12' },
      { shape: 'triangle', x0: 1, x1: 4, bottom: zero, top: (x) => x - 1, sign: 1, area: 4.5, areaTex: '\\tfrac92' },
    ],
  },
  semicircle: {
    key: 'semicircle', tex: '\\sqrt{4-x^2}', a: -2, b: 2, f: disk(2), value: 2 * Math.PI, valueTex: '2\\pi',
    regions: [{ shape: 'halfdisk', x0: -2, x1: 2, bottom: zero, top: disk(2), sign: 1, area: 2 * Math.PI, areaTex: '2\\pi' }],
  },
  quarter: {
    key: 'quarter', tex: '1+\\sqrt{1-x^2}', a: 0, b: 1, f: (x) => 1 + disk(1)(x), value: 1 + Math.PI / 4, valueTex: '1+\\tfrac{\\pi}{4}',
    regions: [
      { shape: 'rectangle', x0: 0, x1: 1, bottom: zero, top: () => 1, sign: 1, area: 1, areaTex: '1' },
      { shape: 'quarterdisk', x0: 0, x1: 1, bottom: () => 1, top: (x) => 1 + disk(1)(x), sign: 1, area: Math.PI / 4, areaTex: '\\tfrac{\\pi}{4}' },
    ],
  },
  below: {
    key: 'below', tex: 'x-2', a: 0, b: 3, f: (x) => x - 2, value: -1.5, valueTex: '-\\tfrac32',
    regions: [
      { shape: 'triangle', x0: 0, x1: 2, bottom: (x) => x - 2, top: zero, sign: -1, area: 2, areaTex: '2' },
      { shape: 'triangle', x0: 2, x1: 3, bottom: zero, top: (x) => x - 2, sign: 1, area: 0.5, areaTex: '\\tfrac12' },
    ],
  },
  odd: {
    key: 'odd', tex: 'x^3', a: -2, b: 2, f: (x) => x * x * x, value: 0, valueTex: '0',
    regions: [
      { shape: 'curved', x0: -2, x1: 0, bottom: (x) => x * x * x, top: zero, sign: -1, area: 4, areaTex: '4' },
      { shape: 'curved', x0: 0, x1: 2, bottom: zero, top: (x) => x * x * x, sign: 1, area: 4, areaTex: '4' },
    ],
  },
}
export const GEO_KEYS = Object.keys(GEO) as GeoKey[]

/* ------------------------------------------------------------------ 5. splitting the interval */

export const ADD = {
  tex: 'x^2-2x',
  f: (x: number) => x * x - 2 * x,
  F: (x: number) => (x * x * x) / 3 - x * x,
  /** a, c and b move in halves, so every integral here is a whole number of 24ths. */
  marks: halves(-1, 4),
}

export function addParts(a: number, c: number, b: number): { first: number; second: number; whole: number } {
  return { first: ADD.F(c) - ADD.F(a), second: ADD.F(b) - ADD.F(c), whole: ADD.F(b) - ADD.F(a) }
}

/** A value that is a whole number of 24ths, as a fraction in lowest terms. */
export function frac24(v: number): string {
  const [p, q] = fraction(Math.round(v * 24), 24)
  if (q === 1) return String(p)
  return `${p < 0 ? '-' : ''}\\tfrac{${Math.abs(p)}}{${q}}`
}

/* ------------------------------------------------------------------ 6. bounds without computing */

export type BoundKey = 'root' | 'bell' | 'sine'
export type BoundMode = 'constant' | 'better'

export interface BoundCase {
  key: BoundKey
  tex: string
  a: number
  b: number
  span: string
  f: (x: number) => number
  J: number
  min: number
  max: number
  minTex: string
  maxTex: string
  /** Two simpler functions with low ≤ f ≤ high on the interval, and their integrals. */
  low: (x: number) => number
  high: (x: number) => number
  lowTex: string
  highTex: string
  lowInt: number
  highInt: number
  lowIntTex: string
  highIntTex: string
}

export const BOUND: Record<BoundKey, BoundCase> = {
  root: {
    key: 'root', tex: '\\sqrt{1+x^3}', a: 0, b: 1, span: '[0,1]', f: (x) => Math.sqrt(1 + x * x * x), J: 1.1114479705325755,
    min: 1, max: Math.SQRT2, minTex: '1', maxTex: '\\sqrt2',
    low: () => 1, high: (x) => 1 + (x * x * x) / 2, lowTex: '1', highTex: '1+\\tfrac{x^3}{2}', lowInt: 1, highInt: 9 / 8, lowIntTex: '1', highIntTex: '\\tfrac98',
  },
  bell: {
    key: 'bell', tex: 'e^{-x^2}', a: 0, b: 1, span: '[0,1]', f: (x) => Math.exp(-x * x), J: 0.746824132812427,
    min: Math.exp(-1), max: 1, minTex: 'e^{-1}', maxTex: '1',
    low: (x) => 1 - x * x, high: (x) => 1 / (1 + x * x), lowTex: '1-x^2', highTex: '\\dfrac{1}{1+x^2}', lowInt: 2 / 3, highInt: Math.PI / 4, lowIntTex: '\\tfrac23', highIntTex: '\\tfrac{\\pi}{4}',
  },
  sine: {
    key: 'sine', tex: '\\sin x', a: 0, b: Math.PI / 2, span: '\\left[0,\\tfrac{\\pi}{2}\\right]', f: Math.sin, J: 1,
    min: 0, max: 1, minTex: '0', maxTex: '1',
    low: (x) => (2 * x) / Math.PI, high: (x) => x, lowTex: '\\dfrac{2x}{\\pi}', highTex: 'x', lowInt: Math.PI / 4, highInt: (Math.PI * Math.PI) / 8, lowIntTex: '\\tfrac{\\pi}{4}', highIntTex: '\\tfrac{\\pi^2}{8}',
  },
}
export const BOUND_KEYS = Object.keys(BOUND) as BoundKey[]

export function bounds(c: BoundCase, mode: BoundMode): { low: (x: number) => number; high: (x: number) => number; below: number; above: number } {
  if (mode === 'constant') return { low: () => c.min, high: () => c.max, below: c.min * (c.b - c.a), above: c.max * (c.b - c.a) }
  return { low: c.low, high: c.high, below: c.lowInt, above: c.highInt }
}
