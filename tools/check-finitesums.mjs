/** Checks src/lib/finitesums.ts (the engine of the widgets of the article "Area and Estimating with Finite Sums") and
 *  the numbers of the article against references that do not use it.
 *
 *   - its own copies of the functions; the areas by Simpson's rule; largest and smallest values on every subinterval by
 *     dense sampling; sums written out again; the closed forms of the sums of the parabola;
 *   - the bounds, the gap formula, the searches for the number of rectangles (against a linear search, and that the
 *     errors really never grow with n where the search relies on it);
 *   - the measured data, the thrown ball (against a fine numerical integration) and the averages;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are computed again);
 *   - the tables and numbers typed in the article, in both languages, and the practice answers.
 *
 *  Run: npm run check:finitesums   Exit 1 on any failure. FS_FAST=1 skips the slowest parts, FS_LIB=<dir> reads the
 *  engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.FS_FAST === '1'
const LIB = process.env.FS_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'finitesums-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const F = await load(path.join(LIB, 'src/lib/finitesums.ts'), 'f.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/area-and-estimating-with-finite-sums.ts'), 'a.mjs')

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

/* ------------------------------------------------------------------ reference functions */

const REF = {
  parabola: { f: (x) => 9 - x ** 2, a: 0, b: 3, area: 18, turns: 0, top: 9 },
  hill: { f: (x) => x * (4 - x), a: 0, b: 4, area: 32 / 3, turns: 1, top: 4 },
  quarter: { f: (x) => Math.sqrt(Math.max(0, (1 - x) * (1 + x))), a: 0, b: 1, area: Math.PI / 4, turns: 0, top: 1 },
  sine: { f: Math.sin, a: 0, b: Math.PI, area: 2, turns: 1, top: 1 },
  square: { f: (x) => x * x, a: 0, b: 2, area: 8 / 3, turns: 0, top: 4 },
}
ok(JSON.stringify(F.CURVE_KEYS) === JSON.stringify(Object.keys(REF)), 'the list of curves')
ok(JSON.stringify(F.RULES) === JSON.stringify(['left', 'right', 'mid', 'upper', 'lower']), 'the list of rules')

const simpson = (f, a, b, n) => {
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h)
  return (s * h) / 3
}

for (const [key, r] of Object.entries(REF)) {
  const c = F.CURVES[key]
  ok(near(c.a, r.a, 0) && near(c.b, r.b, 0), `${key}: interval`)
  for (let i = 0; i <= 200; i++) {
    const x = r.a + ((r.b - r.a) * i) / 200
    ok(near(c.f(x), r.f(x), 1e-7), `${key}: f(${x})`)
  }
  // the area: Simpson, with the substitution x = sin t for the circle, whose slope is infinite at 1
  const area = key === 'quarter' ? simpson((t) => Math.cos(t) ** 2, 0, Math.PI / 2, 2000) : simpson(r.f, r.a, r.b, 2000)
  ok(near(c.area, area, 1e-9) && near(r.area, area, 1e-9), `${key}: area ${c.area} / ${area}`)
  // turning points: the sign of the slope changes exactly there
  let changes = []
  let last = 0
  for (let i = 1; i <= 4001; i++) {
    const x0 = r.a + ((r.b - r.a) * (i - 1)) / 4001
    const x1 = r.a + ((r.b - r.a) * i) / 4001
    const s = Math.sign(r.f(x1) - r.f(x0))
    if (s && last && s !== last) changes.push(x0)
    if (s) last = s
  }
  ok(changes.length === r.turns && c.turns.length === r.turns && c.turns.every((t, i) => near(t, changes[i], 2 * ((r.b - r.a) / 4001))), `${key}: turning points ${c.turns} / ${changes}`)
  ok(c.top > r.top && c.top < r.top * 1.25, `${key}: the picture is tall enough`)
  ok(typeof c.tex === 'string' && c.tex.length > 1 && c.text.length > 1 && c.span.includes('0'), `${key}: labels`)

  const ns = [...Array(40).keys()].map((i) => i + 1).concat(FAST ? [97] : [41, 57, 64, 97, 200, 333])
  for (const n of ns) {
    const dx = (r.b - r.a) / n
    const own = { left: 0, right: 0, mid: 0, upper: 0, lower: 0 }
    const M = FAST ? 60 : 400
    for (let k = 0; k < n; k++) {
      const x0 = r.a + k * dx
      const x1 = k === n - 1 ? r.b : x0 + dx
      own.left += r.f(x0) * dx
      own.right += r.f(x1) * dx
      own.mid += r.f(x0 + dx / 2) * dx
      let hi = -Infinity
      let lo = Infinity
      for (let j = 0; j <= M; j++) {
        const v = r.f(j === M ? x1 : x0 + ((x1 - x0) * j) / M)
        hi = Math.max(hi, v)
        lo = Math.min(lo, v)
      }
      own.upper += hi * dx
      own.lower += lo * dx
    }
    for (const rule of F.RULES) {
      const list = F.rects(c, n, rule)
      const s = F.sum(c, n, rule)
      const tol = rule === 'upper' || rule === 'lower' ? (FAST ? 2e-3 : 5e-5) : 1e-7
      ok(near(s, own[rule], tol), `${key} ${rule} n=${n}: ${s} / ${own[rule]}`)
      ok(
        list.length === n && near(list[0].x0, r.a, 0) && near(list[n - 1].x1, r.b, 0) && list.every((q, i) => q.c >= q.x0 - 1e-12 && q.c <= q.x1 + 1e-12 && near(q.h, r.f(q.c), 1e-7) && (i === 0 || near(q.x0, list[i - 1].x1, 1e-12))),
        `${key} ${rule} n=${n}: the rectangles`,
      )
    }
    // the sampled extremes can only be inside the true ones
    ok(F.sum(c, n, 'upper') >= own.upper - 1e-9 && F.sum(c, n, 'lower') <= own.lower + 1e-9, `${key} n=${n}: true extremes`)
    const b = F.bounds(c, n)
    ok(b.lower <= r.area + 1e-9 && b.upper >= r.area - 1e-9, `${key} n=${n}: the area is squeezed`)
    ok(near(b.gap, b.upper - b.lower) && near(b.middle, (b.lower + b.upper) / 2) && Math.abs(b.middle - r.area) <= b.gap / 2 + 1e-9, `${key} n=${n}: gap and middle`)
    for (const rule of ['left', 'right', 'mid']) ok(F.sum(c, n, rule) >= b.lower - 1e-9 && F.sum(c, n, rule) <= b.upper + 1e-9, `${key} ${rule} n=${n}: between`)
    if (!r.turns) ok(near(b.gap, Math.abs(r.f(r.b) - r.f(r.a)) * dx, 1e-6), `${key} n=${n}: gap formula`)
    ok(near(F.sampleAverage(c, n), own.mid / (r.b - r.a), 1e-7), `${key} n=${n}: average of samples`)
  }
  ok(near(F.exactAverage(c), r.area / (r.b - r.a), 1e-12), `${key}: average value`)

  // searches against a linear search
  if (r.turns) ok(F.rectanglesForGap(c, 0.1) === null && F.rectanglesForMidpoint(c, 0.1) === null, `${key}: no search for a turning graph`)
  else {
    for (const tol of [1, 0.1, 0.01, 0.001]) {
      const gapAt = (n) => (Math.abs(r.f(r.b) - r.f(r.a)) * (r.b - r.a)) / n
      let n = 1
      while (gapAt(n) > tol * (1 + 1e-9)) n++
      ok(F.rectanglesForGap(c, tol) === n, `${key}: rectangles for a gap of ${tol}: ${F.rectanglesForGap(c, tol)} / ${n}`)
      const midAt = (m) => {
        const dx = (r.b - r.a) / m
        let s = 0
        for (let k = 0; k < m; k++) s += r.f(r.a + (k + 0.5) * dx) * dx
        return Math.abs(s - r.area)
      }
      let m = 1
      while (midAt(m) > tol * (1 + 1e-9)) m++
      ok(F.rectanglesForMidpoint(c, tol) === m, `${key}: rectangles for a midpoint error of ${tol}: ${F.rectanglesForMidpoint(c, tol)} / ${m}`)
    }
    let prev = Infinity
    let falls = true
    for (let m = 1; m <= (FAST ? 200 : 1500); m++) {
      const e = Math.abs(F.sum(c, m, 'mid') - r.area)
      if (e > prev + 1e-10) falls = false
      prev = e
    }
    ok(falls, `${key}: the midpoint error never grows`)
  }
}
ok(F.smallest((n) => 100 / n, 1) === 100 && F.smallest(() => 2, 1, 50) === null && F.smallest((n) => 1 / n, 5) === 1, 'smallest')

/* the closed forms of the parabola */
for (let n = 1; n <= 300; n++) {
  const U = 27 - (27 * (n - 1) * n * (2 * n - 1)) / (6 * n ** 3)
  const L = 27 - (27 * n * (n + 1) * (2 * n + 1)) / (6 * n ** 3)
  const c = F.CURVES.parabola
  ok(near(F.sum(c, n, 'upper'), U, 1e-8) && near(F.sum(c, n, 'lower'), L, 1e-8) && near(U - L, 27 / n, 1e-9), `parabola closed forms n=${n}`)
  ok(near(F.sum(c, n, 'mid') - 18, 9 / (4 * n * n), 1e-8), `parabola midpoint error n=${n}`)
}

/* ------------------------------------------------------------------ measured data */

ok(JSON.stringify(F.BIKE) === JSON.stringify({ at: [0, 2, 4, 6, 8, 10, 12], value: [0, 6, 10, 13, 15, 16, 16] }), 'motorbike readings')
ok(JSON.stringify(F.POND) === JSON.stringify({ at: [0, 4, 8, 12, 16, 20, 24], value: [0, 7, 11, 12, 10, 6, 0] }), 'pond readings')
ok(F.readingSum(F.BIKE, 'left') === 120 && F.readingSum(F.BIKE, 'right') === 152 && F.readingMidSum(F.BIKE) === 140, 'motorbike sums')
ok(F.readingSum(F.POND, 'left') === 184 && F.readingSum(F.POND, 'right') === 184 && F.readingMidSum(F.POND) === 200, 'pond sums')
const uneven = { at: [0, 1, 3, 6, 10], value: [2, 3, 5, 7, 11] }
ok(F.readingSum(uneven, 'left') === 2 * 1 + 3 * 2 + 5 * 3 + 7 * 4 && F.readingSum(uneven, 'right') === 3 * 1 + 5 * 2 + 7 * 3 + 11 * 4 && F.readingMidSum(uneven) === 3 * 3 + 7 * 7, 'uneven readings')

/* ------------------------------------------------------------------ the thrown ball */

const v = (t) => 30 - 10 * t
ok(F.THROW.v0 === 30 && F.THROW.g === 10 && F.THROW.end === 5, 'the throw')
for (let t = 0; t <= 5; t += 0.25) ok(near(F.velocity(t), v(t)) && near(F.height(t), 30 * t - 5 * t * t), `velocity and height at ${t}`)
for (let T = 0.5; T <= 5; T += 0.5) {
  const N = 20000
  let disp = 0
  let dist = 0
  for (let k = 0; k < N; k++) {
    const y = v(((k + 0.5) * T) / N)
    disp += (y * T) / N
    dist += (Math.abs(y) * T) / N
  }
  const e = F.exactTrip(T)
  ok(near(e.displacement, disp, 1e-5) && near(e.distance, dist, 1e-5), `exact trip to ${T}: ${e.displacement} ${e.distance} / ${disp} ${dist}`)
  for (const n of [1, 2, 3, 5, 10, 17, 40]) {
    for (const [rule, w] of [['left', 0], ['mid', 0.5], ['right', 1]]) {
      let d = 0
      let s = 0
      for (let k = 0; k < n; k++) {
        const y = v(((k + w) * T) / n)
        d += (y * T) / n
        s += (Math.abs(y) * T) / n
      }
      const steps = F.tripSteps(T, n, rule)
      const got = F.tripSum(steps)
      ok(steps.length === n && near(got.displacement, d) && near(got.distance, s), `trip ${rule} T=${T} n=${n}`)
    }
  }
}

/* ------------------------------------------------------------------ the temperatures */

ok(JSON.stringify(F.DAY_TEMPS) === JSON.stringify([24, 23, 27, 32, 31, 26]), 'temperatures')
ok(near(F.mean(F.DAY_TEMPS), 163 / 6) && near(F.midrange(F.DAY_TEMPS), 27.5) && near(F.mean([1, 2, 6]), 3) && near(F.midrange([1, 2, 6]), 3.5), 'mean and midrange')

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
/** x rounded to at most d decimals, written without trailing zeros */
const n5 = (x, d = 5) => String(Number(x.toFixed(d)))
const mine = (key, n, w) => {
  const r = REF[key]
  const dx = (r.b - r.a) / n
  let s = 0
  for (let k = 0; k < n; k++) s += r.f(Math.min(r.b, r.a + (k + w) * dx)) * dx
  return s
}

for (const lang of ['en', 'id']) {
  // the first rectangles
  const first = rows('estimating-with-rectangles', lang).slice(1)
  ok(JSON.stringify(first.map((r) => r.slice(1))) === JSON.stringify([0, 1, 2].map((k) => [String(k), String(9 - k * k), String(9 - k * k)])), `${lang}: the three rectangles ${JSON.stringify(first)}`)
  for (const s of ['9+8+5=22', '8+5+0=13', '13.5']) has('estimating-with-rectangles', lang, s)
  has('area-under-a-curve', lang, '13.5')
  ok(mine('parabola', 3, 0) === 22 && mine('parabola', 3, 1) === 13, 'the first sums')

  const three = rows('left-right-and-midpoint-sums', lang).slice(1)
  ok(
    JSON.stringify(three.map((r) => r.slice(2))) === JSON.stringify([0, 0.5, 1].map((w) => [n5(mine('parabola', 3, w)), n5(mine('parabola', 6, w))])),
    `${lang}: left, midpoint, right ${JSON.stringify(three)}`,
  )
  for (const m of [0.5, 1.5, 2.5]) has('left-right-and-midpoint-sums', lang, n5(9 - m * m))

  // the hill, in fractions
  const hill = rows('upper-and-lower-sums', lang).slice(1)
  const g = REF.hill.f
  const want = {
    lower: [g(0), g(4 / 3), g(4)],
    left: [g(0), g(4 / 3), g(8 / 3)],
    mid: [g(2 / 3), g(2), g(10 / 3)],
    upper: [g(4 / 3), g(2), g(8 / 3)],
  }
  const value = (s) => {
    const m = /^\\frac\{?(\d+)\}?\{?(\d+)\}?$/.exec(s.trim())
    return m ? Number(m[1]) / Number(m[2]) : Number(s)
  }
  Object.entries(want).forEach(([name, hs], i) => {
    const row = hill[i]
    const heights = row[1].split(lang === 'id' ? ';\\ ' : ',\\ ').map(value)
    ok(heights.length === 3 && heights.every((h, k) => near(h, hs[k], 1e-9)), `${lang}: hill heights ${name} ${row[1]}`)
    const total = (hs[0] + hs[1] + hs[2]) * (4 / 3)
    const [frac, dec] = row[2].split('\\approx ')
    ok(near(value(frac), total, 1e-9) && dec === n5(Math.round(total * 1000) / 1000, 3), `${lang}: hill total ${name} ${row[2]}`)
  })
  has('upper-and-lower-sums', lang, '\\frac{32}{3}\\approx 10.667')
  has('upper-and-lower-sums', lang, lang === 'id' ? '13\\le A\\le 22' : '13\\le A\\le 22')

  // more rectangles
  const more = rows('more-rectangles', lang).slice(1)
  ok(JSON.stringify(more.map((r) => r[0])) === JSON.stringify(['3', '6', '12', '96', '1000']), `${lang}: the refinement rows`)
  for (const row of more) {
    const n = Number(row[0])
    const vals = [mine('parabola', n, 1), mine('parabola', n, 0.5), mine('parabola', n, 0), 27 / n]
    ok(
      row.slice(1).every((cell, i) => {
        const places = (cell.split('.')[1] ?? '').length
        return places <= 6 && Math.abs(Number(cell) - vals[i]) <= 0.5 * 10 ** -places + 1e-12 && (places >= 5 || Number(cell) === Number(vals[i].toFixed(8)))
      }),
      `${lang}: refinement n=${n} ${row}`,
    )
  }
  has('more-rectangles', lang, '36')
  has('more-rectangles', lang, '27')

  // errors
  for (const s of ['\\frac{27}{n}', 'n\\ge 2700', '17.5', '\\frac{9}{4n^2}', 'n=15']) has('how-large-is-the-error', lang, s)
  ok(27 / 2700 <= 0.01 + 1e-12 && 27 / 2699 > 0.01 && 9 / (4 * 15 ** 2) <= 0.01 + 1e-12 && 9 / (4 * 14 ** 2) > 0.01, 'the numbers of rectangles')
  ok((mine('parabola', 3, 0) + mine('parabola', 3, 1)) / 2 === 17.5, 'the middle of the two sums')

  const pi = rows('estimating-pi', lang).slice(1)
  ok(
    JSON.stringify(pi) === JSON.stringify([4, 10, 100, 1000].map((n) => [String(n), ...[1, 0.5, 0].map((w) => (4 * mine('quarter', n, w)).toFixed(5))])),
    `${lang}: the pi table ${JSON.stringify(pi)}`,
  )
  has('estimating-pi', lang, '\\frac4n')
  has('estimating-pi', lang, '0.004')

  // the motorbike
  const bike = rows('distance-from-speed-readings', lang)
  ok(JSON.stringify(bike[0].slice(1).map(Number)) === JSON.stringify(F.BIKE.at) && JSON.stringify(bike[1].slice(1).map(Number)) === JSON.stringify(F.BIKE.value), `${lang}: motorbike table`)
  for (const s of ['2\\,(0+6+10+13+15+16)=120', '2\\,(6+10+13+15+16+16)=152', '136', '16']) has('distance-from-speed-readings', lang, s)

  // the ball
  for (const s of ['v(t)=30-10t', '45', '20', '25', '65', '50', '70']) has('displacement-and-distance', lang, s)
  ok(F.exactTrip(5).displacement === 25 && F.exactTrip(5).distance === 65 && F.height(3) === 45 && F.height(3) - F.height(5) === 20, 'the ball')
  for (const [rule, d, s] of [['mid', 25, 65], ['left', 50, 70]]) {
    const t = F.tripSum(F.tripSteps(5, 5, rule))
    ok(near(t.displacement, d) && near(t.distance, s), `the ball, ${rule}`)
  }

  // averages
  for (const s of [
    '\\frac{18}{3}=6',
    n5((8.75 + 6.75 + 2.75) / 3, 3),
    '\\frac{2}{\\pi}\\approx ' + (2 / Math.PI).toFixed(4),
    (mine('sine', 8, 0.5) / Math.PI).toFixed(4),
    '\\frac{163}{6}\\approx ' + (163 / 6).toFixed(1),
    '27.5',
  ])
    has('average-value-of-a-function', lang, s)

  // the pond
  const pond = rows('irregular-shapes', lang)
  ok(JSON.stringify(pond[0].slice(1).map(Number)) === JSON.stringify(F.POND.at) && JSON.stringify(pond[1].slice(1).map(Number)) === JSON.stringify(F.POND.value), `${lang}: pond table`)
  for (const s of ['4\\,(0+7+11+12+10+6)=184', '8\\,(7+12+6)=200']) has('irregular-shapes', lang, s)
  has('the-form-of-a-finite-sum', lang, 'F(3)-F(0)=18')

  // key points
  const kp = art.keyPoints.map((k) => decimals(k[lang], lang)).join(' ')
  for (const s of ['2700', '15', '0.01']) ok(kp.includes(s), `${lang}: key points ${s}`)
}

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
const answers = (id) => steps[id].blanks.map((b) => b.answer)
const sq = (w) => [0, 1, 2, 3].reduce((s, k) => s + ((k + w) / 2) ** 2 / 2, 0)
ok(JSON.stringify(answers('p1')) === JSON.stringify([sq(0), sq(1)]), 'practice 1')
ok(JSON.stringify(answers('p2')) === JSON.stringify([sq(0.5)]), 'practice 2')
{
  let n = 1
  while (((2 * 5 + 1 - 1) * 5) / n > 0.1 + 1e-12) n++
  ok(answers('p3')[0] === n, `practice 3: ${n}`)
}
{
  const mids = [0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((t) => 8 - 2 * t)
  ok(JSON.stringify(answers('p4')) === JSON.stringify([mids.reduce((a, b) => a + b, 0), mids.reduce((a, b) => a + Math.abs(b), 0)]), 'practice 4')
}
ok(JSON.stringify(steps.p5.answer) === JSON.stringify([true, false, true, false, 2 / Math.PI > 0.5]) && steps.p5.statements.length === 5, 'practice 5')
ok(steps.p6.answer === 2 && steps.p6.options.length === 4, 'practice 6')
for (const s of Object.values(steps)) if (s.blanks) ok(s.blanks.every((b) => b.tol > 0 && b.tol <= 0.01), `${s.id}: tolerance`)

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('finite-sums-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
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
  ok(want.length >= 4 && JSON.stringify(out) === JSON.stringify(want), `${lang} sample:\n${out.join('\n')}`)
}
for (const n of [4, 10, 100, 1000]) ok(code.cpp.includes(`n = ${n}: ${(4 * mine('quarter', n, 1)).toFixed(5)} < pi < ${(4 * mine('quarter', n, 0)).toFixed(5)}`), `C++ line n=${n}`)

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(JSON.stringify(used) === JSON.stringify(['fsrects', 'fsbounds', 'fsreadings', 'fstrip', 'fsaverage']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`finite sums check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
