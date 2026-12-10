/** Checks src/lib/shells.ts (the engine of the widgets of the article "Volumes Using Cylindrical Shells") and the numbers
 *  of the article against references that do not use it.
 *
 *   - the solids: edges against the inequality of each region, radius and height TeX against the functions, volumes by
 *     shells AND by disks or washers written here, every shell against the difference of two cylinders;
 *   - shells on the regions of lib/volumes: radius, height and their TeX against sampled strips, for every axis;
 *   - the napkin ring: against shells, against slices and against a ball of diameter h;
 *   - every number typed in the article, in both languages (every "≈" is recomputed from the formula before it), the
 *     proof that shells and washers agree, the bell curve, the practice answers;
 *   - the Python and JavaScript samples run and their printed lines are compared with the comments under them, and the C++
 *     numbers are computed again;
 *   - every TeX command of the widgets and of the article through the site's own renderer.
 *
 *  Run: npm run check:shells   Exit 1 on any failure. SH_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const LIB = process.env.SH_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/shells.ts'), 'd.mjs')
const V = await load(path.join(LIB, 'src/lib/volumes.ts'), 'v.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/volumes-using-cylindrical-shells.ts'), 'a.mjs')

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

/* ------------------------------------------------------------------ 1. solids built from shells */

const SOLID = {
  // inside(p, u): p across the axis, u along it
  parabola: { v: 'x', a: 0, b: 3, axis: -1, inside: (x, y) => y >= 0 && y <= 3 * x - x * x,
    washers: PI * smooth((y) => sq((3 + root(9 - 4 * y)) / 2 + 1) - sq((3 - root(9 - 4 * y)) / 2 + 1), 0, 9 / 4) },
  root: { v: 'x', a: 0, b: 4, axis: 0, inside: (x, y) => y >= 0 && y <= Math.sqrt(x) && x <= 4, washers: PI * simpson((y) => 16 - y ** 4, 0, 2) },
  lens: { v: 'x', a: 0, b: 1, axis: 0, inside: (x, y) => y >= x * x && y <= x, washers: PI * simpson((y) => y - y * y, 0, 1) },
  side: { v: 'y', a: 0, b: 2, axis: 0, inside: (y, x) => x >= y * y && x <= 4, washers: PI * simpson((x) => x, 0, 4) },
}
ok(same(D.SOLID_KEYS, ['parabola', 'root', 'lens', 'side']), 'solid keys')
for (const key of D.SOLID_KEYS) {
  const s = D.SOLIDS[key]
  const w = SOLID[key]
  ok(s.v === w.v && s.a === w.a && s.b === w.b && s.axis === w.axis, `${key} set-up`)
  for (let i = 1; i < 20; i++) {
    const p = s.a + ((s.b - s.a) * i) / 20
    const [lo, hi] = [s.lo(p), s.hi(p)]
    ok(hi >= lo && w.inside(p, (lo + hi) / 2) && w.inside(p, lo + 1e-7) && w.inside(p, hi - 1e-7) && !w.inside(p, lo - 1e-5) && !w.inside(p, hi + 1e-5), `${key} strip at ${p}: ${lo}, ${hi}`)
    cmp(ev(s.radiusTex, { [s.v]: p }), Math.abs(p - w.axis), `${key} radius TeX at ${p}`)
    cmp(ev(s.heightTex, { [s.v]: p }), hi - lo, `${key} height TeX at ${p}`)
    // the integral the widget writes, read back
    const tex = D.shellIntegralTex(String(s.a), String(s.b), s.radiusTex, s.heightTex, s.v)
    const m = tex.match(/^V=2\\pi\\int_\{(.*?)\}\^\{(.*?)\}(.*)\\,d([xy])$/)
    ok(!!m && Number(m[1]) === s.a && Number(m[2]) === s.b && m[4] === s.v, `${key} integral limits ${tex}`)
    if (m) cmp(ev(m[3], { [s.v]: p }), Math.abs(p - w.axis) * (hi - lo), `${key} integrand ${m[3]} at ${p}`)
  }
  const exact = smooth((p) => 2 * PI * Math.abs(p - s.axis) * (s.hi(p) - s.lo(p)), s.a, s.b, 4000)
  cmp(D.solidVolume(s), exact, `${key} volume by shells`, 1e-6)
  cmp(D.solidVolume(s), w.washers, `${key} volume by washers`, 1e-6)
  cmp(ev(D.solidVolumeTex(s)), w.washers, `${key} volume TeX ${D.solidVolumeTex(s)}`, 1e-6)
  for (const n of [1, 2, 3, 6, 12, 30]) {
    const shells = D.shellsOf(s, n)
    const width = (s.b - s.a) / n
    ok(shells.length === n, `${key} ${n} shells`)
    let direct = 0
    shells.forEach((q, i) => {
      cmp(q.p0 + 10, s.a + i * width + 10, `${key} p0`)
      cmp(q.p1 + 10, s.a + (i + 1) * width + 10, `${key} p1`)
      cmp(q.mid + 10, (q.p0 + q.p1) / 2 + 10, `${key} mid`)
      cmp(q.r, Math.abs(q.mid - s.axis), `${key} r`)
      cmp(q.h, s.hi(q.mid) - s.lo(q.mid), `${key} h`)
      const [d0, d1] = [Math.abs(q.p0 - s.axis), Math.abs(q.p1 - s.axis)]
      cmp(q.inner + 1, Math.min(d0, d1) + 1, `${key} inner`)
      cmp(q.outer, Math.max(d0, d1), `${key} outer`)
      cmp(q.volume, PI * (sq(q.outer) - sq(q.inner)) * q.h, `${key} shell is a big cylinder less a small one`)
      direct += 2 * PI * Math.abs(q.mid - s.axis) * (s.hi(q.mid) - s.lo(q.mid)) * width
    })
    cmp(D.shellSum(s, n), direct, `${key} sum of ${n}`)
  }
  ok(Math.abs(D.shellSum(s, 600) - w.washers) < 1e-3 * w.washers, `${key}: shells close in`)
}
for (const [n, want] of [[3, '74.613'], [6, '71.668'], [12, '70.931']]) ok(D.shellSum(D.SOLIDS.parabola, n).toFixed(3) === want, `${n} shells: ${D.shellSum(D.SOLIDS.parabola, n)}`)
for (const n of [6, 12, 24]) {
  const err = (m) => D.shellSum(D.SOLIDS.parabola, m) - (45 * PI) / 2
  ok(Math.abs(err(n) / err(2 * n) - 4) < 0.05, `doubling ${n} quarters the error: ${err(n) / err(2 * n)}`)
}
ok(D.wrap('x') === 'x' && D.wrap('\\sqrt x') === '\\sqrt x' && D.wrap('x+1') === '\\left(x+1\\right)' && D.wrap('4-y^2') === '\\left(4-y^2\\right)', 'wrap')

/* ------------------------------------------------------------------ 2. shells on the regions */

const REGION = {
  lens: (x, y) => y >= x * x && y <= x,
  root: (x, y) => x <= 4 && x >= 0 && y >= 0 && y <= Math.sqrt(x),
  bowl: (x, y) => x >= 0 && y >= x * x && y <= 4,
}
ok(same(D.METHODS, ['shells', 'washers']), 'methods')
for (const key of V.REGION_KEYS) {
  const r = V.REGIONS[key]
  for (const kind of ['h', 'v']) {
    const strip = D.shellStrip(r, kind)
    ok(strip === (kind === 'h' ? r.y : r.x), `${key} ${kind} shell strip`)
    const v = kind === 'h' ? 'y' : 'x'
    const inside = (p, u) => (kind === 'h' ? REGION[key](u, p) : REGION[key](p, u))
    for (const c of V.axisChoices(r, kind)) {
      const tex = D.shellTex(r, kind, c)
      ok(!/[+-]0$|^0-/.test(tex.radius), `${key} ${kind}=${c}: no needless zero in ${tex.radius}`)
      for (let i = 1; i < 12; i++) {
        const p = strip.a + ((strip.b - strip.a) * i) / 12
        const got = D.shellAt(r, kind, c, p)
        cmp(got.radius, Math.abs(p - c), `${key} ${kind}=${c} radius at ${p}`)
        const [lo, hi] = [strip.lo.f(p), strip.hi.f(p)]
        ok(inside(p, lo + 1e-7) && inside(p, hi - 1e-7) && !inside(p, lo - 1e-5) && !inside(p, hi + 1e-5), `${key} ${kind} strip at ${p}`)
        cmp(got.height, hi - lo, `${key} ${kind}=${c} height at ${p}`)
        cmp(ev(tex.radius, { [v]: p }), Math.abs(p - c), `${key} ${kind}=${c} radius TeX ${tex.radius}`)
        cmp(ev(tex.height, { [v]: p }), hi - lo, `${key} ${kind}=${c} height TeX ${tex.height}`)
      }
      const shells = 2 * PI * smooth((p) => D.shellAt(r, kind, c, p).radius * D.shellAt(r, kind, c, p).height, strip.a, strip.b)
      const across = V.stripFor(r, kind)
      const washers = PI * smooth((t) => { const q = V.radii(r, kind, c, t); return sq(q.R) - sq(q.r) }, across.a, across.b)
      cmp(shells, washers, `${key} ${kind}=${c} shells against washers`, 1e-6)
      cmp(V.toNumber(V.spinOverPi(r, kind, c)) * PI, shells, `${key} ${kind}=${c} exact value`, 1e-6)
    }
  }
}

/* ------------------------------------------------------------------ 3. the napkin ring */

for (let R2 = 2; R2 <= 20; R2++) {
  const R = R2 / 2
  for (let h = 1; h <= Math.min(12, 2 * R); h++) {
    const a = D.holeRadius(R, h)
    ok(a >= 0 && a < R, `hole ${R} ${h}`)
    cmp(2 * root(R * R - a * a), h, `ring ${R} ${h} has height h`)
    const byShells = smooth((x) => 2 * PI * x * 2 * root(R * R - x * x), a, R, 600)
    cmp(D.ringByShells(R, a), byShells, `ring ${R} ${h} by shells`, 1e-5)
    cmp(D.ringVolume(h), byShells, `ring ${R} ${h} ignores R`, 1e-5)
    for (const f of [-1, -0.4, 0, 0.7]) {
      const y = (f * h) / 2
      cmp(D.ringSlice(h, y) + 1, PI * (R * R - y * y - a * a) + 1, `ring slice ${R} ${h} ${y}`, 1e-8)
      cmp(D.ringSlice(h, y) + 1, PI * Math.max(0, sq(h / 2) - y * y) + 1, `ball slice ${h} ${y}`)
    }
  }
}
for (let k = 1; k <= 40; k++) cmp(ev(D.ringVolumeTex(k / 2)), (PI * (k / 2) ** 3) / 6, `ring TeX ${k / 2}`)
for (let k = 1; k <= 12; k++) cmp(simpson((y) => D.ringSlice(k, y), -k / 2, k / 2), D.ringVolume(k), `slices add to the ring ${k}`)

/* ------------------------------------------------------------------ the numbers typed in the article */

const art = A.body
const sec = (id) => art.sections.find((s) => s.id === id)
const textOf = (id, lang) => sec(id).blocks.filter((b) => b.kind === 'text').map((b) => b.text[lang]).join('\n').replace(/\r\n/g, '\n')
const decimals = (s, lang) => (lang === 'id' ? s.replace(/\{,\}/g, '.') : s)
const has = (id, lang, needle) => ok(decimals(textOf(id, lang), lang).includes(needle), `${id} ${lang}: ${needle}`)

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
ok(approx >= 30, `approximations checked: ${approx}`)

const shellsInt = (radius, height, a, b) => 2 * PI * smooth((p) => radius(p) * height(p), a, b)
const EXAMPLES = [
  ['shell-method', '\\frac{45\\pi}{2}', shellsInt((x) => x + 1, (x) => 3 * x - x * x, 0, 3), (45 * PI) / 2],
  ['vertical-lines', '\\frac{128\\pi}{5}', shellsInt((x) => x, Math.sqrt, 0, 4), (128 * PI) / 5],
  ['vertical-lines', 'dx=\\frac{\\pi}{6}.$$', shellsInt((x) => x, (x) => x - x * x, 0, 1), PI / 6],
  ['vertical-lines', 'dx=\\frac{\\pi}{2}.$$', shellsInt((x) => 2 - x, (x) => x - x * x, 0, 1), PI / 2],
  ['horizontal-axes', '2\\pi\\cdot4=8\\pi', shellsInt((y) => y, (y) => 4 - y * y, 0, 2), 8 * PI],
  ['horizontal-axes', '\\frac{40\\pi}{3}', shellsInt((y) => 2 - y, (y) => 4 - y * y, 0, 2), (40 * PI) / 3],
  ['horizontal-axes', '2\\pi\\left(2-\\frac34\\right)\\cdot\\frac{16}{3}', 2 * PI * (2 - 3 / 4) * (16 / 3), (40 * PI) / 3],
  ['shells-or-washers', '\\frac{16\\pi}{15}', shellsInt((x) => x, (x) => x ** 3 + x, 0, 1), (16 * PI) / 15],
  ['napkin-ring', '\\frac{256\\pi}{3}', shellsInt((x) => x, (x) => 2 * root(25 - x * x), 3, 5), (256 * PI) / 3],
  ['napkin-ring', '\\frac{500\\pi}{3}', shellsInt((x) => x, (x) => 2 * root(25 - x * x), 0, 5), (500 * PI) / 3],
  ['napkin-ring', '\\frac{244\\pi}{3}', shellsInt((x) => x, (x) => 2 * root(25 - x * x), 0, 3), (244 * PI) / 3],
]
for (const lang of ['en', 'id']) {
  for (const [id, needle, got, want] of EXAMPLES) {
    has(id, lang, needle)
    cmp(got, want, `${id} ${needle}`, 1e-6)
  }
  has('shell-method', lang, '$3x+2x^2-x^3$'.slice(1, -1))
  has('shell-method', lang, '2\\pi\\cdot\\frac{45}{4}')
  has('shell-method', lang, '$74.613$')
  has('shell-method', lang, '$71.668$')
  has('shell-method', lang, '$70.931$')
  has('shell-method', lang, '$70.686$')
  has('why-2-pi-r-h', lang, '$2.05\\pi\\approx6.440$')
  has('vertical-lines', lang, '\\frac{64}{5}')
  has('horizontal-axes', lang, '$\\frac{16}{3}$')
  has('napkin-ring', lang, '\\frac{\\pi h^3}{6}')
  has('napkin-ring', lang, '\\frac13\\pi r^2H')
  has('bell-curve', lang, '$I^2=\\pi$')
  has('history', lang, '1643')
  has('history', lang, '1733')
  has('history', lang, '\\frac{2\\pi}{a}')
  has('shells-in-code', lang, '$6$')
  has('shells-in-code', lang, '$2\\cdot10^{-16}$')
}
for (const x of [0.3, 1.7]) cmp((x + 1) * (3 * x - x * x), 3 * x + 2 * x * x - x ** 3, 'expansion of Example 1')
cmp(PI * sq(2.1) * 5 - PI * 4 * 5, 2.05 * PI, 'the hollow cylinder')
for (const [r, H] of [[2, 5], [3, 1]]) cmp(simpson((x) => 2 * PI * x * H * (1 - x / r), 0, r), (PI * r * r * H) / 3, 'cone by shells')

// shells and washers grow together, as in the proof, here with f(x) = x² and g(y) = √y
for (const [a, t] of [[0, 2], [0.5, 1.5], [1, 3]]) {
  const f = (x) => x * x
  const W = PI * smooth((y) => sq(Math.sqrt(y)) - a * a, f(a), f(t))
  const S = simpson((x) => 2 * PI * x * (f(t) - f(x)), a, t)
  cmp(W, S, `proof: W(${t}) = S(${t}) from ${a}`, 1e-7)
  const h = 1e-4
  const St = (u) => simpson((x) => 2 * PI * x * (f(u) - f(x)), a, u)
  cmp((St(t + h) - St(t - h)) / (2 * h), PI * (t * t - a * a) * 2 * t, `proof: S'(${t})`, 1e-5)
  cmp(PI * sq(t * t - a * a) / 1 + 1, 2 * W + 1, 'W for x²', 1e-7)
}
// Torricelli: every surface has the same area, and the sum is a finite cylinder
for (const a of [0.5, 1, 4]) {
  for (const x of [0.01, 0.3 / a, 1 / a]) cmp(2 * PI * x * (1 / x), PI * sq(Math.SQRT2), 'same area')
  cmp(simpson((x) => 2 * PI, 0, 1 / a), PI * 2 * (1 / a), 'Torricelli cylinder')
  cmp((2 * PI) / a, PI * 2 / a, 'Torricelli volume')
}
// the bell curve
const I = simpson((x) => Math.exp(-x * x), -8, 8, 4000)
cmp(I, Math.sqrt(PI), 'the bell integral')
cmp(simpson((r) => 2 * PI * r * Math.exp(-r * r), 0, 8, 4000), PI, 'the hill by shells')
cmp(I * I, PI, 'the square')
ok(Math.exp(-36) > 2e-16 && Math.exp(-36) < 3e-16, 'height at radius 6')

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step])))
const answer = (id) => steps[id].blanks[0].answer
// each answer is found again by the other method
const spec = {
  p1: PI * smooth((y) => 4 - y, 0, 4),
  p2: PI * smooth((y) => sq(1 + root(1 - y)) - sq(1 - root(1 - y)), 0, 1),
  p3: PI * smooth((y) => sq(4 - y * y), 0, 2),
  p4: PI * smooth((x) => sq(root(x) + 1) - 1, 0, 4),
  p5: simpson((y) => D.ringSlice(6, y), -3, 3),
}
for (const [id, want] of Object.entries(spec)) ok(Math.abs(answer(id) - want) <= steps[id].blanks[0].tol / 2, `${id}: ${answer(id)} against ${want}`)
ok(same(steps.p6.answer, [true, false, true, false, true]), 'p6 answers')
{
  const value = steps.p7.options.map((o) => {
    const full = o.en.slice(1, -1)
    const k = full.startsWith('2\\pi') ? 2 * PI : PI
    const inner = full.replace(/^2?\\pi\\int_0\^1/, '').replace(/dx$/, '')
    return k * smooth((x) => evalTex(inner, { x }), 0, 1)
  })
  const truth = PI * smooth((y) => sq(root(y) + 1) - sq(y + 1), 0, 1)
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
  const want = comments(code.python, '#').filter((l) => /^(n = |exact)/.test(l))
  ok(want.length === 4 && same(got, want), `Python output ${JSON.stringify(got)} against ${JSON.stringify(want)}`)
  const j = run(process.execPath, 'js', code.javascript)
  const jwant = comments(code.javascript, '//').filter((l) => /^(n = |exact)/.test(l))
  ok(jwant.length === 4 && same(j, jwant), `JavaScript output ${JSON.stringify(j)} against ${JSON.stringify(jwant)}`)
  const hill = range(0, 599).reduce((s, i) => s + 2 * PI * ((i + 0.5) / 100) * Math.exp(-sq((i + 0.5) / 100)) * 0.01, 0)
  const cwant = [`volume: ${hill.toFixed(4)}`, `square root: ${Math.sqrt(hill).toFixed(4)}`, `sqrt(pi): ${Math.sqrt(PI).toFixed(4)}`]
  const m = code.cpp.match(/\/\* output:\n([\s\S]*?)\n\*\//)
  ok(!!m && same(m[1].split('\n'), cwant), `C++ output: ${m && m[1]} against ${cwant}`)
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['shbuild', 'shboth', 'shring']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/ShellWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/shells.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 6, `widget commands found: ${[...commands]}`)
const prose = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text').flatMap((b) => [b.text.en, b.text.id])).join('\n')
const proseCommands = new Set([...prose.matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]))
for (const [c, where] of [...[...commands].map((c) => [c, 'widgets']), ...[...proseCommands].map((c) => [c, 'article text'])]) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c} (${where})`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`shells check: ${checks} checks, ${bad} failure(s)`)
process.exit(bad ? 1 : 0)
