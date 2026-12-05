/** Checks src/lib/defint.ts (the engine of the widgets of the article "The Definite Integral") and the numbers of the
 *  article against references that do not use it.
 *
 *   - every integral written down in the engine against Simpson's rule, every area of a region too;
 *   - the epsilon challenge: the δ really wins (every sum within ε), and a δ ten times looser loses with right ends;
 *   - smallest and largest values on the pieces against dense sampling, signed and total areas for every pair of
 *     limits, additivity for every triple, bounds against the graphs, the TeX of the exact values evaluated;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are computed again);
 *   - the tables and numbers typed in the article, in both languages, and the practice answers;
 *   - every TeX command of the widgets through the site's own renderer.
 *
 *  Run: npm run check:defint   Exit 1 on any failure. DI_FAST=1 skips the slowest parts, DI_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.DI_FAST === '1'
const LIB = process.env.DI_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'defint-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/defint.ts'), 'd.mjs')
const S = await load(path.join(LIB, 'src/lib/sigma.ts'), 's.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/definite-integral.ts'), 'a.mjs')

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
const simpson = (f, a, b, n = 400) => {
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h)
  return (s * h) / 3
}
const midpoint = (f, a, b, n) => {
  const h = (b - a) / n
  let s = 0
  for (let k = 0; k < n; k++) s += f(a + (k + 0.5) * h)
  return s * h
}
const rightSum = (f, a, b, n) => {
  const h = (b - a) / n
  let s = 0
  for (let k = 1; k <= n; k++) s += f(a + k * h)
  return s * h
}
/** the value of an exact number or formula written as TeX */
const val = (t, x = 0) =>
  Function(
    'x',
    `return ${t
      .replace(/\\[dt]frac\{([^{}]*(?:\^\d)?)\}\{([^{}]*)\}/g, '(($1)/($2))')
      .replace(/\\[dt]frac\{(x\^\d)\}\{(\d)\}/g, '(($1)/$2)')
      .replace(/\\[dt]frac(\d)(\d)/g, '($1/$2)')
      .replace(/(\d)\\pi/g, '$1*Math.PI')
      .replace(/\\pi\^2/g, '(Math.PI**2)')
      .replace(/\\pi/g, 'Math.PI')
      .replace(/e\^\{-1\}/g, 'Math.exp(-1)')
      .replace(/\\sqrt(\d)/g, 'Math.sqrt($1)')
      .replace(/2x/g, '2*x')
      .replace(/x\^(\d)/g, '(x**$1)')}`,
  )(x)

/* ------------------------------------------------------------------ 1. epsilon and delta */

const EPSF = { square: { f: (x) => x * x, a: 0, b: 2, J: 8 / 3 }, line: { f: (x) => x, a: 0, b: 3, J: 4.5 }, root: { f: Math.sqrt, a: 0, b: 1, J: 2 / 3 } }
ok(same(D.EPS_KEYS, Object.keys(EPSF)) && same(D.EPSILONS, [0.5, 0.2, 0.1, 0.05, 0.01]), 'epsilon cases')
for (const [key, r] of Object.entries(EPSF)) {
  const c = D.EPS[key]
  ok(c.a === r.a && c.b === r.b && near(c.J, r.J) && near(val(c.JTex), r.J), `${key}: data`)
  ok(near(key === 'root' ? simpson((t) => 2 * t * t, 0, 1) : simpson(r.f, r.a, r.b), r.J), `${key}: integral`)
  ok(near(c.rise, r.f(r.b) - r.f(r.a)), `${key}: rise`)
  let prev = -Infinity
  for (let i = 0; i <= 200; i++) {
    const x = r.a + ((r.b - r.a) * i) / 200
    ok(near(c.f(x), r.f(x)) && c.f(x) >= prev, `${key}: increasing at ${x}`)
    prev = c.f(x)
  }
  for (const eps of D.EPSILONS) {
    const delta = D.deltaFor(c, eps)
    ok(near(delta * (r.f(r.b) - r.f(r.a)), eps), `${key}: delta for ${eps}`)
    let lost = 0
    for (const factor of [1, 10]) {
      const n = D.trialPieces(c, eps, factor)
      ok((1.9 * (r.b - r.a)) / n < factor * delta && (n === 1 || (1.9 * (r.b - r.a)) / (n - 1) >= factor * delta * (1 - 1e-9)), `${key} ${eps} ×${factor}: pieces ${n}`)
      for (const rule of ['random', 'left', 'right']) {
        for (const seed of eps < 0.05 && FAST ? [1] : [1, 2, 7]) {
          const list = D.trials(c, eps, factor, rule, 30, seed)
          ok(list.length === 30 && list.every((t) => t.norm < factor * delta), `${key} ${eps} ×${factor} ${rule}: norms`)
          if (factor === 1) ok(list.every((t) => Math.abs(t.sum - r.J) < eps), `${key} ${eps} ${rule} seed ${seed}: a sum left the band`)
          if (factor === 10 && rule === 'right') lost += list.filter((t) => Math.abs(t.sum - r.J) >= eps).length
          const s = seed * 1000 + 3
          const P = S.partition('random', r.a, r.b, n, s)
          if (rule !== 'random') {
            const direct = P.slice(1).reduce((sum, x1, i) => sum + r.f(rule === 'left' ? P[i] : x1) * (x1 - P[i]), 0)
            ok(near(list[3].sum, direct) && near(list[3].norm, Math.max(...P.slice(1).map((x, i) => x - P[i]))), `${key} ${rule}: trial 3 is the sum on its partition`)
          } else ok(list[3].sum !== list[4].sum, 'trials differ')
        }
      }
    }
    // with √x and ε = 0.5 even a single piece is close enough, so there the looser norm cannot lose
    ok(lost > 0 || (key === 'root' && eps === 0.5), `${key} ${eps}: a looser norm never lost`)
    ok(same(D.trials(c, eps, 1, 'random', 5, 4), D.trials(c, eps, 1, 'random', 5, 4)) && !same(D.trials(c, eps, 1, 'random', 5, 4), D.trials(c, eps, 1, 'random', 5, 5)), `${key} ${eps}: seeds`)
  }
}

/* ------------------------------------------------------------------ 2. integrable or not */

const JUMP = { square: { f: (x) => x * x, span: [0, 2], value: 8 / 3, gap: (n) => 8 / n }, step: { f: (x) => (x < 1 ? 1 : 3), span: [0, 2], value: 4, gap: (n) => 4 / n }, dirichlet: { span: [0, 1], value: null, gap: () => 1 } }
ok(same(D.JUMP_KEYS, Object.keys(JUMP)), 'jump cases')
for (const [key, r] of Object.entries(JUMP)) {
  ok(same(D.JUMP_SPAN[key], r.span) && (r.value === null ? D.JUMP_VALUE[key] === null : near(D.JUMP_VALUE[key], r.value)), `${key}: data`)
  for (let n = 1; n <= 80; n++) {
    const list = D.cells(key, n)
    ok(list.length === n && list[0].x0 === r.span[0] && list[n - 1].x1 === r.span[1] && list.every((c, i) => (i === 0 || near(c.x0, list[i - 1].x1)) && near(c.x1 - c.x0, (r.span[1] - r.span[0]) / n)), `${key} ${n}: pieces`)
    for (const [i, c] of list.entries()) {
      if (key === 'dirichlet') ok(c.min === 0 && c.max === 1, 'dirichlet values')
      else {
        // the closed piece, ends included; ends are taken from whole numbers so that x = 1 is exactly 1
        const x0 = (2 * i) / n
        const x1 = (2 * (i + 1)) / n
        const values = range(0, 200).map((j) => r.f(j === 200 ? x1 : x0 + ((x1 - x0) * j) / 200))
        ok(near(c.min, Math.min(...values)) && near(c.max, Math.max(...values)), `${key} ${n} piece ${i}: ${c.min} ${c.max}`)
      }
    }
    const d = D.darboux(key, n)
    ok(near(d.gap, r.gap(n)) && near(d.upper - d.lower, d.gap), `${key} ${n}: gap ${d.gap}`)
    if (r.value !== null) ok(d.lower <= r.value + 1e-12 && d.upper >= r.value - 1e-12, `${key} ${n}: ${d.lower} ${d.upper} around ${r.value}`)
    else ok(d.lower === 0 && near(d.upper, 1), 'dirichlet sums')
  }
}

/* ------------------------------------------------------------------ 3. signed area */

const SIG = { line: (x) => x - 1, dip: (x) => x * x - 4, sine: Math.sin }
ok(same(D.SIGNED_KEYS, Object.keys(SIG)), 'signed cases')
for (const [key, f] of Object.entries(SIG)) {
  const c = D.SIGNED[key]
  ok(c.marks.length === c.markTex.length && c.marks.every((m, i) => near(val(c.markTex[i]), m)), `${key}: marks as TeX ${c.markTex}`)
  ok(c.start.every((i) => i >= 0 && i < c.marks.length) && c.start[0] < c.start[1], `${key}: start`)
  const x0 = c.marks[0]
  const x1 = c.marks[c.marks.length - 1]
  for (let i = 0; i <= 600; i++) {
    const x = x0 + ((x1 - x0) * i) / 600
    ok(near(c.f(x), f(x)) && c.f(x) > c.lo && c.f(x) < c.hi, `${key}: f(${x}) inside the picture`)
    ok(near((c.F(x + 1e-5) - c.F(x - 1e-5)) / 2e-5, f(x), 1e-6), `${key}: F' = f at ${x}`)
    // between two neighboring points the sign changes only at a listed zero
    const y = x + (x1 - x0) / 600
    if (i < 600 && f(x) * f(y) < 0) ok(c.zeros.some((z) => z > x - 1e-9 && z < y + 1e-9), `${key}: a zero near ${x} is missing`)
  }
  ok(c.zeros.every((z) => Math.abs(f(z)) < 1e-12), `${key}: zeros`)
  const n = FAST ? 3000 : 20000
  c.marks.forEach((a, i) =>
    c.marks.forEach((b, j) => {
      if (FAST && (i + j) % 3) return
      const s = D.signedArea(c, a, b)
      const lo = Math.min(a, b)
      const hi = Math.max(a, b)
      const above = midpoint((x) => Math.max(f(x), 0), lo, hi, n)
      const below = midpoint((x) => Math.max(-f(x), 0), lo, hi, n)
      ok(near(s.above, above, 1e-5) && near(s.below, below, 1e-5) && near(s.total, above + below, 2e-5) && near(s.integral, simpson(f, a, b), 1e-7), `${key} ${a}..${b}: ${JSON.stringify(s)} / ${above} ${below}`)
    }),
  )
}

/* ------------------------------------------------------------------ 4. geometry */

const GEOF = {
  trapezoid: [(x) => 2 * x + 1, 1, 3, 10],
  vee: [(x) => Math.abs(x - 1), 0, 4, 5],
  semicircle: [(x) => Math.sqrt(Math.max(0, 4 - x * x)), -2, 2, 2 * Math.PI],
  quarter: [(x) => 1 + Math.sqrt(Math.max(0, 1 - x * x)), 0, 1, 1 + Math.PI / 4],
  below: [(x) => x - 2, 0, 3, -1.5],
  odd: [(x) => x ** 3, -2, 2, 0],
}
ok(same(D.GEO_KEYS, Object.keys(GEOF)), 'geometry cases')
for (const [key, [f, a, b, value]] of Object.entries(GEOF)) {
  const c = D.GEO[key]
  ok(c.a === a && c.b === b && near(c.value, value) && near(val(c.valueTex), value), `${key}: data`)
  for (let i = 0; i <= 200; i++) {
    const x = a + ((b - a) * i) / 200
    ok(near(c.f(x), f(x)), `${key}: f(${x})`)
  }
  ok(near(midpoint(f, a, b, 200000), value, 1e-5), `${key}: the integral`)
  let total = 0
  for (const [k, r] of c.regions.entries()) {
    const area = midpoint((x) => r.top(x) - r.bottom(x), r.x0, r.x1, 100000)
    ok(near(r.area, area, 1e-5) && near(val(r.areaTex), r.area), `${key} region ${k}: area ${r.area} / ${area}`)
    total += r.sign * r.area
    for (let i = 1; i < 100; i++) {
      const x = r.x0 + ((r.x1 - r.x0) * i) / 100
      ok(r.top(x) >= r.bottom(x) - 1e-12 && (r.sign > 0 ? r.bottom(x) >= -1e-12 : r.top(x) <= 1e-12), `${key} region ${k}: side at ${x}`)
      ok(near(r.sign > 0 ? r.top(x) : r.bottom(x), f(x)) || ((key === 'trapezoid' || key === 'quarter') && k === 0), `${key} region ${k}: the edge is the graph at ${x}`)
    }
  }
  ok(near(total, value), `${key}: the regions add to ${value}`)
}
ok(D.GEO.semicircle.regions[0].shape === 'halfdisk' && D.GEO.quarter.regions[1].shape === 'quarterdisk' && D.GEO.trapezoid.regions[0].shape === 'rectangle', 'shape names')

/* ------------------------------------------------------------------ 5. splitting */

const g = (x) => x * x - 2 * x
ok(same(D.ADD.marks, range(-2, 8).map((k) => k / 2)), 'split marks')
for (const a of D.ADD.marks) {
  ok(near(D.ADD.f(a), g(a)), 'split f')
  for (const b of D.ADD.marks)
    for (const c of D.ADD.marks) {
      const p = D.addParts(a, c, b)
      ok(near(p.first, simpson(g, a, c, 40), 1e-9) && near(p.second, simpson(g, c, b, 40), 1e-9) && near(p.whole, simpson(g, a, b, 40), 1e-9) && near(p.first + p.second, p.whole), `split ${a} ${c} ${b}`)
      for (const v of [p.first, p.second, p.whole]) {
        const t = D.frac24(v)
        const m = /^(-?)\\tfrac\{(\d+)\}\{(\d+)\}$/.exec(t)
        const w = m ? ((m[1] ? -1 : 1) * Number(m[2])) / Number(m[3]) : Number(t)
        ok(near(w, v) && (!m || gcd(Number(m[2]), Number(m[3])) === 1), `fraction ${v}: ${t}`)
      }
    }
}
function gcd(a, b) {
  return b ? gcd(b, a % b) : a
}

/* ------------------------------------------------------------------ 6. bounds */

const BND = { root: [(x) => Math.sqrt(1 + x ** 3), 0, 1], bell: [(x) => Math.exp(-x * x), 0, 1], sine: [Math.sin, 0, Math.PI / 2] }
ok(same(D.BOUND_KEYS, Object.keys(BND)), 'bound cases')
for (const [key, [f, a, b]] of Object.entries(BND)) {
  const c = D.BOUND[key]
  ok(c.a === a && near(c.b, b), `${key}: interval`)
  const J = simpson(f, a, b, 2000)
  ok(near(c.J, J, 1e-11), `${key}: J ${c.J} / ${J}`)
  const values = range(0, 1000).map((i) => f(a + ((b - a) * i) / 1000))
  ok(near(c.min, Math.min(...values)) && near(c.max, Math.max(...values)) && near(val(c.minTex), c.min) && near(val(c.maxTex), c.max), `${key}: smallest and largest`)
  for (let i = 0; i <= 500; i++) {
    const x = a + ((b - a) * i) / 500
    ok(near(c.f(x), f(x)) && c.low(x) <= f(x) + 1e-12 && c.high(x) >= f(x) - 1e-12, `${key}: held between at ${x}`)
    ok(near(val(c.lowTex, x), c.low(x)) && near(val(c.highTex, x), c.high(x)), `${key}: TeX of the two functions at ${x}`)
  }
  ok(near(simpson(c.low, a, b, 2000), c.lowInt, 1e-10) && near(simpson(c.high, a, b, 2000), c.highInt, 1e-10) && near(val(c.lowIntTex), c.lowInt) && near(val(c.highIntTex), c.highInt), `${key}: integrals of the two functions`)
  const k = D.bounds(c, 'constant')
  const w = D.bounds(c, 'better')
  ok(near(k.below, c.min * (b - a)) && near(k.above, c.max * (b - a)) && k.low(0.3) === c.min && k.high(0.3) === c.max, `${key}: constant bounds`)
  ok(w.below === c.lowInt && w.above === c.highInt && w.low === c.low && w.high === c.high, `${key}: better bounds`)
  ok(k.below < J && J < k.above && w.below < J && J < w.above && w.above - w.below < k.above - k.below, `${key}: windows`)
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
    .map((l) => l.slice(1, -1).split('|').map((c) => c.trim().replace(/\$/g, '')))
const n10 = (x) => String(Number(x.toFixed(10)))
const frac = (t) => val(t.replace(/\\frac/g, '\\tfrac'))

for (const lang of ['en', 'id']) {
  has('epsilon-and-delta', lang, '\\delta=\\frac{\\varepsilon}{4}')
  has('epsilon-and-delta', lang, '0.025')
  ok(near(D.deltaFor(D.EPS.square, 0.1), 0.025), 'the delta of the text')
  // "loosen tenfold and take the right ends, and the sums leave the band": all thirty do, for the function of the text
  for (const eps of D.EPSILONS) ok(D.trials(D.EPS.square, eps, 10, 'right', 30, 1).every((t) => Math.abs(t.sum - 8 / 3) >= eps), `the sums leave the band at ${eps}`)

  const jumps = rows('integrable-functions', lang).slice(1)
  ok(jumps.length === 3 && jumps[0][2] === '\\frac8n' && jumps[1][2] === '\\frac4n' && jumps[2][2] === '1' && jumps[0][1].includes('\\frac83') && jumps[1][1].includes('4'), `${lang}: the integrability table`)

  const def = rows('evaluating-from-the-definition', lang).slice(1)
  ok(same(def, [10, 100, 1000].map((n) => [String(n), n10(rightSum((x) => x * x, 1, 3, n))])), `${lang}: the definition table ${JSON.stringify(def)}`)
  has('evaluating-from-the-definition', lang, '2+4+\\frac83=\\frac{26}{3}')
  has('evaluating-from-the-definition', lang, '8.666667')

  const signed = rows('signed-area', lang).slice(1)
  const cases = [[SIG.line, 0, 3], [Math.sin, 0, 2 * Math.PI], [SIG.dip, 0, 3]]
  signed.forEach((r, i) => {
    const [f, a, b] = cases[i]
    const up = midpoint((x) => Math.max(f(x), 0), a, b, 60000)
    const down = midpoint((x) => Math.max(-f(x), 0), a, b, 60000)
    ok(near(frac(r[1]), up, 1e-5) && near(frac(r[2]), down, 1e-5) && near(frac(r[3]), up - down, 1e-5) && near(frac(r[4]), up + down, 1e-5), `${lang}: signed row ${i} ${r}`)
  })
  ok(signed.length === 3, `${lang}: three signed rows`)

  const geo = rows('integrals-from-geometry', lang).slice(1)
  const order = ['trapezoid', 'vee', 'semicircle', 'quarter', 'below', 'odd']
  ok(geo.length === 6 && geo.every((r, i) => near(frac(r[2].replace(/^-\\frac32$/, '-\\frac32')), GEOF[order[i]][3])), `${lang}: the geometry table ${geo.map((r) => r[2])}`)

  for (const s of ['\\int_2^0 f=-4', '=18$', '=1-4=-3']) has('properties', lang, s.replace(/\$$/, ''))
  ok(3 * 4 - 2 * -3 === 18 && 1 - 4 === -3, 'the property numbers')

  has('integrals-of-powers', lang, '\\frac{64-1}{3}=21')
  has('integrals-of-powers', lang, '=26$$')
  ok(near(simpson((x) => x * x, 1, 4), 21) && near(simpson((x) => 3 * x * x - 2 * x + 4, 1, 3), 26), 'the two integrals of powers')
  for (let t = 0; t < 30; t++) {
    const a = ((t * 37) % 11) - 5
    const b = ((t * 53) % 13) - 4
    ok(near(simpson(() => 7, a, b), 7 * (b - a)) && near(simpson((x) => x, a, b), (b * b - a * a) / 2) && near(simpson((x) => x * x, a, b), (b ** 3 - a ** 3) / 3), `standard integrals ${a} ${b}`)
  }

  const bt = rows('bounding-an-integral', lang).slice(1)
  const numbers = (s) => s.split('\\le').map((p) => p.trim()).filter((p) => p !== 'J').map(Number)
  ok(
    bt.length === 3 &&
      ['root', 'bell', 'sine'].every((k, i) => {
        const [f, a, b] = BND[k]
        const c = D.BOUND[k]
        const mm = numbers(bt[i][1])
        const cl = numbers(bt[i][2])
        const J = simpson(f, a, b, 2000)
        return near(mm[0], c.min * (b - a), 6e-6) && near(mm[1], c.max * (b - a), 6e-5) && near(cl[0], c.lowInt, 6e-5) && near(cl[1], c.highInt, 6e-5) && near(Number(bt[i][3]), J, 6e-7) && mm[0] < J && J < mm[1] && cl[0] < J && J < cl[1]
      }),
    `${lang}: the bounds table ${JSON.stringify(bt)}`,
  )

  has('integral-and-average', lang, '\\sqrt3\\approx1.732')
  ok(near(simpson((x) => x * x, 0, 3) / 3, 3) && near(simpson((x) => x - 1, 0, 3) / 3, 0.5), 'the averages')

  const bell = (x) => Math.exp(-x * x)
  const ap = rows('approximating-an-integral', lang).slice(1)
  const J = simpson(bell, 0, 1, 2000)
  ok(same(ap, [2, 5, 10, 100].map((n) => [String(n), midpoint(bell, 0, 1, n).toFixed(6), (midpoint(bell, 0, 1, n) - J).toFixed(6), rightSum(bell, 0, 1, n).toFixed(6)])), `${lang}: the midpoint table ${JSON.stringify(ap)}`)
  has('approximating-an-integral', lang, '0.746824')
  const ratio = (s, n) => Math.abs(s(bell, 0, 1, n) - J) / Math.abs(s(bell, 0, 1, 10 * n) - J)
  ok(Math.abs(ratio(midpoint, 10) - 100) < 2 && Math.abs(ratio(rightSum, 10) - 10) < 1, 'how fast the two errors fall')

  const kp = art.keyPoints.map((k) => k[lang]).join(' ')
  for (const s of ['c(b-a)', '\\frac{b^3-a^3}{3}', '\\frac{b^2-a^2}{2}']) ok(kp.includes(s), `${lang}: key points ${s}`)
}

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
const answers = (id) => steps[id].blanks.map((b) => b.answer)
ok(same(answers('p1'), [7 - 10, 2 * 7 - 3 * -2]), 'practice 1')
ok(near(answers('p2')[0], midpoint((x) => Math.sqrt(Math.max(0, 9 - x * x)), -3, 3, 100000), steps.p2.blanks[0].tol / 2), 'practice 2')
ok(near(answers('p3')[0], simpson((x) => x - 2, 0, 5)) && near(answers('p3')[1], midpoint((x) => Math.abs(x - 2), 0, 5, 5000), 1e-6), 'practice 3')
ok(near(answers('p4')[0], simpson((x) => x * x, 2, 5)) && near(answers('p4')[1], simpson((x) => x * x, 2, 5) / 3), 'practice 4')
ok(near(answers('p5')[0], 0.3 / (3 * 2 - 0)), 'practice 5')
ok(same(steps.p6.answer, [true, near(simpson((x) => x * x, 0, 1), simpson((x) => x, 0, 1) ** 2), true, false, true]) && steps.p6.statements.length === 5, 'practice 6')
const q = simpson((x) => Math.sqrt(x + 1), 1, 3)
ok(steps.p7.answer === 0 && steps.p7.options.length === 4 && 2 * Math.SQRT2 < q && q < 4, 'practice 7')
for (const s of Object.values(steps)) if (s.blanks) ok(s.blanks.every((b) => b.tol > 0 && b.tol <= 0.01), `${s.id}: tolerance`)

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('integrals-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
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
;[[0.5, 17], [0.1, 81], [0.01, 801]].forEach(([eps, n]) => {
  const h = 2 / n
  const error = (rightSum((x) => x * x, 0, 2, n) - 8 / 3).toFixed(5)
  ok(h < eps / 4 && 2 / (n - 1) >= eps / 4 - 1e-12 && Number(error) < eps, `C++: ${n} pieces for ${eps}`)
  ok(code.cpp.includes(`eps ${eps.toFixed(2)}: width ${h.toFixed(6)} < ${(eps / 4).toFixed(6)}; error ${error}`), `C++ line for ${eps}: ${error}`)
})

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['dieps', 'dijump', 'disigned', 'digeom', 'diadd', 'dibounds']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/DefIntWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/defint.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 12, `widget commands found: ${[...commands]}`)
for (const c of commands) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c}`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`definite integral check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
