/** Checks src/lib/sigma.ts (the engine of the widgets of the article "Sigma Notation and Limits of Finite Sums") and the
 *  numbers of the article against references that do not use it.
 *
 *   - every sum is added again term by term, the closed formulas against loops (in exact BigInt arithmetic), the
 *     fraction sums against their own fraction adder;
 *   - the closed forms of the limit cases against loops over the rectangles, the limits against Simpson's rule, the
 *     search for the number of pieces against a linear search;
 *   - the partitions (order, ends, widths), the Riemann sums written out again, their limits when the norm is small,
 *     and the partition that never cuts one piece;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are computed again);
 *   - the tables and numbers typed in the article, in both languages, and the practice answers.
 *
 *  Run: npm run check:sigma   Exit 1 on any failure. SG_FAST=1 skips the slowest parts, SG_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.SG_FAST === '1'
const LIB = process.env.SG_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sigma-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const S = await load(path.join(LIB, 'src/lib/sigma.ts'), 's.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/sigma-notation-and-limits-of-finite-sums.ts'), 'a.mjs')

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
const loop = (f, m, n) => {
  let s = 0
  for (let k = m; k <= n; k++) s += f(k)
  return s
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/* ------------------------------------------------------------------ writing sums out */

ok(same(S.range(3, 6), [3, 4, 5, 6]) && same(S.range(5, 4), []) && same(S.range(2, 2), [2]), 'range')
ok(S.total([1, 2, -5]) === -2 && S.total([]) === 0, 'total')
ok(same(S.fraction(6, 8), [3, 4]) && same(S.fraction(4, -6), [-2, 3]) && same(S.fraction(0, 5), [0, 1]) && same(S.fraction(99, 100), [99, 100]), 'fraction')

const TERM = { k: (k) => k, line: (k) => 3 * k + 1, square: (k) => k * k, alternate: (k) => (-1) ** (k + 1) * k, double: (k) => 2 ** k, unit: (k) => 1 / (k * (k + 1)) }
ok(same(S.TERM_KEYS, Object.keys(TERM)), 'term keys')
const gcd = (a, b) => (b ? gcd(b, a % b) : a < 0n ? -a : a)
const texValue = (s) => {
  const m = /^\\tfrac\{(-?\d+)\}\{(\d+)\}$/.exec(s)
  return m ? Number(m[1]) / Number(m[2]) : Number(s)
}
for (const [key, f] of Object.entries(TERM)) {
  for (let m = 1; m <= 12; m++) {
    for (let n = m - 1; n <= m + 12; n++) {
      ok(near(S.sumOf(key, m, n), loop(f, m, n)), `${key} sum ${m}..${n}`)
      const t = S.sumTex(key, m, n)
      ok(near(texValue(t), loop(f, m, n)), `${key} sumTex ${m}..${n}: ${t}`)
      if (key === 'unit' && n >= m) {
        let p = 0n
        let q = 1n
        for (let k = m; k <= n; k++) {
          const d = BigInt(k * (k + 1))
          ;[p, q] = [p * d + q, q * d]
          const g = gcd(p, q)
          p /= g
          q /= g
        }
        ok(t === (q === 1n ? String(p) : `\\tfrac{${p}}{${q}}`), `unit fraction ${m}..${n}: ${t} / ${p}/${q}`)
      }
    }
  }
  for (const k of [1, 2, 7]) ok(near(S.TERMS[key].value(k), f(k)) && near(texValue(S.termTex(key, k)), f(k)), `${key} term ${k}`)
}
ok(S.TERMS.line.tex === '3k+1' && S.TERMS.double.tex === '2^k' && S.TERMS.square.tex === 'k^2', 'term formulas')

/* ------------------------------------------------------------------ the rules */

for (let trial = 0; trial < 200; trial++) {
  const len = 1 + (trial % 6)
  const a = Array.from({ length: len }, (_, i) => ((trial * 7 + i * 5) % 13) - 6)
  const b = Array.from({ length: len }, (_, i) => ((trial * 11 + i * 3) % 9) - 4)
  const c = (trial % 11) - 5
  const rows = Object.fromEntries(S.ruleRows(a, b, c).map((r) => [r.key, r]))
  const A1 = a.reduce((x, y) => x + y, 0)
  const B1 = b.reduce((x, y) => x + y, 0)
  const sum = (g) => a.reduce((s, x, i) => s + g(x, b[i]), 0)
  const want = {
    sum: [sum((x, y) => x + y), A1 + B1, true],
    difference: [sum((x, y) => x - y), A1 - B1, true],
    multiple: [sum((x) => c * x), c * A1, true],
    constant: [sum(() => c), len * c, true],
    product: [sum((x, y) => x * y), A1 * B1, false],
    square: [sum((x) => x * x), A1 * A1, false],
  }
  for (const [k, [l, r, valid]] of Object.entries(want)) {
    ok(rows[k].left === l && rows[k].right === r && rows[k].valid === valid, `rule ${k} trial ${trial}`)
    if (valid) ok(rows[k].left === rows[k].right, `rule ${k} holds, trial ${trial}`)
  }
}
ok(S.ruleRows([1, 2, 3], [4, 5, 6], 3).find((r) => r.key === 'product').left === 32, 'the product example')

/* ------------------------------------------------------------------ the standard sums */

ok(same(S.POWERS, [1, 2, 3]), 'powers')
let s1 = 0n
let s2 = 0n
let s3 = 0n
for (let n = 0; n <= (FAST ? 300 : 3000); n++) {
  const k = BigInt(n)
  s1 += k
  s2 += k * k
  s3 += k * k * k
  if (s3 < 2n ** 52n) ok(S.powerSum(1, n) === Number(s1) && S.powerSum(2, n) === Number(s2) && S.powerSum(3, n) === Number(s3), `power sums at ${n}`)
}
for (let m = 1; m <= 25; m++) for (let n = m - 1; n <= 30; n++) for (const p of [1, 2, 3]) ok(S.powerRange(p, m, n) === loop((k) => k ** p, m, n), `power range ${p} ${m}..${n}`)
for (let n = 0; n <= 40; n++) for (const [c2, c1, c0] of [[3, -2, 5], [1, 1, 0], [0, 4, -3], [-2, 0, 7]]) ok(S.polynomialSum(c2, c1, c0, n) === loop((k) => c2 * k * k + c1 * k + c0, 1, n), `polynomial ${c2} ${c1} ${c0} ${n}`)
for (let k = 1; k <= 40; k++) {
  const g = S.gnomon(k)
  ok(g.inner === loop((j) => j, 1, k - 1) && g.outer === loop((j) => j, 1, k) && g.area === k ** 3, `gnomon ${k}`)
}

/* ------------------------------------------------------------------ limits */

const LIM = {
  parabola: { f: (x) => 9 - x * x, a: 0, b: 3, limit: 18 },
  line: { f: (x) => x, a: 0, b: 2, limit: 2 },
  square: { f: (x) => x * x, a: 0, b: 3, limit: 9 },
  cube: { f: (x) => x ** 3, a: 0, b: 2, limit: 4 },
  dip: { f: (x) => x * x - 4, a: 0, b: 3, limit: -3 },
}
ok(same(S.LIMIT_KEYS, Object.keys(LIM)), 'limit keys')
const rect = (r, n, w) => {
  const dx = (r.b - r.a) / n
  let s = 0
  for (let k = 0; k < n; k++) s += r.f(r.a + (k + w) * dx) * dx
  return s
}
const simpson = (f, a, b) => {
  const n = 200
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h)
  return (s * h) / 3
}
/** the closed forms written as TeX in the engine, evaluated */
const evalTex = (tex, n) => {
  const js = tex
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\tfrac1n/g, '(1/n)')
    .replace(/\\tfrac92/g, '(9/2)')
    .replace(/\)\^2/g, ')**2')
    .replace(/(\d|\))\s*\(/g, '$1*(')
  return Function('n', `return ${js}`)(n)
}
for (const [key, r] of Object.entries(LIM)) {
  const c = S.LIMITS[key]
  ok(c.a === r.a && c.b === r.b && c.limit === r.limit && c.limitTex === String(r.limit) && c.span === `[${r.a},${r.b}]`, `${key}: data`)
  for (let i = 0; i <= 50; i++) {
    const x = r.a + ((r.b - r.a) * i) / 50
    ok(near(c.f(x), r.f(x)), `${key}: f(${x})`)
  }
  ok(near(simpson(r.f, r.a, r.b), r.limit, 1e-9), `${key}: the limit is the area`)
  for (const n of [1, 2, 3, 4, 5, 6, 7, 10, 25, 40, 99, 500, ...(FAST ? [] : [1000, 20000])]) {
    for (const [rule, w] of [['left', 0], ['mid', 0.5], ['right', 1]]) ok(near(S.equalSum(c, n, rule), rect(r, n, w), 1e-8), `${key} ${rule} n=${n}: ${S.equalSum(c, n, rule)} / ${rect(r, n, w)}`)
    ok(near(evalTex(c.rightTex, n), rect(r, n, 1), 1e-8), `${key}: the typed closed form at ${n}`)
  }
  for (const rule of ['left', 'mid', 'right']) {
    ok(Math.abs(S.equalSum(c, 1_000_000, rule) - r.limit) < 1e-4, `${key} ${rule}: near the limit`)
    for (const tol of [0.1, 0.01, 0.001]) {
      let n = 1
      while (Math.abs(S.equalSum(c, n, rule) - r.limit) > tol * (1 + 1e-6)) n++
      ok(S.termsFor(c, rule, tol) === n, `${key} ${rule}: pieces for ${tol}: ${S.termsFor(c, rule, tol)} / ${n}`)
    }
    let prev = Infinity
    let falls = true
    for (let n = 1; n <= 2000; n++) {
      const e = Math.abs(S.equalSum(c, n, rule) - r.limit)
      if (e > prev + 1e-12) falls = false
      prev = e
    }
    ok(falls, `${key} ${rule}: the distance never grows`)
  }
}
ok(S.termsFor(S.LIMITS.parabola, 'right', 0.001) === 13501, 'pieces for 0.001')
ok(S.termsFor(S.LIMITS.parabola, 'right', 0.000001, 1000) === null && S.termsFor(S.LIMITS.line, 'mid', 0.000001) === 1, 'no n up to the cap; exact at once')

/* ------------------------------------------------------------------ Riemann sums on partitions */

const FUN = { dip: { f: (x) => x * x - 4, a: 0, b: 3, limit: -3 }, root: { f: Math.sqrt, a: 0, b: 1, limit: 2 / 3 }, line: { f: (x) => x, a: 0, b: 1, limit: 0.5 } }
ok(same(S.FUNC_KEYS, Object.keys(FUN)), 'function keys')
for (const [key, r] of Object.entries(FUN)) {
  const c = S.FUNCS[key]
  ok(c.a === r.a && c.b === r.b && near(c.limit, r.limit), `${key}: data`)
  ok(near(key === 'root' ? simpson((t) => 2 * t * t, 0, 1) : simpson(r.f, r.a, r.b), r.limit), `${key}: integral`)
  for (let i = 0; i <= 50; i++) {
    const x = r.a + ((r.b - r.a) * i) / 50
    ok(near(c.f(x), r.f(x)) && c.f(x) >= c.lo && c.f(x) <= c.hi, `${key}: f(${x}) in the picture`)
  }
}
const r1 = S.random(5)
const r2 = S.random(5)
const seq = Array.from({ length: 1000 }, () => r1())
ok(seq.every((v) => v === r2()) && seq.every((v) => v >= 0 && v < 1) && Math.abs(seq.reduce((a, b) => a + b) / 1000 - 0.5) < 0.05 && S.random(6)() !== S.random(5)(), 'the random generator')
for (const key of ['equal', 'squares', 'stuck', 'random']) {
  for (const [a, b] of [[0, 3], [0, 1], [-2, 5]]) {
    for (const n of [1, 2, 3, 7, 20, 60]) {
      for (const seed of [1, 2, 9]) {
        const P = S.partition(key, a, b, n, seed)
        ok(P.length === (key === 'stuck' ? n + 2 : n + 1) && P[0] === a && P[P.length - 1] === b && P.every((x, i) => i === 0 || x > P[i - 1]), `${key} [${a},${b}] n=${n} seed ${seed}: ${P}`)
        const w = P.slice(1).map((x, i) => x - P[i])
        ok(same(S.widths(P), w) && near(S.norm(P), Math.max(...w)), `${key}: widths and norm`)
        if (key === 'equal') ok(w.every((x) => near(x, (b - a) / n)), 'equal widths')
        if (key === 'squares') ok(P.every((x, i) => near(x, a + (b - a) * (i / n) ** 2)) && near(S.norm(P), ((b - a) * (2 * n - 1)) / n ** 2), 'squared points')
        if (key === 'stuck') ok(near(P[1], (a + b) / 2) && near(S.norm(P), (b - a) / 2) && w.slice(1).every((x) => near(x, (b - a) / 2 / n)), 'the piece never cut')
        if (key === 'random') ok(S.norm(P) <= (1.9 * (b - a)) / n + 1e-12 && w.every((x) => x >= ((n === 1 ? 1 : 0.1) * (b - a)) / n - 1e-12), `random widths n=${n}`)
        for (const rule of ['left', 'mid', 'right', 'random']) {
          const f = (x) => x * x - 4
          const list = S.pieces(f, P, rule, seed)
          ok(list.length === P.length - 1 && list.every((q, i) => q.x0 === P[i] && q.x1 === P[i + 1] && q.c >= q.x0 && q.c <= q.x1 && near(q.h, f(q.c))), `${key} ${rule}: pieces`)
          if (rule !== 'random') {
            const t = { left: 0, mid: 0.5, right: 1 }[rule]
            ok(list.every((q) => near(q.c, q.x0 + t * (q.x1 - q.x0))), `${key} ${rule}: sample points`)
          } else if (n >= 7) ok(new Set(list.map((q) => ((q.c - q.x0) / (q.x1 - q.x0)).toFixed(3))).size > 3, `${key}: random sample points differ`)
          ok(near(S.riemann(list), list.reduce((s, q) => s + f(q.c) * (q.x1 - q.x0), 0)), `${key} ${rule}: the sum`)
        }
      }
    }
  }
}
ok(!same(S.partition('random', 0, 1, 8, 1), S.partition('random', 0, 1, 8, 2)), 'a new seed gives new cuts')
// small norm → the integral, whatever the cuts and points
for (const [key, r] of Object.entries(FUN)) {
  for (const pk of ['equal', 'squares', 'random']) {
    for (const rule of ['left', 'mid', 'right', 'random']) {
      const P = S.partition(pk, r.a, r.b, 4000, 3)
      ok(Math.abs(S.riemann(S.pieces(r.f, P, rule, 3)) - r.limit) < 0.01, `${key} ${pk} ${rule}: tends to the integral`)
    }
  }
}
for (const n of [1, 2, 4, 5, 10, 100, 1000]) {
  ok(near(S.rootSquares(n), S.riemann(S.pieces(Math.sqrt, S.partition('squares', 0, 1, n), 'right'))), `root on squares, ${n}`)
  ok(near(S.stuckLine(n), S.riemann(S.pieces((x) => x, S.partition('stuck', 0, 1, n), 'right'))), `stuck line, ${n}`)
}
const example = S.pieces((x) => x * x - 4, [0, 0.5, 1.5, 2, 3], 'mid')
ok(near(S.riemann(example), -3.1875) && S.norm([0, 0.5, 1.5, 2, 3]) === 1, 'the worked partition')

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

for (const lang of ['en', 'id']) {
  has('what-is-sigma-notation', lang, `\\sum_{k=1}^{5}(3k+1)=4+7+10+13+16=${loop(TERM.line, 1, 5)}`)
  const written = rows('writing-a-sum-with-sigma', lang).slice(1)
  const forms = [[(k) => k * k, 5, '1+4+9+16+25'], [(k) => 2 ** k, 6, '2+4+8+16+32+64'], [TERM.alternate, 5, '1-2+3-4+5'], [(k) => k / (k + 1), 4, '\\frac12+\\frac23+\\frac34+\\frac45']]
  forms.forEach(([f, n, text], i) => ok(written[i][0] === text && written[i][1].startsWith(`\\sum_{k=1}^{${n}}`), `${lang}: written sum ${i}`))
  ok([1, 2, 3, 4, 5, 6].reduce((s, k) => s + 2 ** k, 0) === 126 && same(S.range(1, 5).map((k) => 3 * k + 1), S.range(0, 4).map((j) => 3 * j + 4)) && same(S.range(1, 5).map((k) => 3 * k + 1), S.range(3, 7).map((i) => 3 * i - 5)), 'shifting the index')
  has('writing-a-sum-with-sigma', lang, '\\sum_{k=1}^{5}(3k+1)=\\sum_{j=0}^{4}(3j+4)=\\sum_{i=3}^{7}(3i-5)')

  has('rules-for-finite-sums', lang, `3\\cdot 7-(-2)+10\\cdot 4=${3 * 7 + 2 + 40}`)
  for (const s of ['32', '90', '14', '36']) has('rules-for-finite-sums', lang, s)

  const sums = rows('sums-of-integers-squares-and-cubes', lang).slice(1)
  ok(same(sums.map((r) => r.slice(2)), [1, 2, 3].map((p) => [10, 100].map((n) => String(loop((k) => k ** p, 1, n))))), `${lang}: the sum table ${JSON.stringify(sums)}`)
  has('sums-of-integers-squares-and-cubes', lang, '1+8+27+64=100=10^2')

  for (const s of ['\\frac{99}{100}', '124=3\\sum k^2+30+4']) has('telescoping-sums', lang, s)
  ok(5 ** 3 - 1 === 124 && 3 * loop((k) => k * k, 1, 4) + 30 + 4 === 124, 'the telescoping numbers')

  const full = loop((k) => 3 * k * k - 2 * k + 5, 1, 20)
  has('evaluating-sums', lang, `8610-420+100=${full}`)
  has('evaluating-sums', lang, `2870-385=${loop((k) => k * k, 11, 20)}`)
  ok(loop((k) => k * (k + 1), 1, 17) === (17 * 18 * 19) / 3 && loop((k) => 2 ** k, 0, 9) === 2 ** 10 - 1, 'product and geometric formulas')

  const lim = rows('limit-of-a-finite-sum', lang).slice(1)
  ok(same(lim, [10, 100, 1000, 10000].map((n) => [String(n), n10(rect(LIM.parabola, n, 1)), n10(18 - rect(LIM.parabola, n, 1))])), `${lang}: the limit table ${JSON.stringify(lim)}`)
  for (const s of ['=27-9=18', 'n=13501', '18+\\frac{9}{4n^2}', 'R_n+\\frac{27}{n}']) has('limit-of-a-finite-sum', lang, s)

  has('areas-under-power-functions', lang, '\\frac{27}{3}+2\\cdot\\frac{9}{2}=18')
  ok(near(simpson((x) => x * x + 2 * x, 0, 3), 18), 'x^2 + 2x')
  for (let n = 1; n <= 30; n++) {
    const b = 1.7
    const R = (p) => loop((k) => ((b * k) / n) ** p * (b / n), 1, n)
    ok(near(R(1), (b * b / 2) * (1 + 1 / n)) && near(R(2), (b ** 3 / 6) * (1 + 1 / n) * (2 + 1 / n)) && near(R(3), (b ** 4 / 4) * (1 + 1 / n) ** 2), `power table at n=${n}`)
  }

  const part = rows('riemann-sums', lang).slice(1)
  const pts = [0, 0.5, 1.5, 2, 3]
  const mids = [0.25, 1, 1.75, 2.5]
  ok(part.length === 4 && part.every((r, i) => {
    const w = pts[i + 1] - pts[i]
    const y = mids[i] ** 2 - 4
    return same(r.slice(1), [String(w), String(mids[i]), String(y), String(y * w)])
  }), `${lang}: the partition table ${JSON.stringify(part)}`)
  has('riemann-sums', lang, 'S_P=-3.1875')
  has('riemann-sums', lang, '\\frac92\\left(1+\\frac1n\\right)\\left(2+\\frac1n\\right)-12')

  const stuck = rows('norm-of-a-partition', lang).slice(1)
  ok(same(stuck, [5, 10, 100].map((n) => [String(n), String(n + 1), '0.5', n10(0.25 + loop((k) => (0.5 + (0.5 * k) / n) * (0.5 / n), 1, n))])), `${lang}: the stuck table ${JSON.stringify(stuck)}`)
  has('norm-of-a-partition', lang, '\\tfrac58+\\tfrac{1}{8n}')
  has('norm-of-a-partition', lang, '0.625')

  const root = (n) => loop((k) => (k / n) * ((k / n) ** 2 - ((k - 1) / n) ** 2), 1, n)
  for (const n of [4, 10, 100, 1000]) has('unequal-widths', lang, n10(Number(root(n).toFixed(7))))
  has('unequal-widths', lang, '\\frac{(n+1)(4n-1)}{6n^2}')
  has('unequal-widths', lang, '\\frac46=\\frac23')

  const kp = art.keyPoints.map((k) => k[lang]).join(' ')
  for (const s of ['n-m+1', '\\frac{n(n+1)(2n+1)}{6}', '18']) ok(kp.includes(s), `${lang}: key points ${s}`)
}

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
const answers = (id) => steps[id].blanks.map((b) => b.answer)
ok(same(answers('p1'), [loop((k) => k * k - 1, 1, 4)]), 'practice 1')
ok(same(answers('p2'), [loop((k) => 4 * k - 3, 1, 30)]), 'practice 2')
ok(same(answers('p3'), [loop((k) => k * k, 5, 12)]), 'practice 3')
ok(near(answers('p4')[0], rect(LIM.square, 6, 1)) && answers('p4')[1] === 9, 'practice 4')
ok(near(answers('p5')[0], Math.max(0.2, 0.9 - 0.2, 1.4 - 0.9, 2 - 1.4), 1e-12), 'practice 5')
ok(same(steps.p6.answer, [S.range(2, 9).length === 8, false, loop((k) => k ** 3, 1, 5) === 15 ** 2, true, false]) && steps.p6.statements.length === 5, 'practice 6')
ok(steps.p7.answer === 0 && steps.p7.options.length === 4 && loop((k) => (k + 1) ** 2, 0, 8) === loop((j) => j * j, 1, 9), 'practice 7')
for (const s of Object.values(steps)) if (s.blanks) ok(s.blanks.every((b) => b.tol > 0 && b.tol <= 0.01), `${s.id}: tolerance`)

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('sums-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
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
  ok(want.length >= 4 && same(out, want), `${lang} sample:\n${out.join('\n')}`)
}
for (const n of [10, 100, 1000, 10000]) {
  const v = rect(LIM.parabola, n, 1).toFixed(5)
  ok(code.cpp.includes(`n = ${n}: loop ${v}; formula ${v}`), `C++ line n=${n}: ${v}`)
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['sgexpand', 'sgrules', 'sgpowers', 'sgtelescope', 'sglimit', 'sgriemann']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const widgetSource = fs.readFileSync(path.join(ROOT, 'src/components/article/SigmaWidgets.tsx'), 'utf8')
const engineSource = fs.readFileSync(path.join(LIB, 'src/lib/sigma.ts'), 'utf8')
const commands = new Set([...(widgetSource + engineSource).matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 8, `widget commands found: ${[...commands]}`)
for (const c of commands) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).includes(`\\${c}`), `the renderer does not know \\${c}`)
}
// the two "not a rule" rows are printed with a ≠ sign, so every pair of lists must really differ there
const lists = [...widgetSource.matchAll(/\{ key: '[A-Z]', a: \[([^\]]*)\], b: \[([^\]]*)\] \}/g)].map((m) => [m[1], m[2]].map((t) => t.split(',').map(Number)))
ok(lists.length === 3 && lists.every(([a, b]) => a.length === b.length && S.ruleRows(a, b, 2).filter((r) => !r.valid).every((r) => r.left !== r.right)), `lists of the rules widget: ${JSON.stringify(lists)}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`sigma check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
