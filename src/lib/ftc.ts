/** The Fundamental Theorem of Calculus: the engine of the widgets of the article "The Fundamental Theorem of
 *  Calculus". Checked by tools/check-ftc.mjs. Every antiderivative is written down by hand (or from a power series);
 *  the checker compares each of them with numerical sums and with numerical derivatives. */

/** The step of the sliders along the x axis. */
export const STEP = 0.05
const round2 = (x: number): number => Number(x.toFixed(2))

/** ∫_0^x e^(-t²) dt from its power series Σ (−1)^n x^(2n+1) / (n! (2n+1)); there is no elementary formula. */
export function gaussArea(x: number): number {
  let sum = 0
  let term = x
  for (let n = 0; n < 90; n++) {
    sum += term / (2 * n + 1)
    term *= (-x * x) / (n + 1)
  }
  return sum
}

/* ------------------------------------------------------------------ 1. the area-so-far function */

export type AccKey = 'cosine' | 'parabola' | 'jump' | 'gauss'

export interface AccCurve {
  key: AccKey
  f: (t: number) => number
  /** One antiderivative: the area from a to x is G(x) − G(a). */
  G: (t: number) => number
  lo: number
  hi: number
  /** Where f jumps, so that the area function has a corner (null if nowhere). */
  corner: number | null
}

export const ACC: Record<AccKey, AccCurve> = {
  cosine: { key: 'cosine', f: Math.cos, G: Math.sin, lo: 0, hi: 6.5, corner: null },
  parabola: { key: 'parabola', f: (t) => t * t - 4 * t + 3, G: (t) => (t * t * t) / 3 - 2 * t * t + 3 * t, lo: 0, hi: 4.5, corner: null },
  jump: { key: 'jump', f: (t) => (t < 2 ? 2.5 : 0.5), G: (t) => (t < 2 ? 2.5 * t : 5 + 0.5 * (t - 2)), lo: 0, hi: 4, corner: 2 },
  gauss: { key: 'gauss', f: (t) => Math.exp(-t * t), G: gaussArea, lo: 0, hi: 3, corner: null },
}
export const ACC_KEYS = Object.keys(ACC) as AccKey[]
/** The choices for the lower limit a. */
export const LOWERS = [0, 1, 2]

/** Number of slider steps across the curve. */
export const kMax = (c: AccCurve): number => Math.round((c.hi - c.lo) / STEP)
/** The x of slider step k. */
export const xAt = (c: AccCurve, k: number): number => round2(c.lo + k * STEP)

/** F(x) = ∫_a^x f(t) dt, negative to the left of a. */
export const accum = (c: AccCurve, a: number, x: number): number => c.G(x) - c.G(a)

/** The smallest and the largest value of f on [lo, hi]. */
export function valueRange(c: AccCurve): { min: number; max: number } {
  const ys = range(0, 400).map((i) => c.f(c.lo + ((c.hi - c.lo) * i) / 400))
  return { min: Math.min(...ys), max: Math.max(...ys) }
}
/** The smallest and the largest value of F on [lo, hi] for the lower limit a. */
export function accRange(c: AccCurve, a: number): { min: number; max: number } {
  const ys = range(0, 400).map((i) => accum(c, a, c.lo + ((c.hi - c.lo) * i) / 400))
  return { min: Math.min(...ys), max: Math.max(...ys) }
}

/* ------------------------------------------------------------------ 2. the difference quotient */

export const DIFF_KEYS: AccKey[] = ['parabola', 'cosine', 'gauss']
export const DIFF_HS = [1, 0.5, 0.25, 0.1, 0.01, 0.001]
/** The slider along x stops one unit before the end, so that x + h is always on the curve. */
export const diffMax = (c: AccCurve): number => Math.round((c.hi - 1 - c.lo) / STEP)

/** (F(x+h) − F(x)) / h, which is the average value of f on [x, x+h]. */
export const quotient = (c: AccCurve, x: number, h: number): number => (c.G(x + h) - c.G(x)) / h

/** The smallest and the largest value of f on [x, x+h], found on a fine grid. */
export function heights(c: AccCurve, x: number, h: number): { min: number; max: number } {
  const ys = range(0, 600).map((i) => c.f(x + (h * i) / 600))
  return { min: Math.min(...ys), max: Math.max(...ys) }
}

/* ------------------------------------------------------------------ 3. limits that depend on x */

export type ChainKey = 'sine' | 'poly' | 'cosine' | 'recip' | 'gauss'

export interface ChainCase {
  key: ChainKey
  /** The whole integral as TeX. */
  tex: string
  /** The integrand g, one antiderivative G of it, and g with an argument as TeX (# stands for the argument). */
  g: (t: number) => number
  G: (t: number) => number
  gTex: string
  /** The upper limit u(x), its derivative, and both as TeX. */
  u: (x: number) => number
  du: (x: number) => number
  uTex: string
  duTex: string
  /** The lower limit v(x), its derivative, and both as TeX. */
  v: (x: number) => number
  dv: (x: number) => number
  vTex: string
  dvTex: string
  /** The derivative in closed form as TeX. */
  answerTex: string
  lo: number
  hi: number
}

export const CHAIN: Record<ChainKey, ChainCase> = {
  sine: {
    key: 'sine',
    tex: '\\int_0^{x^2}\\sin t\\,dt',
    g: Math.sin,
    G: (t) => -Math.cos(t),
    gTex: '\\sin(#)',
    u: (x) => x * x,
    du: (x) => 2 * x,
    uTex: 'x^2',
    duTex: '2x',
    v: () => 0,
    dv: () => 0,
    vTex: '0',
    dvTex: '0',
    answerTex: '2x\\sin\\left(x^2\\right)',
    lo: 0,
    hi: 2,
  },
  poly: {
    key: 'poly',
    tex: '\\int_x^{5}\\left(t^2+1\\right)dt',
    g: (t) => t * t + 1,
    G: (t) => (t * t * t) / 3 + t,
    gTex: '(#)^2+1',
    u: () => 5,
    du: () => 0,
    uTex: '5',
    duTex: '0',
    v: (x) => x,
    dv: () => 1,
    vTex: 'x',
    dvTex: '1',
    answerTex: '-\\left(x^2+1\\right)',
    lo: 0,
    hi: 3,
  },
  cosine: {
    key: 'cosine',
    tex: '\\int_{-x}^{x}\\cos t\\,dt',
    g: Math.cos,
    G: Math.sin,
    gTex: '\\cos(#)',
    u: (x) => x,
    du: () => 1,
    uTex: 'x',
    duTex: '1',
    v: (x) => -x,
    dv: () => -1,
    vTex: '-x',
    dvTex: '-1',
    answerTex: '2\\cos x',
    lo: 0,
    hi: 3,
  },
  recip: {
    key: 'recip',
    tex: '\\int_1^{\\sqrt{x}}\\frac{dt}{t}',
    g: (t) => 1 / t,
    G: Math.log,
    gTex: '\\dfrac{1}{#}',
    u: Math.sqrt,
    du: (x) => 1 / (2 * Math.sqrt(x)),
    uTex: '\\sqrt{x}',
    duTex: '\\dfrac{1}{2\\sqrt{x}}',
    v: () => 1,
    dv: () => 0,
    vTex: '1',
    dvTex: '0',
    answerTex: '\\dfrac{1}{2x}',
    lo: 0.25,
    hi: 4,
  },
  gauss: {
    key: 'gauss',
    tex: '\\int_x^{x^2}e^{-t^2}\\,dt',
    g: (t) => Math.exp(-t * t),
    G: gaussArea,
    gTex: 'e^{-(#)^2}',
    u: (x) => x * x,
    du: (x) => 2 * x,
    uTex: 'x^2',
    duTex: '2x',
    v: (x) => x,
    dv: () => 1,
    vTex: 'x',
    dvTex: '1',
    answerTex: '2x\\,e^{-x^4}-e^{-x^2}',
    lo: 0,
    hi: 1.5,
  },
}
export const CHAIN_KEYS = Object.keys(CHAIN) as ChainKey[]

export const chainMax = (c: ChainCase): number => Math.round((c.hi - c.lo) / STEP)
export const chainX = (c: ChainCase, k: number): number => round2(c.lo + k * STEP)

/** The value of the integral, from the antiderivative. */
export const chainValue = (c: ChainCase, x: number): number => c.G(c.u(x)) - c.G(c.v(x))

export interface ChainTerms {
  /** g(u(x)) and u'(x), g(v(x)) and v'(x). */
  gu: number
  du: number
  gv: number
  dv: number
  /** g(u) u' and g(v) v'. */
  upper: number
  lower: number
}
export function chainTerms(c: ChainCase, x: number): ChainTerms {
  const gu = c.g(c.u(x))
  const du = c.du(x)
  const gv = c.g(c.v(x))
  const dv = c.dv(x)
  return { gu, du, gv, dv, upper: gu * du, lower: gv * dv }
}
/** d/dx of the integral: g(u) u' − g(v) v'. */
export const chainDerivative = (c: ChainCase, x: number): number => {
  const t = chainTerms(c, x)
  return t.upper - t.lower
}

/* ------------------------------------------------------------------ 4. evaluating with an antiderivative */

export type EvalKey = 'square' | 'sine' | 'root' | 'recip' | 'exp'
export type SumRule = 'left' | 'right' | 'mid'

export interface EvalCase {
  key: EvalKey
  fTex: string
  /** The antiderivative as TeX, without F(x)=. */
  FTex: string
  f: (x: number) => number
  F: (x: number) => number
  a: number
  b: number
  aTex: string
  bTex: string
  value: number
  valueTex: string
}

export const EVAL: Record<EvalKey, EvalCase> = {
  square: { key: 'square', fTex: 'x^2', FTex: '\\dfrac{x^3}{3}', f: (x) => x * x, F: (x) => (x * x * x) / 3, a: 1, b: 3, aTex: '1', bTex: '3', value: 26 / 3, valueTex: '\\dfrac{26}{3}' },
  sine: { key: 'sine', fTex: '\\sin x', FTex: '-\\cos x', f: Math.sin, F: (x) => -Math.cos(x), a: 0, b: Math.PI, aTex: '0', bTex: '\\pi', value: 2, valueTex: '2' },
  root: { key: 'root', fTex: '\\sqrt{x}', FTex: '\\dfrac{2}{3}x^{3/2}', f: Math.sqrt, F: (x) => (2 / 3) * x ** 1.5, a: 0, b: 4, aTex: '0', bTex: '4', value: 16 / 3, valueTex: '\\dfrac{16}{3}' },
  recip: { key: 'recip', fTex: '\\dfrac{1}{x}', FTex: '\\ln x', f: (x) => 1 / x, F: Math.log, a: 1, b: 4, aTex: '1', bTex: '4', value: Math.log(4), valueTex: '\\ln 4' },
  exp: { key: 'exp', fTex: 'e^{x}', FTex: 'e^{x}', f: Math.exp, F: Math.exp, a: 0, b: 2, aTex: '0', bTex: '2', value: Math.exp(2) - 1, valueTex: 'e^2-1' },
}
export const EVAL_KEYS = Object.keys(EVAL) as EvalKey[]
export const EVAL_NS = [2, 5, 10, 50, 200]
/** The constants added to the antiderivative in the widget: they cancel. */
export const EVAL_CONSTANTS = [0, 3, -5]

/** (F(b) + C) − (F(a) + C). */
export const evalValue = (e: EvalCase, C = 0): number => e.F(e.b) + C - (e.F(e.a) + C)

/** A Riemann sum of f with n equal pieces. */
export function evalSum(e: EvalCase, rule: SumRule, n: number): number {
  const h = (e.b - e.a) / n
  let sum = 0
  for (let k = 0; k < n; k++) sum += e.f(e.a + (k + (rule === 'left' ? 0 : rule === 'right' ? 1 : 0.5)) * h)
  return sum * h
}

/* ------------------------------------------------------------------ 5. net change and total change */

export type NetKey = 'motion' | 'tank' | 'cost'

export interface NetCase {
  key: NetKey
  /** The rate, one antiderivative of it, and the places where the rate changes sign. */
  rate: (t: number) => number
  G: (t: number) => number
  zeros: number[]
  lo: number
  hi: number
  /** The step of the sliders, and the default window. */
  step: number
  from: number
  to: number
  /** The amount at the start of the window. */
  init: number
  /** Multiplies the numbers in Indonesian (rupiah instead of dollars). */
  scale: { en: number; id: number }
}

export const NET: Record<NetKey, NetCase> = {
  motion: { key: 'motion', rate: (t) => 3 * t * t - 18 * t + 24, G: (t) => t * t * t - 9 * t * t + 24 * t, zeros: [2, 4], lo: 0, hi: 5, step: 0.5, from: 0, to: 5, init: 3, scale: { en: 1, id: 1 } },
  tank: { key: 'tank', rate: (t) => 6 - 2 * t, G: (t) => 6 * t - t * t, zeros: [3], lo: 0, hi: 5, step: 0.5, from: 0, to: 5, init: 4, scale: { en: 1, id: 1 } },
  cost: { key: 'cost', rate: (x) => 12 + 0.02 * x, G: (x) => 12 * x + 0.01 * x * x, zeros: [], lo: 0, hi: 400, step: 20, from: 100, to: 300, init: 500, scale: { en: 1, id: 1000 } },
}
export const NET_KEYS = Object.keys(NET) as NetKey[]
export const netMax = (c: NetCase): number => Math.round((c.hi - c.lo) / c.step)
export const netAt = (c: NetCase, k: number): number => round2(c.lo + k * c.step)

/** The integral of the rate from s to T: the net change. */
export const net = (c: NetCase, s: number, T: number): number => c.G(T) - c.G(s)

/** The integral of |rate| from s to T: the total change, cutting where the rate changes sign. */
export function total(c: NetCase, s: number, T: number): number {
  const cuts = [s, ...c.zeros.filter((z) => z > s && z < T), T]
  let sum = 0
  for (let i = 1; i < cuts.length; i++) sum += Math.abs(c.G(cuts[i]) - c.G(cuts[i - 1]))
  return sum
}

/** The amount at time t when the window starts at s: its starting value plus the net change so far. */
export const amount = (c: NetCase, s: number, t: number): number => c.init + c.G(t) - c.G(s)

/** The whole numbers from m to n, inclusive. */
export function range(m: number, n: number): number[] {
  return Array.from({ length: Math.max(0, n - m + 1) }, (_, i) => m + i)
}
