/** Checks src/lib/arclength.ts (the engine of the widgets of the article "Arc Length") and the numbers of the article
 *  against references that do not use it.
 *
 *   - the curves: formulas against functions written here, the integrand against a numerical slope, every length against a
 *     polygon with very many sides, chords, equal distances along each curve;
 *   - the hanging chain and the parabola with the same sag, over the whole range of the sliders;
 *   - every number typed in the article, in both languages (every "≈" is recomputed from the formula before it), the
 *     table of chords, the examples, the history formula, the practice answers;
 *   - the Python and JavaScript samples run and their printed lines are compared with the comments under them, and the C++
 *     numbers are computed again;
 *   - every TeX command of the widgets and of the article through the site's own renderer.
 *
 *  Run: npm run check:arclength   Exit 1 on any failure. AL_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const LIB = process.env.AL_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'al-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/arclength.ts'), 'd.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/arc-length.ts'), 'a.mjs')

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
/** The length of a path given by a parameter, as a polygon with very many short sides. */
const along = (x, y, t0, t1, n = 200000) => {
  let s = 0
  let px = x(t0)
  let py = y(t0)
  for (let i = 1; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n
    const nx = x(t)
    const ny = y(t)
    s += Math.hypot(nx - px, ny - py)
    px = nx
    py = ny
  }
  return s
}
const graphLength = (f, a, b, n) => along((t) => t, f, a, b, n)
const sq = (q) => q * q
const root = (q) => Math.sqrt(Math.max(0, q))
const PI = Math.PI
const E = Math.E
const cosh = (x) => (E ** x + E ** -x) / 2

/* ------------------------------------------------------------------ a small evaluator for the TeX of this article */

/** Numbers, + − · , powers (^\circ turns the number into degrees), \frac \tfrac \sqrt, brackets of every kind, \pi,
 *  \tan, \ln, a slash, single-letter variables and implicit multiplication. */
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
    return ['frac', 'tfrac', 'sqrt', 'pi', 'tan', 'ln'].includes(t.v)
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
      if (t.v === 'ln') return Math.log(power())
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
      } else if (is('sym', '/')) {
        p++
        v /= power()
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
for (const [t, want] of [['2+3\\cdot4', 14], ['\\frac{2\\pi}{15}', (2 * PI) / 15], ['\\frac12', 0.5], ['-2', -2], ['2\\sqrt3', 2 * Math.sqrt(3)], ['\\tan 30^\\circ', 1 / Math.sqrt(3)], ['\\left(1+2\\right)^2', 9], ['4\\cdot 2^3', 32], ['42{,}5', 42.5], ['4^{2/3}', 4 ** (2 / 3)], ['\\ln(2+\\sqrt5)', Math.log(2 + Math.sqrt(5))], ['\\frac38+\\ln2', 3 / 8 + Math.log(2)]]) cmp(evalTex(t), want, `evaluator ${t}`)

/* ------------------------------------------------------------------ 1. the curves */

const CURVE = {
  parabola: { a: 0, b: 1, f: (x) => x * x },
  semicubical: { a: 0, b: 4, f: (x) => Math.sqrt(x ** 3) },
  catenary: { a: 0, b: 2, f: cosh },
  sine: { a: 0, b: PI, f: Math.sin },
  circle: { a: 0, b: 1, f: (x) => root(1 - x * x) },
}
ok(same(D.CURVE_KEYS, Object.keys(CURVE)), 'curve keys')
const lengthTo = {}
for (const key of D.CURVE_KEYS) {
  const c = D.CURVES[key]
  const w = CURVE[key]
  ok(c.a === w.a && c.b === w.b, `${key} ends`)
  cmp(ev(c.aTex), w.a, `${key} aTex`)
  cmp(ev(c.bTex), w.b, `${key} bTex`)
  // the quarter circle is measured by its angle, which also covers its vertical end
  lengthTo[key] = key === 'circle' ? (x) => along(Math.sin, Math.cos, 0, Math.asin(x), 40000) : (x) => graphLength(w.f, w.a, x, 40000)
  const total = lengthTo[key](w.b)
  cmp(c.length, total, `${key} length`, 1e-7)
  if (key === 'sine') ok(c.lengthTex === '', 'the sine arch has no formula')
  else cmp(ev(c.lengthTex, { e: E }), total, `${key} lengthTex ${c.lengthTex}`, 1e-7)
  for (let i = 1; i < 12; i++) {
    const x = w.a + ((w.b - w.a) * i) / 12
    cmp(c.f(x), w.f(x), `${key} f(${x})`)
    const h = 1e-6
    const slope = (w.f(x + h) - w.f(x - h)) / (2 * h)
    const trig = c.integrandTex.replace('\\cos^2x', 'k^2')
    cmp(ev(c.integrandTex === trig ? c.integrandTex : trig, { x, e: E, k: Math.cos(x) }), Math.hypot(1, slope), `${key} integrand at ${x}`, 1e-6)
    cmp(c.upTo(x), lengthTo[key](x), `${key} length up to ${x}`, 1e-7)
  }
  cmp(c.upTo(w.a), 0, `${key} starts at 0`)
  cmp(c.upTo(w.b), c.length, `${key} ends at its length`)

  // chords
  let before = 0
  for (const n of [1, 2, 4, 8, 16, 32, 64]) {
    const pts = D.chordPoints(c, n)
    ok(pts.length === n + 1 && pts[0][0] === w.a && pts[n][0] === w.b, `${key} ${n} chord ends`)
    pts.forEach(([x, y], i) => {
      cmp(x, w.a + ((w.b - w.a) * i) / n, `${key} ${n} chord x`)
      cmp(y, w.f(x), `${key} ${n} chord y`)
    })
    const sum = D.polylineLength(pts)
    cmp(sum, graphLength(w.f, w.a, w.b, n), `${key} ${n} chords`)
    ok(sum >= before - 1e-12 && sum <= total + 1e-9, `${key} ${n} chords grow and stay short`)
    before = sum
  }
  ok(total - before < 2e-3, `${key}: 64 chords are close`)

  // equal distances
  cmp(D.xAt(c, 0), w.a, `${key} xAt 0`)
  cmp(D.xAt(c, -1), w.a, `${key} xAt below`)
  cmp(D.xAt(c, c.length), w.b, `${key} xAt end`)
  cmp(D.xAt(c, c.length + 1), w.b, `${key} xAt beyond`)
  for (let i = 1; i < 16; i++) {
    const s = (total * i) / 16
    const x = D.xAt(c, s)
    ok(x > w.a && x < w.b, `${key} xAt inside`)
    cmp(lengthTo[key](x), s, `${key} walked ${s}`, 1e-6)
  }
}
cmp(D.distance([1, 2], [4, 6]), 5, 'distance')
cmp(D.polylineLength([[0, 0], [3, 4], [3, 10]]), 11, 'polyline')

/* ------------------------------------------------------------------ 2. the hanging chain */

for (const span of [2, 7, 10, 30]) {
  for (const extra of [1, 5, 20, 50, 150]) {
    const length = span * (1 + extra / 100)
    const a = D.chainParameter(span, length)
    const y = (x) => a * (cosh(x / a) - 1)
    cmp(D.chainLength(a, span), length, `chain ${span} ${extra}: length`)
    cmp(graphLength(y, -span / 2, span / 2, 20000), length, `chain ${span} ${extra}: walked`, 1e-6)
    const sag = D.chainY(a, span / 2)
    cmp(sag, y(span / 2), `chain ${span} ${extra}: sag`)
    cmp(D.chainY(a, 0), 0, 'lowest point')
    const para = (x) => (4 * sag * x * x) / (span * span)
    const p = D.parabolaLength(span, sag)
    cmp(p, graphLength(para, -span / 2, span / 2, 20000), `parabola ${span} ${extra}`, 1e-6)
    ok(p < length && p > span && length - p < 0.03 * length, `parabola shorter than chain ${span} ${extra}: ${p}, ${length}`)
  }
}
cmp(D.parabolaLength(8, 0), 8, 'flat parabola')

/* ------------------------------------------------------------------ the numbers typed in the article */

const art = A.body
const sec = (id) => art.sections.find((s) => s.id === id)
const textOf = (id, lang) => sec(id).blocks.filter((b) => b.kind === 'text').map((b) => b.text[lang]).join('\n').replace(/\r\n/g, '\n')
const decimals = (s, lang) => (lang === 'id' ? s.replace(/\{,\}/g, '.') : s)
const has = (id, lang, needle) => ok(decimals(textOf(id, lang), lang).includes(needle), `${id} ${lang}: ${needle}`)

const chain10 = D.chainParameter(10, 12)
cmp(2 * chain10 * Math.sinh(5 / chain10), 12, 'the chain of the text')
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
      const value = ev(expr, { e: E, a: chain10 })
      ok(Math.abs(value - Number(num[1])) <= 0.5 * 10 ** -places + 1e-9, `${lang}: ${expr} = ${value}, written ${num[1]}`)
      approx++
    }
  }
}
ok(approx >= 24, `approximations checked: ${approx}`)

const parabola = graphLength((x) => x * x, 0, 1)
const table = [1, 2, 4, 8].map((n) => graphLength((x) => x * x, 0, 1, n))
const astroidQuarter = along((t) => Math.cos(t) ** 3, (t) => Math.sin(t) ** 3, 0, PI / 2)
const EXAMPLES = [
  ['exact-examples', '\\frac{14}{3}', graphLength((x) => (2 / 3) * x ** 1.5, 0, 3), 14 / 3],
  ['exact-examples', '\\frac{17}{12}', graphLength((x) => x ** 3 / 6 + 1 / (2 * x), 1, 2), 17 / 12],
  ['vertical-tangents', '\\frac{8}{27}\\left(10\\sqrt{10}-1\\right)', along((y) => y, (y) => y ** 1.5, 0, 4), (8 / 27) * (10 * Math.sqrt(10) - 1)],
  ['vertical-tangents', 'x^{-1/3}\\,dx=\\frac32', astroidQuarter, 1.5],
  ['catenary', '\\frac{e^2-e^{-2}}{2}', graphLength(cosh, 0, 2), (E ** 2 - E ** -2) / 2],
]
for (const lang of ['en', 'id']) {
  for (const [id, needle, got, want] of EXAMPLES) {
    has(id, lang, needle)
    cmp(got, want, `${id} ${needle}`, 1e-6)
  }
  const rows = [...decimals(textOf('length-of-a-curve', lang), lang).matchAll(/^\| \$(\d+)\$ \| \$([\d.]+)\$ \| \$([\d.]+)\$ \|$/gm)]
  ok(rows.length === 4, `${lang}: the table has ${rows.length} rows`)
  rows.forEach((r, i) => {
    ok(Number(r[1]) === 2 ** i, `${lang}: row ${i} segments`)
    ok(r[2] === table[i].toFixed(5), `${lang}: sum ${r[2]} against ${table[i]}`)
    ok(r[3] === (parabola - table[i]).toFixed(5), `${lang}: gap ${r[3]} against ${parabola - table[i]}`)
  })
  has('length-of-a-curve', lang, `$${parabola.toFixed(5)}$`)
  has('exact-examples', lang, '$[0,3]$')
  has('exact-examples', lang, '$\\sqrt{9+12}')
  has('catenary', lang, `a\\approx${chain10.toFixed(3)}$`)
  has('catenary', lang, `$${(chain10 * (cosh(5 / chain10) - 1)).toFixed(2)}$ m`)
  const sag = chain10 * (cosh(5 / chain10) - 1)
  has('catenary', lang, `$${graphLength((x) => (4 * sag * x * x) / 100, -5, 5).toFixed(2)}$ m`)
  has('vertical-tangents', lang, 'length $6$'.slice(7))
  has('arc-length-function', lang, '\\frac23\\left((1+x)^{3/2}-1\\right)')
  has('no-formula', lang, `$${graphLength(Math.sin, 0, PI).toFixed(3)}$`)
  has('zigzags', lang, '$\\sqrt2\\approx1.414$')
  has('zigzags', lang, `$${((4 / 3) ** 10).toFixed(1)}$`)
  has('zigzags', lang, '$987$ km')
  has('zigzags', lang, '$1214$ km')
  has('zigzags', lang, '$2800$ km')
  has('zigzags', lang, '$3400$ km')
  for (const year of ['1637', '1645', '1657', '1658', '1659', '1691']) has('history', lang, year)
  has('history', lang, '\\left(b+\\frac49\\right)^{3/2}-\\frac{8}{27}')
  has('history', lang, `$${((4 + 4 / 9) ** 1.5 - 8 / 27).toFixed(3)}$`)
}
for (const b of [0.5, 1, 4, 9]) cmp((b + 4 / 9) ** 1.5 - 8 / 27, graphLength((x) => x ** 1.5, 0, b), `van Heuraet at ${b}`, 1e-7)
for (const u of [0.3, 1, 2.5]) cmp(1 + sq(u - 1 / (4 * u)), sq(u + 1 / (4 * u)), 'the perfect square trick')
// the arc length function of Example 5 and its inverse
for (const x of [0.5, 1.52, 3]) cmp((2 / 3) * ((1 + x) ** 1.5 - 1), graphLength((t) => (2 / 3) * t ** 1.5, 0, x), `s(${x})`, 1e-7)
cmp((2 / 3) * ((1 + (4 ** (2 / 3) - 1)) ** 1.5 - 1), 2, 'the walker has gone 2')
// the staircase
for (const n of [1, 5, 100]) cmp(range(1, n).reduce((s) => s + 2 / n, 0), 2, `staircase of ${n}`)
// Koch: each round replaces one segment by four of a third the length
{
  const koch = (pts) => pts.slice(1).flatMap((q, i) => {
    const p = pts[i]
    const d = [(q[0] - p[0]) / 3, (q[1] - p[1]) / 3]
    const m = [p[0] + d[0], p[1] + d[1]]
    const t = [m[0] + d[0] / 2 - (d[1] * Math.sqrt(3)) / 2, m[1] + d[1] / 2 + (d[0] * Math.sqrt(3)) / 2]
    return [p, m, t, [p[0] + 2 * d[0], p[1] + 2 * d[1]]]
  }).concat([pts[pts.length - 1]])
  let pts = [[0, 0], [1, 0]]
  for (let i = 0; i < 6; i++) pts = koch(pts)
  cmp(D.polylineLength(pts), (4 / 3) ** 6, 'Koch after 6 rounds')
}

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step])))
const spec = {
  p1: graphLength((x) => 0.75 * x, 0, 8, 1000),
  p2: graphLength((x) => (x * x + 2) ** 1.5 / 3, 0, 3),
  p3: graphLength((x) => (x * x) / 8 - Math.log(x), 1, 2),
  p4: graphLength(cosh, -1, 1),
  p5: graphLength((x) => x ** 1.5, 0, 4 / 3),
}
for (const [id, want] of Object.entries(spec)) ok(Math.abs(steps[id].blanks[0].answer - want) <= steps[id].blanks[0].tol / 2, `${id}: ${steps[id].blanks[0].answer} against ${want}`)
ok(same(steps.p6.answer, [true, false, false, true, true]), 'p6 answers')
{
  const value = steps.p7.options.map((o) => {
    const inner = o.en.slice(1, -1).replace(/^\\int_0\^1/, '').replace(/(\\,)?dx$/, '')
    return simpson((x) => evalTex(inner, { x }), 0, 1)
  })
  const truth = graphLength((x) => x ** 3, 0, 1)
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
  const jwant = comments(code.javascript, '//').filter((l) => /^(s = |check)/.test(l))
  ok(jwant.length === 4 && same(j, jwant), `JavaScript output ${JSON.stringify(j)} against ${JSON.stringify(jwant)}`)
  const speed = (x) => Math.sqrt(1 + sq(Math.cos(x)))
  const cwant = [4, 8, 64].map((n) => `${n} parts: ${simpson(speed, 0, PI, n).toFixed(6)}`)
  const m = code.cpp.match(/\/\* output:\n([\s\S]*?)\n\*\//)
  ok(!!m && same(m[1].split('\n'), cwant), `C++ output: ${m && m[1]} against ${cwant}`)
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['arpoly', 'archain', 'arwalk']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/ArcWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/arclength.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 6, `widget commands found: ${[...commands]}`)
const prose = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text').flatMap((b) => [b.text.en, b.text.id])).join('\n')
const proseCommands = new Set([...prose.matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]))
for (const [c, where] of [...[...commands].map((c) => [c, 'widgets']), ...[...proseCommands].map((c) => [c, 'article text'])]) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : c === 'lvert' || c === 'rvert' ? '\\left\\lvert1\\right\\rvert' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c} (${where})`)
}
// the formulas the widgets are given at run time
for (const key of D.CURVE_KEYS) for (const t of [D.CURVES[key].tex, D.CURVES[key].integrandTex, D.CURVES[key].lengthTex]) ok(!T.tex(t, false).replace(/<[^>]+>/g, '').includes('\\'), `the renderer cannot draw ${t}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`arclength check: ${checks} checks, ${bad} failure(s)`)
process.exit(bad ? 1 : 0)
