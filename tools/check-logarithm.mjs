/** Checks src/lib/logarithm.ts (the engine of the "Logarithms" article's widgets) and the numbers of the article against
 *  references that do not use it.
 *
 *   - exact logarithms: hundreds of pairs b, x of rational numbers (powers of a common root, perfect powers as bases, bases
 *     below 1, unrelated pairs and near misses) against SymPy's prime factorizations, where log_b x is rational exactly when
 *     the exponent vector of x is a rational multiple of that of b; and the perfect-power split b = s^u, with s^u read back
 *     and s itself not a perfect power;
 *   - the whole part of a logarithm (b^k ≤ x < b^(k+1), or the falling version for b < 1) against Python's Fractions, on
 *     exact powers and their nearest neighbors, where floating point is one off;
 *   - logOf: the refusals, and the values against mpmath at 30 digits;
 *   - the parser of typed numbers, on the forms it takes and the ones it refuses;
 *   - the six rules and the three false ones: both sides against mpmath, every true rule equal, every false one equal
 *     exactly when mpmath says so, and the refusals of numbers a rule cannot take;
 *   - digit counts, first and last digits: against the exact integers up to 20 000 digits, and against mpmath at 60 digits
 *     for powers up to 10^10 digits; the "risky" flag must be set wherever a double cannot tell;
 *   - the first digits of b, b², …, b^1000 against an exact count, and Benford's values;
 *   - the scales (pH, decibels, magnitudes), the slide rule (reading, index, power of ten), exponential equations, doubling
 *     time, the rule of 72 and half-life against mpmath;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under them;
 *   - the numbers typed in the article, recomputed, in both languages.
 *
 *  Run: npm run check:logarithm   Needs Python with sympy and mpmath. Exit 1 on any failure. LOG_FAST=1 runs a smaller set,
 *  LOG_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.LOG_FAST === '1'
const LIB = process.env.LOG_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'loga-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/logarithm.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'g.mjs'), logLevel: 'error' })
const G = await import(pathToFileURL(path.join(tmp, 'g.mjs')).href)

let bad = 0
let checks = 0
const ok = (cond, msg) => {
  checks++
  if (!cond) {
    bad++
    if (bad <= 40) console.log(msg)
  }
  return cond
}
let seed = 0x10ad
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const pick = (a) => a[Math.floor(rand() * a.length)]
const S = (x) => x.toString()
const fr = (f) => (f ? [S(f.n), S(f.d)] : null)
const jobs = []

/* ------------------------------------------------------------------ exact logarithms and perfect powers */

const ROOTS = [[2n, 1n], [3n, 1n], [5n, 1n], [6n, 1n], [10n, 1n], [12n, 1n], [2n, 3n], [5n, 7n], [1n, 2n], [1n, 10n], [18n, 1n], [7n, 4n], [72n, 1n], [3n, 10n]]
const Nx = FAST ? 150 : 450
{
  const pairs = []
  const addPair = (b, x) => pairs.push([b, x])
  // powers of one root: b = s^u, x = s^v
  for (let i = 0; i < Nx; i++) {
    const s = G.q(...pick(ROOTS))
    let u = ri(-6, 6)
    if (u === 0) u = 1
    const v = ri(-40, 40)
    addPair(G.qPow(s, u), G.qPow(s, v))
  }
  // unrelated pairs and near misses
  for (let i = 0; i < Nx / 2; i++) {
    const b = G.q(BigInt(ri(2, 500)), BigInt(ri(1, 40)))
    if (G.qEq(b, G.q(1n))) continue
    addPair(b, G.q(BigInt(ri(1, 10 ** 6)), BigInt(ri(1, 1000))))
    const p = G.qPow(b, ri(2, 9))
    addPair(b, G.q(p.n + 1n, p.d))
    addPair(b, G.q(p.n * 2n, p.d))
  }
  // the ones the article and the widget show
  for (const [b, x] of [[2, 8], [2, 32], [10, 1000], [8, 4], [27, 9], [4, 2], [3, 81], [2, 1024], [5, 25], [2, 10], [2, 50], [3, 50], [16, 8], [9, 27], [100, 1000]]) addPair(G.q(BigInt(b)), G.q(BigInt(x)))
  addPair(G.q(10n), G.q(1n, 100n))
  addPair(G.q(3n), G.q(1n, 9n))
  addPair(G.q(1n, 2n), G.q(8n))
  addPair(G.q(1n, 8n), G.q(2n))
  const items = pairs.map(([b, x]) => ({ b: fr(b), x: fr(x), got: fr(G.exactLog(b, x)) }))
  jobs.push({ kind: 'exact', items })
  const pp = []
  for (const r of [...ROOTS, [64n, 1n], [729n, 1n], [1024n, 243n], [4n, 9n], [36n, 1n], [1n, 1000n], [2n ** 60n, 1n], [3n ** 40n, 5n ** 20n], [10n ** 15n, 1n], [99n, 1n], [10n ** 15n - 1n, 1n]]) {
    for (const k of [1, 2, 3, 5, 6]) {
      const a = G.qPow(G.q(...r), k)
      if (G.qEq(a, G.q(1n))) continue
      const { s, u } = G.perfectPower(a)
      pp.push({ a: fr(a), s: fr(s), u })
    }
  }
  jobs.push({ kind: 'perfect', items: pp })
}

/* ------------------------------------------------------------------ the whole part of a logarithm */

{
  const items = []
  const BASES = [[2n, 1n], [10n, 1n], [3n, 1n], [1n, 2n], [3n, 2n], [7n, 1n], [1n, 10n], [2n, 3n], [101n, 100n], [5n, 4n]]
  for (let i = 0; i < (FAST ? 120 : 360); i++) {
    const b = G.q(...pick(BASES))
    const k = ri(-60, 60)
    const p = G.qPow(b, k)
    const tiny = 10n ** BigInt(ri(10, 30))
    for (const x of [p, G.q(p.n * tiny + 1n, p.d * tiny), G.q(p.n * tiny - 1n, p.d * tiny), G.q(BigInt(ri(1, 10 ** 9)), BigInt(ri(1, 10 ** 4)))]) {
      if (x.n <= 0n) continue
      items.push({ b: fr(b), x: fr(x), got: G.floorLog(b, x) })
    }
  }
  // far from 1 in the exponent: an estimate only, so it may be one off
  const far = []
  for (const [b, x] of [[[1000001n, 1000000n], [10n, 1n]], [[999999n, 1000000n], [1n, 10n]], [[2n, 1n], [10n ** 900n, 1n]]]) far.push({ b, x, got: G.floorLog(G.q(...b), G.q(...x)) })
  jobs.push({ kind: 'floor', items, far: far.map((f) => ({ b: f.b.map(S), x: f.x.map(S), got: f.got })) })
}

/* ------------------------------------------------------------------ logOf */

{
  ok(G.logOf({ kind: 'q', q: G.q(1n) }, G.q(5n)).status === 'base', 'base 1 is refused')
  ok(G.logOf({ kind: 'q', q: G.q(0n) }, G.q(5n)).status === 'base', 'base 0 is refused')
  ok(G.logOf({ kind: 'q', q: G.q(-2n) }, G.q(4n)).status === 'base', 'base -2 is refused')
  ok(G.logOf({ kind: 'q', q: G.q(2n) }, G.q(0n)).status === 'arg', 'log of 0 is refused')
  ok(G.logOf({ kind: 'q', q: G.q(2n) }, G.q(-8n)).status === 'arg', 'log of -8 is refused')
  ok(G.logOf({ kind: 'e' }, G.q(-1n)).status === 'arg', 'ln of -1 is refused')
  const r = G.logOf({ kind: 'q', q: G.q(10n) }, G.q(1000n))
  ok(r.status === 'ok' && r.value === 3 && r.exact && G.qEq(r.exact, G.q(3n)) && r.k === 3, `log10 1000 is exactly 3: ${JSON.stringify({ ...r, exact: fr(r.exact) })}`)
  const e1 = G.logOf({ kind: 'e' }, G.q(1n))
  ok(e1.value === 0 && e1.exact && G.qEq(e1.exact, G.q(0n)), 'ln 1 = 0 exactly')
  const items = []
  for (let i = 0; i < (FAST ? 60 : 200); i++) {
    const base = rand() < 0.2 ? { kind: 'e' } : { kind: 'q', q: G.q(BigInt(ri(1, 300)), BigInt(ri(1, 30))) }
    if (base.kind === 'q' && G.qEq(base.q, G.q(1n))) continue
    const x = G.q(BigInt(ri(1, 10 ** 9)), BigInt(ri(1, 10 ** 5)))
    const res = G.logOf(base, x)
    items.push({ b: base.kind === 'e' ? null : fr(base.q), x: fr(x), value: res.value, k: res.k })
  }
  // numerators past 2^53, where Number() would round
  for (const x of [G.q(10n ** 30n + 1n), G.q(3n ** 70n, 2n ** 40n), G.q(1n, 10n ** 28n)]) {
    const res = G.logOf({ kind: 'q', q: G.q(10n) }, x)
    items.push({ b: ['10', '1'], x: fr(x), value: res.value, k: res.k })
  }
  jobs.push({ kind: 'logof', items })
}

/* ------------------------------------------------------------------ the parser */

{
  const want = [
    ['8', [8n, 1n]], ['0.001', [1n, 1000n]], ['0,5', [1n, 2n]], ['1/8', [1n, 8n]], ['2^10', [1024n, 1n]], ['2^-3', [1n, 8n]], ['2^(-3)', [1n, 8n]],
    ['−4', [-4n, 1n]], ['  12 ', [12n, 1n]], ['1,5/3', [1n, 2n]], ['6/4', [3n, 2n]], ['0.5^2', [1n, 4n]], ['1/2^3', [1n, 8n]], ['(1/2)^3', null],
    ['10^20', [10n ** 20n, 1n]], ['10^31', null], ['2^65', null], ['0^-1', null], ['1/0', null], ['abc', null], ['', null], ['1e5', null],
    ['10000000000000000', null], ['999999999999999', [999999999999999n, 1n]], ['3.14', [157n, 50n]], ['-2,25', [-9n, 4n]], ['2^0', [1n, 1n]],
  ]
  for (const [s, w] of want) {
    const got = G.parseNumber(s)
    const fine = w === null ? got === null : got !== null && got.n === w[0] && got.d === w[1]
    ok(fine, `parseNumber(${JSON.stringify(s)}) = ${JSON.stringify(fr(got))}, expected ${JSON.stringify(w && w.map(S))}`)
  }
}

/* ------------------------------------------------------------------ the rules */

{
  const items = []
  const nums = () => (rand() < 0.3 ? pick([1, 2, 3, 4, 5, 8, 10, 16, 100, 0.5, 0.1, 2.5]) : Math.round(10 ** (rand() * 6 - 2) * 1000) / 1000 || 0.001)
  for (const rule of G.RULES) {
    for (let i = 0; i < (FAST ? 40 : 120); i++) {
      const a = rand() < 0.5 ? pick([2, 10, 3, 0.5, Math.E, 1.5, 7, 0.1]) : nums()
      if (a === 1) continue
      const m = nums()
      const n = rule.id === 'power' || rule.id === 'square' ? pick([2, 3, -1, 0.5, 5, -2.5, 0, 1]) : nums()
      const c = G.checkRule(rule.id, a, m, n)
      if (!c.ok) continue
      items.push({ id: rule.id, valid: rule.valid, a, m, n, lhs: c.lhs, rhs: c.rhs, equal: c.equal })
    }
    // the coincidences the article mentions
  }
  for (const [id, a, m, n] of [['sum', 10, 2, 2], ['sum', 2, 2, 2], ['sum', 10, 3, 1.5], ['sum', 10, 2, 2.001], ['ratio', 10, 100, 2.0001], ['square', 10, 100, 2.0002], ['ratio', 10, 1, 7], ['square', 10, 10, 2], ['square', 2, 4, 1], ['square', 10, 100, 2], ['product', 2, 4, 8], ['chain', 2, 9, 32], ['swap', 8, 2, 1], ['power', 3, 9, 5]]) {
    const c = G.checkRule(id, a, m, n)
    items.push({ id, valid: G.RULES.find((r) => r.id === id).valid, a, m, n, lhs: c.lhs, rhs: c.rhs, equal: c.equal })
  }
  jobs.push({ kind: 'rules', items })
  ok(G.RULES.length === 10 && G.RULES.filter((r) => r.valid).length === 7, 'seven rules and three traps')
  const refuse = [
    ['product', 1, 2, 3, 'base'], ['product', 0, 2, 3, 'base'], ['product', -2, 2, 3, 'base'], ['product', 2, 0, 3, 'm'], ['product', 2, -1, 3, 'm'], ['product', 2, 3, 0, 'n'],
    ['quotient', 2, 3, -1, 'n'], ['base', 2, 3, 1, 'n'], ['ratio', 2, 3, 1, 'n'], ['swap', 2, 1, 3, 'm'], ['chain', 2, 1, 3, 'm'], ['sum', 2, 3, -3, 'n'], ['inverse', 2, 3, 0, 'n'],
  ]
  for (const [id, a, m, n, why] of refuse) {
    const c = G.checkRule(id, a, m, n)
    ok(!c.ok && c.problem === why, `checkRule(${id}, ${a}, ${m}, ${n}) refuses with ${why}: ${JSON.stringify(c)}`)
  }
  for (const [id, a, m, n] of [['power', 2, 8, -2], ['power', 2, 8, 0], ['square', 10, 100, -1], ['chain', 2, 9, 1]]) ok(G.checkRule(id, a, m, n).ok, `checkRule(${id}, ${a}, ${m}, ${n}) is allowed`)
  const big = G.checkRule('power', 10, 1e10, 100)
  ok(big.ok && big.equal && Math.abs(big.lhs - 1000) < 1e-9, `log10((1e10)^100) = 1000 though the power overflows: ${JSON.stringify(big)}`)
}

/* ------------------------------------------------------------------ digits */

{
  const items = []
  for (let i = 0; i < (FAST ? 80 : 240); i++) {
    const b = BigInt(ri(2, 999))
    const e = ri(1, Math.floor(20000 / Math.log10(Number(b))))
    const d = G.digitInfo(b, e)
    items.push({ b: S(b), e, ...d })
  }
  for (let i = 0; i < (FAST ? 80 : 240); i++) {
    const b = BigInt(ri(2, 10 ** 6))
    const e = ri(Math.ceil(20001 / Math.log10(Number(b))), 2e9)
    items.push({ b: S(b), e, ...G.digitInfo(b, e) })
  }
  for (const [b, e] of [[2n, 64], [2n, 100], [3n, 100], [2n, 136279841], [9n, 387420489], [2n, 50], [10n, 5], [10n, 30000], [10n, 999999999], [100n, 123456789], [1000n, 7777777], [2n, 82589933], [2n, 1000], [7n, 7],
    // e·log₁₀ b within e·2^-52 of a whole number (found from the continued fractions of log₁₀ b): the count must be flagged
    [2n, 1923400330], [3n, 6121395679], [5n, 1923400330], [7n, 1807150594], [13n, 1543803271], [997n, 768478666], [99n, 1733445206]]) items.push({ b: S(b), e, ...G.digitInfo(b, e) })
  jobs.push({ kind: 'digits', items })
  const f = G.firstDigits(2n, 1000)
  jobs.push({ kind: 'first', items: [{ b: '2', N: 1000, ...f }, { b: '3', N: 1000, ...G.firstDigits(3n, 1000) }, { b: '7', N: 500, ...G.firstDigits(7n, 500) }] })
  ok(JSON.stringify(f.counts) === '[301,176,125,97,79,69,56,52,45]', `first digits of 2^1..2^1000: ${f.counts}`)
}

/* ------------------------------------------------------------------ scales, slide rule, equations */

{
  const items = []
  for (const h of [1e-7, 1e-5, 1e-2, 3.2e-4, 10 ** -12.5]) items.push({ f: 'pH', x: h, got: G.pH(h) })
  for (const p of [7, 5, 2, 8.1, 12.5, 0]) items.push({ f: 'hydrogen', x: p, got: G.hydrogen(p) })
  for (const r of [1, 1000, 1e6, 2, 1e13]) items.push({ f: 'decibels', x: r, got: G.decibels(r) })
  for (const d of [0, 3, 10, 30, 60, 130]) items.push({ f: 'intensity', x: d, got: G.intensityRatio(d) })
  for (const [m1, m2] of [[7.5, 9.1], [6.3, 9.1], [5, 6], [5, 7], [9.5, 9.1]]) {
    items.push({ f: 'energy', x: [m1, m2], got: G.energyRatio(m1, m2) })
    items.push({ f: 'amplitude', x: [m1, m2], got: G.amplitudeRatio(m1, m2) })
  }
  for (const r of [1, 2, 5, 6, 9, 10, 15, 72, 0.5]) {
    items.push({ f: 'double', x: r, got: G.doublingTime(r) })
    items.push({ f: 'rule72', x: r, got: G.ruleOf72(r) })
  }
  for (const [fr_, hl] of [[0.5, 5730], [0.25, 5730], [0.1, 5730], [0.01, 1600], [0.9, 30]]) items.push({ f: 'decay', x: [fr_, hl], got: G.decayTime(fr_, hl) })
  for (const [k, b, c] of [[1, 2, 10], [5, 2, 40], [1, 3, 50], [10, 1.06, 20], [2, 0.5, 0.25], [-3, 2, -24], [1, 2, -8], [1, 1, 5], [1, -2, 4], [0, 2, 3], [1, 0, 0]]) {
    // JSON writes NaN and Infinity as null, which would pass for "no solution": send them as a word
    const got = G.solveExponential(k, b, c)
    items.push({ f: 'solve', x: [k, b, c], got: got === null || Number.isFinite(got) ? got : `not finite: ${got}` })
  }
  jobs.push({ kind: 'scales', items })

  let badSlide = 0
  for (let i = 0; i < (FAST ? 300 : 1500); i++) {
    const a = 1 + rand() * 9
    const b = 1 + rand() * 9
    for (const op of ['mul', 'div']) {
      const r = G.slide(a, b, op)
      const want = op === 'mul' ? a * b : a / b
      const power = Math.floor(Math.log10(want))
      const fine =
        Math.abs(r.value - want) <= 1e-12 * want &&
        r.reading >= 1 && r.reading < 10 &&
        Math.abs(r.reading * 10 ** r.power - want) <= 1e-12 * want &&
        r.power === power &&
        (r.index === 'right') === (power !== 0) &&
        Math.abs(r.posA - Math.log10(a)) < 1e-15 && Math.abs(r.posB - Math.log10(b)) < 1e-15 &&
        Math.abs(10 ** r.posResult - r.reading) < 1e-12 * r.reading && r.posResult >= 0 && r.posResult < 1
      if (!fine) {
        badSlide++
        if (badSlide < 4) console.log(`slide(${a}, ${b}, ${op}) = ${JSON.stringify(r)}, want ${want}`)
      }
    }
  }
  ok(badSlide === 0, `slide rule readings (${badSlide} wrong)`)
  const s23 = G.slide(2, 3, 'mul')
  ok(Math.abs(s23.value - 6) < 1e-12 && s23.index === 'left', '2 × 3 = 6 on the left index')
  const s64 = G.slide(6, 4, 'mul')
  ok(Math.abs(s64.value - 24) < 1e-12 && s64.index === 'right' && s64.power === 1 && Math.abs(s64.reading - 2.4) < 1e-12, '6 × 4 = 24 on the right index')
  const d63 = G.slide(6, 3, 'div')
  ok(Math.abs(d63.value - 2) < 1e-12 && d63.index === 'left', '6 ÷ 3 = 2')
  const d26 = G.slide(2, 8, 'div')
  ok(Math.abs(d26.value - 0.25) < 1e-12 && d26.power === -1 && Math.abs(d26.reading - 2.5) < 1e-12, '2 ÷ 8 = 0.25, read 2.5')
  // products that land exactly on the end of the scale: read 1 on the next decade, never 10
  for (const [a, b] of [[2, 5], [4, 2.5], [8, 1.25], [1.6, 6.25]]) {
    const r = G.slide(a, b, 'mul')
    ok(r.reading === 1 && r.power === 1 && r.index === 'right' && r.value === 10, `${a} × ${b} = 10 is read as 1 on the next decade: ${JSON.stringify(r)}`)
  }
  const d22 = G.slide(3, 3, 'div')
  ok(d22.reading === 1 && d22.power === 0 && d22.index === 'left', '3 ÷ 3 = 1 on the left index')
}

/* ------------------------------------------------------------------ small things random inputs rarely reach */

ok(G.qEq(G.q(1n, -2n), G.q(-1n, 2n)) && G.q(1n, -2n).d === 2n && G.q(-6n, -4n).n === 3n, 'a negative denominator moves its sign up')
ok(G.qEq(G.qPow(G.q(-2n), -3), G.q(-1n, 8n)) && G.qEq(G.qPow(G.q(-2n, 3n), -2), G.q(9n, 4n)), 'negative bases to negative powers')
ok(G.qEq(G.exactLog(G.q(7n), G.q(1n)), G.q(0n)) && G.qEq(G.exactLog(G.q(1n, 3n), G.q(1n)), G.q(0n)), 'log of 1 is 0 in every base')
ok(G.exactLog(G.q(1n), G.q(1n)) === null && G.exactLog(G.q(-8n), G.q(4n)) === null && G.exactLog(G.q(2n), G.q(-8n)) === null, 'no exact log for base 1, a negative base or a negative number')
{
  const r = G.logOf({ kind: 'q', q: G.q(5n) }, G.q(1n))
  ok(r.value === 0 && r.k === 0 && r.exact && G.qEq(r.exact, G.q(0n)), 'log5 1 = 0')
}
for (const [b, e] of [[10n, 30000], [10n, 999999999], [100n, 123456789], [1000n, 7777777]]) {
  const d = G.digitInfo(b, e)
  const j = b.toString().length - 1
  ok(d.digits === j * e + 1 && !d.risky, `${b}^${e} has exactly ${j * e + 1} digits, without a doubt: ${JSON.stringify(d)}`)
}

/* ------------------------------------------------------------------ Python */

const py = String.raw`
import json, sys
from fractions import Fraction as F
from sympy import factorint
import mpmath as mp

sys.set_int_max_str_digits(0)
jobs = json.load(open(sys.argv[1]))
out = []

def fr(p):
    return None if p is None else F(int(p[0]), int(p[1]))

def vec(x):
    v = {}
    for p, e in factorint(x.numerator).items():
        v[p] = v.get(p, 0) + e
    for p, e in factorint(x.denominator).items():
        v[p] = v.get(p, 0) - e
    return v

def exact_log(b, x):
    if b <= 0 or b == 1 or x <= 0:
        return None
    if x == 1:
        return F(0)
    vb, vx = vec(b), vec(x)
    p = next(iter(vb))
    t = F(vx.get(p, 0), vb[p])
    for q in set(vb) | set(vx):
        if F(vx.get(q, 0)) != t * vb.get(q, 0):
            return None
    return t

def perfect(a):
    v = [e for e in vec(a).values() if e != 0]
    from math import gcd
    g = 0
    for e in v:
        g = gcd(g, abs(e))
    return g

def floor_log(b, x):
    mp.mp.dps = 60
    k = int(mp.floor(mp.log(mp.mpf(x.numerator) / x.denominator) / mp.log(mp.mpf(b.numerator) / b.denominator)))
    if b > 1:
        while b ** k > x: k -= 1
        while b ** (k + 1) <= x: k += 1
    else:
        while b ** k < x: k -= 1
        while b ** (k + 1) >= x: k += 1
    return k

def close(a, b, rel=1e-12):
    return abs(a - b) <= rel * max(1, abs(a), abs(b))

for job in jobs:
    msgs = []
    kind = job['kind']
    if kind == 'exact':
        for it in job['items']:
            b, x = fr(it['b']), fr(it['x'])
            want = exact_log(b, x)
            got = fr(it['got'])
            if want is not None and abs(want.numerator) > 400 * want.denominator:
                continue
            if want != got:
                msgs.append(f'exactLog({b}, {x}) = {got}, SymPy says {want}')
    elif kind == 'perfect':
        for it in job['items']:
            a, s, u = fr(it['a']), fr(it['s']), it['u']
            if s ** u != a:
                msgs.append(f'perfectPower({a}): {s}^{u} is not it')
            elif perfect(s) != 1 or perfect(a) != u:
                msgs.append(f'perfectPower({a}) = {s}^{u}, but the largest power is {perfect(a)}')
    elif kind == 'floor':
        for it in job['items']:
            b, x = fr(it['b']), fr(it['x'])
            want = floor_log(b, x)
            if want != it['got']:
                msgs.append(f'floorLog({b}, {x}) = {it["got"]}, exactly {want}')
        mp.mp.dps = 60
        for it in job['far']:
            b = mp.mpf(int(it['b'][0])) / int(it['b'][1])
            x = mp.mpf(int(it['x'][0])) / int(it['x'][1])
            want = int(mp.floor(mp.log(x) / mp.log(b)))
            if abs(want - it['got']) > 1:
                msgs.append(f'floorLog far out = {it["got"]}, mpmath {want}')
    elif kind == 'logof':
        mp.mp.dps = 30
        for it in job['items']:
            x = fr(it['x'])
            lx = mp.log(mp.mpf(x.numerator)) - mp.log(x.denominator)
            if it['b'] is None:
                want = lx
            else:
                b = fr(it['b'])
                want = lx / (mp.log(mp.mpf(b.numerator)) - mp.log(b.denominator))
                if it['k'] != floor_log(b, x):
                    msgs.append(f'logOf({b}, {x}).k = {it["k"]}, exactly {floor_log(b, x)}')
            if not close(float(want), it['value'], 1e-13):
                msgs.append(f'logOf({it["b"]}, {x}) = {it["value"]}, mpmath {want}')
    elif kind == 'rules':
        mp.mp.dps = 40
        for it in job['items']:
            a, m, n = mp.mpf(it['a']), mp.mpf(it['m']), mp.mpf(it['n'])
            L = lambda base, v: mp.log(v) / mp.log(base)
            i = it['id']
            if i == 'product': l, r = L(a, m * n), L(a, m) + L(a, n)
            elif i == 'quotient': l, r = L(a, m / n), L(a, m) - L(a, n)
            elif i == 'power': l, r = L(a, m ** n), n * L(a, m)
            elif i == 'base': l, r = L(a, m), L(n, m) / L(n, a)
            elif i == 'swap': l, r = L(a, m), 1 / L(m, a)
            elif i == 'inverse': l, r = a ** L(a, m), m
            elif i == 'chain': l, r = L(a, m) * L(m, n), L(a, n)
            elif i == 'sum': l, r = L(a, m + n), L(a, m) + L(a, n)
            elif i == 'ratio': l, r = L(a, m) / L(a, n), L(a, m) - L(a, n)
            elif i == 'square': l, r = L(a, m) ** n, n * L(a, m)
            tag = f'{i}(a={it["a"]}, m={it["m"]}, n={it["n"]})'
            if isinstance(l, mp.mpc) or isinstance(r, mp.mpc):
                # a negative log to a fractional power: no real value, and the engine must not claim one
                if (isinstance(l, mp.mpc) and it['lhs'] is not None) or (isinstance(r, mp.mpc) and it['rhs'] is not None) or it['equal']:
                    msgs.append(f'{tag}: no real value, engine gives {it["lhs"]} and {it["rhs"]}')
                continue
            if not (close(float(l), it['lhs'], 1e-9) or abs(float(l) - it['lhs']) < 1e-9):
                msgs.append(f'{tag}: left side {it["lhs"]}, mpmath {l}')
            if not (close(float(r), it['rhs'], 1e-9) or abs(float(r) - it['rhs']) < 1e-9):
                msgs.append(f'{tag}: right side {it["rhs"]}, mpmath {r}')
            diff = abs(l - r) / max(1, abs(l), abs(r))
            if it['valid'] and not it['equal']:
                msgs.append(f'{tag}: a true rule reported unequal')
            if not it['valid']:
                if diff < 1e-12 and not it['equal']:
                    msgs.append(f'{tag}: equal (diff {diff}) but reported unequal')
                if diff > 1e-7 and it['equal']:
                    msgs.append(f'{tag}: unequal (diff {diff}) but reported equal')
    elif kind == 'digits':
        for it in job['items']:
            b, e = int(it['b']), it['e']
            mp.mp.dps = 60
            Lx = e * mp.log10(b)
            if Lx <= 20000:
                s = str(b ** e)
                want = (len(s), s[:6], s[-6:])
                if (it['digits'], it['lead'], it['tail']) != want or not it['exact'] or it['sig'] != min(6, len(s)):
                    msgs.append(f'digitInfo({b}, {e}) = {it["digits"]}, {it["lead"]}..{it["tail"]}; exact {want}')
            elif str(b).rstrip('0') == '1':
                # a power of ten is counted exactly, no doubt about it
                if it['digits'] != (len(str(b)) - 1) * e + 1 or it['risky']:
                    msgs.append(f'digitInfo({b}, {e}) = {it["digits"]} digits, risky {it["risky"]}')
            else:
                d = int(mp.floor(Lx)) + 1
                frac = Lx - mp.floor(Lx)
                sig = it['sig']
                lead = int(mp.floor(mp.power(10, frac) * 10 ** (sig - 1)))
                if sig < 3 or len(it['lead']) != sig:
                    msgs.append(f'digitInfo({b}, {e}) trusts only {sig} leading digits ({it["lead"]})')
                near = min(frac, 1 - frac)
                margin = 4 * 2.220446049250313e-16 * float(Lx)
                if it['exact']:
                    msgs.append(f'digitInfo({b}, {e}) claims exact past 20000 digits')
                if it['digits'] != d and not it['risky']:
                    msgs.append(f'digitInfo({b}, {e}) = {it["digits"]} digits, mpmath {d}, not flagged risky')
                if near < margin / 4 and not it['risky']:
                    msgs.append(f'digitInfo({b}, {e}): fractional part {near} but not flagged risky')
                if abs(int(it['lead']) - lead) > 1 and near > 1e-6:
                    msgs.append(f'digitInfo({b}, {e}) leads {it["lead"]}, mpmath {lead}')
                if not close(float(Lx), it['log10'], 1e-14):
                    msgs.append(f'digitInfo({b}, {e}).log10 = {it["log10"]}, mpmath {Lx}')
    elif kind == 'first':
        for it in job['items']:
            b, N = int(it['b']), it['N']
            c = [0] * 9
            p = 1
            for k in range(N):
                p *= b
                c[int(str(p)[0]) - 1] += 1
            if c != it['counts']:
                msgs.append(f'firstDigits({b}, {N}) = {it["counts"]}, exactly {c}')
            for d in range(1, 10):
                if not close(float(mp.log10(1 + mp.mpf(1) / d)), it['benford'][d - 1], 1e-15):
                    msgs.append(f'Benford {d}: {it["benford"][d - 1]}')
    elif kind == 'scales':
        mp.mp.dps = 30
        for it in job['items']:
            f, x, got = it['f'], it['x'], it['got']
            if f == 'pH': want = -mp.log10(x)
            elif f == 'hydrogen': want = mp.power(10, -mp.mpf(x))
            elif f == 'decibels': want = 10 * mp.log10(x)
            elif f == 'intensity': want = mp.power(10, mp.mpf(x) / 10)
            elif f == 'energy': want = mp.power(10, mp.mpf(1.5) * (mp.mpf(x[1]) - x[0]))
            elif f == 'amplitude': want = mp.power(10, mp.mpf(x[1]) - x[0])
            elif f == 'double': want = mp.log(2) / mp.log(1 + mp.mpf(x) / 100)
            elif f == 'rule72': want = mp.mpf(72) / x
            elif f == 'decay': want = x[1] * mp.log(x[0]) / mp.log(mp.mpf(1) / 2)
            elif f == 'solve':
                k, b, c = x
                want = None if (b <= 0 or b == 1 or k == 0 or c / k <= 0) else mp.log(mp.mpf(c) / k) / mp.log(b)
            if want is None or got is None or isinstance(got, str):
                if want is not None or got is not None:
                    msgs.append(f'{f}({x}) = {got}, want {want}')
            elif not close(float(want), got, 1e-12):
                msgs.append(f'{f}({x}) = {got}, mpmath {want}')
    elif kind == 'claims':
        for name, v, want, places in job['items']:
            if abs(v - want) > 0.5 * 10 ** -places + 1e-12:
                msgs.append(f'the article says {name} is {want}, it is {v}')
    out.append(msgs)
json.dump(out, open(sys.argv[2], 'w'))
`

/* ------------------------------------------------------------------ the numbers the article states */

const l10 = Math.log10
const ln = Math.log
const claims = [
  ['log2 10', ln(10) / ln(2), 3.3219, 4],
  ['log10 2', l10(2), 0.30103, 5],
  ['ln 10', ln(10), 2.302585, 6],
  ['ln 2', ln(2), 0.693147, 6],
  ['log 16', l10(16), 1.204, 3],
  ['log 4', l10(4), 0.602, 3],
  ['log3 50', ln(50) / ln(3), 3.5609, 4],
  ['x of 3^(2x-1) = 50', (ln(50) / ln(3) + 1) / 2, 2.2804, 4],
  ['doubling at 6%', G.doublingTime(6), 11.9, 1],
  ['doubling at 9%', G.doublingTime(9), 8.04, 2],
  ['rule of 72 at 9%', G.ruleOf72(9), 8, 0],
  ['carbon-14 at 10%', G.decayTime(0.1, 5730), 19035, 0],
  ['log10 2^100', 100 * l10(2), 30.103, 3],
  ['10^0.103', 10 ** (100 * l10(2) - 30), 1.268, 3],
  ['digits of the record prime, log', 136279841 * l10(2), 41024319.9, 1],
  ['log2 10^6', Math.log2(1e6), 19.93, 2],
  ['10^1.5', 10 ** 1.5, 31.6, 1],
  ['Aceh vs Palu', G.energyRatio(7.5, 9.1), 251, 0],
  ['10^0.3', 10 ** 0.3, 1.995, 3],
  ['e', Math.E, 2.718, 3],
  ['log2 x / log x', 1 / l10(2), 3.32, 2],
  ['ln x / log x', ln(10), 2.303, 3],
  ['log 50', l10(50), 1.699, 3],
  ['log 50 / log 2', l10(50) / l10(2), 5.644, 3],
  ['log2 50', Math.log2(50), 5.64, 2],
  ['50 log10 2', 50 * l10(2), 15.05, 2],
  ['Benford 1', l10(2) * 100, 30.1, 1],
]
jobs.push({ kind: 'claims', items: claims })

const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-1500)}`)) {
  console.log(`logarithm check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  for (const m of res[i]) ok(false, m)
  ok(res[i].length === 0, `${job.kind} job ${i}`)
})

/* ------------------------------------------------------------------ the article: samples run, facts stated */

const textFile = path.join(ROOT, 'src/content/articles/logarithms.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8') : ''
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i)
  return i < 0 || j < 0 ? '' : text.slice(i, j)
}
const runSample = (lang, code, want) => {
  const f = path.join(tmp, lang === 'py' ? 'sample.py' : 'sample.mjs')
  fs.writeFileSync(f, code)
  const r = spawnSync(lang === 'py' ? 'python' : 'node', [f], { encoding: 'utf8' })
  const got = r.stdout.trim().split(/\r?\n/)
  ok(code && r.status === 0 && JSON.stringify(got) === JSON.stringify(want), `the ${lang} sample prints ${JSON.stringify(got)}, its comments say ${JSON.stringify(want)}`)
}
runSample('py', sample('import math\n\n# the three built-in', '\n# 3.0 10.0'), sample('# 3.0 10.0', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean))
runSample('js', sample('// Math.log is the natural log', '\n// 3 10 1'), sample('// 3 10 1', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean))

// exact facts behind the prose
ok((2n ** 100n).toString() === '1267650600228229401496703205376', '2^100 written out')
ok((2n ** 50n).toString() === '1125899906842624', '2^50 written out')
ok((2n ** 64n).toString().length === 20 && (10n ** 16n - 1n).toString().length === 16, '2^64 has 20 digits, 10^16 - 1 has 16')
ok(G.digitInfo(2n, 136279841).digits === 41024320 && !G.digitInfo(2n, 136279841).risky, 'the record prime has 41 024 320 digits')
ok(Math.floor(Math.log2(8e9)) + 1 === 33 && (1000000).toString(2).length === 20, '33 halvings for 8 billion, 20 bits for a million')
ok(4 * (4 - 2) === 8 && -2 * (-2 - 2) === 8 && 3 * (3 + 6) === 27 && -9 * (-9 + 6) === 27, 'the roots of the two log equations')
ok(2 ** 5 === 32 && 10 ** 3 === 1000 && 3 ** 4 === 81 && 2 ** 6 === 64 && 5 * 2 ** 3 === 40, 'small powers')
for (const [b, x, p, r] of [[2, 32, 5, 1], [10, 1000, 3, 1], [10, 0.01, -2, 1], [3, 1 / 9, -2, 1], [4, 2, 1, 2], [8, 4, 2, 3], [27, 9, 2, 3], [8, 2, 1, 3], [5, 25, 2, 1], [10, 0.001, -3, 1]]) {
  const xq = x < 1 && x > 0 ? G.q(1n, BigInt(Math.round(1 / x))) : G.q(BigInt(x))
  const e = G.exactLog(G.q(BigInt(b)), xq)
  ok(e && e.n === BigInt(p) && e.d === BigInt(r), `log_${b} ${x} = ${p}/${r} as the table says`)
}
ok(G.checkRule('product', 2, 4, 8).equal && Math.abs(G.checkRule('product', 2, 4, 8).lhs - 5) < 1e-12, 'log2 32 = log2 4 + log2 8')
ok(Math.abs(G.checkRule('chain', 2, 9, 32).lhs - 5) < 1e-12, 'log2 9 · log9 32 = 5')
ok(Math.abs(G.checkRule('swap', 8, 2, 1).lhs - 1 / 3) < 1e-12, 'log8 2 = 1/3')
ok(Math.abs(G.checkRule('power', 3, 9, 5).lhs - 10) < 1e-12, 'log3 9^5 = 10')
ok(G.checkRule('sum', 10, 2, 2).equal && !G.checkRule('sum', 10, 2, 8).equal, 'the lucky case m = n = 2, and log(2 + 8) ≠ log 2 + log 8')
ok(G.QUAKES.some((q) => q.en === 'Aceh 2004' && q.m === 9.1) && G.QUAKES.some((q) => q.en === 'Palu 2018' && q.m === 7.5), 'Aceh 9.1 and Palu 7.5 in the widget')
ok(G.SOUNDS.some((s) => s.db === 30) && G.SOUNDS.some((s) => s.db === 60) && G.ACIDS.some((a) => a.ph === 5 && a.en === 'black coffee') && G.ACIDS.some((a) => a.ph === 2 && a.en === 'lemon juice') && G.ACIDS.some((a) => a.ph === 7), 'whisper, conversation, coffee, lemon and water in the widget')
ok(10 ** 7 / 10 ** 5 === 100 && 10 ** 7 / 10 ** 2 === 100000 && 10 ** -4 / 10 ** -6 > 99.99 && 10 ** -4 / 10 ** -6 < 100.01, 'pH ratios: 100, 100 000, tomato vs milk 100')

for (const w of [
  // English
  '$\\log_{10}1000=3$ because $10^3=1000$',
  '$\\log_2 8=3$ because $2^3=8$',
  '| $\\log_{10}0.01$ | $10^{-2}=0.01$ | $-2$ |',
  '| $\\log_8 4$ | $8^{2/3}=4$ | $\\frac23$ |',
  '$\\log_2 10=\\frac{\\log 10}{\\log 2}=\\frac{1}{0.30103}\\approx3.3219$',
  '$\\frac{\\ln10}{\\ln2}=\\frac{2.302585}{0.693147}$',
  '$\\log(2+8)=1$, while $\\log2+\\log8=\\log16\\approx1.204$',
  '$\\log 8-\\log 2=\\log 4\\approx0.602$',
  '$x=\\frac{\\log10}{\\log2}\\approx3.3219.$',
  '\\frac{\\ln50}{\\ln3}\\approx3.5609$, and $x\\approx2.2804$',
  '\\approx11.9\\ \\mathrm{years}',
  '$72\\div6=12$ years',
  'at $9\\%$ it says $8$ years and the true value is $8.04$',
  '\\approx19\\,035\\ \\mathrm{years}',
  '$x^2-2x-8=0$, with roots $4$ and $-2$',
  '=100\\log_{10}2\\approx30.103$',
  '$10^{0.103}\\approx1.268$',
  '$2^{100}\\approx1.268\\times10^{30}.$',
  '$1\\,267\\,650\\,600\\,228\\,229\\,401\\,496\\,703\\,205\\,376$',
  '\\approx41\\,024\\,319.9$, so $41\\,024\\,320$ digits',
  '$\\log_2 10^6\\approx19.93$',
  '=33$ comparisons',
  '$301$ of them start with $1$ and only $45$ with $9$',
  '$10^{1.5}\\approx31.6$',
  '$10^{1.5\\cdot1.6}\\approx251$',
  '$10^{0.3}\\approx1.995$',
  '$\\log_2 x$ is $3.32$ times $\\log x$',
  // Indonesian
  '| $\\log_{10}0{,}01$ | $10^{-2}=0{,}01$ | $-2$ |',
  '=\\frac{1}{0{,}30103}\\approx3{,}3219$',
  '$\\frac{\\ln10}{\\ln2}=\\frac{2{,}302585}{0{,}693147}$',
  '$\\log2+\\log8=\\log16\\approx1{,}204$',
  '$x\\approx2{,}2804$',
  '\\approx11{,}9\\ \\mathrm{tahun}',
  'nilai sebenarnya $8{,}04$',
  '\\approx19\\,035\\ \\mathrm{tahun}',
  '=100\\log_{10}2\\approx30{,}103$',
  '$10^{0{,}103}\\approx1{,}268$',
  '\\approx41\\,024\\,319{,}9$, jadi $41\\,024\\,320$ digit',
  '$\\log_2 10^6\\approx19{,}93$',
  '$10^{1{,}5}\\approx31{,}6$',
  '$10^{1{,}5\\cdot1{,}6}\\approx251$',
  '$10^{0{,}3}\\approx1{,}995$',
  '$\\log_2 x$ adalah $3{,}32$ kali $\\log x$',
  'sekitar $30{,}1\\%$ diawali $1$',
  'Rp10 juta',
  // practice and FAQ
  "answer: 5.643856189774724, tol: 0.01",
  'answer: 2 / 3, tol: 0.01',
  '$\\lfloor15.05\\rfloor+1=16$',
  'ln x is about 2.303 times log x',
  'ln x kira-kira 2,303 kali log x',
  'which is about 3.32',
  'and it starts with 1.268',
  'dan diawali 1,268',
]) ok(text.includes(w), `the article states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `logarithm check: ${checks} checks, 0 failure(s)` : `logarithm check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
