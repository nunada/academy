/** Checks src/lib/antideriv.ts (the engine of the "Antiderivatives" article's widgets) and the numbers of the article.
 *
 *   - every answer of the engine is differentiated by SymPy (not by the differentiator of chain.ts that the widgets use) and
 *     compared with the function exactly: sympy.simplify(diff(F) - f) == 0, on the presets of the widgets, on the
 *     examples of the book and on random sums of terms of every line of the table, with random slopes k, shifts b,
 *     exponents and constants;
 *   - the engine's answer and SymPy's own antiderivative differ by a constant (their difference has derivative zero);
 *   - what the engine refuses is refused for the stated reason, and its refusals are things the table really does not
 *     cover (a product, a curved inside, a quotient, x^x, ln x, tan x);
 *   - the guess checker: right, constant factor, off by a multiple of x, wrong, compared with SymPy's verdict;
 *   - initial value problems: the particular solution passes through the point and has the right derivative (SymPy);
 *   - falls: the closed forms against a step-by-step simulation and the quadratic formula; the book's balloon lands at 2.63 s;
 *   - the numbers typed in the article text (2.63, 25.16, 22.2, 0.367, 8.22, 75 m, the practice answers).
 *
 *  Run: npm run check:antideriv   Needs Python with SymPy. Exit 1 on any failure. ANTI_FAST=1 runs a smaller random set,
 *  ANTI_LIB=<dir> reads the engine from <dir>/src/lib (for the mutation tests). */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.ANTI_FAST === '1'
const LIB = process.env.ANTI_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'antideriv-'))
const entry = path.join(tmp, 'e.ts')
const q = (p) => path.join(LIB, p).split(path.sep).join('/')
fs.writeFileSync(entry, `export * from '${q('src/lib/antideriv.ts')}'\nexport { parseExpression, toText, toTex, evalFloat } from '${q('src/lib/chain.ts')}'`)
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'e.mjs'), logLevel: 'error' })
const A = await import(pathToFileURL(path.join(tmp, 'e.mjs')).href)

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
let seed = 4808
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (n) => Math.floor(rand() * n)
const pickOf = (xs) => xs[int(xs.length)]
const P = (s) => A.parseExpression(s, { log: true, inv: true })

/* ------------------------------------------------------------------ the cases */

const cases = [] // { src, expect: 'ok' | refusal }
// the presets the widget shows to be refused are checked with the refusals below
for (const s of A.STEP_PRESETS) if (!['x sin(x)', 'sin(x^2)'].includes(s)) cases.push({ src: s })
// the book: Examples 1, 3, 4, 6 and a few exercises
for (const s of ['2x', 'cos(x)', '1/x+2e^(2x)', 'x^5', 'x^(-1/2)', 'sin(2x)', 'cos(x/2)', 'e^(-3x)', '2^x', '3/sqrt(x)+sin(2x)', 'x^2-2x+5', '6x', 'x^7', 'x^7-6x+8', '-3x^(-4)', 'x^(-4)+2x+3', '1/x^2', '5/x^2', '2-5/x^2', 'x^(1/2)+x^(-1/2)', '4sec(3x)tan(3x)', 'csc^2(x/3)', '1/(1+9x^2)', '1/sqrt(1-4x^2)', 'sec(x)tan(x)', '-csc(x)cot(x)', '3^(-x)', 'e^(x/3)', '(1/2)^x', 'x^(-1/3)', '(x+1)^3', 'sqrt(x)(x+1)', '(x^2+1)/x', '(x+1)/x^2', 'x(x+1)(x+2)', '(1+sqrt(x))^2', '7', 'pi', '(2x-5)^(-1)', '(3-x)^(1/2)', 'sec^2(1-2x)', 'cos(3x+pi)', 'x^2/3', 'sin(x)/2', 'e^(2x)/4', '(3x+1)^2/5', '-cos(x)/7']) cases.push({ src: s })
const refusals = [
  ['x sin(x)', 'product'],
  ['x e^x', 'product'],
  ['sin(x^2)', 'composite'],
  ['e^(x^2)', 'composite'],
  ['sqrt(1+x^2)', 'composite'],
  ['x/(x^2+1)', 'quotient'],
  ['1/(x^2+x)', 'quotient'],
  ['x^x', 'variable'],
  ['ln(x)', 'later'],
  ['tan(x)', 'later'],
  ['arcsin(x)', 'later'],
  ['abs(x)', 'later'],
  ['1/sqrt(1-2x^2)', 'quotient'],
]

// random sums of terms of every line of the table, with linear insides
const fracs = ['1/2', '1/3', '2/3', '3/2', '-1/2', '-1/3', '2', '3', '-2', '4', '5/4']
const insideOf = () => {
  const k = pickOf(['', '2', '3', '-1', '1/2', '-2/3', '5'])
  const b = pickOf(['', '', '+1', '-2', '+1/3'])
  if (!k && !b) return 'x'
  return `(${k ? `${k}*` : ''}x${b})`
}
const termOf = () => {
  const c = pickOf(['', '', '2*', '-3*', '1/2*', '5*', '-1/4*'])
  const u = insideOf()
  switch (int(13)) {
    case 0: return `${c}${u}^(${pickOf(fracs)})`
    case 1: return `${c}1/${u}`
    case 2: return `${c}e^${u}`
    case 3: return `${c}${pickOf(['2', '3', '10', '(1/2)'])}^${u}`
    case 4: return `${c}sin${u}`
    case 5: return `${c}cos${u}`
    case 6: return `${c}sec^2${u}`
    case 7: return `${c}csc^2${u}`
    case 8: return `${c}sec${u}tan${u}`
    case 9: return `${c}csc${u}cot${u}`
    case 10: return `${c}1/sqrt(1-${pickOf(['', '4', '9', '1/4'])}x^2)`.replace('-x', '-1*x')
    case 11: return `${c}1/(1+${pickOf(['', '4', '9', '1/9'])}x^2)`.replace('+x', '+1*x')
    default: return `${c}${pickOf(['x', 'x^2', 'x^3', 'sqrt(x)', '1'])}*(${pickOf(['x+1', 'x-2', '2x+3', 'sqrt(x)-1'])})`
  }
}
const nRandom = FAST ? 40 : 160
for (let i = 0; i < nRandom; i++) {
  const n = 1 + int(3)
  cases.push({ src: Array.from({ length: n }, termOf).join(pickOf([' + ', ' - '])), random: true })
}

/* ------------------------------------------------------------------ the engine on them */

const jobs = []
for (const c of cases) {
  let f
  try {
    f = P(c.src)
  } catch (e) {
    ok(false, `${c.src}: the parser refused it (${e.code ?? e.message})`)
    continue
  }
  const r = A.antiderivative(f)
  if (!ok(r.ok, `${c.src}: refused (${r.ok ? '' : r.reason}), but it is a sum of lines of the table`)) continue
  // every step's rule is a real rule, and the parts add up to the whole
  ok(r.steps.length >= 1 && r.steps.every((s) => typeof s.rule === 'string'), `${c.src}: no steps`)
  jobs.push({ kind: 'anti', src: c.src, f: A.toText(f), F: A.toText(r.F), steps: r.steps.map((s) => ({ term: A.toText(s.term), result: A.toText(s.result) })) })
  // the widget's own check agrees
  ok(A.checkGuess(f, r.F).verdict === 'right' || A.checkGuess(f, r.F).verdict === 'domain', `${c.src}: the widget's check by differentiating fails`)
}
for (const [src, why] of refusals) {
  const r = A.antiderivative(P(src))
  ok(!r.ok && r.reason === why, `${src}: should be refused as ${why}, got ${r.ok ? 'an answer' : r.reason}`)
  jobs.push({ kind: 'nonelementary', src, f: A.toText(P(src)) })
}

// the guess checker
const GUESS = [
  ['x^3', 'x^4/4', 'right'],
  ['sin(2x)', 'cos(2x)/2', 'factor'],
  ['e^(3x)', 'e^(3x)', 'factor'],
  ['(2x+1)^2', '(2x+1)^3/3', 'factor'],
  ['1/x', 'ln(abs(x))', 'right'],
  ['x cos(x)', 'x sin(x)+cos(x)', 'right'],
  ['x sin(x)', 'x^2/2 sin(x)', 'wrong'],
  ['sec^2(x)', 'tan(x)-7', 'right'],
  ['2x', 'x^2+3x', 'linear'],
  ['cos(x)', 'sin(x)', 'right'],
  ['cos(x)', '-sin(x)', 'factor'],
  ['x', 'x^3', 'wrong'],
]
for (const [f, F, want] of GUESS) {
  const c = A.checkGuess(P(f), P(F))
  ok(c.verdict === want, `guess ${F} for ${f}: ${c.verdict}, want ${want}`)
  jobs.push({ kind: 'guess', f: A.toText(P(f)), F: A.toText(P(F)), verdict: c.verdict, ratio: c.ratio ?? null, gap: c.gap ?? null })
}
for (const g of A.GUESSES) ok(GUESS.some(([f, F]) => f === g.f && F === g.F), `the widget's guess ${g.F} for ${g.f} is checked here`)

// initial value problems
for (const p of A.FIELDS) {
  for (const [x0, y0] of [[p.x0, p.y0], [p.xr[0] * 0.6 + 0.07, 1.3], [p.xr[1] * 0.4 + 0.11, -0.7]]) {
    if (p.breaks.some((b) => Math.abs(b - x0) < 1e-9)) continue
    const s = A.particular(P(p.src), x0, y0)
    if (!ok(s.ok, `${p.src}: no solution through (${x0}, ${y0})`)) continue
    ok(Math.abs(A.evalFloat(s.F, x0) + s.C - y0) < 1e-9, `${p.src}: the solution misses (${x0}, ${y0})`)
    jobs.push({ kind: 'anti', src: `field ${p.src}`, f: A.toText(P(p.src)), F: A.toText(s.F), steps: [] })
  }
  ok(p.x0 > p.xr[0] && p.x0 < p.xr[1] && p.y0 > p.yr[0] && p.y0 < p.yr[1], `${p.src}: the starting point is in the picture`)
}
ok(!A.particular(P('1/x'), 0, 1).ok, 'no solution of dy/dx = 1/x starts at x = 0')

/* ------------------------------------------------------------------ SymPy */

const py = `
import json, sys
import sympy as sp
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application
x = sp.symbols('x', real=True)
names = {'x': x, 'pi': sp.pi, 'ln': sp.log, 'abs': sp.Abs, 'arcsin': sp.asin, 'arctan': sp.atan, 'arccos': sp.acos,
         'sin': sp.sin, 'cos': sp.cos, 'tan': sp.tan, 'sec': sp.sec, 'csc': sp.csc, 'cot': sp.cot, 'E': sp.E}
def rd(s):
    s = s.replace('^', '**').replace('e**', 'E**')
    return parse_expr(s, local_dict=names, transformations=standard_transformations)
def zero(e):
    e = sp.simplify(e)
    if e == 0:
        return True
    # a last look at a few points, for forms simplify leaves alone (sec, csc against cos, sin)
    pts = [sp.Rational(3, 10), sp.Rational(7, 10), sp.Rational(11, 10), sp.Rational(-2, 5), sp.Rational(13, 5)]
    vals = []
    for p in pts:
        v = complex(sp.N(e.subs(x, p), 30))
        if v == v and abs(v) != float('inf'):
            vals.append(abs(v))
    return len(vals) >= 3 and max(vals) < 1e-20
out = []
for job in json.load(open(sys.argv[1], encoding='utf-8')):
    r = {}
    f = rd(job['f'])
    if job['kind'] == 'anti':
        F = rd(job['F'])
        r['derivative'] = bool(zero(sp.diff(F, x) - f))
        r['steps'] = [bool(zero(sp.diff(rd(s['result']), x) - rd(s['term']))) for s in job['steps']]
        G = sp.integrate(f, x)
        if G.has(sp.Integral):
            r['constant'] = None
        else:
            r['constant'] = bool(zero(sp.diff(F - G, x)))
    elif job['kind'] == 'guess':
        F = rd(job['F'])
        d = sp.simplify(sp.diff(F, x) - f)
        q = sp.simplify(sp.diff(F, x) / f)
        r['right'] = bool(zero(d))
        r['factor'] = bool(q.is_number) and not r['right']
        r['ratio'] = float(q) if q.is_number else None
        r['linear'] = bool(sp.simplify(sp.diff(d, x)) == 0) and not r['right']
    else:
        G = sp.integrate(f, x)
        r['elementary'] = not G.has(sp.Integral)
    out.append(r)
json.dump(out, open(sys.argv[2], 'w'))
`
const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'sym.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 900000 })
if (!ok(run.status === 0, `SymPy did not run: ${run.stderr?.slice(-600)}`)) {
  console.log(`${bad} failures in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
let elementaryRefused = 0
jobs.forEach((job, i) => {
  const r = res[i]
  if (job.kind === 'anti') {
    ok(r.derivative, `${job.src}: SymPy says the derivative of ${job.F} is not ${job.f}`)
    r.steps.forEach((s, k) => ok(s, `${job.src}: step ${k + 1} (${job.steps[k].result} for ${job.steps[k].term}) is wrong`))
    if (r.constant !== null) ok(r.constant, `${job.src}: the engine and SymPy differ by more than a constant`)
  } else if (job.kind === 'guess') {
    const want = r.right ? 'right' : r.factor ? 'factor' : r.linear ? 'linear' : 'wrong'
    ok(job.verdict === want, `guess ${job.F} for ${job.f}: engine ${job.verdict}, SymPy ${want}`)
    if (want === 'factor') ok(Math.abs(job.ratio - r.ratio) < 1e-9, `guess ${job.F}: ratio ${job.ratio} against ${r.ratio}`)
  } else if (r.elementary) elementaryRefused++
})
// some refusals have formulas (by parts, substitution, partial fractions), some do not; the refusal says "not in the table", which is true of all
ok(elementaryRefused >= 5, 'the refused functions include ones that later methods do solve')

/* ------------------------------------------------------------------ falls */

for (const p of A.FALLS) {
  const m = A.fall(p.v0, p.h0, p.g)
  // step by step, with the average velocity of each step (exact for a constant acceleration)
  let v = p.v0
  let s = p.h0
  let t = 0
  const dt = 1e-5
  let top = s
  while (s > 0 || t === 0) {
    const vn = v - p.g * dt
    s += ((v + vn) / 2) * dt
    v = vn
    t += dt
    if (s > top) top = s
    if (t > 100) break
  }
  ok(Math.abs(t - m.tLand) < 2e-5 * 2, `${p.id}: lands at ${m.tLand}, the simulation at ${t}`)
  ok(Math.abs(top - m.sTop) < 1e-6, `${p.id}: top ${m.sTop}, the simulation ${top}`)
  ok(Math.abs(m.s(m.tLand)) < 1e-9 && Math.abs(m.v(m.tLand) - m.vLand) < 1e-9, `${p.id}: s and v at landing`)
  ok(m.tTop === 0 || Math.abs(m.v(m.tTop)) < 1e-12, `${p.id}: v = 0 at the top`)
}
const balloon = A.fall(3.6, 24.5, 9.8)
ok(balloon.tLand.toFixed(2) === '2.63' && ((3.6 - Math.sqrt(493.16)) / 9.8).toFixed(2) === '-1.90', 'the balloon lands at 2.63 s, the other root is -1.90')
ok(Math.abs(3.6 * 3.6 + 4 * 4.9 * 24.5 - 493.16) < 1e-9, 'the discriminant is 493.16')
ok(balloon.sTop.toFixed(2) === '25.16' && (3.6 / 9.8).toFixed(3) === '0.367' && (-balloon.vLand).toFixed(1) === '22.2', 'top 25.16 m at 0.367 s, landing at 22.2 m/s')
ok(A.fall(3.6, 24.5, 1.6).tLand.toFixed(2) === '8.22', 'on the Moon 8.22 s')
ok(A.fall(0, 44.1, 9.8).tLand.toFixed(6) === '3.000000', 'the stone of the practice lands after 3 s')
// braking: v = v0 - a t, s = v0 t - a t^2 / 2
const brake = (v0, a) => [v0 / a, v0 * (v0 / a) - (a * (v0 / a) ** 2) / 2]
ok(brake(30, 6).join() === '5,75' && brake(20, 4).join() === '5,50', 'braking: 30 m/s at 6 m/s^2 stops in 5 s and 75 m; 20 at 4 in 50 m')

/* ------------------------------------------------------------------ the article */

const text = fs.readFileSync(path.join(ROOT, 'src/content/articles/antiderivatives.ts'), 'utf8')
for (const w of ['2.63', '25.16', '22.2', '0.367', '8.22', '493.16', '-1.90']) ok(text.includes(w), `the article states ${w}`)
for (const w of ['2{,}63', '25{,}16', '8{,}22', '493{,}16']) ok(text.includes(w), `the Indonesian text states ${w}`)
// practice answers, worked out here
const F3 = (x) => 2 * x ** 3 - 2 * x ** 2 + x
ok(F3(2) === 10 && /answer: 10 \}/.test(text), 'p3: F(2) = 10')
ok(2 ** 2 + 3 * 2 + 2 === 12 && 1 + 3 + 2 === 6 && /answer: 12 \}/.test(text), 'p4: y(2) = 12')
ok(/answer: 50 \}/.test(text) && /answer: -0.5 \}/.test(text) && /answer: 2 \}/.test(text) && /answer: 3 \}/.test(text), 'the other practice answers are there')

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `antideriv check: ${checks} checks, 0 failure(s)` : `antideriv check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
