/** Checks src/lib/ftc.ts (the engine of the widgets of the article "The Fundamental Theorem of Calculus") and the
 *  numbers of the article against references that do not use it.
 *
 *   - every antiderivative written down in the engine against its function (a numerical derivative) and against
 *     Simpson's rule, the Gaussian one also against the known value of erf(1);
 *   - the area function for every lower limit and every slider step, F' = f away from the jump, the corner at the jump;
 *   - the difference quotient against the average of f, squeezed between the smallest and largest value;
 *   - integrals with variable limits: the value against Simpson, the derivative against a numerical derivative of the
 *     value and against the closed form;
 *   - evaluation with F(b) − F(a): every constant cancels, Riemann sums creep to the value;
 *   - net change and total change from the antiderivative against sums of the rate and of its absolute value;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are computed again);
 *   - the tables and numbers typed in the article, in both languages, and the practice answers;
 *   - every TeX command of the widgets through the site's own renderer.
 *
 *  Run: npm run check:ftc   Exit 1 on any failure. FTC_FAST=1 skips the slowest parts, FTC_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.FTC_FAST === '1'
const LIB = process.env.FTC_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ftc-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/ftc.ts'), 'd.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/fundamental-theorem-of-calculus.ts'), 'a.mjs')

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
const near = (x, y, tol = 1e-9) => Math.abs(x - y) <= tol
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const range = (m, n) => Array.from({ length: Math.max(0, n - m + 1) }, (_, i) => m + i)
const simpson = (f, a, b, n = 2000) => {
  if (a === b) return 0
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h)
  return (s * h) / 3
}
/** Simpson's rule across a list of cut points (for functions with a jump or a kink). */
const piece = (f, a, b, cuts = []) => {
  const pts = [a, ...cuts.filter((c) => c > a && c < b), b]
  let s = 0
  // each piece is smooth, but f may take its other value exactly at the cut: sample just inside the ends and add the two thin strips back
  for (let i = 1; i < pts.length; i++) {
    const d = 1e-9 * (pts[i] - pts[i - 1])
    s += simpson(f, pts[i - 1] + d, pts[i] - d, 1200) + (f(pts[i - 1] + d) + f(pts[i] - d)) * d
  }
  return s
}
const midpoint = (f, a, b, n) => {
  const h = (b - a) / n
  let s = 0
  for (let k = 0; k < n; k++) s += f(a + (k + 0.5) * h)
  return s * h
}
const deriv = (F, x, e = 1e-5) => (F(x + e) - F(x - e)) / (2 * e)

/* ------------------------------------------------------------------ 1. the area-so-far function */

const ACCF = {
  cosine: { f: Math.cos, lo: 0, hi: 6.5, corner: null },
  parabola: { f: (t) => (t - 1) * (t - 3), lo: 0, hi: 4.5, corner: null },
  jump: { f: (t) => (t < 2 ? 2.5 : 0.5), lo: 0, hi: 4, corner: 2 },
  gauss: { f: (t) => Math.exp(-t * t), lo: 0, hi: 3, corner: null },
}
ok(same(D.ACC_KEYS, Object.keys(ACCF)) && D.STEP === 0.05 && same(D.LOWERS, [0, 1, 2]), 'the accumulation cases')
for (const [key, r] of Object.entries(ACCF)) {
  const c = D.ACC[key]
  ok(c.key === key && c.lo === r.lo && c.hi === r.hi && c.corner === r.corner, `${key}: data`)
  // the slider: whole steps of 0.05 from lo to hi
  ok(D.kMax(c) === Math.round((r.hi - r.lo) / 0.05) && near(D.xAt(c, 0), r.lo) && near(D.xAt(c, D.kMax(c)), r.hi), `${key}: slider ends`)
  for (let k = 0; k <= D.kMax(c); k++) ok(near(D.xAt(c, k), r.lo + k * 0.05, 1e-9), `${key}: x of step ${k}`)
  if (r.corner !== null) ok(D.xAt(c, Math.round((r.corner - r.lo) / 0.05)) === r.corner, `${key}: the corner is a slider position`)
  for (const a of D.LOWERS) {
    for (let k = 0; k <= D.kMax(c); k += 1) {
      const x = D.xAt(c, k)
      const want = x >= a ? piece(r.f, a, x, r.corner === null ? [] : [r.corner]) : -piece(r.f, x, a, r.corner === null ? [] : [r.corner])
      if (!ok(near(D.accum(c, a, x), want, 1e-9), `${key} a=${a}: area to ${x}: ${D.accum(c, a, x)} against ${want}`)) break
      // F' = f wherever f is continuous
      if (r.corner === null || Math.abs(x - r.corner) > 1e-3) ok(near(deriv((t) => D.accum(c, a, t), x), r.f(x), 1e-6), `${key} a=${a}: slope at ${x}`)
    }
    ok(near(D.accum(c, a, a), 0) && near(D.accum(c, a, 3) - D.accum(c, 0, 3), -D.accum(c, 0, a), 1e-12), `${key} a=${a}: no area at a, and a shifts F by a constant`)
  }
  // the lower limit only shifts the curve: F_a(x) − F_0(x) does not depend on x
  for (const a of D.LOWERS) ok(range(0, 20).every((i) => near(D.accum(c, a, r.lo + ((r.hi - r.lo) * i) / 20) - D.accum(c, 0, r.lo + ((r.hi - r.lo) * i) / 20), -D.accum(c, 0, a), 1e-12)), `${key}: a only shifts F by ${a}`)
  const dense = range(0, 20000).map((i) => r.f(r.lo + ((r.hi - r.lo) * i) / 20000))
  const vr = D.valueRange(c)
  ok(near(vr.min, Math.min(...dense), 5e-3) && near(vr.max, Math.max(...dense), 5e-3) && vr.min <= Math.min(...range(0, 400).map((i) => r.f(r.lo + ((r.hi - r.lo) * i) / 400))) + 1e-12, `${key}: value range`)
  for (const a of D.LOWERS) {
    const ar = D.accRange(c, a)
    const ys = range(0, 8000).map((i) => D.accum(c, a, r.lo + ((r.hi - r.lo) * i) / 8000))
    ok(near(ar.min, Math.min(...ys), 2e-3) && near(ar.max, Math.max(...ys), 2e-3), `${key} a=${a}: range of F`)
  }
}
// the jump: F has a corner at 2, slopes 2.5 on the left and 0.5 on the right
{
  const c = D.ACC.jump
  const left = (D.accum(c, 0, 2) - D.accum(c, 0, 2 - 1e-6)) / 1e-6
  const right = (D.accum(c, 0, 2 + 1e-6) - D.accum(c, 0, 2)) / 1e-6
  ok(near(left, 2.5, 1e-6) && near(right, 0.5, 1e-6) && c.f(2 - 1e-6) === 2.5 && c.f(2 + 1e-6) === 0.5 && c.f(2) === 0.5, 'the corner of the area function')
}
// the Gaussian one has no formula: its series against the known erf(1) = 0.8427007929497149, and against Simpson
{
  const g = D.ACC.gauss
  ok(near(D.gaussArea(1), (Math.sqrt(Math.PI) / 2) * 0.8427007929497149, 1e-12), 'the series for ∫ exp(−t²) at 1')
  ok(near(D.gaussArea(3), (Math.sqrt(Math.PI) / 2) * 0.9999779095030014, 1e-12) && near(D.gaussArea(-1.2), -D.gaussArea(1.2), 1e-13), 'the series at 3 (erf 3 = 0.99997790950300) and its oddness')
  ok(g.G === D.gaussArea, 'the gauss curve uses the series')
}

/* ------------------------------------------------------------------ 2. the difference quotient */

ok(same(D.DIFF_KEYS, ['parabola', 'cosine', 'gauss']) && same(D.DIFF_HS, [1, 0.5, 0.25, 0.1, 0.01, 0.001]), 'difference cases')
for (const key of D.DIFF_KEYS) {
  const c = D.ACC[key]
  const f = ACCF[key].f
  ok(near(D.diffMax(c) * 0.05, c.hi - 1 - c.lo, 1e-9), `${key}: slider stops one unit before the end`)
  for (let k = 0; k <= D.diffMax(c); k += FAST ? 7 : 1) {
    const x = D.xAt(c, k)
    for (const h of D.DIFF_HS) {
      const Q = D.quotient(c, x, h)
      ok(near(Q, simpson(f, x, x + h, 800) / h, 1e-9), `${key} x=${x} h=${h}: the quotient is the average of f`)
      const w = D.heights(c, x, h)
      const fine = range(0, 4000).map((i) => f(x + (h * i) / 4000))
      ok(near(w.min, Math.min(...fine), 1e-4 * Math.max(1, h)) && near(w.max, Math.max(...fine), 1e-4 * Math.max(1, h)), `${key} x=${x} h=${h}: smallest and largest`)
      ok(w.min - 1e-9 <= Q && Q <= w.max + 1e-9, `${key} x=${x} h=${h}: the average is squeezed`)
      ok(Math.abs(Q - f(x)) <= Math.max(w.max - f(x), f(x) - w.min) + 1e-9, `${key} x=${x} h=${h}: the gap is smaller than the spread`)
    }
    ok(Math.abs(D.quotient(c, x, 0.001) - f(x)) <= Math.abs(D.quotient(c, x, 1) - f(x)) + 1e-9, `${key} x=${x}: the thin strip is closer`)
  }
}

/* ------------------------------------------------------------------ 3. limits that depend on x */

const CH = {
  sine: { g: Math.sin, u: (x) => x * x, du: (x) => 2 * x, v: () => 0, dv: () => 0, answer: (x) => 2 * x * Math.sin(x * x), tex: ['\\int_0^{x^2}\\sin t\\,dt', '2x\\sin\\left(x^2\\right)'], lo: 0, hi: 2 },
  poly: { g: (t) => t * t + 1, u: () => 5, du: () => 0, v: (x) => x, dv: () => 1, answer: (x) => -(x * x + 1), tex: ['\\int_x^{5}\\left(t^2+1\\right)dt', '-\\left(x^2+1\\right)'], lo: 0, hi: 3 },
  cosine: { g: Math.cos, u: (x) => x, du: () => 1, v: (x) => -x, dv: () => -1, answer: (x) => 2 * Math.cos(x), tex: ['\\int_{-x}^{x}\\cos t\\,dt', '2\\cos x'], lo: 0, hi: 3 },
  recip: { g: (t) => 1 / t, u: Math.sqrt, du: (x) => 1 / (2 * Math.sqrt(x)), v: () => 1, dv: () => 0, answer: (x) => 1 / (2 * x), tex: ['\\int_1^{\\sqrt{x}}\\frac{dt}{t}', '\\dfrac{1}{2x}'], lo: 0.25, hi: 4 },
  gauss: { g: (t) => Math.exp(-t * t), u: (x) => x * x, du: (x) => 2 * x, v: (x) => x, dv: () => 1, answer: (x) => 2 * x * Math.exp(-(x ** 4)) - Math.exp(-x * x), tex: ['\\int_x^{x^2}e^{-t^2}\\,dt', '2x\\,e^{-x^4}-e^{-x^2}'], lo: 0, hi: 1.5 },
}
ok(same(D.CHAIN_KEYS, Object.keys(CH)), 'chain cases')
for (const [key, r] of Object.entries(CH)) {
  const c = D.CHAIN[key]
  ok(c.tex === r.tex[0] && c.answerTex === r.tex[1] && c.lo === r.lo && c.hi === r.hi, `${key}: TeX and domain`)
  ok(D.chainMax(c) === Math.round((r.hi - r.lo) / 0.05) && near(D.chainX(c, 0), r.lo) && near(D.chainX(c, D.chainMax(c)), r.hi), `${key}: slider`)
  for (let k = 0; k <= D.chainMax(c); k++) {
    const x = D.chainX(c, k)
    ok(near(c.g(c.u(x)), r.g(r.u(x))) && near(c.du(x), r.du(x)) && near(c.dv(x), r.dv(x)), `${key} ${x}: g, u', v'`)
    ok(near(c.du(x), deriv(r.u, x, 1e-6), 1e-6) && near(c.dv(x), deriv(r.v, x, 1e-6), 1e-6), `${key} ${x}: the derivatives of the limits`)
    const value = simpson(r.g, r.v(x), r.u(x), 1600)
    ok(near(D.chainValue(c, x), value, 1e-9), `${key} ${x}: the value ${D.chainValue(c, x)} against Simpson ${value}`)
    const d = D.chainDerivative(c, x)
    const t = D.chainTerms(c, x)
    ok(near(d, r.answer(x), 1e-9) && near(d, t.upper - t.lower) && near(t.upper, r.g(r.u(x)) * r.du(x)) && near(t.lower, r.g(r.v(x)) * r.dv(x)), `${key} ${x}: the derivative ${d} against ${r.answer(x)}`)
    if (!(key === 'recip' && x < 0.3)) ok(near(d, deriv((q) => simpson(r.g, r.v(q), r.u(q), 400), x, 1e-4), 5e-7), `${key} ${x}: the derivative against Simpson's values`)
    ok(near(d, deriv((q) => D.chainValue(c, q), x), 5e-7), `${key} ${x}: the derivative against its own values`)
  }
}

/* ------------------------------------------------------------------ 4. evaluating with an antiderivative */

const EV = {
  square: { f: (x) => x * x, a: 1, b: 3, value: 26 / 3 },
  sine: { f: Math.sin, a: 0, b: Math.PI, value: 2 },
  root: { f: Math.sqrt, a: 0, b: 4, value: 16 / 3 },
  recip: { f: (x) => 1 / x, a: 1, b: 4, value: Math.log(4) },
  exp: { f: Math.exp, a: 0, b: 2, value: Math.exp(2) - 1 },
}
ok(same(D.EVAL_KEYS, Object.keys(EV)) && same(D.EVAL_NS, [2, 5, 10, 50, 200]) && same(D.EVAL_CONSTANTS, [0, 3, -5]), 'evaluation cases')
for (const [key, r] of Object.entries(EV)) {
  const e = D.EVAL[key]
  ok(e.a === r.a && near(e.b, r.b) && near(e.value, r.value) && near(D.evalValue(e), r.value), `${key}: data`)
  ok(near(simpson(r.f, r.a, r.b, 4000), r.value, key === 'root' ? 1e-5 : 1e-9), `${key}: the integral by Simpson`)
  for (let i = 0; i <= 40; i++) {
    const x = r.a + ((r.b - r.a) * i) / 40
    if (key === 'root' && i === 0) continue
    ok(near(deriv(e.F, x, 1e-6), r.f(x), 1e-6) && near(e.f(x), r.f(x)), `${key}: F' = f at ${x}`)
  }
  for (const C of D.EVAL_CONSTANTS) ok(near(D.evalValue(e, C), r.value, 1e-12), `${key}: the constant ${C} cancels`)
  const err = (rule, n) => Math.abs(D.evalSum(e, rule, n) - r.value)
  for (const rule of ['left', 'right', 'mid']) for (const n of D.EVAL_NS) ok(near(D.evalSum(e, rule, n), manual(rule, r.f, r.a, r.b, n)), `${key} ${rule} ${n}: the sum`)
  ok(err('right', 200) < err('right', 2) && err('left', 200) < err('left', 2) && err('mid', 200) < err('mid', 2), `${key}: sums creep to the value`)
  ok(err('mid', 50) < err('right', 50) && err('mid', 50) < err('left', 50), `${key}: the midpoint is the closest`)
  // the left and right sums fall on either side for an increasing or a decreasing function
  const dir = r.f(r.b) - r.f(r.a)
  // (the sine rises and falls, so neither end sum has to lie on one side: it is left out)
  if (key !== 'sine') ok(dir > 0 ? D.evalSum(e, 'left', 50) < r.value && D.evalSum(e, 'right', 50) > r.value : D.evalSum(e, 'left', 50) > r.value && D.evalSum(e, 'right', 50) < r.value, `${key}: which side the sums fall on`)
}
function manual(rule, f, a, b, n) {
  const h = (b - a) / n
  let s = 0
  for (let k = 1; k <= n; k++) s += f(rule === 'left' ? a + (k - 1) * h : rule === 'right' ? a + k * h : a + (k - 0.5) * h)
  return s * h
}
ok(D.EVAL.square.valueTex === '\\dfrac{26}{3}' && D.EVAL.recip.valueTex === '\\ln 4' && D.EVAL.exp.valueTex === 'e^2-1', 'value TeX')

/* ------------------------------------------------------------------ 5. net change and total change */

const NT = {
  motion: { rate: (t) => 3 * t * t - 18 * t + 24, zeros: [2, 4], lo: 0, hi: 5, step: 0.5, init: 3, from: 0, to: 5, scale: [1, 1] },
  tank: { rate: (t) => 6 - 2 * t, zeros: [3], lo: 0, hi: 5, step: 0.5, init: 4, from: 0, to: 5, scale: [1, 1] },
  cost: { rate: (x) => 12 + 0.02 * x, zeros: [], lo: 0, hi: 400, step: 20, init: 500, from: 100, to: 300, scale: [1, 1000] },
}
ok(same(D.NET_KEYS, Object.keys(NT)), 'net cases')
for (const [key, r] of Object.entries(NT)) {
  const c = D.NET[key]
  ok(same(c.zeros, r.zeros) && c.lo === r.lo && c.hi === r.hi && c.step === r.step && c.init === r.init && c.from === r.from && c.to === r.to && c.scale.en === r.scale[0] && c.scale.id === r.scale[1], `${key}: data`)
  ok(D.netMax(c) === Math.round((r.hi - r.lo) / r.step) && near(D.netAt(c, D.netMax(c)), r.hi) && near(D.netAt(c, 0), r.lo), `${key}: slider`)
  ok(r.from >= r.lo && r.to <= r.hi && r.from < r.to && Number.isInteger(Math.round((r.from - r.lo) / r.step)) && near(D.netAt(c, Math.round((r.from - r.lo) / r.step)), r.from) && near(D.netAt(c, Math.round((r.to - r.lo) / r.step)), r.to), `${key}: the default window is on the slider`)
  // the places where the rate changes sign, and nowhere else
  for (const z of r.zeros) ok(near(r.rate(z), 0) && r.rate(z - 0.01) * r.rate(z + 0.01) < 0, `${key}: zero at ${z}`)
  let last = 0
  let changes = 0
  for (let i = 0; i <= 8000; i++) {
    const s = Math.sign(r.rate(r.lo + ((r.hi - r.lo) * i) / 8000))
    if (s !== 0) {
      if (last !== 0 && s !== last) changes++
      last = s
    }
  }
  ok(changes === r.zeros.length, `${key}: sign changes ${changes}`)
  for (let t = r.lo; t <= r.hi + 1e-9; t += r.step) ok(near(deriv(c.G, t, 1e-5), r.rate(t), 1e-5) && near(c.rate(t), r.rate(t)), `${key}: G' = rate at ${t}`)
  for (let i = 0; i < D.netMax(c); i++) {
    for (let j = i + 1; j <= D.netMax(c); j++) {
      const s = D.netAt(c, i)
      const T = D.netAt(c, j)
      const n = piece(r.rate, s, T, r.zeros)
      const tot = piece((t) => Math.abs(r.rate(t)), s, T, r.zeros)
      ok(near(D.net(c, s, T), n, 1e-8), `${key} ${s}-${T}: net ${D.net(c, s, T)} against ${n}`)
      ok(near(D.total(c, s, T), tot, 1e-8) && D.total(c, s, T) >= Math.abs(D.net(c, s, T)) - 1e-12, `${key} ${s}-${T}: total ${D.total(c, s, T)} against ${tot}`)
      ok(near(D.amount(c, s, T), r.init + n, 1e-8) && D.amount(c, s, s) === r.init, `${key} ${s}-${T}: the amount is the start plus the net change`)
      if (!r.zeros.some((z) => z > s && z < T)) ok(near(Math.abs(D.net(c, s, T)), D.total(c, s, T), 1e-12), `${key} ${s}-${T}: no sign change, so the total is the net change`)
    }
  }
}

/* ------------------------------------------------------------------ the numbers typed in the article */

const art = A.body
const sec = (id) => art.sections.find((s) => s.id === id)
const textOf = (id, lang) => sec(id).blocks.filter((b) => b.kind === 'text').map((b) => b.text[lang]).join('\n').replace(/\r\n/g, '\n')
const decimals = (s, lang) => (lang === 'id' ? s.replace(/\{,\}/g, '.') : s)
const has = (id, lang, needle) => ok(decimals(textOf(id, lang), lang).includes(needle), `${id} ${lang}: ${needle}`)
const rows = (id, lang) =>
  decimals(textOf(id, lang), lang)
    .split('\n')
    .filter((l) => l.startsWith('|') && !l.startsWith('|---'))
    .map((l) => l.slice(1, -1).split('|').map((c) => c.trim()))
const strip = (c) => c.replace(/^\$|\$$/g, '')
/** the value of a simple number written as TeX: integers, decimals, \frac{a}{b}, \frac43 */
const val = (t) =>
  Function(
    `return ${strip(t)
      .replace(/\\frac(\d)(\d)/g, '($1/$2)')
      .replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)')}`,
  )()

for (const lang of ['en', 'id']) {
  // 1. the area function of t² − 4t + 3 from 0
  const acc = rows('area-so-far', lang)
  ok(acc.length === 2 && same(acc[0].map(strip), ['x', '0', '1', '2', '3', '4']), `${lang}: the area table header ${JSON.stringify(acc[0])}`)
  const par = D.ACC.parabola
  ok(acc[1].slice(1).every((c, i) => near(val(c), D.accum(par, 0, i), 1e-12)) && acc[1].length === 6, `${lang}: the area function values ${JSON.stringify(acc[1])}`)
  has('area-so-far', lang, '\\frac{x^3}{3}-2x^2+3x')
  ok(near(deriv((t) => D.accum(par, 0, t), 1), 0, 1e-6) && near(deriv((t) => D.accum(par, 0, t), 3), 0, 1e-6) && D.accum(par, 0, 1) > D.accum(par, 0, 0.9) && D.accum(par, 0, 1) > D.accum(par, 0, 1.1) && D.accum(par, 0, 3) < D.accum(par, 0, 2.9) && D.accum(par, 0, 3) < D.accum(par, 0, 3.1), 'F has its high at 1 and its low at 3')

  // 2. the corner of the jump
  has('part-1', lang, '2.5')
  has('part-1', lang, '0.5')
  has('part-1', lang, '\\cos\\left(x^2\\right)')
  has('part-1', lang, 'F(x+h)-F(x)=\\int_x^{x+h}f(t)\\,dt')

  // 3. limits that depend on x: the table of five integrals is the engine's own
  const ch = rows('variable-limits', lang).slice(1)
  ok(ch.length === 5 && D.CHAIN_KEYS.every((k, i) => ch[i][0] === `$${D.CHAIN[k].tex}$` && ch[i][1] === `$${D.CHAIN[k].answerTex}$`), `${lang}: the variable-limits table ${JSON.stringify(ch)}`)
  for (const s of ['\\sin\\left(x^2\\right)\\cdot2x', '-\\left(x^2+1\\right)', '\\cos x\\cdot1-\\cos(-x)\\cdot(-1)=2\\cos x', '1-\\cos\\left(x^2\\right)', '\\int_c^{u(x)}g-\\int_c^{v(x)}g']) has('variable-limits', lang, s)

  // 4. evaluation
  has('part-2', lang, '\\left[\\frac{x^3}{3}\\right]_1^3=9-\\frac13=\\frac{26}{3}')
  has('part-2', lang, '\\left[-\\cos x\\right]_0^\\pi=1-(-1)=2')
  has('part-2', lang, '\\left[\\ln x\\right]_1^4=\\ln4')
  has('part-2', lang, '\\left[-\\frac1x\\right]_{-1}^{1}=-2')
  ok(near(simpson((x) => x * x, 1, 3), 26 / 3) && near(simpson(Math.sin, 0, Math.PI), 2) && near(simpson((x) => 1 / x, 1, 4), Math.log(4), 1e-9), 'the three worked integrals')
  ok(near(D.EVAL.square.value, 9 - 1 / 3) && near(D.EVAL.sine.F(Math.PI) - D.EVAL.sine.F(0), 1 - -1), 'the worked brackets')

  // 5. net change
  const nm = rows('net-change', lang).slice(1)
  const m = D.NET.motion
  const parts = [[0, 2], [2, 4], [4, 5]].map(([a, b]) => D.net(m, a, b))
  ok(nm.length === 3 && same(parts, [20, -4, 4]) && same(nm.map((r) => Number(r[1].replace(/^\$s\(\d\)-s\(\d\)=(-?\d+)\$$/, '$1'))), parts), `${lang}: the motion table ${JSON.stringify(nm)}`)
  ok(D.net(m, 0, 5) === 20 && D.total(m, 0, 5) === 28 && m.init + D.net(m, 0, 5) === 23, 'motion numbers')
  for (const s of ['20-4+4=20', '20+4+4=28', '3+20=23', 't^3-9t^2+24t', '3(t-2)(t-4)']) has('net-change', lang, s)
  const tk = D.NET.tank
  ok(D.net(tk, 0, 3) === 9 && D.net(tk, 3, 5) === -4 && D.net(tk, 0, 5) === 5, 'tank numbers')
  has('net-change', lang, '$9$ m³')
  has('net-change', lang, '$4$ m³')
  has('net-change', lang, '$5$ m³')
  const co = D.NET.cost
  ok(near(D.net(co, 100, 300), 3200) && near(D.net(co, 100, 300) * co.scale.id, 3200000) && co.scale.id === 1000, 'cost numbers')
  if (lang === 'en') has('net-change', lang, "c'(x)=12+0.02x")
  else has('net-change', lang, "c'(x)=12.000+20x")
  has('net-change', lang, lang === 'en' ? '=3200$ dollars' : '=3.200.000$ rupiah')
  ok(near(simpson((x) => 12 + 0.02 * x, 100, 300), 3200) && near(simpson((x) => 12000 + 20 * x, 100, 300), 3200000, 1e-6), 'the marginal cost integral')

  // 6. total area of x³ − 4x on [−2, 3]
  const ta = rows('total-area-with-the-theorem', lang).slice(1)
  const f3 = (x) => x ** 3 - 4 * x
  const F3 = (x) => x ** 4 / 4 - 2 * x * x
  const pieces = [[-2, 0], [0, 2], [2, 3]]
  ok(ta.length === 3 && ta.every((r, i) => near(val(r[2]), F3(pieces[i][1]) - F3(pieces[i][0]), 1e-12) && near(Math.abs(val(r[2])), val(r[3]), 1e-12)), `${lang}: the total-area table ${JSON.stringify(ta)}`)
  ok(pieces.every(([a, b]) => near(simpson(f3, a, b, 800), F3(b) - F3(a), 1e-9)) && [-2, 0, 2].every((z) => f3(z) === 0), 'the pieces of x³ − 4x')
  ok(near(pieces.reduce((s, [a, b]) => s + Math.abs(F3(b) - F3(a)), 0), 57 / 4) && near(F3(3) - F3(-2), 25 / 4), 'total area 57/4 and integral 25/4')
  has('total-area-with-the-theorem', lang, '\\frac{57}{4}=14.25')
  has('total-area-with-the-theorem', lang, '\\frac94-(-4)')

  // 7. the bell curve
  const nf = rows('no-formula', lang)
  const xs = [0.5, 1, 2, 3]
  ok(nf.length === 2 && same(nf[0].slice(1).map((c) => Number(strip(c))), xs) && same(nf[1].slice(1).map((c) => strip(c)), xs.map((x) => D.gaussArea(x).toFixed(6))), `${lang}: the bell table ${JSON.stringify(nf)}`)
  ok(near(simpson((t) => Math.exp(-t * t), 0, 3, 6000), D.gaussArea(3), 1e-10) && near(Math.sqrt(Math.PI) / 2, 0.886227, 5e-7), 'the bell values')
  has('no-formula', lang, '\\frac{\\sqrt\\pi}{2}\\approx0.886227')
  ok(near(deriv(D.gaussArea, 1.3), Math.exp(-1.69), 1e-8) && near(deriv((x) => simpson((t) => 1 / t, 1, x, 800), 2.5), 1 / 2.5, 1e-6), 'F′ = e^(−x²) and ln as an integral')

  // 8. the history: every year in both languages
  for (const y of ['1668', '1670', '1665', '1686', '1823']) has('history', lang, y)

  // the key points
  const kp = art.keyPoints.map((k) => k[lang]).join(' ')
  for (const s of ['\\frac{d}{dx}\\int_a^x f(t)\\,dt=f(x)', 'F(b)-F(a)', 'f(u(x))\\,u\'(x)', '\\int_0^x e^{-t^2}\\,dt']) ok(kp.includes(s), `${lang}: key points ${s}`)
}

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
const answers = (id) => steps[id].blanks.map((b) => b.answer)
{
  // p1: y(x) = ∫_4^x (t² + t) dt
  const y = (x) => simpson((t) => t * t + t, 4, x, 600)
  const yp = (x) => x * x + x
  ok(near(deriv(y, 3, 1e-4), answers('p1')[0], 1e-5) && near(deriv(yp, 3, 1e-4), answers('p1')[1], 1e-5), 'practice 1')
  // p2
  const A = (x) => simpson((t) => 1 / (1 + t * t), 0, x ** 3, 2000)
  const B = (x) => simpson((t) => t * t, x, 2 * x, 600)
  ok(near(deriv(A, 1, 1e-4), answers('p2')[0], 1e-5) && near(deriv(B, 1, 1e-4), answers('p2')[1], 1e-5), 'practice 2')
  // p3
  ok(near(simpson((x) => 3 * Math.sqrt(x), 1, 4, 20000), answers('p3')[0], 1e-6) && near(simpson((x) => 3 * Math.sqrt(x) - 2 / (x * x), 1, 4, 20000), answers('p3')[1], 1e-6), 'practice 3')
  // p4
  const v4 = (t) => t * t - 6 * t + 5
  ok(near(simpson(v4, 0, 6, 600), answers('p4')[0], 0.005) && near(piece((t) => Math.abs(v4(t)), 0, 6, [1, 5]), answers('p4')[1], 0.005) && [1, 5].every((z) => v4(z) === 0), 'practice 4')
  // p5
  ok(near(simpson((x) => 2 * x + 10, 20, 40, 400), answers('p5')[0]), 'practice 5')
  // p6: the five statements, tried on functions
  const stm = steps.p6
  ok(stm.statements.length === 5 && same(stm.answer, [true, false, true, false, false]), 'practice 6 answers')
  const Fa = (a, x) => simpson(Math.cos, a, x, 400)
  ok(near(deriv((x) => Fa(0, x), 1.2, 1e-4), Math.cos(1.2), 1e-6), 'p6.1 holds for cos')
  ok(near(deriv((x) => Fa(0, x), 1.2, 1e-4), deriv((x) => Fa(2, x), 1.2, 1e-4), 1e-6), 'p6.2: another lower limit gives the same derivative')
  ok(near(simpson((x) => 3 * x * x, 1, 2), 2 ** 3 - 1 ** 3), 'p6.3 for F = x³')
  ok(Math.abs(deriv((x) => simpson(Math.cos, 0, x * x, 800), 2, 1e-4) - Math.cos(4)) > 1 && near(deriv((x) => simpson(Math.cos, 0, x * x, 800), 2, 1e-4), Math.cos(4) * 4, 1e-5), 'p6.4: the chain rule factor 2x is needed')
  ok(near(deriv((x) => simpson((t) => Math.exp(-t * t), 0, x, 800), 0.8, 1e-4), Math.exp(-0.64), 1e-6), 'p6.5: it has a derivative')
  // p7
  const q7 = (x) => simpson((t) => Math.sqrt(1 + t ** 4), x, 3, 2000)
  const d7 = deriv(q7, 1.7, 1e-4)
  ok(steps.p7.answer === 0 && steps.p7.options.length === 4 && near(d7, -Math.sqrt(1 + 1.7 ** 4), 1e-5) && Math.abs(d7 - Math.sqrt(82)) > 1 && Math.abs(d7 + Math.sqrt(82)) > 1, 'practice 7')
  for (const s of Object.values(steps)) if (s.blanks) ok(s.blanks.every((b) => b.tol > 0 && b.tol <= 0.01), `${s.id}: tolerance`)
}

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('ftc-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
const comments = (src, mark) => {
  const all = src.trimEnd().split('\n')
  let i = all.length
  while (i > 0 && all[i - 1].startsWith(mark)) i--
  return all.slice(i).map((l) => l.slice(mark.length + 1).trimEnd())
}
const run = (cmd, ext, src) => {
  const file = path.join(tmp, `sample.${ext}`)
  fs.writeFileSync(file, src)
  const r = spawnSync(cmd, [file], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } })
  return r.status === 0 ? r.stdout.replace(/\r\n/g, '\n').trimEnd().split('\n').map((l) => l.trimEnd()) : [`failed: ${r.stderr || r.error}`]
}
const python = process.platform === 'win32' ? 'python' : 'python3'
for (const [lang, cmd, ext, mark] of [['python', python, 'py', '#'], ['javascript', process.execPath, 'mjs', '//']]) {
  const out = run(cmd, ext, code[lang])
  const want = comments(code[lang], mark)
  ok(want.length >= 5 && same(out, want), `${lang} sample:\n${out.join('\n')}`)
}
// the numbers of the Python sample, again from the engine and from known values
ok(near(D.accum(D.ACC.cosine, 0, 0.5), Math.sin(0.5)) && near(D.EVAL.square.value, 26 / 3) && near(D.gaussArea(1), 0.746824, 5e-7) && near(D.gaussArea(3), 0.886207, 5e-7), 'the Python numbers')
// the C++ sample: the same arithmetic in JavaScript, line by line
{
  const area = (b) => {
    const n = 20000
    const h = b / n
    let s = 0
    for (let k = 0; k < n; k++) s += Math.sin((k + 0.5) * h)
    return s * h
  }
  const e = 0.0001
  for (let i = 2; i <= 4; i++) {
    const x = i * 0.5
    const measured = (area((x + e) * (x + e)) - area((x - e) * (x - e))) / (2 * e)
    const rule = Math.sin(x * x) * 2 * x
    const line = `x = ${x.toFixed(1)}; rule ${rule.toFixed(5)}; measured ${measured.toFixed(5)}`
    ok(code.cpp.includes(line), `C++ line: ${line}`)
    ok(near(rule, D.chainDerivative(D.CHAIN.sine, x), 1e-12) && Math.abs(Math.abs(rule * 1e5 % 1) - 0.5) > 0.02 && Math.abs(Math.abs(measured * 1e5 % 1) - 0.5) > 0.02, `C++ line ${x}: rounding is safe and the rule is the engine's`)
  }
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['ftaccum', 'ftdiff', 'ftchain', 'fteval', 'ftnet']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/FtcWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/ftc.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 12, `widget commands found: ${[...commands]}`)
for (const c of commands) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c}`)
}
// and the commands of the article's own formulas, in both languages
const prose = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text').flatMap((b) => [b.text.en, b.text.id])).join('\n')
const proseCommands = new Set([...prose.matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]))
for (const c of proseCommands) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c} (article text)`)
}


fs.rmSync(tmp, { recursive: true, force: true })
console.log(`fundamental theorem check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
