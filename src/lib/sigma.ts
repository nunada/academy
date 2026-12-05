/** Sigma notation, the standard sums and their limits: the engine of the widgets of the article "Sigma Notation and
 *  Limits of Finite Sums". Checked by tools/check-sigma.mjs. */

export const range = (m: number, n: number): number[] => (n < m ? [] : Array.from({ length: n - m + 1 }, (_, i) => m + i))
export const total = (xs: number[]): number => xs.reduce((s, x) => s + x, 0)

const gcd = (a: number, b: number): number => {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}
/** A fraction in lowest terms with a positive denominator. */
export function fraction(p: number, q: number): [number, number] {
  const g = gcd(p, q) * (q < 0 ? -1 : 1)
  return [p / g, q / g]
}

/* ------------------------------------------------------------------ writing a sum out */

export type TermKey = 'k' | 'line' | 'square' | 'alternate' | 'double' | 'unit'

export interface Term {
  key: TermKey
  /** The general term as TeX, with the index k. */
  tex: string
  value: (k: number) => number
}

export const TERMS: Record<TermKey, Term> = {
  k: { key: 'k', tex: 'k', value: (k) => k },
  line: { key: 'line', tex: '3k+1', value: (k) => 3 * k + 1 },
  square: { key: 'square', tex: 'k^2', value: (k) => k * k },
  alternate: { key: 'alternate', tex: '(-1)^{k+1}k', value: (k) => (k % 2 ? k : -k) },
  double: { key: 'double', tex: '2^k', value: (k) => 2 ** k },
  unit: { key: 'unit', tex: '\\dfrac{1}{k(k+1)}', value: (k) => 1 / (k * (k + 1)) },
}
export const TERM_KEYS = Object.keys(TERMS) as TermKey[]

/** One term as TeX: an integer, or 1/(k(k+1)) as a fraction. */
export const termTex = (key: TermKey, k: number): string => (key === 'unit' ? `\\tfrac{1}{${k * (k + 1)}}` : String(TERMS[key].value(k)))

export const sumOf = (key: TermKey, m: number, n: number): number => total(range(m, n).map(TERMS[key].value))

/** The value as TeX, exact: the fractions 1/(k(k+1)) from m ≥ 1 add to 1/m − 1/(n+1). */
export function sumTex(key: TermKey, m: number, n: number): string {
  if (n < m) return '0'
  if (key !== 'unit') return String(sumOf(key, m, n))
  const [p, q] = fraction(n + 1 - m, m * (n + 1))
  return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`
}

/* ------------------------------------------------------------------ the rules */

export interface RuleRow {
  key: 'sum' | 'difference' | 'multiple' | 'constant' | 'product' | 'square'
  left: number
  right: number
  /** True for the four real rules; false for the two tempting ones. */
  valid: boolean
}

/** Both sides of each rule, and of two things that are not rules, for two lists of the same length and a number c. */
export function ruleRows(a: number[], b: number[], c: number): RuleRow[] {
  const A = total(a)
  const B = total(b)
  return [
    { key: 'sum', left: total(a.map((x, i) => x + b[i])), right: A + B, valid: true },
    { key: 'difference', left: total(a.map((x, i) => x - b[i])), right: A - B, valid: true },
    { key: 'multiple', left: total(a.map((x) => c * x)), right: c * A, valid: true },
    { key: 'constant', left: total(a.map(() => c)), right: a.length * c, valid: true },
    { key: 'product', left: total(a.map((x, i) => x * b[i])), right: A * B, valid: false },
    { key: 'square', left: total(a.map((x) => x * x)), right: A * A, valid: false },
  ]
}

/* ------------------------------------------------------------------ the standard sums */

export type Power = 1 | 2 | 3
export const POWERS: Power[] = [1, 2, 3]

/** 1^p + 2^p + … + n^p by the closed formula. */
export function powerSum(p: Power, n: number): number {
  if (p === 1) return (n * (n + 1)) / 2
  if (p === 2) return (n * (n + 1) * (2 * n + 1)) / 6
  return ((n * (n + 1)) / 2) ** 2
}

/** m^p + … + n^p as the difference of two sums that start at 1. */
export const powerRange = (p: Power, m: number, n: number): number => powerSum(p, n) - powerSum(p, m - 1)

/** c2·Σk² + c1·Σk + c0·n, the value of Σ (c2 k² + c1 k + c0) for k from 1 to n. */
export const polynomialSum = (c2: number, c1: number, c0: number, n: number): number => c2 * powerSum(2, n) + c1 * powerSum(1, n) + c0 * n

/** The k-th L-shaped strip of Nicomachus' square: it lies between the squares of side T(k−1) and T(k). */
export function gnomon(k: number): { inner: number; outer: number; area: number } {
  const inner = powerSum(1, k - 1)
  const outer = powerSum(1, k)
  return { inner, outer, area: outer * outer - inner * inner }
}

/* ------------------------------------------------------------------ limits of sums with equal widths */

export type LimitKey = 'parabola' | 'line' | 'square' | 'cube' | 'dip'
export type PointRule = 'left' | 'right' | 'mid'

export interface LimitCase {
  key: LimitKey
  tex: string
  a: number
  b: number
  span: string
  f: (x: number) => number
  /** The limit of the sums, and as TeX. */
  limit: number
  limitTex: string
  /** The right-end sum in closed form, as TeX in n. */
  rightTex: string
  right: (n: number) => number
  mid: (n: number) => number
}

const both = (n: number) => (1 + 1 / n) * (2 + 1 / n)

export const LIMITS: Record<LimitKey, LimitCase> = {
  parabola: { key: 'parabola', tex: '9-x^2', a: 0, b: 3, span: '[0,3]', f: (x) => 9 - x * x, limit: 18, limitTex: '18', rightTex: '27-\\tfrac92\\left(1+\\tfrac1n\\right)\\left(2+\\tfrac1n\\right)', right: (n) => 27 - 4.5 * both(n), mid: (n) => 18 + 9 / (4 * n * n) },
  line: { key: 'line', tex: 'x', a: 0, b: 2, span: '[0,2]', f: (x) => x, limit: 2, limitTex: '2', rightTex: '2\\left(1+\\tfrac1n\\right)', right: (n) => 2 * (1 + 1 / n), mid: () => 2 },
  square: { key: 'square', tex: 'x^2', a: 0, b: 3, span: '[0,3]', f: (x) => x * x, limit: 9, limitTex: '9', rightTex: '\\tfrac92\\left(1+\\tfrac1n\\right)\\left(2+\\tfrac1n\\right)', right: (n) => 4.5 * both(n), mid: (n) => 9 - 9 / (4 * n * n) },
  cube: { key: 'cube', tex: 'x^3', a: 0, b: 2, span: '[0,2]', f: (x) => x * x * x, limit: 4, limitTex: '4', rightTex: '4\\left(1+\\tfrac1n\\right)^2', right: (n) => 4 * (1 + 1 / n) ** 2, mid: (n) => 4 - 2 / (n * n) },
  dip: { key: 'dip', tex: 'x^2-4', a: 0, b: 3, span: '[0,3]', f: (x) => x * x - 4, limit: -3, limitTex: '-3', rightTex: '\\tfrac92\\left(1+\\tfrac1n\\right)\\left(2+\\tfrac1n\\right)-12', right: (n) => 4.5 * both(n) - 12, mid: (n) => -3 - 9 / (4 * n * n) },
}
export const LIMIT_KEYS = Object.keys(LIMITS) as LimitKey[]

/** The sum with n equal pieces, from the closed forms: no loop, so n may be a million or more. */
export function equalSum(c: LimitCase, n: number, rule: PointRule): number {
  if (rule === 'mid') return c.mid(n)
  const right = c.right(n)
  return rule === 'right' ? right : right + ((c.f(c.a) - c.f(c.b)) * (c.b - c.a)) / n
}

/** The smallest n up to `max` from which the sum stays within tol of the limit; the distance never grows with n here. */
export function termsFor(c: LimitCase, rule: PointRule, tol: number, max = 100_000_000): number | null {
  const fits = (n: number) => Math.abs(equalSum(c, n, rule) - c.limit) <= tol * (1 + 1e-6)
  if (!fits(max)) return null
  let lo = 1
  let hi = max
  while (lo < hi) {
    const m = Math.floor((lo + hi) / 2)
    if (fits(m)) hi = m
    else lo = m + 1
  }
  return lo
}

/* ------------------------------------------------------------------ Riemann sums on any partition */

export type FuncKey = 'dip' | 'root' | 'line'
export interface Func {
  key: FuncKey
  tex: string
  a: number
  b: number
  f: (x: number) => number
  /** The integral: what the sums approach when the widest piece shrinks to zero. */
  limit: number
  limitTex: string
  lo: number
  hi: number
}
export const FUNCS: Record<FuncKey, Func> = {
  dip: { key: 'dip', tex: 'x^2-4', a: 0, b: 3, f: (x) => x * x - 4, limit: -3, limitTex: '-3', lo: -4.4, hi: 5.4 },
  root: { key: 'root', tex: '\\sqrt{x}', a: 0, b: 1, f: (x) => Math.sqrt(Math.max(0, x)), limit: 2 / 3, limitTex: '\\tfrac23', lo: 0, hi: 1.12 },
  line: { key: 'line', tex: 'x', a: 0, b: 1, f: (x) => x, limit: 1 / 2, limitTex: '\\tfrac12', lo: 0, hi: 1.12 },
}
export const FUNC_KEYS = Object.keys(FUNCS) as FuncKey[]

export type PartitionKey = 'equal' | 'squares' | 'stuck' | 'random'
export type SampleRule = PointRule | 'random'

/** A small repeatable random generator (mulberry32). */
export function random(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** The points a = x0 < x1 < … = b.
 *  equal: n pieces of one width. squares: the points (k/n)² of the way, narrow at the start. stuck: the first half is
 *  one piece that is never cut, the second half has n pieces. random: n − 1 random cuts. */
export function partition(key: PartitionKey, a: number, b: number, n: number, seed = 1): number[] {
  const L = b - a
  if (key === 'equal') return range(0, n).map((k) => (k === n ? b : a + (L * k) / n))
  if (key === 'squares') return range(0, n).map((k) => (k === n ? b : a + L * (k / n) ** 2))
  if (key === 'stuck') return [a, ...range(0, n).map((k) => (k === n ? b : a + L / 2 + (L / 2) * (k / n)))]
  const r = random(seed)
  // each cut moves at most 0.45 of a piece away from its even place, so the order is kept
  return [a, ...range(1, n - 1).map((k) => a + (L * (k + 0.9 * (r() - 0.5))) / n), b]
}

export const widths = (P: number[]): number[] => P.slice(1).map((x, i) => x - P[i])
/** The width of the widest piece. */
export const norm = (P: number[]): number => Math.max(...widths(P))

export interface Piece {
  x0: number
  x1: number
  c: number
  h: number
}

export function pieces(f: (x: number) => number, P: number[], rule: SampleRule, seed = 1): Piece[] {
  const r = random(seed + 977)
  return P.slice(1).map((x1, i) => {
    const x0 = P[i]
    const t = rule === 'left' ? 0 : rule === 'right' ? 1 : rule === 'mid' ? 0.5 : r()
    const c = t === 1 ? x1 : x0 + t * (x1 - x0)
    return { x0, x1, c, h: f(c) }
  })
}

export const riemann = (list: Piece[]): number => total(list.map((p) => p.h * (p.x1 - p.x0)))

/** The right-end sum of √x on the partition (k/n)²: (n+1)(4n−1)/(6n²). */
export const rootSquares = (n: number): number => ((n + 1) * (4 * n - 1)) / (6 * n * n)
/** The right-end sum of x on [0,1] when the first half is never cut: 5/8 + 1/(8n). */
export const stuckLine = (n: number): number => 0.625 + 0.125 / n
