/* Quadratic equations a x^2 + b x + c = 0 with whole-number coefficients, solved exactly.
 *
 * Everything is BigInt: the discriminant, the roots written as (p ± k√m)/q with m free of squares, the factors over the
 * integers when the roots are rational, the steps of completing the square and of the quadratic formula as TeX lines, the
 * vertex, the sum and product of the roots (Vieta), and new equations built from the roots of another. Floating point is
 * used only to draw, for the throw of a ball, and for the two root formulas that the code section compares. */

/* ------------------------------------------------------------------------ fractions */

export interface Frac {
  n: bigint
  /** always > 0, and gcd(n, d) = 1 */
  d: bigint
}

const babs = (x: bigint): bigint => (x < 0n ? -x : x)
export const gcd = (a: bigint, b: bigint): bigint => {
  a = babs(a)
  b = babs(b)
  while (b) [a, b] = [b, a % b]
  return a
}
export const frac = (n: bigint, d: bigint = 1n): Frac => {
  if (d === 0n) throw new Error('division by zero')
  if (d < 0n) [n, d] = [-n, -d]
  const g = gcd(n, d) || 1n
  return { n: n / g, d: d / g }
}
export const fadd = (x: Frac, y: Frac): Frac => frac(x.n * y.d + y.n * x.d, x.d * y.d)
export const fsub = (x: Frac, y: Frac): Frac => frac(x.n * y.d - y.n * x.d, x.d * y.d)
export const fmul = (x: Frac, y: Frac): Frac => frac(x.n * y.n, x.d * y.d)
export const fdiv = (x: Frac, y: Frac): Frac => frac(x.n * y.d, x.d * y.n)
export const fneg = (x: Frac): Frac => ({ n: -x.n, d: x.d })
export const fnum = (x: Frac): number => Number(x.n) / Number(x.d)
export const fsign = (x: Frac): number => (x.n > 0n ? 1 : x.n < 0n ? -1 : 0)
export const feq = (x: Frac, y: Frac): boolean => x.n === y.n && x.d === y.d
const fint = (k: bigint | number): Frac => frac(BigInt(k))

/** a fraction in TeX: 3, -3, \frac{3}{4}, -\frac{3}{4} */
export const fracTex = (x: Frac): string => (x.d === 1n ? `${x.n}` : `${x.n < 0n ? '-' : ''}\\frac{${babs(x.n)}}{${x.d}}`)
/** brackets in TeX: tall ones around a fraction, plain ones otherwise (stretchy brackets around x+5 look loose) */
export const brackets = (s: string): string => (s.includes('\\frac') ? `\\left(${s}\\right)` : `(${s})`)
/** a fraction as plain text: 3, -3, 3/4 */
export const fracPlain = (x: Frac): string => (x.d === 1n ? `${x.n}` : `${x.n}/${x.d}`)
/** a term added to something before it: +3, -\frac{3}{4}, or nothing for 0 */
const plus = (x: Frac): string => (x.n === 0n ? '' : x.n > 0n ? `+${fracTex(x)}` : fracTex(x))

/* ------------------------------------------------------------------------ square roots */

/** the whole square root, rounded down */
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new Error('negative')
  if (n < 2n) return n
  let x = BigInt(Math.floor(Math.sqrt(Number(n))))
  // Newton from a float guess, then a final nudge in both directions
  for (;;) {
    const y = (x + n / x) >> 1n
    if (y >= x) break
    x = y
  }
  while (x * x > n) x--
  while ((x + 1n) * (x + 1n) <= n) x++
  return x
}

/** n = k^2 m with m free of squares (n >= 0) */
export function sqrtSplit(n: bigint): { k: bigint; m: bigint } {
  if (n < 0n) throw new Error('negative')
  if (n === 0n) return { k: 0n, m: 1n }
  let k = 1n
  let m = n
  for (let p = 2n; p * p <= m; p++) {
    while (m % (p * p) === 0n) {
      m /= p * p
      k *= p
    }
  }
  return { k, m }
}

/** √n in TeX, simplified: 4, 2\sqrt{3}, \sqrt{7} */
export const sqrtTex = (n: bigint): string => {
  const { k, m } = sqrtSplit(n)
  if (m === 1n) return `${k}`
  return `${k === 1n ? '' : k}\\sqrt{${m}}`
}

/* ------------------------------------------------------------------------ the equation */

/** a x^2 + b x + c = 0 with a ≠ 0 */
export interface Quad {
  a: bigint
  b: bigint
  c: bigint
}
export const quad = (a: number | bigint, b: number | bigint, c: number | bigint): Quad => {
  const q = { a: BigInt(a), b: BigInt(b), c: BigInt(c) }
  if (q.a === 0n) throw new Error('a must not be 0')
  return q
}

export const discriminant = (q: Quad): bigint => q.b * q.b - 4n * q.a * q.c

/** a polynomial a x^2 + b x + c in TeX, with no zero terms and no 1 in front of x */
export function polyTex(a: bigint, b: bigint, c: bigint, v = 'x'): string {
  const parts: string[] = []
  const term = (k: bigint, s: string) => {
    if (k === 0n) return
    const sign = k < 0n ? '-' : parts.length ? '+' : ''
    const size = babs(k)
    parts.push(`${sign}${size === 1n && s ? '' : size}${s}`)
  }
  term(a, `${v}^2`)
  term(b, v)
  term(c, '')
  return parts.length ? parts.join('') : '0'
}
export const equationTex = (q: Quad, v = 'x'): string => `${polyTex(q.a, q.b, q.c, v)}=0`

/* ------------------------------------------------------------------------ roots */

/** the roots, smaller first: rational, one double root, (p ± k√m)/q, or complex (p ± k√m i)/q */
export type Roots =
  | { kind: 'rational'; r1: Frac; r2: Frac }
  | { kind: 'double'; r: Frac }
  | { kind: 'irrational'; p: bigint; k: bigint; m: bigint; q: bigint }
  | { kind: 'complex'; p: bigint; k: bigint; m: bigint; q: bigint }

export function roots(q: Quad): Roots {
  const D = discriminant(q)
  if (D === 0n) return { kind: 'double', r: frac(-q.b, 2n * q.a) }
  const { k, m } = sqrtSplit(babs(D))
  if (D > 0n && m === 1n) {
    const x = frac(-q.b - k, 2n * q.a)
    const y = frac(-q.b + k, 2n * q.a)
    return fnum(x) <= fnum(y) ? { kind: 'rational', r1: x, r2: y } : { kind: 'rational', r1: y, r2: x }
  }
  // (-b ± k√m) / 2a, with the sign of the denominator made positive and the common factor taken out
  let p = -q.b
  let kk = k
  let d = 2n * q.a
  if (d < 0n) {
    p = -p
    d = -d
  }
  const g = gcd(gcd(p, kk), d) || 1n
  p /= g
  kk /= g
  d /= g
  return { kind: D > 0n ? 'irrational' : 'complex', p, k: kk, m, q: d }
}

/** the real roots as numbers (none, one or two), smaller first */
export function realRoots(q: Quad): number[] {
  const r = roots(q)
  if (r.kind === 'rational') return [fnum(r.r1), fnum(r.r2)]
  if (r.kind === 'double') return [fnum(r.r)]
  if (r.kind === 'irrational') {
    const s = Number(r.k) * Math.sqrt(Number(r.m))
    return [(Number(r.p) - s) / Number(r.q), (Number(r.p) + s) / Number(r.q)]
  }
  return []
}

/** p ± k√m (or with i) over q, in TeX; `sign` picks one root ('-', '+') or both ('\\pm') */
function surdTex(p: bigint, k: bigint, m: bigint, q: bigint, sign: string, imag: boolean): string {
  const root = `${k === 1n ? '' : k}${m === 1n ? (k === 1n ? '1' : '') : `\\sqrt{${m}}`}${imag ? (m === 1n ? 'i' : '\\,i') : ''}`.replace(/^1i$/, 'i')
  const top = p === 0n ? `${sign === '+' ? '' : sign}${root}` : `${p}${sign}${root}`
  return q === 1n ? top : `\\frac{${top}}{${q}}`
}

/** the roots in TeX: one line per root, or one line for a double root; complex roots are written with i */
export function rootsTex(q: Quad): string[] {
  const r = roots(q)
  if (r.kind === 'rational') return [`x_1=${fracTex(r.r1)}`, `x_2=${fracTex(r.r2)}`]
  if (r.kind === 'double') return [`x_1=x_2=${fracTex(r.r)}`]
  const imag = r.kind === 'complex'
  return [`x_1=${surdTex(r.p, r.k, r.m, r.q, '-', imag)}`, `x_2=${surdTex(r.p, r.k, r.m, r.q, '+', imag)}`]
}
/** both roots in one line with ±, or the single root */
export function rootsPmTex(q: Quad): string {
  const r = roots(q)
  if (r.kind === 'rational') return `x_1=${fracTex(r.r1)},\\quad x_2=${fracTex(r.r2)}`
  if (r.kind === 'double') return `x=${fracTex(r.r)}`
  // a space after \pm, so that \pm i is not read as a command \pmi
  return `x=${surdTex(r.p, r.k, r.m, r.q, '\\pm ', r.kind === 'complex')}`
}

/** what the discriminant says */
export type Nature = 'two-rational' | 'two-irrational' | 'double' | 'none'
export function nature(q: Quad): Nature {
  const D = discriminant(q)
  if (D < 0n) return 'none'
  if (D === 0n) return 'double'
  const s = isqrt(D)
  return s * s === D ? 'two-rational' : 'two-irrational'
}

/* ------------------------------------------------------------------------ factoring */

/** a linear factor d x - n */
export interface Linear {
  d: bigint
  n: bigint
}
/** a x^2 + b x + c = k (d1 x - n1)(d2 x - n2) over the integers, when the roots are rational */
export interface Factored {
  k: bigint
  f1: Linear
  f2: Linear
}
export function factorInt(q: Quad): Factored | null {
  const r = roots(q)
  let r1: Frac
  let r2: Frac
  if (r.kind === 'rational') [r1, r2] = [r.r1, r.r2]
  else if (r.kind === 'double') [r1, r2] = [r.r, r.r]
  else return null
  // a(x - n1/d1)(x - n2/d2) = a/(d1 d2) · (d1 x - n1)(d2 x - n2), and a/(d1 d2) is a whole number (Gauss)
  const k = q.a / (r1.d * r2.d)
  if (k * r1.d * r2.d !== q.a) throw new Error('not an integer content')
  return { k, f1: { d: r1.d, n: r1.n }, f2: { d: r2.d, n: r2.n } }
}
const linearTex = (f: Linear, alone: boolean): string => {
  const x = `${f.d === 1n ? '' : f.d}x`
  if (f.n === 0n) return x
  const s = `${x}${f.n > 0n ? '-' : '+'}${babs(f.n)}`
  return alone ? s : `(${s})`
}
/** the factored form in TeX, such as 2(x-3)(2x+1), x(x-5) or (x+3)^2; null when the roots are not rational */
export function factorTex(q: Quad): string | null {
  const f = factorInt(q)
  if (!f) return null
  const k = f.k === 1n ? '' : f.k === -1n ? '-' : `${f.k}`
  const same = f.f1.d === f.f2.d && f.f1.n === f.f2.n
  if (same) return `${k}${f.f1.n === 0n ? `${linearTex(f.f1, true)}^2` : `${linearTex(f.f1, false)}^2`}`
  // the factor without a number (x) goes first, as in x(x-5)
  const [a, b] = f.f2.n === 0n ? [f.f2, f.f1] : [f.f1, f.f2]
  return `${k}${linearTex(a, false)}${linearTex(b, false)}`
}
/** the two linear equations the zero-product rule gives, in TeX */
export function zeroProductTex(q: Quad): string[] | null {
  const f = factorInt(q)
  if (!f) return null
  const eq = (l: Linear) => `${linearTex(l, true)}=0`
  if (f.f1.d === f.f2.d && f.f1.n === f.f2.n) return [eq(f.f1)]
  return [eq(f.f1), eq(f.f2)]
}

/* ------------------------------------------------------------------------ completing the square */

/** the vertex form a(x - h)^2 + k, with h = -b/2a and k = -D/4a */
export const vertex = (q: Quad): { h: Frac; k: Frac } => ({ h: frac(-q.b, 2n * q.a), k: frac(-discriminant(q), 4n * q.a) })

export function vertexFormTex(q: Quad, v = 'x'): string {
  const { h, k } = vertex(q)
  const a = q.a === 1n ? '' : q.a === -1n ? '-' : `${q.a}`
  const inside = h.n === 0n ? `${v}^2` : `${brackets(`${v}${plus(fneg(h))}`)}^2`
  return `${a}${inside}${plus(k)}`
}

/** √(D)/(2|a|) simplified, in TeX: k√m/d */
function halfRootTex(D: bigint, a: bigint): string {
  const { k, m } = sqrtSplit(D)
  const den = 2n * babs(a)
  const g = gcd(k, den) || 1n
  const kk = k / g
  const dd = den / g
  const top = m === 1n ? `${kk}` : `${kk === 1n ? '' : kk}\\sqrt{${m}}`
  return dd === 1n ? top : `\\frac{${top}}{${dd}}`
}

/** completing the square, one TeX line per step; the last step gives the roots (or says there are none, `none`) */
export function completeSquareSteps(q: Quad): { lines: string[]; none: boolean } {
  const lines: string[] = [equationTex(q)]
  const B = frac(q.b, q.a)
  const C = frac(q.c, q.a)
  const xx = `x^2${B.n === 0n ? '' : B.n === B.d ? '+x' : B.n === -B.d ? '-x' : `${plus(B)}x`}`
  if (q.a !== 1n) lines.push(`${xx}${plus(C)}=0`)
  // with c = 0 there is no number to move to the right
  if (C.n !== 0n) lines.push(`${xx}=${fracTex(fneg(C))}`)
  const half = frac(q.b, 2n * q.a)
  const right = frac(discriminant(q), 4n * q.a * q.a)
  if (q.b !== 0n) {
    const sq = fmul(half, half)
    lines.push(`${xx}+${brackets(fracTex(half))}^2=${fracTex(fneg(C))}+${fracTex(sq)}`)
    lines.push(`${brackets(`x${plus(half)}`)}^2=${fracTex(right)}`)
  }
  const D = discriminant(q)
  if (D < 0n) return { lines, none: true }
  const left = q.b === 0n ? 'x' : `x${plus(half)}`
  if (D === 0n) {
    lines.push(`${left}=0`)
    lines.push(`x=${fracTex(fneg(half))}`)
    return { lines, none: false }
  }
  lines.push(`${left}=\\pm${halfRootTex(D, q.a)}`)
  if (q.b !== 0n) lines.push(`x=${fracTex(fneg(half))}\\pm${halfRootTex(D, q.a)}`)
  lines.push(...rootsTex(q))
  return { lines, none: false }
}

/* ------------------------------------------------------------------------ the quadratic formula */

const par = (k: bigint): string => (k < 0n ? `(${k})` : `${k}`)

/** the quadratic formula, one TeX line per step */
export function formulaSteps(q: Quad): { lines: string[]; none: boolean } {
  const D = discriminant(q)
  const lines = [
    `x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}`,
    `x=\\frac{-${par(q.b)}\\pm\\sqrt{${par(q.b)}^2-4\\cdot${par(q.a)}\\cdot${par(q.c)}}}{2\\cdot${par(q.a)}}`,
    `x=\\frac{${-q.b}\\pm\\sqrt{${D}}}{${2n * q.a}}`,
  ]
  if (D < 0n) return { lines, none: true }
  if (D > 0n) {
    const { k, m } = sqrtSplit(D)
    if (k !== 1n) lines.push(`\\sqrt{${D}}=${sqrtTex(D)}`)
    if (m === 1n || k !== 1n) lines.push(`x=\\frac{${-q.b}\\pm${sqrtTex(D)}}{${2n * q.a}}`)
  }
  lines.push(...rootsTex(q))
  return { lines, none: false }
}

/* ------------------------------------------------------------------------ sum and product (Vieta) */

export const sumOfRoots = (q: Quad): Frac => frac(-q.b, q.a)
export const productOfRoots = (q: Quad): Frac => frac(q.c, q.a)

/** the equation x^2 - S x + P = 0 with whole coefficients, a > 0 and no common factor */
export function fromSumProduct(S: Frac, P: Frac): Quad {
  // multiply x^2 - S x + P by the lcm of the denominators
  const l = (S.d * P.d) / gcd(S.d, P.d)
  let a = l
  let b = (-S.n * l) / S.d
  let c = (P.n * l) / P.d
  const g = gcd(gcd(a, b), c) || 1n
  a /= g
  b /= g
  c /= g
  return { a, b, c }
}
export const fromRoots = (r1: Frac, r2: Frac): Quad => fromSumProduct(fadd(r1, r2), fmul(r1, r2))

/** symmetric expressions of the roots, from S and P alone */
export function symmetric(q: Quad): { S: Frac; P: Frac; squares: Frac; recip: Frac | null; cubes: Frac; diffSquared: Frac } {
  const S = sumOfRoots(q)
  const P = productOfRoots(q)
  return {
    S,
    P,
    squares: fsub(fmul(S, S), fmul(fint(2), P)),
    recip: P.n === 0n ? null : fdiv(S, P),
    cubes: fsub(fmul(fmul(S, S), S), fmul(fmul(fint(3), P), S)),
    diffSquared: fsub(fmul(S, S), fmul(fint(4), P)),
  }
}

/** a new equation whose roots are made from the roots α, β of q */
export type Transform = { t: 'shift'; k: number } | { t: 'scale'; k: number } | { t: 'recip' } | { t: 'square' } | { t: 'neg' }
export function transformed(q: Quad, tr: Transform): Quad | null {
  const S = sumOfRoots(q)
  const P = productOfRoots(q)
  switch (tr.t) {
    case 'shift': {
      const k = fint(tr.k)
      // (α+k) + (β+k) = S + 2k, (α+k)(β+k) = P + kS + k^2
      return fromSumProduct(fadd(S, fmul(fint(2), k)), fadd(fadd(P, fmul(k, S)), fmul(k, k)))
    }
    case 'scale': {
      if (tr.k === 0) return null
      const k = fint(tr.k)
      return fromSumProduct(fmul(k, S), fmul(fmul(k, k), P))
    }
    case 'recip':
      return P.n === 0n ? null : fromSumProduct(fdiv(S, P), fdiv(fint(1), P))
    case 'square':
      return fromSumProduct(fsub(fmul(S, S), fmul(fint(2), P)), fmul(P, P))
    case 'neg':
      return fromSumProduct(fneg(S), P)
  }
}

/* ------------------------------------------------------------------------ the graph */

export interface GraphInfo {
  opensUp: boolean
  vertex: { h: Frac; k: Frac }
  yIntercept: bigint
  crossings: number
  /** the parabola stays above (positive) or below (negative) the x-axis */
  definite: 'positive' | 'negative' | null
}
export function graphInfo(q: Quad): GraphInfo {
  const D = discriminant(q)
  return {
    opensUp: q.a > 0n,
    vertex: vertex(q),
    yIntercept: q.c,
    crossings: D > 0n ? 2 : D === 0n ? 1 : 0,
    definite: D < 0n ? (q.a > 0n ? 'positive' : 'negative') : null,
  }
}
export const valueAt = (q: Quad, x: number): number => Number(q.a) * x * x + Number(q.b) * x + Number(q.c)

/* ------------------------------------------------------------------------ the parameter k for a kind of roots */

/** the values of k for which x^2 + k x + c = 0 has one double root: k^2 = 4c */
export const doubleRootK = (c: bigint): bigint[] => {
  if (c < 0n) return []
  const s = isqrt(4n * c)
  if (s * s !== 4n * c) return []
  return s === 0n ? [0n] : [-s, s]
}

/* ------------------------------------------------------------------------ floating point: two ways to compute the roots */

/** the school formula in floating point; loses digits when b^2 is much larger than 4ac */
export function naiveRoots(a: number, b: number, c: number): [number, number] | null {
  const D = b * b - 4 * a * c
  if (D < 0) return null
  const s = Math.sqrt(D)
  return [(-b - s) / (2 * a), (-b + s) / (2 * a)]
}
/** the stable formula: the root that adds two numbers of the same sign first, then the other from x1 x2 = c/a */
export function stableRoots(a: number, b: number, c: number): [number, number] | null {
  const D = b * b - 4 * a * c
  if (D < 0) return null
  const s = Math.sqrt(D)
  if (b === 0) {
    const x = s / (2 * a)
    return x < -x ? [x, -x] : [-x, x]
  }
  const t = -(b + Math.sign(b) * s) / 2
  const x1 = t / a
  const x2 = t === 0 ? 0 : c / t
  return x1 < x2 ? [x1, x2] : [x2, x1]
}

/* ------------------------------------------------------------------------ a ball thrown upward */

export const G = 9.8

/** height h(t) = h0 + v t - 4.9 t^2: the top, the landing, and the times at a height H (none, one or two) */
export function throwInfo(h0: number, v: number, H: number): { top: number; topTime: number; land: number; times: number[] } {
  const a = -G / 2
  const topTime = v / G
  const top = h0 + (v * v) / (2 * G)
  const landRoots = stableRoots(a, v, h0) as [number, number]
  const land = Math.max(landRoots[0], landRoots[1])
  // a target at the very top is one double root; rounding can push D a hair below 0 there (h0 = 16, v = 21, H = 38.5
  // is such a case), so the top is tested before the discriminant
  if (Math.abs(H - top) < 1e-9 * Math.max(1, top)) return { top, topTime, land, times: [topTime] }
  const at = stableRoots(a, v, h0 - H)
  const times = !at ? [] : at.filter((t) => t >= -1e-12).map((t) => Math.max(0, t))
  return { top, topTime, land, times }
}

/* ------------------------------------------------------------------------ completing the square as areas */

/** x^2 + b x = c with b, c > 0 (al-Khwarizmi): the big square has side x + b/2 and area c + (b/2)^2 */
export function areaSquare(b: number, c: number): { x: number; side: number; bigArea: number; corner: number } {
  const corner = (b / 2) ** 2
  const bigArea = c + corner
  const side = Math.sqrt(bigArea)
  return { x: side - b / 2, side, bigArea, corner }
}

/** the two lines of the area picture for x^2 + b x = c: the corner (b/2)^2 added to both sides, then the completed square */
export function areaSteps(b: number, c: number): string[] {
  const half = fracTex(frac(BigInt(b), 2n))
  return [`x^2+${b}x+${brackets(half)}^2=${c}+${fracTex(frac(BigInt(b * b), 4n))}`, `${brackets(`x+${half}`)}^2=${fracTex(frac(BigInt(4 * c + b * b), 4n))}`]
}
/** the positive root of x^2 + b x = c (b, c > 0), the side the picture shows, in TeX */
export function areaRootTex(b: number, c: number): string {
  const lines = rootsTex(quad(1, b, -c))
  return lines[lines.length - 1].replace(/^x_[12]=(x_2=)?/, '')
}
