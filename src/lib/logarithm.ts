/** Logarithms for the article: exact answers where they exist (rational numbers in BigInt, so log₁₀ 1000 is 3 and never
 *  2.9999999999999996), the rules and the false rules, digit counts, logarithmic scales, a slide rule and
 *  exponential equations. Checked by tools/check-logarithm.mjs. */

/* ---------------------------------------------------------------- rational numbers */

/** A rational number n/d in lowest terms with d > 0. */
export interface Q {
  n: bigint
  d: bigint
}
const abs = (x: bigint) => (x < 0n ? -x : x)
const gcd = (a: bigint, b: bigint): bigint => {
  a = abs(a)
  b = abs(b)
  while (b) [a, b] = [b, a % b]
  return a
}
export function q(n: bigint, d = 1n): Q {
  if (d === 0n) throw new Error('zero denominator')
  if (d < 0n) {
    n = -n
    d = -d
  }
  const g = gcd(n, d) || 1n
  return { n: n / g, d: d / g }
}
export const qEq = (a: Q, b: Q) => a.n === b.n && a.d === b.d
export const qNum = (a: Q) => Number(a.n) / Number(a.d)
/** a^k for a whole k (negative allowed when a ≠ 0). */
export function qPow(a: Q, k: number): Q {
  if (k >= 0) return q(a.n ** BigInt(k), a.d ** BigInt(k))
  return q(a.d ** BigInt(-k), a.n ** BigInt(-k))
}
const qLess = (a: Q, b: Q) => a.n * b.d < b.n * a.d
/** As text: 8, 1/8, −3/4. */
export const qText = (a: Q) => (a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`)
/** As TeX: 8, \frac{1}{8}, -\frac{3}{4}. */
export const qTex = (a: Q) => (a.d === 1n ? `${a.n}` : `${a.n < 0n ? '-' : ''}\\frac{${abs(a.n)}}{${a.d}}`)

const LIMIT = 10n ** 15n

/** A number typed by the reader: a whole number, a decimal (with . or ,), a fraction a/b or a power a^k with a whole k.
 *  Numerators and denominators above 10^15 are refused, so the exact work stays quick. */
export function parseNumber(src: string): Q | null {
  const s = src.trim().replace(/\s+/g, '').replace(/−/g, '-')
  if (!s) return null
  const pow = /^(.+)\^\(?(-?\d{1,3})\)?$/.exec(s)
  if (pow) {
    const base = parseNumber(pow[1])
    const k = Number(pow[2])
    if (!base || Math.abs(k) > 64 || (base.n === 0n && k < 0)) return null
    const r = qPow(base, k)
    return abs(r.n) > LIMIT * LIMIT || r.d > LIMIT * LIMIT ? null : r
  }
  const frac = /^(-?\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)$/.exec(s)
  if (frac) {
    const a = parseNumber(frac[1])
    const b = parseNumber(frac[2])
    if (!a || !b || b.n === 0n) return null
    return q(a.n * b.d, a.d * b.n)
  }
  const dec = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(s)
  if (!dec) return null
  const digits = dec[3] ?? ''
  if (dec[2].length + digits.length > 30) return null
  const r = q(BigInt(dec[1] + dec[2] + digits), 10n ** BigInt(digits.length))
  return abs(r.n) > LIMIT || r.d > LIMIT ? null : r
}

/* ---------------------------------------------------------------- exact logarithms */

/** The whole k-th root of n ≥ 0 when n is a perfect k-th power, else null. */
export function exactRoot(n: bigint, k: number): bigint | null {
  if (n < 2n) return n
  const K = BigInt(k)
  // a first guess from floating point, then Newton's step on whole numbers from above
  let x = BigInt(Math.ceil(Math.exp(lnQ(q(n)) / k) * (1 + 1e-9))) + 1n
  for (;;) {
    const y = ((K - 1n) * x + n / x ** (K - 1n)) / K
    if (y >= x) break
    x = y
  }
  while (x ** K > n) x--
  while ((x + 1n) ** K <= n) x++
  return x ** K === n ? x : null
}

/** A positive rational a ≠ 1 written as s^u with u as large as possible: s is then not a perfect power itself. */
export function perfectPower(a: Q): { s: Q; u: number } {
  const top = Math.max(a.n.toString(2).length, a.d.toString(2).length)
  for (let u = top; u >= 2; u--) {
    const rn = exactRoot(a.n, u)
    const rd = rn === null ? null : exactRoot(a.d, u)
    if (rn !== null && rd !== null && !(rn === 1n && rd === 1n)) return { s: q(rn, rd), u }
  }
  return { s: a, u: 1 }
}

/** The exact value of log_b x when it is rational: b^(p/r) = x for positive rationals b ≠ 1 and x. Write b = s^u with s not a
 *  perfect power; then a rational logarithm exists exactly when x is a whole power s^v, and it is v/u. (If b^p = x^r, then
 *  x^r = s^(up), and since the prime exponents of s have no common factor, r divides up.) */
export function exactLog(b: Q, x: Q): Q | null {
  if (b.n <= 0n || x.n <= 0n || qEq(b, q(1n))) return null
  if (qEq(x, q(1n))) return q(0n)
  const { s, u } = perfectPower(b)
  const v = Math.round(lnQ(x) / lnQ(s))
  if (v === 0 || Math.abs(v) > 400) return null
  return qEq(qPow(s, v), x) ? q(BigInt(v), BigInt(u)) : null
}

/** The whole number k with b^k ≤ x < b^(k+1) when b > 1 (for 0 < b < 1 the powers fall, so b^k ≥ x > b^(k+1)), found by
 *  comparing exact powers, so log₁₀ 1000 gives 3 even where floating point says 2.9999999999999996. */
export function floorLog(b: Q, x: Q): number {
  const guess = Math.floor(lnQ(x) / lnQ(b))
  // far out (a base very near 1) the exact powers would have hundreds of thousands of digits: keep the estimate
  if (Math.abs(guess) > 2000) return guess
  let k = guess
  const up = qLess(q(1n), b)
  // b^k must not pass x, and b^(k+1) must pass it
  const notPast = (j: number) => (up ? !qLess(x, qPow(b, j)) : !qLess(qPow(b, j), x))
  while (!notPast(k)) k--
  while (notPast(k + 1)) k++
  return k
}

/** The natural logarithm of a positive rational, without overflow for big numerators. */
export function lnQ(a: Q): number {
  const ln = (n: bigint) => {
    const s = n.toString()
    return s.length > 15 ? Math.log(Number(`0.${s.slice(0, 17)}`)) + s.length * Math.LN10 : Math.log(Number(n))
  }
  return ln(a.n) - ln(a.d)
}

export type Base = { kind: 'e' } | { kind: 'q'; q: Q }
export interface LogResult {
  status: 'ok' | 'base' | 'arg'
  value: number
  exact: Q | null
  /** for a rational base: k with the reader's number between b^k and b^(k+1) */
  k: number | null
}
/** log_b x, exactly when it can be. */
export function logOf(base: Base, x: Q): LogResult {
  if (base.kind === 'q' && (base.q.n <= 0n || qEq(base.q, q(1n)))) return { status: 'base', value: NaN, exact: null, k: null }
  if (x.n <= 0n) return { status: 'arg', value: NaN, exact: null, k: null }
  if (base.kind === 'e') return { status: 'ok', value: lnQ(x), exact: qEq(x, q(1n)) ? q(0n) : null, k: null }
  const exact = exactLog(base.q, x)
  const value = exact ? qNum(exact) : lnQ(x) / lnQ(base.q)
  return { status: 'ok', value, exact, k: floorLog(base.q, x) }
}

/* ---------------------------------------------------------------- the rules, and three false ones */

export type RuleId = 'product' | 'quotient' | 'power' | 'base' | 'swap' | 'inverse' | 'chain' | 'sum' | 'ratio' | 'square'
export interface Rule {
  id: RuleId
  valid: boolean
  en: string
  idn: string
  /** the two sides in TeX with the letters a (base), m and n */
  lhs: string
  rhs: string
}
export const RULES: Rule[] = [
  { id: 'product', valid: true, en: 'product', idn: 'perkalian', lhs: String.raw`\log_a(mn)`, rhs: String.raw`\log_a m+\log_a n` },
  { id: 'quotient', valid: true, en: 'quotient', idn: 'pembagian', lhs: String.raw`\log_a\frac{m}{n}`, rhs: String.raw`\log_a m-\log_a n` },
  { id: 'power', valid: true, en: 'power', idn: 'pangkat', lhs: String.raw`\log_a\left(m^n\right)`, rhs: String.raw`n\log_a m` },
  { id: 'base', valid: true, en: 'change of base', idn: 'ganti basis', lhs: String.raw`\log_a m`, rhs: String.raw`\frac{\log_n m}{\log_n a}` },
  { id: 'swap', valid: true, en: 'swap', idn: 'tukar', lhs: String.raw`\log_a m`, rhs: String.raw`\frac{1}{\log_m a}` },
  { id: 'inverse', valid: true, en: 'inverse', idn: 'invers', lhs: String.raw`a^{\log_a m}`, rhs: 'm' },
  { id: 'chain', valid: true, en: 'chain', idn: 'rantai', lhs: String.raw`\log_a m\cdot\log_m n`, rhs: String.raw`\log_a n` },
  { id: 'sum', valid: false, en: 'log of a sum', idn: 'log jumlah', lhs: String.raw`\log_a(m+n)`, rhs: String.raw`\log_a m+\log_a n` },
  { id: 'ratio', valid: false, en: 'ratio of logs', idn: 'hasil bagi log', lhs: String.raw`\frac{\log_a m}{\log_a n}`, rhs: String.raw`\log_a m-\log_a n` },
  { id: 'square', valid: false, en: 'power of a log', idn: 'pangkat log', lhs: String.raw`\left(\log_a m\right)^n`, rhs: String.raw`n\log_a m` },
]

const log = (a: number, x: number) => Math.log(x) / Math.log(a)
export interface RuleCheck {
  ok: boolean
  /** why the numbers are not allowed */
  problem?: 'base' | 'm' | 'n'
  lhs: number
  rhs: number
  equal: boolean
}
/** Both sides of a rule at a base a and numbers m, n. Equal means within a relative 10^-9. */
export function checkRule(id: RuleId, a: number, m: number, n: number): RuleCheck {
  const bad = (problem: 'base' | 'm' | 'n'): RuleCheck => ({ ok: false, problem, lhs: NaN, rhs: NaN, equal: false })
  if (!(a > 0) || a === 1) return bad('base')
  if (!(m > 0)) return bad('m')
  // n is a number inside a logarithm for every rule except the power rules, where it is an exponent
  const nIsExponent = id === 'power' || id === 'square'
  if (!nIsExponent && !(n > 0)) return bad('n')
  if ((id === 'base' || id === 'ratio') && n === 1) return bad('n')
  if ((id === 'swap' || id === 'chain') && m === 1) return bad('m')
  let lhs: number
  let rhs: number
  switch (id) {
    case 'product':
      ;[lhs, rhs] = [log(a, m * n), log(a, m) + log(a, n)]
      break
    case 'quotient':
      ;[lhs, rhs] = [log(a, m / n), log(a, m) - log(a, n)]
      break
    case 'power':
      ;[lhs, rhs] = [log(a, m) * n, n * log(a, m)]
      // the left side evaluated as written: log of m^n (fine while m^n stays a finite positive number)
      if (Number.isFinite(m ** n) && m ** n > 0) lhs = log(a, m ** n)
      break
    case 'base':
      ;[lhs, rhs] = [log(a, m), log(n, m) / log(n, a)]
      break
    case 'swap':
      ;[lhs, rhs] = [log(a, m), 1 / log(m, a)]
      break
    case 'inverse':
      ;[lhs, rhs] = [a ** log(a, m), m]
      break
    case 'chain':
      ;[lhs, rhs] = [log(a, m) * log(m, n), log(a, n)]
      break
    case 'sum':
      ;[lhs, rhs] = [log(a, m + n), log(a, m) + log(a, n)]
      break
    case 'ratio':
      ;[lhs, rhs] = [log(a, m) / log(a, n), log(a, m) - log(a, n)]
      break
    case 'square':
      ;[lhs, rhs] = [log(a, m) ** n, n * log(a, m)]
      break
  }
  return { ok: true, lhs, rhs, equal: Math.abs(lhs - rhs) <= 1e-9 * Math.max(1, Math.abs(lhs), Math.abs(rhs)) }
}

/* ---------------------------------------------------------------- digits */

export interface DigitInfo {
  /** number of decimal digits of b^e */
  digits: number
  /** e·log₁₀ b */
  log10: number
  /** the first digits, read from 10 to the fractional part (or from the exact number) */
  lead: string
  /** how many leading digits can be trusted: all of `lead`, which past 20 000 digits shrinks as the exponent grows */
  sig: number
  /** true when the number itself was built and its digits counted */
  exact: boolean
  /** the last digits, when exact */
  tail: string
  /** the fractional part is so close to 0 or 1 that a double could put the count off by one */
  risky: boolean
}
/** Decimal digits of b^e for a whole b ≥ 2 and a whole e ≥ 1: floor(e·log₁₀ b) + 1. Up to about 20 000 digits the number is
 *  also built in BigInt and its digits counted. */
export function digitInfo(b: bigint, e: number): DigitInfo {
  const lb = Math.log10(Number(b))
  const L = e * lb
  // a power of ten, 10^j: its log is the whole number j·e, which a double cannot round to the safe side, so count exactly
  const s10 = b.toString()
  if (L > 20000 && /^10*$/.test(s10)) return { digits: (s10.length - 1) * e + 1, log10: (s10.length - 1) * e, lead: '100000', sig: 6, exact: false, tail: '', risky: false }
  if (L <= 20000) {
    const s = (b ** BigInt(e)).toString()
    return { digits: s.length, log10: L, lead: s.slice(0, 6), sig: Math.min(6, s.length), exact: true, tail: s.slice(-6), risky: false }
  }
  const frac = L - Math.floor(L)
  // the error of e·log₁₀ b in doubles grows with e; inside this margin of a whole number the count could be wrong
  const margin = 4 * Number.EPSILON * L
  // and the same error, times ln 10, is the relative error of 10^frac: keep only the leading digits it leaves alone
  const sig = Math.max(1, Math.min(6, Math.floor(-Math.log10(10 * Math.LN10 * margin)) + 1))
  const lead = Math.floor(10 ** frac * 10 ** (sig - 1)).toString()
  return { digits: Math.floor(L) + 1, log10: L, lead, sig, exact: false, tail: '', risky: frac < margin || 1 - frac < margin }
}

/** How often each first digit 1..9 starts the numbers b^1, b^2, ..., b^N (counted exactly), against Benford's law log₁₀(1 + 1/d). */
export function firstDigits(b: bigint, N: number): { counts: number[]; benford: number[] } {
  const counts = new Array(9).fill(0)
  let p = 1n
  for (let k = 1; k <= N; k++) {
    p *= b
    counts[Number(p.toString()[0]) - 1]++
  }
  return { counts, benford: counts.map((_, i) => Math.log10(1 + 1 / (i + 1))) }
}

/* ---------------------------------------------------------------- logarithmic scales */

/** pH = −log₁₀ [H⁺], with the concentration in moles per liter. */
export const pH = (h: number) => -Math.log10(h)
export const hydrogen = (ph: number) => 10 ** -ph
/** Sound level in decibels of an intensity `ratio` times the threshold of hearing. */
export const decibels = (ratio: number) => 10 * Math.log10(ratio)
export const intensityRatio = (db: number) => 10 ** (db / 10)
/** How many times more energy an earthquake of magnitude m2 releases than one of m1 (moment magnitude: 10^(1.5 Δm)). */
export const energyRatio = (m1: number, m2: number) => 10 ** (1.5 * (m2 - m1))
/** How many times larger the ground shaking (seismograph amplitude) is: 10^Δm. */
export const amplitudeRatio = (m1: number, m2: number) => 10 ** (m2 - m1)

export const QUAKES = [
  { m: 9.5, en: 'Chile 1960', id: 'Chile 1960' },
  { m: 9.1, en: 'Aceh 2004', id: 'Aceh 2004' },
  { m: 9.1, en: 'Japan 2011', id: 'Jepang 2011' },
  { m: 7.5, en: 'Palu 2018', id: 'Palu 2018' },
  { m: 6.9, en: 'Lombok 2018', id: 'Lombok 2018' },
  { m: 6.3, en: 'Yogyakarta 2006', id: 'Yogyakarta 2006' },
  { m: 5.0, en: 'a moderate quake', id: 'gempa sedang' },
]
export const SOUNDS = [
  { db: 0, en: 'threshold of hearing', id: 'ambang dengar' },
  { db: 30, en: 'whisper', id: 'bisikan' },
  { db: 60, en: 'conversation', id: 'percakapan' },
  { db: 85, en: 'heavy traffic', id: 'lalu lintas padat' },
  { db: 110, en: 'rock concert', id: 'konser rock' },
  { db: 130, en: 'threshold of pain', id: 'ambang nyeri' },
]
export const ACIDS = [
  { ph: 2, en: 'lemon juice', id: 'air jeruk nipis' },
  { ph: 5, en: 'black coffee', id: 'kopi hitam' },
  { ph: 7, en: 'pure water', id: 'air murni' },
  { ph: 8.1, en: 'seawater', id: 'air laut' },
  { ph: 12.5, en: 'bleach', id: 'pemutih' },
]

/* ---------------------------------------------------------------- the slide rule */

export interface SlideReading {
  /** positions along a scale of length 1: log₁₀ of the two numbers */
  posA: number
  posB: number
  /** where the answer is read on the fixed scale */
  posResult: number
  /** which end of the sliding scale is set over a: the left index (1) or, when the answer runs off the end, the right one (10) */
  index: 'left' | 'right'
  /** the reading on the scale, between 1 and 10, and the power of ten to attach */
  reading: number
  power: number
  value: number
}
/** Multiply or divide two numbers between 1 and 10 by adding or subtracting lengths log₁₀ a and log₁₀ b. */
export function slide(a: number, b: number, op: 'mul' | 'div'): SlideReading {
  const posA = Math.log10(a)
  const posB = Math.log10(b)
  let s = op === 'mul' ? posA + posB : posA - posB
  let power = 0
  let index: 'left' | 'right' = 'left'
  if (s >= 1) {
    s -= 1
    power = 1
    index = 'right'
  } else if (s < 0) {
    s += 1
    power = -1
    index = 'right'
  }
  const reading = 10 ** s
  return { posA, posB, posResult: s, index, reading, power, value: reading * 10 ** power }
}

/* ---------------------------------------------------------------- equations and growth */

/** The x with k·b^x = c, or null when there is none (b ≤ 0, b = 1, or c/k not positive). */
export function solveExponential(k: number, b: number, c: number): number | null {
  if (!(b > 0) || b === 1 || k === 0 || !(c / k > 0)) return null
  return Math.log(c / k) / Math.log(b)
}
/** Years for money to double at `rate` percent a year, compounded yearly. */
export const doublingTime = (rate: number) => Math.log(2) / Math.log(1 + rate / 100)
/** The rule of 72: 72 divided by the rate in percent. */
export const ruleOf72 = (rate: number) => 72 / rate
/** Years for a radioactive amount to fall to `fraction` of itself with the given half-life. */
export const decayTime = (fraction: number, halfLife: number) => (halfLife * Math.log(fraction)) / Math.log(0.5)
