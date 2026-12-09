/** Areas between curves: the engine of the widgets of the article "Area Between Curves". Checked by
 *  tools/check-areabetween.mjs. Every closed form is written down by hand; the checker compares each of them with Simpson
 *  sums and numerical derivatives, and evaluates every TeX string of this file with a small evaluator of its own. */

/** The whole numbers from m to n, inclusive. */
export function range(m: number, n: number): number[] {
  return Array.from({ length: Math.max(0, n - m + 1) }, (_, i) => m + i)
}

/* ------------------------------------------------------------------ 1. slicing a region into thin strips */

export type SliceKey = 'lens' | 'root' | 'archimedes' | 'exp'

/** A region between a top curve and a bottom curve over [a, b]. */
export interface SliceCase {
  key: SliceKey
  topTex: string
  bottomTex: string
  top: (x: number) => number
  bottom: (x: number) => number
  a: number
  b: number
  aTex: string
  bTex: string
  /** The exact area, and the same as TeX. */
  value: number
  valueTex: string
}

export const SLICE_KEYS: SliceKey[] = ['lens', 'root', 'archimedes', 'exp']

export const SLICE: Record<SliceKey, SliceCase> = {
  lens: { key: 'lens', topTex: 'x', bottomTex: 'x^2', top: (x) => x, bottom: (x) => x * x, a: 0, b: 1, aTex: '0', bTex: '1', value: 1 / 6, valueTex: '\\tfrac16' },
  root: { key: 'root', topTex: '\\sqrt x', bottomTex: 'x^2', top: Math.sqrt, bottom: (x) => x * x, a: 0, b: 1, aTex: '0', bTex: '1', value: 1 / 3, valueTex: '\\tfrac13' },
  archimedes: { key: 'archimedes', topTex: 'x+2', bottomTex: 'x^2', top: (x) => x + 2, bottom: (x) => x * x, a: -1, b: 2, aTex: '-1', bTex: '2', value: 4.5, valueTex: '\\tfrac92' },
  exp: { key: 'exp', topTex: 'e^x', bottomTex: '1+x', top: Math.exp, bottom: (x) => 1 + x, a: 0, b: 1, aTex: '0', bTex: '1', value: Math.E - 2.5, valueTex: 'e-\\tfrac52' },
}

/** The most strips the slider offers. */
export const SLICE_MAX = 40

/** The middle of strip i (1 … n) when [a, b] is cut into n equal strips. */
export const stripMid = (c: SliceCase, n: number, i: number): number => c.a + ((c.b - c.a) * (i - 0.5)) / n

/** The sum of the strips (top − bottom at the middle) · width. */
export function stripSum(c: SliceCase, n: number): number {
  const w = (c.b - c.a) / n
  let s = 0
  for (let i = 1; i <= n; i++) {
    const m = stripMid(c, n, i)
    s += (c.top(m) - c.bottom(m)) * w
  }
  return s
}

/** The triangle that Archimedes inscribed in the segment between the parabola y = x² and the chord y = x + 2: its vertices
 *  are the two ends of the chord and the point of the parabola where the tangent is parallel to the chord (x = ½). */
export const ARCH = {
  vertices: [
    [-1, 1],
    [2, 4],
    [0.5, 0.25],
  ] as [number, number][],
  /** Its area, 27/8, and the segment is 4/3 of it. */
  triangle: 27 / 8,
}

/* ------------------------------------------------------------------ 2. curves that cross */

export type CrossKey = 'cubic' | 'sincos' | 'quad'

export interface CrossCase {
  key: CrossKey
  fTex: string
  gTex: string
  f: (x: number) => number
  g: (x: number) => number
  /** An antiderivative of f − g. */
  D: (x: number) => number
  a: number
  b: number
  aTex: string
  bTex: string
  /** Where the curves cross inside (a, b), in increasing order. */
  roots: number[]
  rootsTex: string[]
  /** The total area between the curves over [a, b], and the signed integral of f − g. */
  total: number
  totalTex: string
  signed: number
  signedTex: string
}

export const CROSS_KEYS: CrossKey[] = ['cubic', 'sincos', 'quad']

export const CROSS: Record<CrossKey, CrossCase> = {
  cubic: {
    key: 'cubic',
    fTex: 'x^3',
    gTex: 'x',
    f: (x) => x ** 3,
    g: (x) => x,
    D: (x) => x ** 4 / 4 - (x * x) / 2,
    a: -1.5,
    b: 1.5,
    aTex: '-\\tfrac32',
    bTex: '\\tfrac32',
    roots: [-1, 0, 1],
    rootsTex: ['-1', '0', '1'],
    total: 41 / 32,
    totalTex: '\\tfrac{41}{32}',
    signed: 0,
    signedTex: '0',
  },
  sincos: {
    key: 'sincos',
    fTex: '\\sin x',
    gTex: '\\cos x',
    f: Math.sin,
    g: Math.cos,
    D: (x) => -Math.cos(x) - Math.sin(x),
    a: 0,
    b: 2 * Math.PI,
    aTex: '0',
    bTex: '2\\pi',
    roots: [Math.PI / 4, (5 * Math.PI) / 4],
    rootsTex: ['\\tfrac\\pi4', '\\tfrac{5\\pi}4'],
    total: 4 * Math.SQRT2,
    totalTex: '4\\sqrt2',
    signed: 0,
    signedTex: '0',
  },
  quad: {
    key: 'quad',
    fTex: 'x^2',
    gTex: 'x+2',
    f: (x) => x * x,
    g: (x) => x + 2,
    D: (x) => x ** 3 / 3 - (x * x) / 2 - 2 * x,
    a: -2,
    b: 3,
    aTex: '-2',
    bTex: '3',
    roots: [-1, 2],
    rootsTex: ['-1', '2'],
    total: 49 / 6,
    totalTex: '\\tfrac{49}6',
    signed: -5 / 6,
    signedTex: '-\\tfrac56',
  },
}

/** The number of steps of the slider that moves the right end. */
export const CROSS_STEPS = 40

/** The right end at step k (0 … CROSS_STEPS). */
export const crossX = (c: CrossCase, k: number): number => c.a + ((c.b - c.a) * k) / CROSS_STEPS

/** The signed integral of f − g from a to x. */
export const signedTo = (c: CrossCase, x: number): number => c.D(x) - c.D(c.a)

/** The area between the curves from a to x: each stretch between two crossings counted by its absolute value. */
export function totalTo(c: CrossCase, x: number): number {
  const ends = [c.a, ...c.roots.filter((r) => r > c.a && r < x), x]
  let s = 0
  for (let i = 0; i + 1 < ends.length; i++) s += Math.abs(c.D(ends[i + 1]) - c.D(ends[i]))
  return s
}

/* ------------------------------------------------------------------ 3. slicing the other way */

export type XYKey = 'parline' | 'twoparab' | 'logs'

/** One stretch over which a region is a single band between two formulas. */
export interface Piece {
  lo: number
  hi: number
  loTex: string
  hiTex: string
  /** The formula that bounds the band on the high side (top in x, right in y) and on the low side (bottom, left). */
  highTex: string
  lowTex: string
  high: (t: number) => number
  low: (t: number) => number
}

export interface XYCase {
  key: XYKey
  /** Pieces for strips standing on the x axis (dx) and for strips lying along the y axis (dy). */
  dx: Piece[]
  dy: Piece[]
  value: number
  valueTex: string
}

export const XY_KEYS: XYKey[] = ['parline', 'twoparab', 'logs']

const piece = (lo: number, hi: number, loTex: string, hiTex: string, high: (t: number) => number, highTex: string, low: (t: number) => number, lowTex: string): Piece => ({ lo, hi, loTex, hiTex, high, highTex, low, lowTex })

export const XY: Record<XYKey, XYCase> = {
  parline: {
    key: 'parline',
    dx: [piece(0, 1, '0', '1', Math.sqrt, '\\sqrt x', (x) => -Math.sqrt(x), '-\\sqrt x'), piece(1, 4, '1', '4', Math.sqrt, '\\sqrt x', (x) => x - 2, 'x-2')],
    dy: [piece(-1, 2, '-1', '2', (y) => y + 2, 'y+2', (y) => y * y, 'y^2')],
    value: 4.5,
    valueTex: '\\tfrac92',
  },
  twoparab: {
    key: 'twoparab',
    dx: [piece(0, 1, '0', '1', Math.sqrt, '\\sqrt x', (x) => -Math.sqrt(x), '-\\sqrt x'), piece(1, 2, '1', '2', (x) => Math.sqrt(2 - x), '\\sqrt{2-x}', (x) => -Math.sqrt(2 - x), '-\\sqrt{2-x}')],
    dy: [piece(-1, 1, '-1', '1', (y) => 2 - y * y, '2-y^2', (y) => y * y, 'y^2')],
    value: 8 / 3,
    valueTex: '\\tfrac83',
  },
  logs: {
    key: 'logs',
    dx: [piece(0, 1, '0', '1', () => 1, '1', () => 0, '0'), piece(1, Math.E, '1', 'e', () => 1, '1', Math.log, '\\ln x')],
    dy: [piece(0, 1, '0', '1', Math.exp, 'e^y', () => 0, '0')],
    value: Math.E - 1,
    valueTex: 'e-1',
  },
}

/** The number of steps of the slider that moves the strip. */
export const XY_STEPS = 40

export type Dir = 'dx' | 'dy'

/** The pieces for a direction. */
export const piecesOf = (c: XYCase, dir: Dir): Piece[] => (dir === 'dx' ? c.dx : c.dy)

/** The place of the strip at step k, over the whole stretch of the direction. */
export function stripPos(c: XYCase, dir: Dir, k: number): number {
  const ps = piecesOf(c, dir)
  const lo = ps[0].lo
  const hi = ps[ps.length - 1].hi
  return lo + ((hi - lo) * k) / XY_STEPS
}

/** The index of the piece that holds position t (the last one that has started, so a seam belongs to the later piece). */
export function pieceAt(c: XYCase, dir: Dir, t: number): number {
  const ps = piecesOf(c, dir)
  let idx = 0
  for (let i = 0; i < ps.length; i++) if (t >= ps[i].lo - 1e-12) idx = i
  return idx
}

/** The length of the strip at t. */
export function stripLength(c: XYCase, dir: Dir, t: number): number {
  const p = piecesOf(c, dir)[pieceAt(c, dir, t)]
  return p.high(t) - p.low(t)
}

/* ------------------------------------------------------------------ 4. symmetry */

export type SymKey = 'sq' | 'cos' | 'cube' | 'sin' | 'gauss' | 'mix' | 'exp'

export interface SymCase {
  key: SymKey
  fTex: string
  kind: 'even' | 'odd' | 'neither'
  f: (x: number) => number
  /** An antiderivative of f. */
  F: (x: number) => number
  /** The even part of f, (f(x) + f(−x)) / 2, and its antiderivative that is 0 at 0. */
  even: (x: number) => number
  evenTex: string
  E: (x: number) => number
}

export const SYM_KEYS: SymKey[] = ['sq', 'cos', 'cube', 'sin', 'gauss', 'mix', 'exp']

export const SYM: Record<SymKey, SymCase> = {
  sq: { key: 'sq', fTex: 'x^2', kind: 'even', f: (x) => x * x, F: (x) => x ** 3 / 3, even: (x) => x * x, evenTex: 'x^2', E: (x) => x ** 3 / 3 },
  cos: { key: 'cos', fTex: '\\cos x', kind: 'even', f: Math.cos, F: Math.sin, even: Math.cos, evenTex: '\\cos x', E: Math.sin },
  cube: { key: 'cube', fTex: 'x^3', kind: 'odd', f: (x) => x ** 3, F: (x) => x ** 4 / 4, even: () => 0, evenTex: '0', E: () => 0 },
  sin: { key: 'sin', fTex: '\\sin x', kind: 'odd', f: Math.sin, F: (x) => -Math.cos(x), even: () => 0, evenTex: '0', E: () => 0 },
  gauss: { key: 'gauss', fTex: 'x\\,e^{-x^2}', kind: 'odd', f: (x) => x * Math.exp(-x * x), F: (x) => -Math.exp(-x * x) / 2, even: () => 0, evenTex: '0', E: () => 0 },
  mix: { key: 'mix', fTex: 'x^2+x', kind: 'neither', f: (x) => x * x + x, F: (x) => x ** 3 / 3 + (x * x) / 2, even: (x) => x * x, evenTex: 'x^2', E: (x) => x ** 3 / 3 },
  exp: { key: 'exp', fTex: 'e^x', kind: 'neither', f: Math.exp, F: Math.exp, even: (x) => (Math.exp(x) + Math.exp(-x)) / 2, evenTex: '\\dfrac{e^x+e^{-x}}2', E: (x) => (Math.exp(x) - Math.exp(-x)) / 2 },
}

/** The largest a the slider offers, in tenths. */
export const SYM_MAX = 20

/** a at step k (1 … SYM_MAX). */
export const symA = (k: number): number => k / 10

/** The integral of f from −a to 0 and from 0 to a. */
export const leftHalf = (c: SymCase, a: number): number => c.F(0) - c.F(-a)
export const rightHalf = (c: SymCase, a: number): number => c.F(a) - c.F(0)
/** The integral of f from −a to a. */
export const whole = (c: SymCase, a: number): number => c.F(a) - c.F(-a)
/** What symmetry predicts: twice the right half of the even part. */
export const predicted = (c: SymCase, a: number): number => 2 * c.E(a)
