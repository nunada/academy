/** Checks src/lib/areabetween.ts (the engine of the widgets of the article "Area Between Curves") and the numbers of the
 *  article against references that do not use it.
 *
 *   - every TeX string of the engine is evaluated by a small TeX evaluator of this file and compared with the function it names;
 *   - the regions of the first widget: exact areas against Simpson's rule, the strip sums against a direct loop, the error
 *     shrinking with the strip width, Archimedes' triangle and the formula (q - p)^3 / 6;
 *   - curves that cross: every crossing found by a scan of its own, the signed and the total area against Simpson's rule
 *     stretch by stretch, the running values at every step of the slider;
 *   - the upright and the flat strips describe the same region (a grid of points), and both sets of pieces add up to the area;
 *   - even and odd functions: the class of each by sampling, antiderivatives against numerical derivatives, the halves
 *     against Simpson's rule, the even part and its antiderivative;
 *   - the Python and JavaScript samples run and their printed lines are compared with the comments under them, and the C++
 *     numbers are computed again;
 *   - the tables and numbers typed in the article, in both languages, and the practice answers;
 *   - every TeX command of the widgets and of the article through the site's own renderer.
 *
 *  Run: npm run check:areabetween   Exit 1 on any failure. AB_FAST=1 skips the slowest parts, AB_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.AB_FAST === '1'
const LIB = process.env.AB_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/areabetween.ts'), 'd.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/area-between-curves.ts'), 'a.mjs')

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
const near = (x, y, tol = 1e-9) => Math.abs(x - y) <= tol * (1 + Math.abs(y))
const cmp = (x, y, msg, tol = 1e-9) => ok(near(x, y, tol), `${msg}: got ${x}, want ${y}`)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const range = (m, n) => Array.from({ length: Math.max(0, n - m + 1) }, (_, i) => m + i)
const simpson = (f, a, b, n = 2000) => {
  if (a === b) return 0
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h)
  return (s * h) / 3
}
const deriv = (F, x, e = 1e-5) => (F(x + e) - F(x - e)) / (2 * e)
/** n places inside [lo, hi], away from its ends. */
const pts = (lo, hi, n = 7) => range(0, n - 1).map((i) => lo + ((hi - lo) * (i + 0.5)) / n)


/* ------------------------------------------------------------------ a small evaluator for the TeX of this article */

/** Evaluates a TeX formula in x and u: numbers, + − · /, powers, \frac \dfrac \tfrac \sqrt, \left( \right), |…| and
 *  \vert…\vert, \sin \cos \tan \sec \cot \ln \arctan with optional powers, e, \pi, implicit multiplication. */
function evalTex(src, env = {}) {
  const toks = []
  for (let i = 0; i < src.length; ) {
    const ch = src[i]
    if (ch === '\\') {
      let j = i + 1
      if (/[a-zA-Z]/.test(src[j])) {
        while (j < src.length && /[a-zA-Z]/.test(src[j])) j++
        toks.push({ t: 'cmd', v: src.slice(i + 1, j) })
      } else {
        toks.push({ t: 'cmd', v: src[j] })
        j++
      }
      i = j
    } else if (/\s/.test(ch)) i++
    else if (/[0-9.]/.test(ch)) {
      toks.push({ t: 'num', v: ch })
      i++
    } else if (/[a-zA-Z]/.test(ch)) {
      toks.push({ t: 'id', v: ch })
      i++
    } else {
      toks.push({ t: 'sym', v: ch })
      i++
    }
  }
  let p = 0
  const peek = () => toks[p]
  const isSym = (v) => peek()?.t === 'sym' && peek().v === v
  const isCmd = (v) => peek()?.t === 'cmd' && peek().v === v
  const skipSpaces = () => {
    while (peek()?.t === 'cmd' && [',', ';', '!', ' ', 'quad', 'qquad'].includes(peek().v)) p++
  }
  const FUNS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, arctan: Math.atan, sec: (x) => 1 / Math.cos(x), cot: (x) => Math.cos(x) / Math.sin(x) }
  const starts = () => {
    const t = peek()
    if (!t) return false
    if (t.t === 'num' || t.t === 'id') return true
    if (t.t === 'sym') return t.v === '(' || t.v === '{'
    return ['frac', 'dfrac', 'tfrac', 'sqrt', 'left', 'pi', ...Object.keys(FUNS)].includes(t.v)
  }
  const arg = () => {
    skipSpaces()
    if (isSym('{')) {
      p++
      const v = expr()
      if (!isSym('}')) throw new Error('missing } in ' + src)
      p++
      return v
    }
    // without braces a script or a fraction argument is one character
    if (peek()?.t === 'num') return Number(toks[p++].v)
    return atom()
  }
  const abs = () => {
    p++
    const v = expr()
    const t = peek()
    if (!(t && ((t.t === 'sym' && t.v === '|') || (t.t === 'cmd' && t.v === 'vert')))) throw new Error('missing | in ' + src)
    p++
    return Math.abs(v)
  }
  function atom() {
    skipSpaces()
    const t = peek()
    if (!t) throw new Error('unexpected end of ' + src)
    if (t.t === 'num') {
      let s = ''
      while (peek()?.t === 'num') s += toks[p++].v
      return Number(s)
    }
    if (t.t === 'id') {
      p++
      if (t.v === 'x') return env.x
      if (t.v === 'u') return env.u
      if (t.v === 'y') return env.y
      if (t.v === 'e') return Math.E
      throw new Error(`unknown letter ${t.v} in ${src}`)
    }
    if (t.t === 'sym') {
      if (t.v === '(' || t.v === '{') {
        p++
        const v = expr()
        p++
        return v
      }
      if (t.v === '|') return abs()
      throw new Error(`unexpected ${t.v} in ${src}`)
    }
    p++
    if (t.v === 'vert') {
      p--
      return abs()
    }
    if (t.v === 'frac' || t.v === 'dfrac' || t.v === 'tfrac') {
      const a = arg()
      const b = arg()
      return a / b
    }
    if (t.v === 'sqrt') return Math.sqrt(arg())
    if (t.v === 'pi') return Math.PI
    if (t.v === 'left') {
      p++
      const v = expr()
      if (!isCmd('right')) throw new Error('missing \\right in ' + src)
      p += 2
      return v
    }
    if (FUNS[t.v]) {
      let power = 1
      if (isSym('^')) {
        p++
        power = arg()
      }
      skipSpaces()
      let a
      if (isSym('|') || isCmd('vert')) a = abs()
      else {
        a = atom()
        // \sin2x means sin(2x)
        if (typeof a === 'number' && toks[p - 1]?.t === 'num' && peek()?.t === 'id') a *= atom()
      }
      return FUNS[t.v](a) ** power
    }
    throw new Error(`unknown command \\${t.v} in ${src}`)
  }
  function power() {
    const base = atom()
    skipSpaces()
    if (isSym('^')) {
      p++
      return base ** arg()
    }
    return base
  }
  function unary() {
    skipSpaces()
    if (isSym('-')) {
      p++
      return -unary()
    }
    if (isSym('+')) {
      p++
      return unary()
    }
    return power()
  }
  function term() {
    let v = unary()
    for (;;) {
      skipSpaces()
      if (isSym('/')) {
        p++
        v /= unary()
      } else if (isCmd('cdot')) {
        p++
        v *= unary()
      } else if (starts()) v *= power()
      else return v
    }
  }
  function expr() {
    let v = term()
    for (;;) {
      skipSpaces()
      if (isSym('+')) {
        p++
        v += term()
      } else if (isSym('-')) {
        p++
        v -= term()
      } else return v
    }
  }
  const v = expr()
  if (p < toks.length) throw new Error(`unparsed tail of ${src} at ${p}`)
  return v
}
const ev = (tex, env) => {
  try {
    return evalTex(tex, env)
  } catch (e) {
    ok(false, `TeX not understood: ${tex} (${e.message})`)
    return NaN
  }
}


/* ------------------------------------------------------------------ 1. strips */

const area = (top, bot, a, b, n = 4000) => simpson((x) => top(x) - bot(x), a, b, n)

ok(same(D.SLICE_KEYS, ['lens', 'root', 'archimedes', 'exp']) && D.SLICE_MAX === 40, 'slice keys')
for (const key of D.SLICE_KEYS) {
  const c = D.SLICE[key]
  const tag = `slice ${key}`
  cmp(ev(c.aTex, {}), c.a, `${tag}: aTex`)
  cmp(ev(c.bTex, {}), c.b, `${tag}: bTex`)
  cmp(ev(c.valueTex, {}), c.value, `${tag}: valueTex`)
  for (const x of pts(c.a, c.b, 9)) {
    cmp(ev(c.topTex, { x }), c.top(x), `${tag}: topTex at ${x}`)
    cmp(ev(c.bottomTex, { x }), c.bottom(x), `${tag}: bottomTex at ${x}`)
    ok(c.top(x) > c.bottom(x), `${tag}: top is above bottom at ${x}`)
  }
  cmp(c.top(c.a), c.bottom(c.a), `${tag}: the curves meet at a`)
}
// the curves of the first three regions meet at both ends; e^x and 1 + x only at 0
for (const key of ['lens', 'root', 'archimedes']) cmp(D.SLICE[key].top(D.SLICE[key].b), D.SLICE[key].bottom(D.SLICE[key].b), `${key}: the curves meet at b`)
ok(Math.abs(D.SLICE.exp.top(1) - D.SLICE.exp.bottom(1)) > 0.5, 'exp: e and 2 are different')
for (const key of D.SLICE_KEYS) {
  const c = D.SLICE[key]
  cmp(area(c.top, c.bottom, c.a, c.b, key === 'root' ? 200000 : 4000), c.value, `slice ${key}: value against Simpson`, key === 'root' ? 1e-6 : 1e-9)
  for (const n of [1, 2, 3, 7, 10, 40]) {
    let s = 0
    for (let i = 0; i < n; i++) {
      const m = c.a + ((i + 0.5) * (c.b - c.a)) / n
      s += (c.top(m) - c.bottom(m)) * ((c.b - c.a) / n)
    }
    cmp(D.stripSum(c, n), s, `slice ${key}: strip sum for n = ${n}`)
    cmp(D.stripMid(c, n, 1), c.a + (c.b - c.a) / (2 * n), `slice ${key}: first middle`)
    cmp(D.stripMid(c, n, n), c.b - (c.b - c.a) / (2 * n), `slice ${key}: last middle`)
  }
  const e10 = Math.abs(D.stripSum(c, 10) - c.value)
  const e40 = Math.abs(D.stripSum(c, 40) - c.value)
  ok(key === 'root' || e40 < e10 / 10, `slice ${key}: the error shrinks (${e10} then ${e40})`)
  ok(e40 < 0.01, `slice ${key}: forty strips are within a hundredth`)
}
cmp(D.stripSum(D.SLICE.lens, 1), 0.25, 'one strip of the lens')
cmp(D.stripSum(D.SLICE.lens, 10), 0.1675, 'ten strips of the lens')
cmp(D.stripSum(D.SLICE.lens, 100), 0.166675, 'a hundred strips of the lens')
cmp(D.stripSum(D.SLICE.archimedes, 3), 4.75, 'three strips of the Archimedes region')
cmp(D.stripSum(D.SLICE.archimedes, 6), 4.5625, 'six strips')
cmp(D.stripSum(D.SLICE.archimedes, 30), 4.5025, 'thirty strips')

/* Archimedes: the triangle and the formula */
const shoelace = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2
cmp(shoelace(...D.ARCH.vertices), D.ARCH.triangle, 'the triangle area')
cmp(D.ARCH.triangle, 27 / 8, 'the triangle is 27/8')
cmp((4 / 3) * D.ARCH.triangle, D.SLICE.archimedes.value, 'four thirds of the triangle is the area')
{
  const [p, q, r] = D.ARCH.vertices
  ok(p[1] === p[0] ** 2 && q[1] === q[0] ** 2 && near(r[1], r[0] ** 2), 'the vertices are on the parabola')
  cmp(2 * r[0], (q[1] - p[1]) / (q[0] - p[0]), 'the tangent is parallel to the chord')
  cmp(r[0], (p[0] + q[0]) / 2, 'the third vertex is above the middle of the chord')
}
for (const [p, q] of [[-1, 2], [0, 1], [-3, 0.5], [1, 4], [-2, 2], [0.3, 1.9]]) {
  const chord = (x) => (p + q) * x - p * q
  const A1 = simpson((x) => chord(x) - x * x, p, q, 2000)
  cmp(A1, (q - p) ** 3 / 6, `(q-p)^3/6 for ${p}, ${q}`)
  const mid = (p + q) / 2
  cmp(shoelace([p, p * p], [q, q * q], [mid, mid * mid]), (q - p) ** 3 / 8, `triangle (q-p)^3/8 for ${p}, ${q}`)
  cmp(((q - p) ** 3 / 8) * (4 / 3), A1, `four thirds of the triangle for ${p}, ${q}`)
  for (const x of [p + 0.1 * (q - p), p + 0.7 * (q - p)]) cmp(chord(x) - x * x, (x - p) * (q - x), `gap factorization at ${x}`)
}

/* ------------------------------------------------------------------ 2. curves that cross */

ok(same(D.CROSS_KEYS, ['cubic', 'sincos', 'quad']) && D.CROSS_STEPS === 40, 'cross keys')
/** The crossings of f and g on (a, b) found by scanning for changes of sign and refining by bisection. */
const scanRoots = (f, g, a, b) => {
  const h = (x) => f(x) - g(x)
  const out = []
  const n = 100000
  for (let i = 0; i < n; i++) {
    const x0 = a + ((b - a) * i) / n
    const x1 = a + ((b - a) * (i + 1)) / n
    if (h(x0) === 0 && i > 0) out.push(x0)
    else if (h(x0) * h(x1) < 0) {
      let lo = x0
      let hi = x1
      for (let k = 0; k < 80; k++) {
        const mid = (lo + hi) / 2
        if (h(lo) * h(mid) <= 0) hi = mid
        else lo = mid
      }
      out.push((lo + hi) / 2)
    }
  }
  return out
}
for (const key of D.CROSS_KEYS) {
  const c = D.CROSS[key]
  const tag = `cross ${key}`
  cmp(ev(c.aTex, {}), c.a, `${tag}: aTex`)
  cmp(ev(c.bTex, {}), c.b, `${tag}: bTex`)
  cmp(ev(c.totalTex, {}), c.total, `${tag}: totalTex`)
  cmp(ev(c.signedTex, {}), c.signed, `${tag}: signedTex`)
  ok(c.rootsTex.length === c.roots.length, `${tag}: one TeX per crossing`)
  c.rootsTex.forEach((t, i) => cmp(ev(t, {}), c.roots[i], `${tag}: rootsTex ${i}`))
  for (const x of pts(c.a, c.b, 11)) {
    cmp(ev(c.fTex, { x }), c.f(x), `${tag}: fTex at ${x}`)
    cmp(ev(c.gTex, { x }), c.g(x), `${tag}: gTex at ${x}`)
    cmp(deriv(c.D, x), c.f(x) - c.g(x), `${tag}: D' = f - g at ${x}`, 1e-6)
  }
  // the crossings: a few of them are exact zeros of f - g, so scan on a grid that avoids them
  const found = scanRoots(c.f, c.g, c.a + 1e-7, c.b - 1e-7).filter((r, i, all) => i === 0 || Math.abs(r - all[i - 1]) > 1e-6)
  ok(found.length === c.roots.length && found.every((r, i) => near(r, c.roots[i], 1e-6)), `${tag}: crossings ${found} against ${c.roots}`)
  for (const r of c.roots) cmp(c.f(r), c.g(r), `${tag}: f = g at ${r}`, 1e-9)
  ok(c.roots.every((r) => r > c.a && r < c.b), `${tag}: every crossing is inside`)
  const ends = [c.a, ...c.roots, c.b]
  const total = range(0, ends.length - 2).reduce((s, i) => s + simpson((x) => Math.abs(c.f(x) - c.g(x)), ends[i], ends[i + 1], 4000), 0)
  cmp(total, c.total, `${tag}: total area against Simpson`)
  cmp(simpson((x) => c.f(x) - c.g(x), c.a, c.b, 20000), c.signed, `${tag}: signed integral against Simpson`, 1e-9)
  ok(Math.abs(c.signed) < c.total, `${tag}: the signed number is smaller than the area`)
  cmp(D.crossX(c, 0), c.a, `${tag}: slider starts at a`)
  cmp(D.crossX(c, D.CROSS_STEPS), c.b, `${tag}: slider ends at b`)
  for (let k = 0; k <= D.CROSS_STEPS; k++) {
    const x = D.crossX(c, k)
    cmp(D.signedTo(c, x), simpson((q) => c.f(q) - c.g(q), c.a, x, 3000), `${tag}: signed so far at step ${k}`, 1e-8)
    const stops = [c.a, ...c.roots.filter((r) => r > c.a && r < x), x]
    const part = range(0, stops.length - 2).reduce((s, i) => s + simpson((q) => Math.abs(c.f(q) - c.g(q)), stops[i], stops[i + 1], 3000), 0)
    cmp(D.totalTo(c, x), part, `${tag}: total so far at step ${k}`, 1e-8)
    ok(D.totalTo(c, x) + 1e-9 >= Math.abs(D.signedTo(c, x)), `${tag}: area is at least the signed number at step ${k}`)
  }
}
cmp(D.CROSS.cubic.D(1) - D.CROSS.cubic.D(-1), 0, 'cubic from -1 to 1, signed')
cmp(Math.abs(D.CROSS.cubic.D(0) - D.CROSS.cubic.D(-1)) + Math.abs(D.CROSS.cubic.D(1) - D.CROSS.cubic.D(0)), 0.5, 'cubic from -1 to 1, area')
cmp(Math.abs(D.CROSS.cubic.D(0) - D.CROSS.cubic.D(-1)), 0.25, 'cubic left half')
cmp(D.CROSS.sincos.total, 4 * Math.SQRT2, 'sine and cosine total')
{
  const c = D.CROSS.sincos
  cmp(Math.abs(c.D(c.roots[0]) - c.D(0)), Math.SQRT2 - 1, 'first stretch of sin and cos')
  cmp(Math.abs(c.D(c.roots[1]) - c.D(c.roots[0])), 2 * Math.SQRT2, 'second stretch')
  cmp(Math.abs(c.D(2 * Math.PI) - c.D(c.roots[1])), Math.SQRT2 + 1, 'third stretch')
}

/* ------------------------------------------------------------------ 3. strips across or along */

ok(same(D.XY_KEYS, ['parline', 'twoparab', 'logs']) && D.XY_STEPS === 40, 'xy keys')
for (const key of D.XY_KEYS) {
  const c = D.XY[key]
  const tag = `xy ${key}`
  cmp(ev(c.valueTex, {}), c.value, `${tag}: valueTex`)
  for (const dir of ['dx', 'dy']) {
    const ps = D.piecesOf(c, dir)
    ok(ps.length >= 1, `${tag} ${dir}: pieces`)
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i]
      cmp(ev(p.loTex, {}), p.lo, `${tag} ${dir} ${i}: loTex`)
      cmp(ev(p.hiTex, {}), p.hi, `${tag} ${dir} ${i}: hiTex`)
      if (i) cmp(p.lo, ps[i - 1].hi, `${tag} ${dir} ${i}: the pieces meet`)
      for (const t of pts(p.lo, p.hi, 9)) {
        cmp(ev(p.highTex, { x: t, y: t }), p.high(t), `${tag} ${dir} ${i}: highTex at ${t}`)
        cmp(ev(p.lowTex, { x: t, y: t }), p.low(t), `${tag} ${dir} ${i}: lowTex at ${t}`)
        ok(p.high(t) > p.low(t), `${tag} ${dir} ${i}: high is above low at ${t}`)
      }
    }
    const sum = ps.reduce((s, p) => s + simpson((t) => p.high(t) - p.low(t), p.lo, p.hi, 200000), 0)
    cmp(sum, c.value, `${tag} ${dir}: the pieces add up to the area`, 1e-6)
  }
  ok(D.piecesOf(c, 'dy').length === 1 && D.piecesOf(c, 'dx').length === 2, `${tag}: flat strips need one integral, upright strips two`)
  const xs = D.piecesOf(c, 'dx')
  const ys = D.piecesOf(c, 'dy')
  const x0 = xs[0].lo
  const x1 = xs[xs.length - 1].hi
  const y0 = ys[0].lo
  const y1 = ys[ys.length - 1].hi
  let mism = 0
  let inside = 0
  const N = 120
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N; j++) {
      const x = x0 - 0.5 + ((x1 - x0 + 1) * (i + 0.37)) / (N + 1)
      const y = y0 - 0.5 + ((y1 - y0 + 1) * (j + 0.41)) / (N + 1)
      const px = xs.find((p) => x >= p.lo && x <= p.hi)
      const py = ys.find((p) => y >= p.lo && y <= p.hi)
      const inX = !!px && y >= px.low(x) && y <= px.high(x)
      const inY = !!py && x >= py.low(y) && x <= py.high(y)
      if (inX) inside++
      if (inX !== inY) mism++
    }
  }
  ok(mism === 0, `${tag}: upright and flat strips describe different regions (${mism} points differ)`)
  ok(inside > 200, `${tag}: the grid has points inside`)
  for (const dir of ['dx', 'dy']) {
    const ps = D.piecesOf(c, dir)
    cmp(D.stripPos(c, dir, 0), ps[0].lo, `${tag} ${dir}: slider starts`)
    cmp(D.stripPos(c, dir, D.XY_STEPS), ps[ps.length - 1].hi, `${tag} ${dir}: slider ends`)
    for (let k = 0; k <= D.XY_STEPS; k++) {
      const t = D.stripPos(c, dir, k)
      const idx = D.pieceAt(c, dir, t)
      const want = ps.reduce((best, p, i) => (t >= p.lo - 1e-12 ? i : best), 0)
      ok(idx === want, `${tag} ${dir}: piece at step ${k}`)
      cmp(D.stripLength(c, dir, t), ps[idx].high(t) - ps[idx].low(t), `${tag} ${dir}: strip length at step ${k}`)
      ok(D.stripLength(c, dir, t) >= -1e-12, `${tag} ${dir}: a strip has a length at step ${k}`)
    }
    for (let i = 1; i < ps.length; i++) ok(D.pieceAt(c, dir, ps[i].lo) === i, `${tag} ${dir}: the seam ${i} belongs to the later piece`)
  }
}
{
  const c = D.XY.parline
  cmp(simpson((x) => 2 * Math.sqrt(x), 0, 1, 200000), 4 / 3, 'parline: first upright integral', 1e-6)
  cmp(simpson((x) => Math.sqrt(x) - (x - 2), 1, 4, 20000), 19 / 6, 'parline: second upright integral')
  cmp(4 / 3 + 19 / 6, c.value, 'parline: 4/3 + 19/6')
  cmp(simpson((y) => y + 2 - y * y, -1, 2), 4.5, 'parline: the flat integral')
  cmp(simpson((y) => 2 - 2 * y * y, -1, 1), 8 / 3, 'twoparab: the flat integral')
  cmp(simpson(Math.exp, 0, 1), Math.E - 1, 'logs: the flat integral')
  for (const y of [-1, 2]) cmp(y * y, y + 2, `parline meets at y = ${y}`)
  cmp(-Math.sqrt(1), 1 - 2, 'the lower branch meets the line at x = 1')
}

/* ------------------------------------------------------------------ 4. symmetry */

ok(same(D.SYM_KEYS, ['sq', 'cos', 'cube', 'sin', 'gauss', 'mix', 'exp']) && D.SYM_MAX === 20, 'sym keys')
cmp(D.symA(1), 0.1, 'symA(1)')
cmp(D.symA(D.SYM_MAX), 2, 'symA(max)')
for (const key of D.SYM_KEYS) {
  const c = D.SYM[key]
  const tag = `sym ${key}`
  const xs = pts(0.05, 2, 12)
  for (const x of xs) {
    cmp(ev(c.fTex, { x }), c.f(x), `${tag}: fTex at ${x}`)
    cmp(ev(c.evenTex, { x }), c.even(x), `${tag}: evenTex at ${x}`)
    cmp(deriv(c.F, x), c.f(x), `${tag}: F' = f`, 1e-6)
    cmp(deriv(c.F, -x), c.f(-x), `${tag}: F' = f at -x`, 1e-6)
    cmp(c.even(x), (c.f(x) + c.f(-x)) / 2, `${tag}: even part`)
    cmp(deriv(c.E, x), c.even(x), `${tag}: E' = even part`, 1e-6)
    cmp(c.E(-x), -c.E(x), `${tag}: E is odd`)
  }
  cmp(c.E(0), 0, `${tag}: E(0) = 0`)
  const isEven = xs.every((x) => near(c.f(-x), c.f(x), 1e-12))
  const isOdd = xs.every((x) => near(c.f(-x), -c.f(x), 1e-12))
  ok((c.kind === 'even') === isEven && (c.kind === 'odd') === isOdd && (c.kind === 'neither') === (!isEven && !isOdd), `${tag}: kind ${c.kind} (even ${isEven}, odd ${isOdd})`)
  for (let k = 1; k <= D.SYM_MAX; k++) {
    const a = D.symA(k)
    cmp(D.leftHalf(c, a), simpson(c.f, -a, 0, 4000), `${tag}: left half at ${a}`, 1e-8)
    cmp(D.rightHalf(c, a), simpson(c.f, 0, a, 4000), `${tag}: right half at ${a}`, 1e-8)
    cmp(D.whole(c, a), simpson(c.f, -a, a, 8000), `${tag}: whole at ${a}`, 1e-8)
    cmp(D.whole(c, a), D.leftHalf(c, a) + D.rightHalf(c, a), `${tag}: whole is the two halves at ${a}`)
    cmp(D.predicted(c, a), D.whole(c, a), `${tag}: symmetry predicts the whole at ${a}`, 1e-9)
    if (c.kind === 'even') {
      cmp(D.leftHalf(c, a), D.rightHalf(c, a), `${tag}: halves are equal at ${a}`)
      cmp(D.whole(c, a), 2 * D.rightHalf(c, a), `${tag}: twice the right half at ${a}`)
    }
    if (c.kind === 'odd') {
      cmp(D.leftHalf(c, a), -D.rightHalf(c, a), `${tag}: halves are opposite at ${a}`)
      cmp(D.whole(c, a), 0, `${tag}: the whole vanishes at ${a}`, 1e-12)
    }
    if (c.kind === 'neither') ok(Math.abs(D.leftHalf(c, a) + D.rightHalf(c, a)) > 1e-4 && Math.abs(D.leftHalf(c, a) - D.rightHalf(c, a)) > 1e-4, `${tag}: the halves differ in both ways at ${a}`)
  }
}
ok(D.SYM_KEYS.filter((k) => D.SYM[k].kind === 'even').length === 2 && D.SYM_KEYS.filter((k) => D.SYM[k].kind === 'odd').length === 3 && D.SYM_KEYS.filter((k) => D.SYM[k].kind === 'neither').length === 2, 'two even, three odd, two neither')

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
const dollars = (c) => [...c.matchAll(/\$([^$]*)\$/g)].map((m) => m[1])
ok(same(art.sections.map((s) => s.id), ['the-formula', 'setting-up', 'crossing', 'along-y', 'symmetry', 'archimedes', 'area-in-code', 'mistakes', 'practice', 'summary']), 'sections')

for (const lang of ['en', 'id']) {
  for (const s of ['A=\\int_a^b\\bigl(f(x)-g(x)\\bigr)\\,dx', '\\int_0^1\\left(x-x^2\\right)dx=\\left[\\frac{x^2}{2}-\\frac{x^3}{3}\\right]_0^1=\\frac12-\\frac13=\\frac16', '\\int_0^1\\left(\\sqrt x-x^2\\right)dx=\\frac23-\\frac13=\\frac13']) has('the-formula', lang, s)
  cmp(simpson(Math.sqrt, 0, 1, 200000), 2 / 3, 'the integral of the root', 1e-6)
  cmp(simpson((x) => x, 0, 1) - simpson((x) => x * x, 0, 1), 1 / 6, 'difference of the areas under the curves')

  const st = rows('setting-up', lang)
  ok(st.length === 6, `${lang}: setting-up table rows`)
  const stText = decimals(textOf('setting-up', lang), lang)
  for (const s of ['x^2=x+2', '(x-2)(x+1)=0', '\\int_{-1}^{2}\\left(x+2-x^2\\right)dx', '\\left[\\frac{x^2}{2}+2x-\\frac{x^3}{3}\\right]_{-1}^{2}=\\frac{10}{3}+\\frac76=\\frac92']) ok(stText.includes(s), `${lang}: setting-up has ${s}`)
  for (const x of [-1, 2]) cmp(x * x, x + 2, `meeting point ${x}`)
  const F3 = (x) => (x * x) / 2 + 2 * x - x ** 3 / 3
  cmp(F3(2) - F3(-1), 4.5, 'antiderivative of the Archimedes region')
  cmp(F3(2), 10 / 3, 'F at 2')
  cmp(-F3(-1), 7 / 6, '-F at -1')
  ok(0 + 2 > 0 * 0, 'at x = 0 the line is above the parabola')

  for (const s of ['\\int_{-1}^{1}\\left(x^3-x\\right)dx=\\left[\\frac{x^4}{4}-\\frac{x^2}{2}\\right]_{-1}^{1}=0', 'A=\\int_{-1}^{0}\\left(x^3-x\\right)dx-\\int_{0}^{1}\\left(x^3-x\\right)dx=\\frac14+\\frac14=\\frac12']) has('crossing', lang, s)
  cmp(simpson((x) => x ** 3 - x, -1, 0), 0.25, 'cubic left stretch')
  cmp(simpson((x) => x ** 3 - x, 0, 1), -0.25, 'cubic right stretch')
  const cr = rows('crossing', lang).slice(1)
  ok(cr.length === 3, `${lang}: three stretches`)
  const exp = [
    [0, Math.PI / 4, '\\cos x'],
    [Math.PI / 4, (5 * Math.PI) / 4, '\\sin x'],
    [(5 * Math.PI) / 4, 2 * Math.PI, '\\cos x'],
  ]
  cr.forEach((r, i) => {
    const [lo, hi, top] = exp[i]
    ok(dollars(r[1])[0] === top, `${lang}: stretch ${i} top: ${r[1]}`)
    const size = simpson((x) => Math.abs(Math.sin(x) - Math.cos(x)), lo, hi, 20000)
    const dec = dollars(r[2])[0].match(/\\approx([0-9.]+)$/)
    ok(!!dec && Math.abs(Number(dec[1]) - size) < 5e-5, `${lang}: stretch ${i} size ${dollars(r[2])[0]} against ${size}`)
    const mid = (lo + hi) / 2
    ok((top === '\\sin x') === (Math.sin(mid) > Math.cos(mid)), `${lang}: stretch ${i} really has ${top} on top`)
  })
  has('crossing', lang, '4\\sqrt2\\approx5.6569')
  cmp(4 * Math.SQRT2, 5.6569, 'sin cos total', 1e-5)
  has('crossing', lang, '\\int_0^{2\\pi}(\\sin x-\\cos x)\\,dx')

  for (const s of ['A=\\int_{-1}^{2}\\left(y+2-y^2\\right)dy=\\frac92', 'A=\\int_0^1 2\\sqrt x\\,dx+\\int_1^4\\left(\\sqrt x-(x-2)\\right)dx=\\frac43+\\frac{19}6=\\frac92']) has('along-y', lang, s)
  const ay = rows('along-y', lang).slice(1)
  ok(ay.length === 3, `${lang}: three regions`)
  ay.forEach((r, i) => {
    const c = D.XY[D.XY_KEYS[i]]
    ok(r[1] === '$2$ integral' + (lang === 'en' ? 's' : ''), `${lang}: region ${i} needs two upright integrals: ${r[1]}`)
    ok(D.piecesOf(c, 'dx').length === 2 && D.piecesOf(c, 'dy').length === 1, `${lang}: region ${i} pieces`)
  })
  has('along-y', lang, '\\int_{-1}^{1}\\left(2-2y^2\\right)dy=\\frac83')
  has('along-y', lang, '\\int_0^1e^y\\,dy=e-1')

  for (const s of ['\\int_{-2}^{2}x^2\\,dx=2\\cdot\\frac83=\\frac{16}3', '\\int_{-\\pi}^{\\pi}\\sin x\\,dx=0', '\\int_{-1}^{1}\\left(x^2+x\\right)dx=2\\int_0^1x^2\\,dx=\\frac23', 'A=2\\int_0^1\\left(2-2x^2\\right)dx=\\frac83', '2\\int_0^1x^3\\,dx=\\frac12', '\\int_{-a}^{0}f(x)\\,dx=\\int_0^{a}f(-u)\\,du']) has('symmetry', lang, s)
  cmp(simpson((x) => x * x, -2, 2), 16 / 3, 'x squared on [-2, 2]')
  cmp(simpson(Math.sin, -Math.PI, Math.PI), 0, 'sine on [-pi, pi]', 1e-12)
  cmp(simpson((x) => x * x + x, -1, 1), 2 / 3, 'x squared plus x')
  cmp(simpson((x) => 1 - x * x - (x * x - 1), -1, 1), 8 / 3, 'the two parabolas')
  cmp(simpson((x) => Math.abs(x ** 3), -1, 1), 0.5, 'area under |x^3|')
  cmp(simpson((x) => x ** 3, -1, 1), 0, 'the integral of x^3')
  for (const f of [Math.exp, (x) => x * x + x, Math.sin]) cmp(simpson(f, -1.3, 0), simpson((u) => f(-u), 0, 1.3), 'the left half by u = -x')

  for (const s of ['(p+q)x-pq-x^2=(x-p)(q-x)', '\\int_p^q(x-p)(q-x)\\,dx=\\frac{(q-p)^3}{6}', 'T\\left(1+\\frac14+\\frac1{16}+\\cdots\\right)=\\frac43T', '\\left(\\frac12,\\frac14\\right)', '\\frac{27}8', '\\frac43\\cdot\\frac{27}{8}=\\frac92', '\\frac{(q-p)^3}{8}']) has('archimedes', lang, s)
  cmp(1 / (1 - 0.25), 4 / 3, 'the geometric series')
  cmp(27 / 6, 4.5, '27/6')

  const mk = rows('mistakes', lang).slice(1)
  ok(mk.length === 9 && mk.every((r) => r[0].startsWith('❌ ')), `${lang}: nine mistakes, each starting with a cross`)
  cmp(simpson((x) => Math.abs(x ** 3 - x), -1, 1), 0.5, 'mistake 2: area is 1/2')
  ok(Math.abs(D.SLICE.lens.top(1) - D.SLICE.lens.bottom(1) - (D.SLICE.lens.top(0) - D.SLICE.lens.bottom(0)) - 1 / 6) > 0.1, 'mistake 4 is wrong')
  ok(Math.abs(simpson((x) => x, 0, 1) - 1 / 6) > 0.1, 'mistake 7 is wrong')
  has('mistakes', lang, '2\\int_0^1x^3\\,dx=\\frac12')

  const sm = rows('summary', lang).slice(1)
  ok(sm.length === 7, `${lang}: seven summary rows`)

  const kp = art.keyPoints.map((q) => q[lang]).join(' ')
  for (const s of ['A=\\int_a^b\\bigl(f(x)-g(x)\\bigr)\\,dx', '\\int\\vert f-g\\vert\\,dx', '2\\int_0^af\\,dx']) ok(kp.includes(s), `${lang}: key points ${s}`)
}
cmp(scanRoots((x) => x ** 3, (x) => x, -2.0003, 2.0001).length, 3, 'x^3 = x has three solutions: -1, 0 and 1')

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
const answers = (id) => steps[id].blanks.map((b) => b.answer)
{
  const p1 = answers('p1')
  const r1 = scanRoots((x) => 2 * x, (x) => x * x, -0.5, 4)
  cmp(r1[r1.length - 1], p1[0], 'p1 larger meeting point', 1e-6)
  cmp(p1[1], simpson((x) => 2 * x - x * x, 0, 2), 'p1 area', 1e-4)
  cmp(answers('p2')[0], simpson((x) => Math.exp(x) - Math.exp(-x), 0, 1), 'p2 area', 1e-4)
  cmp(answers('p2')[0], Math.E + 1 / Math.E - 2, 'p2 closed form', 1e-4)
  const p3 = answers('p3')
  cmp(p3[0], simpson((x) => Math.cos(x) - Math.sin(x), 0, Math.PI / 4, 20000), 'p3 first stretch', 1e-4)
  cmp(p3[1], simpson((x) => Math.abs(Math.sin(x) - Math.cos(x)), 0, Math.PI / 4, 20000) + simpson((x) => Math.abs(Math.sin(x) - Math.cos(x)), Math.PI / 4, Math.PI, 20000), 'p3 total', 1e-4)
  cmp(p3[1], 2 * Math.SQRT2, 'p3 closed form', 1e-4)
  ok(scanRoots(Math.sin, Math.cos, 0.001, Math.PI - 0.001).length === 1, 'p3: one crossing on [0, pi]')
  const p4 = answers('p4')
  const r4 = scanRoots((y) => y * y, (y) => 3 - 2 * y, -6.001, 4)
  cmp(r4[0], p4[0], 'p4 lower limit', 1e-6)
  cmp(p4[1], simpson((y) => 3 - 2 * y - y * y, -3, 1), 'p4 area', 1e-4)
  cmp(32 / 3, p4[1], 'p4 is 32/3', 1e-4)
  cmp(answers('p5')[0], simpson((x) => x ** 3 + 3 * x * x + 1, -2, 2), 'p5 value', 1e-4)
  const st6 = steps.p6
  ok(st6.statements.length === 5 && same(st6.answer, [true, false, false, true, true]), 'practice 6 answers')
  ok(Math.abs(simpson((x) => x ** 3 - x, -1, 1)) < 1e-9 && simpson((x) => Math.abs(x ** 3 - x), -1, 1) > 0.4, 'p6.2: crossing makes the plain integral lie')
  ok(Math.abs(simpson((x) => x ** 3, -1, 1)) < 1e-12 && simpson((x) => Math.abs(x ** 3), -1, 1) > 0.4, 'p6.3: the area under x^3 is not 0')
  const q7 = steps.p7
  ok(q7.answer === 0 && q7.options.length === 4, 'practice 7 shape')
  cmp(simpson((x) => 4 - x * x, -2, 2), 32 / 3, 'p7: the right integral')
  ok(simpson((x) => x * x - 4, -2, 2) < 0 && simpson((x) => 4 - x * x, 0, 4) < 0 && Math.abs(simpson((x) => 4 + x * x, -2, 2) - 32 / 3) > 1, 'p7: the other options differ')
  for (const s of Object.values(steps)) if (s.blanks) ok(s.blanks.every((b) => b.tol > 0 && b.tol <= 0.01), `${s.id}: tolerance`)
}

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('area-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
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
if (!FAST) {
  const python = process.platform === 'win32' ? 'python' : 'python3'
  for (const [lang, cmd, ext, mark] of [['python', python, 'py', '#'], ['javascript', process.execPath, 'mjs', '//']]) {
    const out = run(cmd, ext, code[lang])
    const want = comments(code[lang], mark)
    ok(want.length >= 3 && same(out, want), `${lang} sample:\n${out.join('\n')}`)
  }
}
{
  const c = D.CROSS.sincos
  const lines = comments(code.python, '#')
  ok(lines[0] === `crossings: ${c.roots.map((r) => r.toFixed(6)).join(' ')}`, 'the Python crossings come from the engine')
  ok(lines[1] === 'signed: 0.000000', 'the Python signed integral')
  ok(lines[2] === `area: ${c.total.toFixed(6)}` && lines[3] === `exact: ${(4 * Math.SQRT2).toFixed(6)}`, 'the Python areas come from the engine')
}
{
  const c = D.SLICE.lens
  const lines = comments(code.javascript, '//')
  ok(same(lines, [1, 10, 100].map((n) => `n = ${n}: ${D.stripSum(c, n).toFixed(6)}`).concat([`exact: ${c.value.toFixed(6)}`])), 'the JavaScript comment lines come from the engine')
}
{
  const c = D.SLICE.archimedes
  const want = [3, 6, 30].map((n) => `${n} strips: ${D.stripSum(c, n).toFixed(5)}`).concat([`Archimedes: ${((2 - -1) ** 3 / 6).toFixed(5)}`])
  const m = code.cpp.match(/\/\* output:\n([\s\S]*?)\n\*\//)
  ok(!!m && same(m[1].split('\n'), want), `C++ output: ${m && m[1]} against ${want}`)
  for (const n of [3, 6, 30]) {
    const v = D.stripSum(c, n)
    ok(Math.abs(Math.abs((v * 1e5) % 1) - 0.5) > 0.02, `C++ ${n} strips: rounding is safe`)
  }
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['abslice', 'abcross', 'abxy', 'absym']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/AreaBetweenWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/areabetween.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 8, `widget commands found: ${[...commands]}`)
const prose = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text').flatMap((b) => [b.text.en, b.text.id])).join('\n')
const proseCommands = new Set([...prose.matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]))
for (const [c, where] of [...[...commands].map((c) => [c, 'widgets']), ...[...proseCommands].map((c) => [c, 'article text'])]) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c} (${where})`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`area between curves check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
