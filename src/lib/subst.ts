/** Integration by substitution: the engine of the widgets of the article "Integration by Substitution". Checked by
 *  tools/check-subst.mjs. Every antiderivative is written down by hand; the checker compares each of them with numerical
 *  derivatives and sums, and evaluates every TeX string of this file with a small evaluator of its own. */

const round2 = (x: number): number => Number(x.toFixed(2))

/** The whole numbers from m to n, inclusive. */
export function range(m: number, n: number): number[] {
  return Array.from({ length: Math.max(0, n - m + 1) }, (_, i) => m + i)
}

/* ------------------------------------------------------------------ 1. choosing u */

export type PickKey = 'cosx2' | 'root' | 'cubic' | 'tan' | 'lnx' | 'xe' | 'xover'

/** One choice of u = g(x). */
export interface Sub {
  uTex: string
  g: (x: number) => number
  dg: (x: number) => number
  /** The differential du = g'(x) dx, as TeX of the right-hand side. */
  duTex: string
  /** works: the whole integrand becomes coef · h(u) du. stuck: x stays in it, or the new integral is no easier. */
  kind: 'works' | 'stuck'
  coef: number
  coefTex: string
  h: (u: number) => number
  hTex: string
  H: (u: number) => number
  HTex: string
  /** The answer in x, without + C (works only). */
  backTex: string
  /** What the integral becomes when it is stuck, and why. */
  newTex: string
  why: 'leftover' | 'harder' | 'unchanged' | ''
}

export interface PickCase {
  key: PickKey
  fTex: string
  f: (x: number) => number
  /** One antiderivative of f. */
  F: (x: number) => number
  /** A place where the readout compares the answer with f. */
  x0: number
  lo: number
  hi: number
  subs: Sub[]
}

const none = { coef: 0, coefTex: '', h: () => 0, hTex: '', H: () => 0, HTex: '', backTex: '' }

export const PICK: Record<PickKey, PickCase> = {
  cosx2: {
    key: 'cosx2',
    fTex: '2x\\cos\\left(x^2\\right)',
    f: (x) => 2 * x * Math.cos(x * x),
    F: (x) => Math.sin(x * x),
    x0: 1,
    lo: -2,
    hi: 2,
    subs: [
      { uTex: 'x^2', g: (x) => x * x, dg: (x) => 2 * x, duTex: '2x\\,dx', kind: 'works', coef: 1, coefTex: '', h: Math.cos, hTex: '\\cos u', H: Math.sin, HTex: '\\sin u', backTex: '\\sin\\left(x^2\\right)', newTex: '', why: '' },
      { uTex: '2x', g: (x) => 2 * x, dg: () => 2, duTex: '2\\,dx', kind: 'stuck', ...none, newTex: '\\tfrac12\\int u\\cos\\left(\\tfrac{u^2}{4}\\right)du', why: 'harder' },
      { uTex: '\\cos\\left(x^2\\right)', g: (x) => Math.cos(x * x), dg: (x) => -2 * x * Math.sin(x * x), duTex: '-2x\\sin\\left(x^2\\right)dx', kind: 'stuck', ...none, newTex: '-\\int\\dfrac{u}{\\sin\\left(x^2\\right)}\\,du', why: 'leftover' },
      { uTex: 'x', g: (x) => x, dg: () => 1, duTex: 'dx', kind: 'stuck', ...none, newTex: '\\int2u\\cos\\left(u^2\\right)du', why: 'unchanged' },
    ],
  },
  root: {
    key: 'root',
    fTex: '\\sqrt{2x+1}',
    f: (x) => Math.sqrt(2 * x + 1),
    F: (x) => (2 * x + 1) ** 1.5 / 3,
    x0: 1,
    lo: -0.4,
    hi: 4,
    subs: [
      { uTex: '2x+1', g: (x) => 2 * x + 1, dg: () => 2, duTex: '2\\,dx', kind: 'works', coef: 0.5, coefTex: '\\tfrac12', h: Math.sqrt, hTex: '\\sqrt{u}', H: (u) => (2 / 3) * u ** 1.5, HTex: '\\tfrac23u^{3/2}', backTex: '\\tfrac13(2x+1)^{3/2}', newTex: '', why: '' },
      { uTex: '\\sqrt{2x+1}', g: (x) => Math.sqrt(2 * x + 1), dg: (x) => 1 / Math.sqrt(2 * x + 1), duTex: '\\dfrac{dx}{\\sqrt{2x+1}}', kind: 'works', coef: 1, coefTex: '', h: (u) => u * u, hTex: 'u^2', H: (u) => u ** 3 / 3, HTex: '\\tfrac{u^3}{3}', backTex: '\\tfrac13(2x+1)^{3/2}', newTex: '', why: '' },
      { uTex: 'x', g: (x) => x, dg: () => 1, duTex: 'dx', kind: 'stuck', ...none, newTex: '\\int\\sqrt{2u+1}\\,du', why: 'unchanged' },
    ],
  },
  cubic: {
    key: 'cubic',
    fTex: 'x^2\\left(x^3+5\\right)^4',
    f: (x) => x * x * (x ** 3 + 5) ** 4,
    F: (x) => (x ** 3 + 5) ** 5 / 15,
    x0: 1,
    lo: -2,
    hi: 2,
    subs: [
      { uTex: 'x^3+5', g: (x) => x ** 3 + 5, dg: (x) => 3 * x * x, duTex: '3x^2\\,dx', kind: 'works', coef: 1 / 3, coefTex: '\\tfrac13', h: (u) => u ** 4, hTex: 'u^4', H: (u) => u ** 5 / 5, HTex: '\\tfrac{u^5}{5}', backTex: '\\tfrac1{15}\\left(x^3+5\\right)^5', newTex: '', why: '' },
      { uTex: 'x^3', g: (x) => x ** 3, dg: (x) => 3 * x * x, duTex: '3x^2\\,dx', kind: 'works', coef: 1 / 3, coefTex: '\\tfrac13', h: (u) => (u + 5) ** 4, hTex: '(u+5)^4', H: (u) => (u + 5) ** 5 / 5, HTex: '\\tfrac{(u+5)^5}{5}', backTex: '\\tfrac1{15}\\left(x^3+5\\right)^5', newTex: '', why: '' },
      { uTex: 'x^2', g: (x) => x * x, dg: (x) => 2 * x, duTex: '2x\\,dx', kind: 'stuck', ...none, newTex: '\\tfrac12\\int\\dfrac{u\\left(x^3+5\\right)^4}{x}\\,du', why: 'leftover' },
      { uTex: '\\left(x^3+5\\right)^4', g: (x) => (x ** 3 + 5) ** 4, dg: (x) => 12 * x * x * (x ** 3 + 5) ** 3, duTex: '12x^2\\left(x^3+5\\right)^3dx', kind: 'stuck', ...none, newTex: '\\tfrac1{12}\\int\\left(x^3+5\\right)du', why: 'leftover' },
    ],
  },
  tan: {
    key: 'tan',
    fTex: '\\tan x',
    f: Math.tan,
    F: (x) => -Math.log(Math.abs(Math.cos(x))),
    x0: 0.5,
    lo: -1.4,
    hi: 1.4,
    subs: [
      { uTex: '\\cos x', g: Math.cos, dg: (x) => -Math.sin(x), duTex: '-\\sin x\\,dx', kind: 'works', coef: -1, coefTex: '-', h: (u) => 1 / u, hTex: '\\dfrac1u', H: (u) => Math.log(Math.abs(u)), HTex: '\\ln|u|', backTex: '-\\ln|\\cos x|', newTex: '', why: '' },
      { uTex: '\\sin x', g: Math.sin, dg: Math.cos, duTex: '\\cos x\\,dx', kind: 'stuck', ...none, newTex: '\\int\\dfrac{u}{\\cos^2x}\\,du', why: 'leftover' },
      { uTex: 'x', g: (x) => x, dg: () => 1, duTex: 'dx', kind: 'stuck', ...none, newTex: '\\int\\tan u\\,du', why: 'unchanged' },
    ],
  },
  lnx: {
    key: 'lnx',
    fTex: '\\dfrac{\\ln x}{x}',
    f: (x) => Math.log(x) / x,
    F: (x) => Math.log(x) ** 2 / 2,
    x0: 2,
    lo: 0.2,
    hi: 5,
    subs: [
      { uTex: '\\ln x', g: Math.log, dg: (x) => 1 / x, duTex: '\\dfrac{dx}{x}', kind: 'works', coef: 1, coefTex: '', h: (u) => u, hTex: 'u', H: (u) => (u * u) / 2, HTex: '\\tfrac{u^2}{2}', backTex: '\\tfrac12(\\ln x)^2', newTex: '', why: '' },
      { uTex: 'x', g: (x) => x, dg: () => 1, duTex: 'dx', kind: 'stuck', ...none, newTex: '\\int\\dfrac{\\ln u}{u}\\,du', why: 'unchanged' },
    ],
  },
  xe: {
    key: 'xe',
    fTex: 'x\\,e^{-x^2}',
    f: (x) => x * Math.exp(-x * x),
    F: (x) => -Math.exp(-x * x) / 2,
    x0: 1,
    lo: -2,
    hi: 2,
    subs: [
      { uTex: '-x^2', g: (x) => -x * x, dg: (x) => -2 * x, duTex: '-2x\\,dx', kind: 'works', coef: -0.5, coefTex: '-\\tfrac12', h: Math.exp, hTex: 'e^{u}', H: Math.exp, HTex: 'e^{u}', backTex: '-\\tfrac12e^{-x^2}', newTex: '', why: '' },
      { uTex: 'x^2', g: (x) => x * x, dg: (x) => 2 * x, duTex: '2x\\,dx', kind: 'works', coef: 0.5, coefTex: '\\tfrac12', h: (u) => Math.exp(-u), hTex: 'e^{-u}', H: (u) => -Math.exp(-u), HTex: '-e^{-u}', backTex: '-\\tfrac12e^{-x^2}', newTex: '', why: '' },
      { uTex: 'e^{-x^2}', g: (x) => Math.exp(-x * x), dg: (x) => -2 * x * Math.exp(-x * x), duTex: '-2x\\,e^{-x^2}dx', kind: 'works', coef: -0.5, coefTex: '-\\tfrac12', h: () => 1, hTex: '1', H: (u) => u, HTex: 'u', backTex: '-\\tfrac12e^{-x^2}', newTex: '', why: '' },
      { uTex: 'x', g: (x) => x, dg: () => 1, duTex: 'dx', kind: 'stuck', ...none, newTex: '\\int u\\,e^{-u^2}\\,du', why: 'unchanged' },
    ],
  },
  xover: {
    key: 'xover',
    fTex: '\\dfrac{x}{x^2+1}',
    f: (x) => x / (x * x + 1),
    F: (x) => Math.log(x * x + 1) / 2,
    x0: 1,
    lo: -3,
    hi: 3,
    subs: [
      { uTex: 'x^2+1', g: (x) => x * x + 1, dg: (x) => 2 * x, duTex: '2x\\,dx', kind: 'works', coef: 0.5, coefTex: '\\tfrac12', h: (u) => 1 / u, hTex: '\\dfrac1u', H: Math.log, HTex: '\\ln u', backTex: '\\tfrac12\\ln\\left(x^2+1\\right)', newTex: '', why: '' },
      { uTex: 'x^2', g: (x) => x * x, dg: (x) => 2 * x, duTex: '2x\\,dx', kind: 'works', coef: 0.5, coefTex: '\\tfrac12', h: (u) => 1 / (u + 1), hTex: '\\dfrac1{u+1}', H: (u) => Math.log(u + 1), HTex: '\\ln(u+1)', backTex: '\\tfrac12\\ln\\left(x^2+1\\right)', newTex: '', why: '' },
      { uTex: 'x', g: (x) => x, dg: () => 1, duTex: 'dx', kind: 'stuck', ...none, newTex: '\\int\\dfrac{u}{u^2+1}\\,du', why: 'unchanged' },
    ],
  },
}
export const PICK_KEYS = Object.keys(PICK) as PickKey[]

/** The answer of a substitution that works: coef · H(g(x)). */
export const subAnswer = (s: Sub, x: number): number => s.coef * s.H(s.g(x))

/* ------------------------------------------------------------------ 2. two substitutions, one family of answers */

export type TwoKey = 'sincos' | 'tansec' | 'root'

export interface TwoCase {
  key: TwoKey
  fTex: string
  f: (x: number) => number
  lo: number
  hi: number
  a: { uTex: string; F: (x: number) => number; FTex: string }
  b: { uTex: string; F: (x: number) => number; FTex: string }
  /** F_a − F_b, a constant. */
  diff: number
  diffTex: string
}

export const TWO: Record<TwoKey, TwoCase> = {
  sincos: {
    key: 'sincos',
    fTex: '\\sin x\\cos x',
    f: (x) => Math.sin(x) * Math.cos(x),
    lo: 0,
    hi: 6.2,
    a: { uTex: '\\sin x', F: (x) => Math.sin(x) ** 2 / 2, FTex: '\\tfrac12\\sin^2x' },
    b: { uTex: '\\cos x', F: (x) => -(Math.cos(x) ** 2) / 2, FTex: '-\\tfrac12\\cos^2x' },
    diff: 0.5,
    diffTex: '\\tfrac12',
  },
  tansec: {
    key: 'tansec',
    fTex: '\\tan x\\sec^2x',
    f: (x) => Math.tan(x) / Math.cos(x) ** 2,
    lo: -1.2,
    hi: 1.2,
    a: { uTex: '\\tan x', F: (x) => Math.tan(x) ** 2 / 2, FTex: '\\tfrac12\\tan^2x' },
    b: { uTex: '\\sec x', F: (x) => 1 / Math.cos(x) ** 2 / 2, FTex: '\\tfrac12\\sec^2x' },
    diff: -0.5,
    diffTex: '-\\tfrac12',
  },
  root: {
    key: 'root',
    fTex: '\\sqrt{2x+1}',
    f: (x) => Math.sqrt(2 * x + 1),
    lo: 0,
    hi: 4,
    a: { uTex: '2x+1', F: (x) => (2 * x + 1) ** 1.5 / 3, FTex: '\\tfrac13(2x+1)^{3/2}' },
    b: { uTex: '\\sqrt{2x+1}', F: (x) => Math.sqrt(2 * x + 1) ** 3 / 3, FTex: '\\tfrac13\\left(\\sqrt{2x+1}\\right)^3' },
    diff: 0,
    diffTex: '0',
  },
}
export const TWO_KEYS = Object.keys(TWO) as TwoKey[]

/** Slider steps of the two-substitution widget. */
export const TWO_STEP = 0.05
export const twoMax = (c: TwoCase): number => Math.round((c.hi - c.lo) / TWO_STEP)
export const twoX = (c: TwoCase, k: number): number => round2(c.lo + k * TWO_STEP)

/* ------------------------------------------------------------------ 3. definite integrals: the limits change too */

export type AreaKey = 'cubic' | 'tansec' | 'lnx' | 'xe'

export interface AreaCase {
  key: AreaKey
  fTex: string
  f: (x: number) => number
  /** One antiderivative of f, found independently of the substitution. */
  F: (x: number) => number
  a: number
  b: number
  aTex: string
  bTex: string
  uTex: string
  g: (x: number) => number
  /** f(x) dx = coef · h(u) du. */
  coef: number
  coefTex: string
  h: (u: number) => number
  hTex: string
  H: (u: number) => number
  ua: number
  ub: number
  uaTex: string
  ubTex: string
  value: number
  valueTex: string
  /** The number you get by keeping the old limits in the u integral, or null when it is not even defined. */
  wrong: number | null
  /** The smallest u at which h is defined. */
  uMin: number
}

export const AREA: Record<AreaKey, AreaCase> = {
  cubic: {
    key: 'cubic',
    fTex: '3x^2\\sqrt{x^3+1}',
    f: (x) => 3 * x * x * Math.sqrt(x ** 3 + 1),
    F: (x) => (2 * (x ** 3 + 1) ** 1.5) / 3,
    a: -1,
    b: 1,
    aTex: '-1',
    bTex: '1',
    uTex: 'x^3+1',
    g: (x) => x ** 3 + 1,
    coef: 1,
    coefTex: '',
    h: Math.sqrt,
    hTex: '\\sqrt{u}',
    H: (u) => (2 / 3) * u ** 1.5,
    ua: 0,
    ub: 2,
    uaTex: '0',
    ubTex: '2',
    value: (4 * Math.SQRT2) / 3,
    valueTex: '\\tfrac{4\\sqrt2}{3}',
    wrong: null,
    uMin: 0,
  },
  tansec: {
    key: 'tansec',
    fTex: '\\tan x\\sec^2x',
    f: (x) => Math.tan(x) / Math.cos(x) ** 2,
    F: (x) => Math.tan(x) ** 2 / 2,
    a: 0,
    b: Math.PI / 4,
    aTex: '0',
    bTex: '\\tfrac{\\pi}{4}',
    uTex: '\\tan x',
    g: Math.tan,
    coef: 1,
    coefTex: '',
    h: (u) => u,
    hTex: 'u',
    H: (u) => (u * u) / 2,
    ua: 0,
    ub: 1,
    uaTex: '0',
    ubTex: '1',
    value: 0.5,
    valueTex: '\\tfrac12',
    wrong: (Math.PI / 4) ** 2 / 2,
    uMin: -Infinity,
  },
  lnx: {
    key: 'lnx',
    fTex: '\\dfrac{\\ln x}{x}',
    f: (x) => Math.log(x) / x,
    F: (x) => Math.log(x) ** 2 / 2,
    a: 1,
    b: Math.E,
    aTex: '1',
    bTex: 'e',
    uTex: '\\ln x',
    g: Math.log,
    coef: 1,
    coefTex: '',
    h: (u) => u,
    hTex: 'u',
    H: (u) => (u * u) / 2,
    ua: 0,
    ub: 1,
    uaTex: '0',
    ubTex: '1',
    value: 0.5,
    valueTex: '\\tfrac12',
    wrong: (Math.E ** 2 - 1) / 2,
    uMin: -Infinity,
  },
  xe: {
    key: 'xe',
    fTex: 'x\\,e^{-x^2}',
    f: (x) => x * Math.exp(-x * x),
    F: (x) => -Math.exp(-x * x) / 2,
    a: 0,
    b: 2,
    aTex: '0',
    bTex: '2',
    uTex: 'x^2',
    g: (x) => x * x,
    coef: 0.5,
    coefTex: '\\tfrac12',
    h: (u) => Math.exp(-u),
    hTex: 'e^{-u}',
    H: (u) => -Math.exp(-u),
    ua: 0,
    ub: 4,
    uaTex: '0',
    ubTex: '4',
    value: (1 - Math.exp(-4)) / 2,
    valueTex: '\\tfrac{1-e^{-4}}{2}',
    wrong: (1 - Math.exp(-2)) / 2,
    uMin: -Infinity,
  },
}
export const AREA_KEYS = Object.keys(AREA) as AreaKey[]

export const AREA_STEPS = 40
/** The x of slider step k. */
export const areaX = (c: AreaCase, k: number): number => c.a + ((c.b - c.a) * k) / AREA_STEPS
/** The area under f from a to x, from the antiderivative of f. */
export const areaSoFarX = (c: AreaCase, x: number): number => c.F(x) - c.F(c.a)
/** The area under coef · h from ua to u, from the antiderivative of h. */
export const areaSoFarU = (c: AreaCase, u: number): number => c.coef * (c.H(u) - c.H(c.ua))

/* ------------------------------------------------------------------ 4. checking an answer by differentiating it */

export type CheckKey = 'cosx2' | 'cos3' | 'xover' | 'exp'

export interface Candidate {
  tex: string
  F: (x: number) => number
  /** right: F' = f. factor: F' is a constant multiple of f. other: no constant multiple at all. */
  kind: 'right' | 'factor' | 'other'
  /** F' ÷ f for the factor kinds, NaN for other. */
  ratio: number
}

export interface CheckCase {
  key: CheckKey
  fTex: string
  f: (x: number) => number
  lo: number
  hi: number
  candidates: Candidate[]
}

export const CHECK: Record<CheckKey, CheckCase> = {
  cosx2: {
    key: 'cosx2',
    fTex: 'x\\cos\\left(x^2\\right)',
    f: (x) => x * Math.cos(x * x),
    lo: 0.25,
    hi: 2.5,
    candidates: [
      { tex: '\\tfrac12\\sin\\left(x^2\\right)', F: (x) => Math.sin(x * x) / 2, kind: 'right', ratio: 1 },
      { tex: '\\sin\\left(x^2\\right)', F: (x) => Math.sin(x * x), kind: 'factor', ratio: 2 },
      { tex: '-\\tfrac12\\sin\\left(x^2\\right)', F: (x) => -Math.sin(x * x) / 2, kind: 'factor', ratio: -1 },
    ],
  },
  cos3: {
    key: 'cos3',
    fTex: '\\cos(3x+1)',
    f: (x) => Math.cos(3 * x + 1),
    lo: -2,
    hi: 2,
    candidates: [
      { tex: '\\tfrac13\\sin(3x+1)', F: (x) => Math.sin(3 * x + 1) / 3, kind: 'right', ratio: 1 },
      { tex: '\\sin(3x+1)', F: (x) => Math.sin(3 * x + 1), kind: 'factor', ratio: 3 },
      { tex: '3\\sin(3x+1)', F: (x) => 3 * Math.sin(3 * x + 1), kind: 'factor', ratio: 9 },
    ],
  },
  xover: {
    key: 'xover',
    fTex: '\\dfrac{x}{x^2+1}',
    f: (x) => x / (x * x + 1),
    lo: 0.5,
    hi: 3,
    candidates: [
      { tex: '\\tfrac12\\ln\\left(x^2+1\\right)', F: (x) => Math.log(x * x + 1) / 2, kind: 'right', ratio: 1 },
      { tex: '\\ln\\left(x^2+1\\right)', F: (x) => Math.log(x * x + 1), kind: 'factor', ratio: 2 },
      { tex: '\\tfrac12\\arctan x', F: (x) => Math.atan(x) / 2, kind: 'other', ratio: NaN },
    ],
  },
  exp: {
    key: 'exp',
    fTex: 'e^{-2x}',
    f: (x) => Math.exp(-2 * x),
    lo: -1,
    hi: 2,
    candidates: [
      { tex: '-\\tfrac12e^{-2x}', F: (x) => -Math.exp(-2 * x) / 2, kind: 'right', ratio: 1 },
      { tex: '-2e^{-2x}', F: (x) => -2 * Math.exp(-2 * x), kind: 'factor', ratio: 4 },
      { tex: '\\tfrac12e^{-2x}', F: (x) => Math.exp(-2 * x) / 2, kind: 'factor', ratio: -1 },
    ],
  },
}
export const CHECK_KEYS = Object.keys(CHECK) as CheckKey[]

export const CHECK_STEP = 0.25
export const checkMax = (c: CheckCase): number => Math.round((c.hi - c.lo) / CHECK_STEP)
export const checkX = (c: CheckCase, k: number): number => round2(c.lo + k * CHECK_STEP)

/** The slope of F at x by a centered difference, and its ratio to f(x). */
export function slopeOf(F: (x: number) => number, x: number, e = 1e-5): number {
  return (F(x + e) - F(x - e)) / (2 * e)
}
