/** Checks src/lib/volumes.ts (the engine of the widgets of the article "Volumes Using Cross-Sections") and the numbers of
 *  the article against references that do not use it.
 *
 *   - every TeX string of the engine is evaluated by a small TeX evaluator of this file and compared with the function it names;
 *   - solids on a flat base: the constants k against the shoelace area of the drawn outlines, the integrals of s² against
 *     Simpson's rule, the slab sums against a direct loop and their error shrinking with the thickness;
 *   - solids of revolution: area and center of each region against numerical integrals of both descriptions, the radii
 *     against the nearest and farthest sampled point of each strip, the volume against washers AND against cylindrical shells;
 *   - famous solids: cross-section areas against a count of grid points inside the solid, volumes against another way of
 *     slicing, the running volume against Simpson's rule;
 *   - every number typed in the article, in both languages (every "≈" is recomputed from the formula before it), the table
 *     of six axes, the practice answers;
 *   - the Python and JavaScript samples run and their printed lines are compared with the comments under them, and the C++
 *     numbers are computed again;
 *   - every TeX command of the widgets and of the article through the site's own renderer.
 *
 *  Run: npm run check:volumes   Exit 1 on any failure. VOL_FAST=1 uses coarser grids, VOL_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.VOL_FAST === '1'
const LIB = process.env.VOL_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vol-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/volumes.ts'), 'd.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/volumes-using-cross-sections.ts'), 'a.mjs')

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
/** Simpson's rule after x = a + (b − a)(3t² − 2t³), which smooths square-root ends. */
const smooth = (f, a, b, n = 2000) => simpson((t) => f(a + (b - a) * t * t * (3 - 2 * t)) * (b - a) * 6 * t * (1 - t), 0, 1, n)
const sq = (q) => q * q
const root = (q) => Math.sqrt(Math.max(0, q))
const PI = Math.PI

/* ------------------------------------------------------------------ a small evaluator for the TeX of this article */

/** Numbers, + − · , powers (^\circ turns the number into degrees), \frac \tfrac \sqrt, brackets of every kind, \pi,
 *  \tan, single-letter variables and implicit multiplication. */
function evalTex(src, env = {}) {
  const toks = []
  for (let i = 0; i < src.length; ) {
    const ch = src[i]
    if (ch === '\\') {
      let j = i + 1
      if (/[a-zA-Z]/.test(src[j])) while (j < src.length && /[a-zA-Z]/.test(src[j])) j++
      else j++
      const v = src.slice(i + 1, j)
      if (!['left', 'right', ',', ';', '!', 'quad'].includes(v)) toks.push({ t: 'cmd', v })
      i = j
    } else if (/\s/.test(ch)) i++
    else if (src.startsWith('{,}', i)) {
      toks.push({ t: 'num', v: '.' })
      i += 3
    } else if (/[0-9.]/.test(ch)) {
      toks.push({ t: 'num', v: ch })
      i++
    } else {
      toks.push({ t: /[a-zA-Z]/.test(ch) ? 'id' : 'sym', v: ch })
      i++
    }
  }
  let p = 0
  const peek = () => toks[p]
  const is = (t, v) => peek()?.t === t && peek().v === v
  const expect = (v) => {
    if (!is('sym', v)) throw new Error(`missing ${v} in ${src}`)
    p++
  }
  const starts = () => {
    const t = peek()
    if (!t) return false
    if (t.t === 'num' || t.t === 'id') return true
    if (t.t === 'sym') return t.v === '(' || t.v === '{' || t.v === '['
    return ['frac', 'tfrac', 'sqrt', 'pi', 'tan'].includes(t.v)
  }
  /** the argument of \frac, \sqrt or ^: a group, or a single character */
  const arg = () => {
    if (is('sym', '{')) {
      p++
      const v = expr()
      expect('}')
      return v
    }
    if (peek()?.t === 'num') return Number(toks[p++].v)
    return atom()
  }
  function atom() {
    const t = peek()
    if (!t) throw new Error('unexpected end of ' + src)
    if (t.t === 'num') {
      let s = ''
      while (peek()?.t === 'num') s += toks[p++].v
      return Number(s)
    }
    if (t.t === 'id') {
      p++
      if (!(t.v in env)) throw new Error(`unknown ${t.v} in ${src}`)
      return env[t.v]
    }
    if (t.t === 'sym' && (t.v === '(' || t.v === '[' || t.v === '{')) {
      p++
      const v = expr()
      expect(t.v === '(' ? ')' : t.v === '[' ? ']' : '}')
      return v
    }
    if (t.t === 'cmd') {
      p++
      if (t.v === 'pi') return PI
      if (t.v === 'frac' || t.v === 'tfrac') {
        const a = arg()
        return a / arg()
      }
      if (t.v === 'sqrt') return Math.sqrt(Math.max(0, arg()))
      if (t.v === 'tan') return Math.tan(power())
    }
    throw new Error(`cannot read ${t.v} in ${src}`)
  }
  function power() {
    let v = atom()
    while (is('sym', '^')) {
      p++
      if (is('cmd', 'circ')) {
        p++
        v = (v * PI) / 180
      } else v = v ** arg()
    }
    return v
  }
  function term() {
    let v = power()
    for (;;) {
      if (is('cmd', 'cdot')) {
        p++
        v *= power()
      } else if (starts()) v *= power()
      else return v
    }
  }
  function expr() {
    let sign = 1
    if (is('sym', '-')) {
      p++
      sign = -1
    }
    let v = sign * term()
    while (is('sym', '+') || is('sym', '-')) {
      const op = toks[p++].v
      v += op === '+' ? term() : -term()
    }
    return v
  }
  const v = expr()
  if (p !== toks.length) throw new Error(`left over in ${src} at ${toks[p].v}`)
  return v
}
const ev = (tex, env) => {
  try {
    return evalTex(tex, env)
  } catch (e) {
    ok(false, `TeX: ${e.message}`)
    return NaN
  }
}
for (const [t, want] of [['2+3\\cdot4', 14], ['\\frac{2\\pi}{15}', (2 * PI) / 15], ['\\frac12', 0.5], ['-2', -2], ['2\\sqrt3', 2 * Math.sqrt(3)], ['\\tan 30^\\circ', 1 / Math.sqrt(3)], ['\\left(1+2\\right)^2', 9], ['4\\cdot 2^3', 32], ['42{,}5', 42.5]]) cmp(evalTex(t), want, `evaluator ${t}`)

/* ------------------------------------------------------------------ 1. solids on a flat base */

const shoelace = (pts) => pts.reduce((s, [x, y], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0) / 2
ok(same(D.SHAPE_KEYS, ['square', 'semicircle', 'equilateral', 'rightleg', 'righthyp']), 'shape keys')
for (const key of D.SHAPE_KEYS) {
  const { k, kTex } = D.SHAPES[key]
  cmp(ev(kTex), k, `${key} kTex`)
  for (const [lo, hi] of [[-1, 2], [0.5, 3.5], [-2, -1]]) {
    const pts = D.sectionPoints(key, lo, hi, 4000)
    // counterclockwise outlines have a positive shoelace area; the widget's hidden-face test relies on it
    cmp(shoelace(pts), k * sq(hi - lo), `${key} outline area on [${lo}, ${hi}]`, 1e-6)
    ok(pts.every(([u, z]) => u > lo - 1e-9 && u < hi + 1e-9 && z > -1e-9), `${key} stands on its side`)
    if (key !== 'semicircle') {
      const sides = pts.map(([x, y], i) => Math.hypot(pts[(i + 1) % pts.length][0] - x, pts[(i + 1) % pts.length][1] - y)).sort((a, b) => a - b)
      const s = hi - lo
      const want = {
        square: [s, s, s, s],
        equilateral: [s, s, s],
        rightleg: [s, s, s * Math.SQRT2],
        righthyp: [s / Math.SQRT2, s / Math.SQRT2, s],
      }[key]
      ok(sides.length === want.length && sides.every((v, i) => near(v, want[i], 1e-9)), `${key} side lengths ${sides}`)
    }
  }
  ok(D.sectionPoints(key, 0, 1).length >= 3, `${key} default outline`)
}

/** is (x, y) in the flat base? written here, not taken from the engine */
const INSIDE = {
  disk: (x, y) => x * x + y * y <= 4,
  parax: (x, y) => y >= 0 && y <= 4 - x * x,
  paray: (x, y) => y >= 0 && y <= 4 - x * x,
  triangle: (x, y) => y >= 0 && y <= x && x <= 3,
}
const WANT_INT = { disk: 128 / 3, parax: 512 / 15, paray: 32, triangle: 9 }
for (const key of D.BASE_KEYS) {
  const c = D.BASES[key]
  cmp(ev(c.aTex), c.a, `${key} aTex`)
  cmp(ev(c.bTex), c.b, `${key} bTex`)
  const along = (t, u) => (c.v === 'x' ? INSIDE[key](t, u) : INSIDE[key](u, t))
  for (let i = 1; i < 20; i++) {
    const t = c.a + ((c.b - c.a) * i) / 20
    const [lo, hi] = [c.lo(t), c.hi(t)]
    ok(hi >= lo && along(t, lo + 1e-7) && along(t, hi - 1e-7) && !along(t, lo - 1e-6) && !along(t, hi + 1e-6), `${key} edges at ${t}: ${lo}, ${hi}`)
    cmp(ev(c.s2Tex, { [c.v]: t }), sq(hi - lo), `${key} s2Tex at ${t}`)
    cmp(D.side(c, t), hi - lo, `${key} side`)
  }
  const exact = smooth((t) => sq(c.hi(t) - c.lo(t)), c.a, c.b, 4000)
  cmp(D.toNumber(c.int), exact, `${key} integral of s²`, 1e-8)
  cmp(D.toNumber(c.int), WANT_INT[key], `${key} integral by hand`)
  for (const shape of D.SHAPE_KEYS) {
    const V = D.SHAPES[shape].k * WANT_INT[key]
    cmp(D.baseVolume(c, shape), V, `${key} ${shape} volume`)
    cmp(ev(D.baseVolumeTex(c, shape)), V, `${key} ${shape} volume TeX ${D.baseVolumeTex(c, shape)}`)
    cmp(D.sectionArea(c, shape, c.a + 0.7), D.SHAPES[shape].k * sq(c.hi(c.a + 0.7) - c.lo(c.a + 0.7)), `${key} ${shape} section area`)
    for (const n of [1, 2, 4, 8, 17, 40]) {
      const w = (c.b - c.a) / n
      const direct = range(0, n - 1).reduce((s, i) => s + D.SHAPES[shape].k * sq(c.hi(c.a + w * (i + 0.5)) - c.lo(c.a + w * (i + 0.5))) * w, 0)
      cmp(D.slabSum(c, shape, n), direct, `${key} ${shape} ${n} slabs`)
    }
    ok(Math.abs(D.slabSum(c, shape, 400) - V) < 1e-3 * V, `${key} ${shape}: slabs close in`)
  }
}
for (const [n, want] of [[4, 44], [8, 43]]) cmp(D.slabSum(D.BASES.disk, 'square', n), want, `${n} squares on the disk`)

/* ------------------------------------------------------------------ fractions */

for (const [n, d] of [[6, 4], [-6, 4], [6, -4], [0, 5], [7, 1], [128, 3]]) {
  const q = D.frac(n, d)
  ok(q.d > 0 && near(q.n / q.d, n / d), `frac(${n}, ${d}) = ${q.n}/${q.d}`)
  ok(range(2, Math.max(2, Math.abs(q.n), q.d)).every((g) => q.n % g !== 0 || q.d % g !== 0), `frac(${n}, ${d}) is reduced`)
  cmp(ev(D.fracTex(q)), n / d, `fracTex ${n}/${d}`)
  cmp(ev(D.piTex(q)), (n / d) * PI, `piTex ${n}/${d}`)
}
ok(D.piTex(D.frac(1, 2)) === '\\frac{\\pi}{2}' && D.piTex(D.frac(8, 1)) === '8\\pi' && D.piTex(D.frac(-1, 1)) === '-\\pi', 'piTex style')
ok(D.fracTex(D.frac(-3, 4)) === '-\\frac{3}{4}', 'fracTex style')

/* ------------------------------------------------------------------ 2. solids of revolution */

const REGION = {
  lens: (x, y) => y >= x * x && y <= x,
  root: (x, y) => x <= 4 && x >= 0 && y >= 0 && y <= Math.sqrt(x),
  bowl: (x, y) => x >= 0 && y >= x * x && y <= 4,
}
ok(same(D.REGION_KEYS, ['lens', 'root', 'bowl']), 'region keys')
const spinValues = {}
for (const key of D.REGION_KEYS) {
  const r = D.REGIONS[key]
  // the two descriptions agree with the inequality of the region
  for (const [strip, flip] of [[r.x, false], [r.y, true]]) {
    for (let i = 1; i < 25; i++) {
      const t = strip.a + ((strip.b - strip.a) * i) / 25
      const [lo, hi] = [strip.lo.f(t), strip.hi.f(t)]
      const at = (u) => (flip ? REGION[key](u, t) : REGION[key](t, u))
      ok(hi >= lo && at((lo + hi) / 2) && at(lo + 1e-7) && at(hi - 1e-7) && !at(lo - 1e-5) && !at(hi + 1e-5), `${key} ${flip ? 'y' : 'x'} strip at ${t}`)
      for (const e of [strip.lo, strip.hi]) {
        cmp(ev(e.tex, flip ? { y: t } : { x: t }), e.f(t), `${key} edge TeX ${e.tex} at ${t}`)
        if (e.num !== undefined) cmp(e.f(t), e.num, `${key} constant edge`)
      }
    }
  }
  const len = (s) => (t) => s.hi.f(t) - s.lo.f(t)
  const area = smooth(len(r.x), r.x.a, r.x.b)
  cmp(D.toNumber(r.area), area, `${key} area`, 1e-7)
  cmp(D.toNumber(r.area), smooth(len(r.y), r.y.a, r.y.b), `${key} area in y`, 1e-7)
  cmp(D.toNumber(r.xbar), smooth((x) => x * len(r.x)(x), r.x.a, r.x.b) / area, `${key} xbar`, 1e-7)
  cmp(D.toNumber(r.ybar), smooth((y) => y * len(r.y)(y), r.y.a, r.y.b) / area, `${key} ybar`, 1e-7)
  ok(D.stripFor(r, 'h') === r.x && D.stripFor(r, 'v') === r.y, `${key} stripFor`)
  for (const kind of ['h', 'v']) {
    const other = kind === 'h' ? r.y : r.x
    ok(same(D.across(r, kind), [other.a, other.b]), `${key} across ${kind}`)
    const choices = D.axisChoices(r, kind)
    const want = range(-4, 12).map((i) => i / 2).filter((c) => c <= other.a || c >= other.b)
    ok(same(choices, want), `${key} ${kind} choices ${choices}`)
    const strip = D.stripFor(r, kind)
    const v = kind === 'h' ? 'x' : 'y'
    for (const c of choices) {
      const tex = D.radiiTex(r, kind, c)
      for (let i = 1; i < 12; i++) {
        const t = strip.a + ((strip.b - strip.a) * i) / 12
        const dist = range(0, 200).map((j) => Math.abs(strip.lo.f(t) + ((strip.hi.f(t) - strip.lo.f(t)) * j) / 200 - c))
        const got = D.radii(r, kind, c, t)
        cmp(got.R, Math.max(...dist), `${key} ${kind}=${c} R at ${t}`)
        cmp(got.r, Math.min(...dist), `${key} ${kind}=${c} r at ${t}`)
        cmp(ev(tex.R, { [v]: t }), got.R, `${key} ${kind}=${c} R TeX ${tex.R}`)
        cmp(ev(tex.r, { [v]: t }), got.r, `${key} ${kind}=${c} r TeX ${tex.r}`)
      }
      const washers = PI * smooth((t) => { const q = D.radii(r, kind, c, t); return sq(q.R) - sq(q.r) }, strip.a, strip.b)
      // shells: the strips parallel to the axis
      const shells = 2 * PI * smooth((p) => Math.abs(p - c) * len(other)(p), other.a, other.b)
      const q = D.spinOverPi(r, kind, c)
      cmp(D.toNumber(q) * PI, washers, `${key} ${kind}=${c} volume against washers`, 1e-6)
      cmp(D.toNumber(q) * PI, shells, `${key} ${kind}=${c} volume against shells`, 1e-6)
      ok(q.d > 0 && q.n > 0, `${key} ${kind}=${c} positive`)
      spinValues[`${key} ${kind} ${c}`] = D.toNumber(q) * PI
    }
  }
}
ok(D.radiiTex(D.REGIONS.root, 'h', 0).r === '0' && D.radiiTex(D.REGIONS.bowl, 'h', 4).r === '0' && D.radiiTex(D.REGIONS.lens, 'h', 0).r === 'x^2', 'disks are marked by r = 0')

/* ------------------------------------------------------------------ 3. famous solids */

ok(same(D.CLASSIC_KEYS, ['wedge', 'cylinders', 'torus', 'twist']), 'classic keys')
const PARAMS = [
  D.CLASSIC_START,
  { r: 6, angle: 30, a: 2, b: 5, s: 3, h: 10, turns: 1.75 },
  { r: 1, angle: 75, a: 0.5, b: 0.5, s: 1, h: 2, turns: 0 },
  { r: 4, angle: 5, a: 3, b: 8, s: 4, h: 7, turns: 2 },
]
const GRID = FAST ? 300 : 800
/** the area of a plane set, by counting the centers of a grid over the box [x0, x0 + w] × [y0, y0 + h] */
const count = (inside, x0, y0, w, h = w) => {
  let n = 0
  for (let i = 0; i < GRID; i++)
    for (let j = 0; j < GRID; j++) if (inside(x0 + ((i + 0.5) / GRID) * w, y0 + ((j + 0.5) / GRID) * h)) n++
  return (n * w * h) / (GRID * GRID)
}
for (const p of PARAMS) {
  const tan = Math.tan((p.angle * PI) / 180)
  const want = {
    // wedge: the other direction of slicing, right triangles across y
    wedge: simpson((y) => 0.5 * (p.r * p.r - y * y) * tan, -p.r, p.r),
    // crossed cylinders: heights z over the circle of the first cylinder
    cylinders: smooth((z) => 2 * root(p.r * p.r - z * z) * 2 * root(p.r * p.r - z * z), -p.r, p.r),
    // torus: shells around the axis
    torus: smooth((rho) => 2 * PI * rho * 2 * root(p.a * p.a - sq(rho - p.b)), p.b - p.a, p.b + p.a),
    twist: p.s * p.s * p.h,
  }
  for (const key of D.CLASSIC_KEYS) {
    const [lo, hi] = D.classicRange(key, p)
    ok(same([lo, hi], { wedge: [0, p.r], cylinders: [-p.r, p.r], torus: [-p.a, p.a], twist: [0, p.h] }[key]), `${key} range`)
    cmp(D.classicVolume(key, p), want[key], `${key} volume ${JSON.stringify(p)}`, 1e-7)
    cmp(ev(D.classicTex(key, p)), want[key], `${key} TeX ${D.classicTex(key, p)}`, 1e-7)
    cmp(D.classicUpTo(key, p, lo) + 1, 1, `${key} starts at 0`, 1e-9)
    cmp(D.classicUpTo(key, p, hi), D.classicVolume(key, p), `${key} ends at the volume`, 1e-9)
    for (const f of [0.13, 0.5, 0.82]) {
      const t = lo + (hi - lo) * f
      cmp(D.classicUpTo(key, p, t), smooth((u) => D.classicArea(key, p, u), lo, t, 4000), `${key} up to ${t}`, 1e-7)
      const area = D.classicArea(key, p, t)
      let seen
      if (key === 'wedge') seen = count((y, z) => t * t + y * y <= p.r * p.r && z >= 0 && z <= t * tan, -p.r, 0, 2 * p.r, p.r * tan)
      else if (key === 'cylinders') seen = count((x, y) => x * x + t * t <= p.r * p.r && y * y + t * t <= p.r * p.r, -p.r, -p.r, 2 * p.r)
      else if (key === 'torus') seen = count((x, z) => sq(Math.hypot(x, z) - p.b) + t * t <= p.a * p.a, -p.a - p.b, -p.a - p.b, 2 * (p.a + p.b))
      else seen = shoelace(D.twistSquare(p, t))
      const tol = key === 'twist' ? 1e-9 : (FAST ? 0.06 : 0.025) * (key === 'wedge' || key === 'torus' ? 2 : 1)
      ok(Math.abs(area - seen) <= tol * Math.max(area, 0.05), `${key} area at ${t}: ${area} against ${seen} ${JSON.stringify(p)}`)
    }
  }
  // the twisted square keeps its shape and turns as promised
  for (const f of [0, 0.3, 1]) {
    const sqr = D.twistSquare(p, p.h * f)
    ok(near(Math.hypot(...sqr[0]) + 1, 1) && sqr.every((q, i) => near(Math.hypot(sqr[(i + 1) % 4][0] - q[0], sqr[(i + 1) % 4][1] - q[1]), p.s)), 'twist sides')
    const angle = 2 * PI * p.turns * f
    cmp(sqr[1][0] + 10, p.s * Math.cos(angle) + 10, 'twist angle x')
    cmp(sqr[1][1] + 10, p.s * Math.sin(angle) + 10, 'twist angle y')
  }
}

/* ------------------------------------------------------------------ the numbers typed in the article */

const art = A.body
const sec = (id) => art.sections.find((s) => s.id === id)
const textOf = (id, lang) => sec(id).blocks.filter((b) => b.kind === 'text').map((b) => b.text[lang]).join('\n').replace(/\r\n/g, '\n')
const decimals = (s, lang) => (lang === 'id' ? s.replace(/\{,\}/g, '.') : s)
const has = (id, lang, needle) => ok(decimals(textOf(id, lang), lang).includes(needle), `${id} ${lang}: ${needle}`)
const rows = (id, lang) =>
  textOf(id, lang)
    .split('\n')
    .filter((l) => l.startsWith('|') && !/^\|[-| ]+\|$/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
const dollars = (c) => [...c.matchAll(/\$([^$]*)\$/g)].map((m) => m[1])

// every "≈ number" in the whole article is recomputed from the expression before it
let approx = 0
const allText = (lang) => art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text' || b.kind === 'activity').map((b) => (b.kind === 'text' ? b.text[lang] : (b.step.explain?.[lang] ?? ''))))
for (const lang of ['en', 'id']) {
  for (const block of allText(lang)) {
    const maths = [...block.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]*)\$/g)].map((m) => m[1] ?? m[2])
    for (const m of maths) {
      if (!m.includes('\\approx')) continue
      const [left, right] = m.split('\\approx')
      const expr = left.split('=').pop()
      const num = decimals(right, lang).match(/^\s*(-?[0-9]+(\.[0-9]+)?)/)
      if (!ok(!!num, `no number after ≈ in ${m}`)) continue
      const places = num[1].split('.')[1]?.length ?? 0
      const value = ev(expr)
      ok(Math.abs(value - Number(num[1])) <= 0.5 * 10 ** -places + 1e-9, `${lang}: ${expr} = ${value}, written ${num[1]}`)
      approx++
    }
  }
}
ok(approx >= 32, `approximations checked: ${approx}`)

const disk = D.BASES.disk
const SHAPE_ROWS = ['square', 'semicircle', 'equilateral', 'rightleg', 'righthyp']
const AXIS_ROWS = [['h', 0], ['h', 2], ['h', -1], ['v', 0], ['v', 1], ['v', -1]]
/** washers of the lens about any line, independent of the engine */
const lens = (kind, c) =>
  PI *
  smooth((t) => {
    const [p, q] = kind === 'h' ? [Math.abs(t * t - c), Math.abs(t - c)] : [Math.abs(t - c), Math.abs(Math.sqrt(t) - c)]
    return Math.abs(p * p - q * q)
  }, 0, 1, 4000)

for (const lang of ['en', 'id']) {
  has('method-of-slicing', lang, 'A(x)=16-4x^2')
  has('method-of-slicing', lang, '\\frac{128}{3}')
  has('method-of-slicing', lang, '$44$')
  has('method-of-slicing', lang, '$43$')
  has('method-of-slicing', lang, '$42.667$')

  const shapes = rows('section-shapes', lang).slice(1)
  ok(shapes.length === 5, `shape table ${lang}`)
  shapes.forEach((row, i) => {
    const k = D.SHAPES[SHAPE_ROWS[i]].k
    cmp(ev(dollars(row[1])[0], { s: 3 }), k * 9, `${lang} shape row ${SHAPE_ROWS[i]} area`)
    cmp(ev(dollars(row[2])[0].split('\\approx')[0]), k * WANT_INT.disk, `${lang} shape row ${SHAPE_ROWS[i]} volume`)
  })
  has('section-shapes', lang, '\\frac{9\\pi}{8}')
  cmp(simpson((x) => (PI / 8) * x * x, 0, 3), (9 * PI) / 8, 'half cone')
  has('section-shapes', lang, '\\int_0^3x^2\\,dx=9$')

  has('slicing-direction', lang, '\\frac{512}{15}')
  has('slicing-direction', lang, 'dy=32.$$')
  has('disk-method', lang, '\\frac{32\\pi}{5}')
  has('disk-method', lang, '=8\\pi\\approx')
  has('disk-method', lang, '\\frac{16\\pi}{15}')
  has('disk-method', lang, 'V(h)=\\pi\\int_0^h8y\\,dy=4\\pi h^2')
  has('disk-method', lang, '$256\\pi\\approx804$')
  has('washer-method', lang, '\\frac{2\\pi}{15}')
  has('washer-method', lang, '\\frac{\\pi}{30}')
  has('washer-method', lang, '\\frac{\\pi}{6}')

  const axes = rows('other-axes', lang).slice(1)
  ok(axes.length === 6, `axis table ${lang}`)
  axes.forEach((row, i) => {
    const [kind, c] = AXIS_ROWS[i]
    ok(dollars(row[0])[0] === `${kind === 'h' ? 'y' : 'x'}=${c}`, `${lang} axis row ${i}: ${row[0]}`)
    const r = D.REGIONS.lens
    for (let j = 1; j < 8; j++) {
      const t = j / 8
      const want = D.radii(r, kind, c, t)
      const env = kind === 'h' ? { x: t } : { y: t }
      cmp(ev(dollars(row[1])[0], env), want.R, `${lang} axis row ${i} R`)
      cmp(ev(dollars(row[2])[0], env), want.r, `${lang} axis row ${i} r`)
    }
    cmp(ev(dollars(row[3])[0]), lens(kind, c), `${lang} axis row ${i} volume`, 1e-6)
  })
  has('other-axes', lang, 'R^2-r^2=x^4-5x^2+4x')
  for (const x of [0.2, 0.7]) cmp(sq(2 - x * x) - sq(2 - x), x ** 4 - 5 * x * x + 4 * x, 'expansion')
  has('other-axes', lang, '$d=\\frac85$')
  has('other-axes', lang, '2\\pi\\cdot\\frac85\\cdot\\frac16=\\frac{8\\pi}{15}')
  cmp(2 * PI * (8 / 5) * (1 / 6), lens('h', 2), 'Pappus', 1e-6)

  has('famous-solids', lang, '48\\sqrt3')
  has('famous-solids', lang, '\\frac23r^3\\tan\\theta')
  has('famous-solids', lang, '\\frac{16}{3}r^3')
  has('famous-solids', lang, '$144$')
  has('famous-solids', lang, '2\\pi^2a^2b')
  has('famous-solids', lang, '$59.22$')
  has('history', lang, '$\\frac{\\pi}{4}$')
  has('history', lang, '1615')
  has('history', lang, '1635')
  has('history', lang, '1906')
}
cmp(48 * Math.sqrt(3), (2 / 3) * 216 * Math.tan(PI / 6), 'wedge r = 6')
cmp((16 / 3) * 27, 144, 'crossed cylinders r = 3')
ok(Math.abs(2 * PI * PI * 3 - 59.22) < 0.005, 'torus 1, 3')
cmp(PI * smooth((x) => sq(x - x * x), 0, 1), PI / 30, 'squared difference')

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step])))
const answer = (id) => steps[id].blanks[0].answer
const spec = {
  p1: PI * smooth((x) => x, 0, 6),
  p2: PI * smooth((x) => sq(2 * x) - sq(x * x), 0, 2),
  p3: smooth((x) => sq(2 * root(9 - x * x)), -3, 3),
  p4: PI * smooth((x) => sq(x * x + 1) - 1, 0, 1),
  p5: smooth((rho) => 2 * PI * rho * 2 * root(4 - sq(rho - 5)), 3, 7),
}
for (const [id, want] of Object.entries(spec)) ok(Math.abs(answer(id) - want) <= steps[id].blanks[0].tol / 2, `${id}: ${answer(id)} against ${want}`)
ok(same(steps.p6.answer, [false, true, true, false, true]), 'p6 answers')
{
  const value = steps.p7.options.map((o) => {
    const inner = o.en.slice(1, -1).replace('\\pi\\int_0^1', '').replace(/dx$/, '')
    return PI * smooth((x) => evalTex(inner, { x }), 0, 1)
  })
  const truth = lens('h', 1)
  ok(value.length === 4 && value.map((v) => near(v, truth, 1e-6)).filter(Boolean).length === 1 && near(value[steps.p7.answer], truth, 1e-6), `p7 values ${value}, want ${truth}`)
  steps.p7.options.forEach((o) => ok(o.en === o.id, 'p7 options are the same formulas'))
}

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')])))
const comments = (src, mark) =>
  src
    .split('\n')
    .filter((l) => l.startsWith(mark + ' '))
    .map((l) => l.slice(mark.length + 1))
const run = (cmd, ext, src) => {
  const f = path.join(tmp, 'x.' + ext)
  fs.writeFileSync(f, src)
  const p = spawnSync(cmd, [f], { encoding: 'utf8' })
  ok(p.status === 0, `${cmd} failed: ${p.stderr}`)
  return p.stdout.trim().split(/\r?\n/)
}
const python = process.platform === 'win32' ? 'python' : 'python3'
{
  const got = run(python, 'py', code.python)
  const want = comments(code.python, '#').filter((l) => /^(squares|washer|torus):/.test(l))
  ok(want.length === 3 && same(got, want), `Python output ${JSON.stringify(got)} against ${JSON.stringify(want)}`)
  const j = run(process.execPath, 'js', code.javascript)
  const jwant = comments(code.javascript, '//').filter((l) => /^(n = |exact)/.test(l))
  ok(jwant.length === 4 && same(j, jwant), `JavaScript output ${JSON.stringify(j)} against ${JSON.stringify(jwant)}`)
  const crossed = (r, n) => range(0, n - 1).reduce((s, i) => s + 4 * (r * r - sq(-r + ((i + 0.5) * 2 * r) / n)) * ((2 * r) / n), 0)
  const cwant = [4, 8, 100].map((n) => `${n} slabs: ${crossed(3, n).toFixed(4)}`).concat('exact: 144.0000')
  const m = code.cpp.match(/\/\* output:\n([\s\S]*?)\n\*\//)
  ok(!!m && same(m[1].split('\n'), cwant), `C++ output: ${m && m[1]} against ${cwant}`)
  for (const [needle] of [['4{,}5'], ['1{,}125']]) ok(textOf('volumes-in-code', 'id').includes(needle), `code text ${needle}`)
  cmp(crossed(3, 4) - 144, 4.5, '4 slabs error')
  cmp(crossed(3, 8) - 144, 1.125, '8 slabs error')
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['vsslab', 'vsspin', 'vsclassic']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/VolumeWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/volumes.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 8, `widget commands found: ${[...commands]}`)
const prose = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text').flatMap((b) => [b.text.en, b.text.id])).join('\n')
const proseCommands = new Set([...prose.matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]))
for (const [c, where] of [...[...commands].map((c) => [c, 'widgets']), ...[...proseCommands].map((c) => [c, 'article text'])]) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c} (${where})`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`volumes check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
