/** Antiderivatives for the "Antiderivatives" article: the table of formulas run backward, one term at a time.
 *
 *  A function is read with the parser of chain.ts and split into terms (the Sum and Difference Rules), each term into a
 *  constant and what is left (the Constant Multiple Rule). What is left must be one of the shapes of the table, with a
 *  linear inside u = kx + b, which the formulas divide by k:
 *    u^n (n not -1), 1/u, e^u, a^u, sin u, cos u, sec^2 u, csc^2 u, sec u tan u, csc u cot u,
 *    1/sqrt(1 - q x^2) and 1/(1 + q x^2) with q a square of a fraction,
 *  or a polynomial (expanded and done term by term), or a polynomial divided by a single power of x.
 *  Anything else is refused with the reason, because it needs a method of a later chapter: a product such as x sin x
 *  (integration by parts), a function of a function such as sin(x^2) or e^(x^2), or a quotient.
 *
 *  Every answer can be checked the way the article teaches, by differentiating it: `checkGuess` does that with the
 *  differentiator of chain.ts. The checker (tools/check-antideriv.mjs) differentiates every answer with SymPy instead. */

import { rat, type Rat } from './realnum'
import { ratDiv, ratMul, ratSub } from './rationals'
import { K, X, add, differentiate, div, evalExact, evalFloat, ex, fn, gp, isConst, ln, mul, neg, pw, simp, sub, toRational, toTex, toText, ufn, type Node } from './chain'

const ZERO = rat(0n, 1n)
const ONE = rat(1n, 1n)
const isZero = (r: Rat): boolean => r.n === 0n

export type AntiRule =
  /** k, a constant: kx */
  | 'constant'
  /** u^n with n not -1 */
  | 'power'
  /** 1/u: ln|u| */
  | 'log'
  /** e^u */
  | 'exp'
  /** a^u, a positive constant other than 1 */
  | 'base'
  | 'sin'
  | 'cos'
  /** sec^2 u: tan u */
  | 'sec2'
  /** csc^2 u: -cot u */
  | 'csc2'
  /** sec u tan u: sec u */
  | 'sectan'
  /** csc u cot u: -csc u */
  | 'csccot'
  /** 1/sqrt(1 - k^2 x^2): arcsin(kx)/k */
  | 'arcsin'
  /** 1/(1 + k^2 x^2): arctan(kx)/k */
  | 'arctan'
  /** a polynomial, or a polynomial over one power of x, multiplied out and done one power at a time */
  | 'expand'

export interface AntiStep {
  rule: AntiRule
  /** the term as it was typed, with its constant */
  term: Node
  /** an antiderivative of the term */
  result: Node
  /** the slope k of the inside u = kx + b, when it is not 1 */
  k?: Rat
}

export type Refusal =
  /** two factors with x in both, such as x sin x: integration by parts */
  | 'product'
  /** a function of a function that is not linear inside, such as sin(x^2): substitution */
  | 'composite'
  /** a quotient that is not in the table, such as x/(x^2+1) */
  | 'quotient'
  /** a function whose antiderivative comes later in the book: ln x, tan x, arcsin x, |x| */
  | 'later'
  /** a power with x in the exponent and in the base, such as x^x */
  | 'variable'
  /** too many terms */
  | 'big'

export type AntiResult = { ok: true; F: Node; steps: AntiStep[] } | { ok: false; reason: Refusal; term: Node }

/* ------------------------------------------------------------------ the pieces of a function */

/** The value of a constant as a fraction, or null when it holds π, e or a root that is not exact. */
const constRat = (n: Node): Rat | null => (isConst(n) ? evalExact(n, ZERO) : null)

/** u = kx + b with k a fraction and b a constant (perhaps with π in it), or null when u is not of that kind. */
export function linearOf(n: Node): { k: Rat; b: Node | null } | null {
  if (n.t === 'x') return { k: ONE, b: null }
  if (isConst(n)) return { k: ZERO, b: n }
  const plus = (a: Node | null, b: Node | null, minus: boolean): Node | null => (a === null ? (b === null ? null : minus ? neg(b) : b) : b === null ? a : minus ? sub(a, b) : add(a, b))
  switch (n.t) {
    case 'neg': {
      const u = linearOf(n.a)
      return u && { k: rat(-u.k.n, u.k.d), b: u.b && neg(u.b) }
    }
    case 'add':
    case 'sub': {
      const u = linearOf(n.a)
      const v = linearOf(n.b)
      if (!u || !v) return null
      const k = n.t === 'add' ? rat(u.k.n * v.k.d + v.k.n * u.k.d, u.k.d * v.k.d) : ratSub(u.k, v.k)
      return { k, b: plus(u.b, v.b, n.t === 'sub') }
    }
    case 'mul': {
      const [c, other] = isConst(n.a) ? [n.a, n.b] : isConst(n.b) ? [n.b, n.a] : [null, null]
      if (c === null || other === null) return null
      const r = constRat(c)
      const u = linearOf(other)
      if (r === null || !u) return null
      return { k: ratMul(r, u.k), b: u.b && mul(c, u.b) }
    }
    case 'div': {
      const r = constRat(n.b)
      const u = linearOf(n.a)
      if (r === null || isZero(r) || !u) return null
      return { k: ratDiv(u.k, r), b: u.b && div(u.b, n.b) }
    }
    default:
      return null
  }
}

/** The terms of a sum, each with its sign: the Sum and Difference Rules. */
function termsOf(n: Node, sign = 1, out: { sign: number; node: Node }[] = []): { sign: number; node: Node }[] {
  if (n.t === 'add') {
    termsOf(n.a, sign, out)
    termsOf(n.b, sign, out)
  } else if (n.t === 'sub') {
    termsOf(n.a, sign, out)
    termsOf(n.b, -sign, out)
  } else if (n.t === 'neg') termsOf(n.a, -sign, out)
  else out.push({ sign, node: n })
  return out
}

/** A term as a constant times what is left: the Constant Multiple Rule. `core` is null for a constant term. */
function splitConst(n: Node): { c: Node; core: Node | null } {
  if (isConst(n)) return { c: n, core: null }
  if (n.t === 'neg') {
    const s = splitConst(n.a)
    return { c: neg(s.c), core: s.core }
  }
  if (n.t === 'mul') {
    // every factor of the product: the constants go in front, wherever they stand (4 sec 3x tan 3x, -csc x cot x)
    const factors: Node[] = []
    const flat = (m: Node): void => {
      if (m.t === 'mul') {
        flat(m.a)
        flat(m.b)
      } else factors.push(m)
    }
    flat(n)
    let c: Node = K(1)
    const cores: Node[] = []
    for (const f of factors) {
      if (isConst(f)) c = mul(c, f)
      else {
        const s = splitConst(f)
        c = mul(c, s.c)
        if (s.core) cores.push(s.core)
      }
    }
    return { c, core: cores.length ? cores.reduce((a, b) => mul(a, b)) : null }
  }
  if (n.t === 'div') {
    if (isConst(n.b)) {
      const s = splitConst(n.a)
      return { c: div(s.c, n.b), core: s.core }
    }
    if (isConst(n.a)) return { c: n.a, core: pw(n.b, -1) }
  }
  return { c: K(1), core: n }
}

const sameText = (a: Node, b: Node): boolean => toText(a) === toText(b)

/** 1 ± q x^2 as a polynomial, with q > 0 the square of a fraction: returns k = √q, or null. */
function oneSquare(n: Node, sign: 1 | -1): Rat | null {
  const r = toRational(n)
  if (!r || r.den.length !== 1 || r.num.length !== 3) return null
  const d = r.den[0]
  const [c0, c1, c2] = r.num.map((c) => ratDiv(c, d))
  if (!(c0.n === 1n && c0.d === 1n) || !isZero(c1)) return null
  const q = sign === 1 ? c2 : rat(-c2.n, c2.d)
  if (q.n <= 0n) return null
  const root = (v: bigint): bigint | null => {
    let s = BigInt(Math.round(Math.sqrt(Number(v))))
    while (s * s > v) s--
    while ((s + 1n) * (s + 1n) <= v) s++
    return s * s === v ? s : null
  }
  const a = root(q.n)
  const b = root(q.d)
  return a === null || b === null ? null : rat(a, b)
}

/* ------------------------------------------------------------------ one term */

type Core = { rule: AntiRule; G: Node; k?: Rat } | { refuse: Refusal }

/** u with its slope k, for the formulas: F is G(u) divided by k. */
const overK = (G: Node, k: Rat): Node => (k.n === 1n && k.d === 1n ? G : div(G, K(k)))

/** A sum of c·x^p (c and p fractions), as a map from p to c, or null when the expression is not one: polynomials,
 *  roots of x, products and whole powers of such sums, and such a sum divided by a single c·x^p. */
type Mono = Map<string, { c: Rat; p: Rat }>
const monoKey = (p: Rat): string => `${p.n}/${p.d}`
const monoAdd = (m: Mono, c: Rat, p: Rat): void => {
  const k = monoKey(p)
  const old = m.get(k)
  const sum = old ? rat(old.c.n * c.d + c.n * old.c.d, old.c.d * c.d) : c
  if (isZero(sum)) m.delete(k)
  else m.set(k, { c: sum, p })
}
const ratAddR = (a: Rat, b: Rat): Rat => rat(a.n * b.d + b.n * a.d, a.d * b.d)
function monomials(n: Node, depth = 0): Mono | null {
  if (depth > 12) return null
  const out: Mono = new Map()
  const r = constRat(n)
  if (r !== null) {
    if (!isZero(r)) out.set(monoKey(ZERO), { c: r, p: ZERO })
    return out
  }
  switch (n.t) {
    case 'x':
      out.set(monoKey(ONE), { c: ONE, p: ONE })
      return out
    case 'neg': {
      const a = monomials(n.a, depth + 1)
      if (!a) return null
      for (const { c, p } of a.values()) monoAdd(out, rat(-c.n, c.d), p)
      return out
    }
    case 'add':
    case 'sub': {
      const a = monomials(n.a, depth + 1)
      const b = monomials(n.b, depth + 1)
      if (!a || !b) return null
      for (const { c, p } of a.values()) monoAdd(out, c, p)
      for (const { c, p } of b.values()) monoAdd(out, n.t === 'sub' ? rat(-c.n, c.d) : c, p)
      return out
    }
    case 'mul': {
      const a = monomials(n.a, depth + 1)
      const b = monomials(n.b, depth + 1)
      if (!a || !b || a.size * b.size > 64) return null
      for (const u of a.values()) for (const v of b.values()) monoAdd(out, ratMul(u.c, v.c), ratAddR(u.p, v.p))
      return out
    }
    case 'div': {
      const a = monomials(n.a, depth + 1)
      const b = monomials(n.b, depth + 1)
      if (!a || !b || b.size !== 1) return null
      const [only] = [...b.values()]
      for (const u of a.values()) monoAdd(out, ratDiv(u.c, only.c), ratSub(u.p, only.p))
      return out
    }
    case 'pow': {
      const a = monomials(n.a, depth + 1)
      if (!a) return null
      if (a.size === 1) {
        // (c x^p)^n = c^n x^(pn), with c^n exact only for a whole n
        const [only] = [...a.values()]
        if (n.n.d !== 1n) return only.c.n === 1n && only.c.d === 1n ? (out.set(monoKey(ratMul(only.p, n.n)), { c: ONE, p: ratMul(only.p, n.n) }), out) : null
        const e = n.n.n
        if (e < -12n || e > 12n) return null
        const absE = e < 0n ? -e : e
        let c = ONE
        for (let i = 0n; i < absE; i++) c = ratMul(c, only.c)
        if (e < 0n) c = ratDiv(ONE, c)
        out.set(monoKey(ratMul(only.p, n.n)), { c, p: ratMul(only.p, n.n) })
        return out
      }
      // a sum to a whole positive power, multiplied out
      if (n.n.d !== 1n || n.n.n < 0n || n.n.n > 6n) return null
      let acc: Mono = new Map([[monoKey(ZERO), { c: ONE, p: ZERO }]])
      for (let i = 0n; i < n.n.n; i++) {
        const next: Mono = new Map()
        for (const u of acc.values()) for (const v of a.values()) monoAdd(next, ratMul(u.c, v.c), ratAddR(u.p, v.p))
        if (next.size > 64) return null
        acc = next
      }
      return acc
    }
    default:
      return null
  }
}

/** The antiderivative of a sum of powers of x, multiplied out if it has to be, one power at a time; null when the
 *  expression is not such a sum. Highest power first. */
function expandCore(n: Node): Node | null {
  const m = monomials(n)
  if (!m) return null
  const list = [...m.values()].sort((u, v) => Number(v.p.n * u.p.d - u.p.n * v.p.d))
  let F: Node | null = null
  for (const { c, p } of list) {
    const up = ratAddR(p, ONE)
    const piece = isZero(up) ? mul(K(c), ln(ufn('abs', X))) : mul(K(ratDiv(c, up)), isZero(up) ? K(1) : pw(X, up))
    F = F === null ? piece : add(F, piece)
  }
  return F ?? K(0)
}

function coreAnti(n: Node): Core {
  const lin = linearOf(n)
  if (lin && !isZero(lin.k)) return { rule: 'power', G: overK(div(pw(n, 2), K(2)), lin.k), k: lin.k }
  switch (n.t) {
    case 'pow': {
      // a power of a power is one power: 1/sqrt(x) is x^(-1/2)
      if (n.a.t === 'pow') return coreAnti(pw(n.a.a, ratMul(n.a.n, n.n)))
      const u = linearOf(n.a)
      if (u && !isZero(u.k)) {
        if (n.n.n === -1n && n.n.d === 1n) return { rule: 'log', G: overK(ln(ufn('abs', n.a)), u.k), k: u.k }
        const up = rat(n.n.n + n.n.d, n.n.d)
        return { rule: 'power', G: overK(div(pw(n.a, up), K(up)), u.k), k: u.k }
      }
      // sec^2 u and csc^2 u
      if (n.a.t === 'fn' && n.n.n === 2n && n.n.d === 1n && (n.a.f === 'sec' || n.a.f === 'csc')) {
        const v = linearOf(n.a.a)
        if (!v || isZero(v.k)) return { refuse: 'composite' }
        return n.a.f === 'sec' ? { rule: 'sec2', G: overK(fn('tan', n.a.a), v.k), k: v.k } : { rule: 'csc2', G: overK(neg(fn('cot', n.a.a)), v.k), k: v.k }
      }
      if (n.n.n === -1n && n.n.d === 2n) {
        const k = oneSquare(n.a, -1)
        if (k) return { rule: 'arcsin', G: overK({ t: 'ufn', f: 'arcsin', a: mul(K(k), X) }, k), k }
      }
      if (n.n.n === -1n && n.n.d === 1n) {
        const k = oneSquare(n.a, 1)
        if (k) return { rule: 'arctan', G: overK({ t: 'ufn', f: 'arctan', a: mul(K(k), X) }, k), k }
      }
      const e = expandCore(n)
      if (e) return { rule: 'expand', G: e }
      return { refuse: n.n.n < 0n ? 'quotient' : 'composite' }
    }
    case 'exp': {
      const u = linearOf(n.a)
      return u && !isZero(u.k) ? { rule: 'exp', G: overK(ex(n.a), u.k), k: u.k } : { refuse: 'composite' }
    }
    case 'gpow': {
      if (!isConst(n.a)) return { refuse: 'variable' }
      const a = evalFloat(n.a, 0)
      const u = linearOf(n.b)
      if (!(a > 0) || a === 1 || !u || isZero(u.k)) return { refuse: 'composite' }
      return { rule: 'base', G: overK(div(gp(n.a, n.b), ln(n.a)), u.k), k: u.k }
    }
    case 'fn': {
      const u = linearOf(n.a)
      if (!u || isZero(u.k)) return { refuse: 'composite' }
      if (n.f === 'sin') return { rule: 'sin', G: overK(neg(fn('cos', n.a)), u.k), k: u.k }
      if (n.f === 'cos') return { rule: 'cos', G: overK(fn('sin', n.a), u.k), k: u.k }
      return { refuse: 'later' }
    }
    case 'mul': {
      const pair = (f: 'sec' | 'csc', g: 'tan' | 'cot'): Node | null => {
        const [p, q] = [n.a, n.b]
        if (p.t === 'fn' && q.t === 'fn' && sameText(p.a, q.a) && ((p.f === f && q.f === g) || (p.f === g && q.f === f))) return p.a
        return null
      }
      const st = pair('sec', 'tan')
      const cc = pair('csc', 'cot')
      const inside = st ?? cc
      if (inside) {
        const u = linearOf(inside)
        if (!u || isZero(u.k)) return { refuse: 'composite' }
        return st ? { rule: 'sectan', G: overK(fn('sec', inside), u.k), k: u.k } : { rule: 'csccot', G: overK(neg(fn('csc', inside)), u.k), k: u.k }
      }
      // sec x sec x, written as a product
      if (n.a.t === 'fn' && n.b.t === 'fn' && n.a.f === n.b.f && (n.a.f === 'sec' || n.a.f === 'csc') && sameText(n.a.a, n.b.a)) return coreAnti(pw(n.a, 2))
      const e = expandCore(n)
      return e ? { rule: 'expand', G: e } : { refuse: 'product' }
    }
    case 'div': {
      const e = expandCore(n)
      if (e) return { rule: 'expand', G: e }
      if (isConst(n.a)) return coreAnti(pw(n.b, -1))
      return { refuse: 'quotient' }
    }
    case 'add':
    case 'sub':
    case 'neg': {
      const e = expandCore(n)
      return e ? { rule: 'expand', G: e } : { refuse: 'composite' }
    }
    default:
      return { refuse: 'later' }
  }
}

/* ------------------------------------------------------------------ the whole function */

/** An antiderivative of f, term by term, without the constant C. */
export function antiderivative(f: Node): AntiResult {
  const terms = termsOf(f)
  if (terms.length > 12) return { ok: false, reason: 'big', term: f }
  const steps: AntiStep[] = []
  let F: Node | null = null
  for (const { sign, node } of terms) {
    const term = sign < 0 ? neg(node) : node
    const { c, core } = splitConst(term)
    let piece: Node
    let rule: AntiRule
    let k: Rat | undefined
    if (core === null) {
      rule = 'constant'
      piece = mul(c, X)
    } else {
      const r = coreAnti(core)
      if ('refuse' in r) return { ok: false, reason: r.refuse, term }
      rule = r.rule
      k = r.k
      piece = mul(c, r.G)
    }
    const result = simp(piece)
    steps.push({ rule, term, result, k: k && !(k.n === 1n && k.d === 1n) ? k : undefined })
    F = F === null ? result : add(F, result)
  }
  return { ok: true, F: simp(F ?? K(0)), steps }
}

/** The TeX of an answer, with ln|u| written the way the book writes it (toTex would put the bars in brackets). */
export const antiTex = (n: Node): string => toTex(n).replace(/\\ln\\left\(\\left\|((?:(?!\\right\|).)*)\\right\|\\right\)/g, '\\ln\\left|$1\\right|')

/* ------------------------------------------------------------------ checking a guess by differentiating it */

export type Verdict =
  /** F′ = f */
  | 'right'
  /** F′ = r f for a constant r other than 1: multiply F by 1/r */
  | 'factor'
  /** F′ − f is a constant: F is off by a multiple of x */
  | 'linear'
  | 'wrong'
  /** too few points where both are defined to tell */
  | 'domain'

const SAMPLES = [-2.71, -1.93, -1.37, -0.81, -0.43, -0.23, -0.13, -0.06, 0.04, 0.11, 0.19, 0.29, 0.67, 1.13, 1.58, 2.21, 2.87, 3.42]

/** Differentiate F and compare F′ with f at a dozen points where both are defined. */
export function checkGuess(f: Node, F: Node): { verdict: Verdict; dF: Node; ratio?: number; gap?: number } {
  const dF = simp(differentiate(F))
  const pts = SAMPLES.map((x) => ({ x, a: evalFloat(dF, x), b: evalFloat(f, x) })).filter((p) => Number.isFinite(p.a) && Number.isFinite(p.b) && Math.abs(p.a) < 1e8 && Math.abs(p.b) < 1e8)
  if (pts.length < 4) return { verdict: 'domain', dF }
  const close = (u: number, v: number) => Math.abs(u - v) <= 1e-7 * (1 + Math.abs(u) + Math.abs(v))
  if (pts.every((p) => close(p.a, p.b))) return { verdict: 'right', dF }
  const nz = pts.filter((p) => Math.abs(p.b) > 1e-6)
  if (nz.length >= 4) {
    const r = nz[0].a / nz[0].b
    if (Number.isFinite(r) && Math.abs(r) > 1e-9 && nz.every((p) => close(p.a, r * p.b)) && pts.every((p) => close(p.a, r * p.b))) return { verdict: 'factor', dF, ratio: r }
  }
  const g = pts[0].a - pts[0].b
  if (pts.every((p) => close(p.a - p.b, g))) return { verdict: 'linear', dF, gap: g }
  return { verdict: 'wrong', dF }
}

/* ------------------------------------------------------------------ initial value problems */

/** The solution of dy/dx = f with y(x0) = y0: an antiderivative F and the constant C = y0 − F(x0). */
export function particular(f: Node, x0: number, y0: number): { ok: true; F: Node; C: number } | { ok: false } {
  const r = antiderivative(f)
  if (!r.ok) return { ok: false }
  const v = evalFloat(r.F, x0)
  return Number.isFinite(v) ? { ok: true, F: r.F, C: y0 - v } : { ok: false }
}

/** A falling object: dv/dt = −g with v(0) = v0 (up is positive), ds/dt = v with s(0) = h0. */
export interface Fall {
  v: (t: number) => number
  s: (t: number) => number
  /** when it is highest (0 if it starts falling), how high that is, when it lands and how fast */
  tTop: number
  sTop: number
  tLand: number
  vLand: number
}
export function fall(v0: number, h0: number, g: number): Fall {
  const tTop = v0 > 0 ? v0 / g : 0
  const sTop = h0 + v0 * tTop - (g * tTop * tTop) / 2
  const root = Math.sqrt(v0 * v0 + 2 * g * h0)
  const tLand = (v0 + root) / g
  return { v: (t) => v0 - g * t, s: (t) => h0 + v0 * t - (g * t * t) / 2, tTop, sTop, tLand, vLand: -root }
}

/* ------------------------------------------------------------------ presets of the widgets */

/** The functions of the term-by-term widget: the book's examples first, then a few to refuse. */
export const STEP_PRESETS = ['x^5', '1/sqrt(x)', 'sin(2x)', 'cos(x/2)', 'e^(-3x)', '2^x', 'x^2-2x+5', '3sqrt(x)+sin(2x)', 'sec^2(3x)', '(x^2+1)/x', '1/(1+4x^2)', 'x sin(x)', 'sin(x^2)']

/** Right or wrong: a function and a guess at its antiderivative, the kind the book asks about. */
export const GUESSES: { f: string; F: string }[] = [
  { f: 'x^3', F: 'x^4/4' },
  { f: 'sin(2x)', F: 'cos(2x)/2' },
  { f: 'e^(3x)', F: 'e^(3x)' },
  { f: '(2x+1)^2', F: '(2x+1)^3/3' },
  { f: '1/x', F: 'ln(abs(x))' },
  { f: 'x cos(x)', F: 'x sin(x)+cos(x)' },
  { f: 'x sin(x)', F: 'x^2/2 sin(x)' },
  { f: 'sec^2(x)', F: 'tan(x)-7' },
]

/** The slope fields: dy/dx = f(x), and where it is defined (a solution lives on one interval of it). */
export const FIELDS: { src: string; xr: [number, number]; yr: [number, number]; x0: number; y0: number; breaks: number[] }[] = [
  { src: '3x^2', xr: [-2, 2], yr: [-4, 4], x0: 1, y0: -1, breaks: [] },
  { src: '2x', xr: [-3, 3], yr: [-3, 6], x0: 0, y0: 1, breaks: [] },
  { src: 'cos(x)', xr: [-6, 6], yr: [-3, 3], x0: 0, y0: 0, breaks: [] },
  { src: 'e^(-x)', xr: [-1.5, 4], yr: [-4, 2], x0: 0, y0: 0, breaks: [] },
  { src: '1/x', xr: [-4, 4], yr: [-3, 3], x0: 1, y0: 0, breaks: [0] },
  { src: 'x^2-1', xr: [-3, 3], yr: [-4, 4], x0: 0, y0: 0, breaks: [] },
]

/** The falls of the motion widget: the book's balloon, a stone dropped from rest, a ball thrown up, and the balloon on the Moon. */
export const FALLS: { id: string; v0: number; h0: number; g: number }[] = [
  { id: 'balloon', v0: 3.6, h0: 24.5, g: 9.8 },
  { id: 'drop', v0: 0, h0: 44.1, g: 9.8 },
  { id: 'throw', v0: 14.7, h0: 0, g: 9.8 },
  { id: 'moon', v0: 3.6, h0: 24.5, g: 1.6 },
]
