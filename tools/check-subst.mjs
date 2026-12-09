/** Checks src/lib/subst.ts (the engine of the widgets of the article "Integration by Substitution") and the numbers of
 *  the article against references that do not use it.
 *
 *   - every TeX string of the engine (integrands, u, du, h, H, answers, what a failed choice turns into) is evaluated by a
 *     small TeX evaluator of this file and compared with the function it names;
 *   - every antiderivative against a numerical derivative; f = coef · h(g(x)) · g'(x) for every choice of u that works,
 *     and the failed choices against f ÷ g';
 *   - the two substitutions of the second widget: both are antiderivatives and differ by the stated constant;
 *   - definite integrals: the new limits, the area so far in x against the area so far in u, Simpson's rule for both, and
 *     the number you get from keeping the old limits;
 *   - the answers of the checking widget: the ratio slope ÷ f for every proposed answer;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are computed again);
 *   - the tables and numbers typed in the article, in both languages, and the practice answers;
 *   - every TeX command of the widgets and of the article through the site's own renderer.
 *
 *  Run: npm run check:subst   Exit 1 on any failure. SUBST_FAST=1 skips the slowest parts, SUBST_LIB=<dir> reads the
 *  engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.SUBST_FAST === '1'
const LIB = process.env.SUBST_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'subst-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const D = await load(path.join(LIB, 'src/lib/subst.ts'), 'd.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/integration-by-substitution.ts'), 'a.mjs')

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
/** The integrand of "\int …\,dx" or "… du". */
const integrand = (t) => t.replace(/\\int\s*/g, '').replace(/(\\,)?d[xu]\s*$/, '')
/** The right-hand side of a differential "g'(x) dx" as g'(x). */
const slopeTex = (t) => (/d[xu]$/.test(t) && t.replace(/(\\,)?dx$/, '') !== '' && !t.includes('{dx}') ? t.replace(/(\\,)?dx$/, '') : t.replace(/dx/g, '1'))

/* ------------------------------------------------------------------ 1. choosing u */

for (const key of D.PICK_KEYS) {
  const c = D.PICK[key]
  const xs = pts(c.lo, c.hi)
  ok(c.x0 >= c.lo && c.x0 <= c.hi, `${key}: x0 is on the slider`)
  ok(c.subs.length >= 2 && c.subs.some((s) => s.kind === 'works'), `${key}: choices`)
  ok(c.subs.every((s) => s.uTex !== c.subs[0].uTex || s === c.subs[0]), `${key}: distinct choices`)
  for (const x of [...xs, c.x0]) {
    cmp(deriv(c.F, x), c.f(x), `${key}: F' = f at ${x}`, 1e-6)
    cmp(ev(c.fTex, { x }), c.f(x), `${key}: fTex at ${x}`)
    for (const s of c.subs) {
      const u = s.g(x)
      const tag = `${key} u=${s.uTex} at ${x}`
      cmp(ev(s.uTex, { x }), u, `${tag}: uTex`)
      cmp(deriv(s.g, x), s.dg(x), `${tag}: g'`, 1e-6)
      cmp(ev(slopeTex(s.duTex), { x }), s.dg(x), `${tag}: duTex`)
      if (s.kind === 'works') {
        ok(s.newTex === '' && s.why === '', `${tag}: a choice that works has nothing stuck`)
        const k = s.coefTex === '' ? 1 : s.coefTex === '-' ? -1 : ev(s.coefTex, {})
        cmp(k, s.coef, `${tag}: coefTex`)
        cmp(s.coef * s.h(u) * s.dg(x), c.f(x), `${tag}: f = coef · h(g) · g'`)
        cmp(ev(s.hTex, { u }), s.h(u), `${tag}: hTex`)
        cmp(ev(s.HTex, { u }), s.H(u), `${tag}: HTex`)
        cmp(deriv(s.H, u), s.h(u), `${tag}: H' = h`, 1e-6)
        cmp(ev(s.backTex, { x }), s.coef * s.H(u), `${tag}: backTex`)
        cmp(deriv((q) => s.coef * s.H(s.g(q)), x), c.f(x), `${tag}: the answer differentiates back to f`, 1e-6)
        cmp(D.subAnswer(s, x), s.coef * s.H(u), `${tag}: subAnswer`)
        // every working answer is the canonical one plus a constant
        cmp(D.subAnswer(s, x) - c.F(x) - (D.subAnswer(s, xs[0]) - c.F(xs[0])), 0, `${tag}: the same answer up to a constant`, 1e-9)
      } else {
        ok(s.newTex !== '' && ['leftover', 'harder', 'unchanged'].includes(s.why), `${tag}: a stuck choice says why`)
        ok(s.why !== 'leftover' || /x/.test(s.newTex.replace(/\\[a-zA-Z]+/g, '')), `${tag}: leftover keeps an x`)
        ok(s.why === 'leftover' || !/x/.test(s.newTex.replace(/\\[a-zA-Z]+/g, '')), `${tag}: no x remains when it is not a leftover`)
        ok(s.why !== 'unchanged' || s.uTex === 'x', `${tag}: unchanged means u = x`)
        // what the integral turns into: its integrand in u is f ÷ g'
        if (Math.abs(s.dg(x)) > 1e-9) cmp(ev(integrand(s.newTex), { x, u }), c.f(x) / s.dg(x), `${tag}: newTex is f ÷ g'`)
      }
    }
  }
}

/* ------------------------------------------------------------------ 2. two substitutions */

for (const key of D.TWO_KEYS) {
  const c = D.TWO[key]
  ok(c.lo < c.hi && D.twoMax(c) > 10 && near(D.twoX(c, 0), c.lo) && near(D.twoX(c, D.twoMax(c)), c.hi, 1e-9), `${key}: slider ends`)
  for (const x of pts(c.lo, c.hi, 9)) {
    cmp(ev(c.fTex, { x }), c.f(x), `${key}: fTex`)
    for (const s of [c.a, c.b]) {
      cmp(deriv(s.F, x), c.f(x), `${key} u=${s.uTex}: F' = f at ${x}`, 1e-6)
      cmp(ev(s.FTex, { x }), s.F(x), `${key} u=${s.uTex}: FTex at ${x}`)
    }
    cmp(c.a.F(x) - c.b.F(x), c.diff, `${key}: the two answers differ by a constant at ${x}`)
  }
  cmp(ev(c.diffTex, {}), c.diff, `${key}: diffTex`)
  ok(c.a.uTex !== c.b.uTex, `${key}: two different substitutions`)
}

/* ------------------------------------------------------------------ 3. definite integrals */

for (const key of D.AREA_KEYS) {
  const c = D.AREA[key]
  const tag = `area ${key}`
  cmp(ev(c.aTex, {}), c.a, `${tag}: aTex`)
  cmp(ev(c.bTex, {}), c.b, `${tag}: bTex`)
  cmp(ev(c.uaTex, {}), c.ua, `${tag}: uaTex`)
  cmp(ev(c.ubTex, {}), c.ub, `${tag}: ubTex`)
  cmp(c.g(c.a), c.ua, `${tag}: g(a) is the new lower limit`)
  cmp(c.g(c.b), c.ub, `${tag}: g(b) is the new upper limit`)
  cmp(ev(c.valueTex, {}), c.value, `${tag}: valueTex`)
  // the square root of the first integral is steep at its left end, so Simpson converges slowly there
  const tolS = key === 'cubic' ? 2e-5 : 1e-8
  cmp(simpson(c.f, c.a, c.b, 4000), c.value, `${tag}: the value against Simpson in x`, tolS)
  cmp(c.coef * simpson(c.h, c.ua, c.ub, 4000), c.value, `${tag}: the value against Simpson in u`, tolS)
  cmp(c.F(c.b) - c.F(c.a), c.value, `${tag}: F(b) − F(a)`)
  cmp(c.coef * (c.H(c.ub) - c.H(c.ua)), c.value, `${tag}: coef (H(ub) − H(ua))`)
  const k = c.coefTex === '' ? 1 : ev(c.coefTex, {})
  cmp(k, c.coef, `${tag}: coefTex`)
  for (const x of pts(c.a, c.b, 9)) {
    const u = c.g(x)
    cmp(ev(c.fTex, { x }), c.f(x), `${tag}: fTex at ${x}`)
    cmp(ev(c.uTex, { x }), u, `${tag}: uTex at ${x}`)
    cmp(ev(c.hTex, { u }), c.h(u), `${tag}: hTex at ${u}`)
    cmp(deriv(c.F, x), c.f(x), `${tag}: F' = f`, 1e-6)
    cmp(deriv(c.g, x) * c.coef * c.h(u), c.f(x), `${tag}: f = coef · h(g) · g'`, 1e-6)
  }
  for (let s = 0; s <= D.AREA_STEPS; s += 5) {
    const x = D.areaX(c, s)
    cmp(D.areaSoFarX(c, x), D.areaSoFarU(c, c.g(x)), `${tag}: the two areas so far match at step ${s}`)
    if (s) {
      cmp(simpson(c.f, c.a, x, 1500), D.areaSoFarX(c, x), `${tag}: area so far in x against Simpson`, tolS)
      cmp(c.coef * simpson(c.h, c.ua, c.g(x), 1500), D.areaSoFarU(c, c.g(x)), `${tag}: area so far in u against Simpson`, tolS)
    }
  }
  cmp(D.areaX(c, 0), c.a, `${tag}: slider starts at a`)
  cmp(D.areaX(c, D.AREA_STEPS), c.b, `${tag}: slider ends at b`)
  // the smallest u at which h is defined
  if (Number.isFinite(c.uMin)) ok(Number.isFinite(c.h(c.uMin)) && Number.isNaN(c.h(c.uMin - 0.1)), `${tag}: uMin is where h starts`)
  // keeping the old limits
  if (c.wrong === null) {
    ok(c.a < c.uMin || c.h(c.a) !== c.h(c.a) || c.h(c.a - 1) !== c.h(c.a - 1), `${tag}: the old limits really leave the domain of h`)
  } else {
    ok(c.a >= c.uMin, `${tag}: the old limits are inside the domain of h`)
    cmp(c.coef * simpson(c.h, c.a, c.b, 4000), c.wrong, `${tag}: the number from the old limits`, 1e-8)
    ok(Math.abs(c.wrong - c.value) > 0.05, `${tag}: the old limits give a clearly different number`)
  }
}

/* ------------------------------------------------------------------ 4. checking an answer by differentiating it */

for (const key of D.CHECK_KEYS) {
  const c = D.CHECK[key]
  ok(near(D.checkX(c, 0), c.lo) && near(D.checkX(c, D.checkMax(c)), c.hi, 1e-9) && D.checkMax(c) >= 8, `${key}: slider ends`)
  ok(c.candidates.length === 3 && c.candidates.filter((q) => q.kind === 'right').length === 1, `${key}: one right answer among three`)
  const xs = range(0, D.checkMax(c)).map((i) => D.checkX(c, i))
  for (const x of xs) cmp(ev(c.fTex, { x }), c.f(x), `${key}: fTex at ${x}`)
  ok(xs.every((x) => Math.abs(c.f(x)) > 1e-3), `${key}: f is not near zero at any slider step`)
  for (const q of c.candidates) {
    const rs = xs.map((x) => D.slopeOf(q.F, x) / c.f(x))
    for (const x of xs) cmp(ev(q.tex, { x }), q.F(x), `${key} ${q.tex}: tex at ${x}`)
    if (q.kind === 'other') {
      ok(Number.isNaN(q.ratio) && Math.max(...rs) - Math.min(...rs) > 0.5, `${key} ${q.tex}: the ratio changes with x`)
    } else {
      ok(rs.every((r) => near(r, q.ratio, 1e-5)), `${key} ${q.tex}: constant ratio ${q.ratio}: ${rs.map((r) => r.toFixed(4)).join(' ')}`)
      ok((q.kind === 'right') === near(q.ratio, 1), `${key} ${q.tex}: right means ratio 1`)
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
const dollars = (c) => [...c.matchAll(/\$([^$]*)\$/g)].map((m) => m[1])
/** d/dx of the answer (TeX) against the integrand (TeX) at some places. */
const antiderivative = (integralTex, answerTex, xsAt, msg) => {
  const f = integrand(integralTex.replace(/^\$|\$$/g, ''))
  const F = answerTex.replace(/^\$|\$$/g, '').replace(/\+C$/, '')
  for (const x of xsAt) cmp(deriv((q) => ev(F, { x: q }), x, 1e-5), ev(f, { x }), `${msg}: d/dx(${F}) = ${f} at ${x}`, 1e-6)
}

for (const lang of ['en', 'id']) {
  // 1. the idea
  for (const s of ['\\int f(g(x))\\,g\'(x)\\,dx=\\int f(u)\\,du', '\\frac{d}{dx}F(g(x))=F\'(g(x))\\,g\'(x)', '\\int2x\\cos\\left(x^2\\right)dx=\\sin\\left(x^2\\right)+C']) has('what-is-substitution', lang, s)
  cmp(deriv((x) => Math.sin(x * x), 0.8), Math.cos(0.64) * 1.6, 'the chain rule row')

  // 2. the steps
  for (const s of ['\\int\\cos u\\,du', '\\frac13(2x+1)^{3/2}+C', '\\frac12\\cdot\\frac23u^{3/2}+C']) has('steps', lang, s)
  cmp(deriv(D.PICK.root.F, 1.3), D.PICK.root.f(1.3), 'the root example is an antiderivative', 1e-6)

  // 3. the table of choices
  const ch = rows('choosing-u', lang).slice(1)
  const expect = [['cubic', 'x^3+5'], ['root', '2x+1'], ['xe', '-x^2'], ['lnx', '\\ln x'], ['xover', 'x^2+1'], ['tan', '\\cos x']]
  ok(ch.length === 6, `${lang}: six rows of choices`)
  ch.forEach((r, i) => {
    const [fx, ux] = dollars(r[2])
    const [key, uTex] = expect[i]
    const c = D.PICK[key]
    ok(ux === `u=${uTex}` && c.subs.some((s) => s.uTex === uTex && s.kind === 'works'), `${lang}: choice row ${i}: ${r[2]}`)
    for (const x of pts(c.lo, c.hi, 5)) cmp(ev(fx, { x }), c.f(x), `${lang}: example ${fx} at ${x}`)
  })
  has('choosing-u', lang, lang === 'en' ? 'seven integrals' : 'tujuh integral')
  ok(D.PICK_KEYS.length === 7, 'seven integrals in the widget')
  has('choosing-u', lang, lang === 'en' ? '$u=-x^2$, $u=x^2$ and $u=e^{-x^2}$' : '$u=-x^2$, $u=x^2$, dan $u=e^{-x^2}$')
  ok(D.PICK.xe.subs.filter((s) => s.kind === 'works').map((s) => s.uTex).join() === '-x^2,x^2,e^{-x^2}', 'three choices work for x e^(-x²)')

  // 4. a constant or a leftover x
  antiderivative('\\int x^2\\left(x^3+5\\right)^4dx', '\\frac{\\left(x^3+5\\right)^5}{15}', [0.7, 1.1, 1.6], 'missing constant')
  antiderivative('\\int\\cos(3x+1)\\,dx', '\\frac13\\sin(3x+1)', [0.3, 0.9, 1.5], 'constant inside')
  antiderivative('\\int x\\sqrt{x+1}\\,dx', '\\frac25(x+1)^{5/2}-\\frac23(x+1)^{3/2}', [0.3, 1.2, 2.5], 'leftover x')
  for (const s of ['\\frac{\\left(x^3+5\\right)^5}{15}+C', '\\frac13\\sin(3x+1)+C', '\\frac25(x+1)^{5/2}-\\frac23(x+1)^{3/2}+C', '\\int(u-1)\\sqrt u\\,du=\\frac25u^{5/2}-\\frac23u^{3/2}+C']) has('missing-constant', lang, s)
  cmp(ev('\\frac{\\left(x^3+5\\right)^5}{15}', { x: 1.3 }), D.PICK.cubic.F(1.3), 'cubic answer')

  // 5. trigonometric integrals
  const tr = rows('trig-and-substitution', lang).slice(1)
  ok(tr.length === 4, `${lang}: four trig rows`)
  const at = { tan: [0.4, 0.9], cot: [0.4, 0.9], sin3: [0.4, 0.9, 2], sin2: [0.4, 0.9, 2] }
  ;['tan', 'cot', 'sin3', 'sin2'].forEach((k, i) => antiderivative(tr[i][0], tr[i][2], at[k], `${lang} trig row ${i}`))
  has('trig-and-substitution', lang, '-\\ln\\vert\\cos x\\vert+C')

  // 6. two substitutions
  has('different-substitutions', lang, '\\frac12\\left(\\sin^2x+\\cos^2x\\right)=\\frac12')
  cmp(D.TWO.sincos.diff, 0.5, 'the sine and cosine difference')
  cmp(Math.sin(1.1) ** 2 / 2 - -(Math.cos(1.1) ** 2) / 2, 0.5, 'sin² + cos² = 1')

  // 7. checking: the ratios named in the text
  has('checking-the-answer', lang, '$k=2$')
  has('checking-the-answer', lang, '$k=-1$')
  ok(D.CHECK.cosx2.candidates[1].ratio === 2 && D.CHECK.cosx2.candidates[1].tex === '\\sin\\left(x^2\\right)', 'sin(x²) has ratio 2')
  ok(D.CHECK.exp.candidates[2].ratio === -1 && D.CHECK.exp.candidates[2].tex === '\\tfrac12e^{-2x}', '+½e^(−2x) has ratio −1')
  ok(D.CHECK.xover.candidates[2].kind === 'other' && D.CHECK.xover.candidates[2].tex === '\\tfrac12\\arctan x', 'arctan is not an antiderivative')
  cmp(deriv((x) => Math.sin(x * x), 1.2), 2 * D.CHECK.cosx2.f(1.2), 'sin(x²) has derivative 2 x cos(x²)', 1e-6)

  // 8. definite integrals
  const df = rows('definite-integrals', lang).slice(1)
  ok(df.length === 4, `${lang}: four rows of definite integrals`)
  const order = ['cubic', 'tansec', 'lnx', 'xe']
  df.forEach((r, i) => {
    const c = D.AREA[order[i]]
    const m = strip(r[0]).match(/^\\int_(\{[^}]*\}|\S)\^(\{[^}]*\}|\S)(.*?)(\\,)?dx$/)
    ok(!!m, `${lang}: definite row ${i} parses: ${r[0]}`)
    if (!m) return
    const g = (t) => ev(t.replace(/^\{|\}$/g, ''), {})
    cmp(g(m[1]), c.a, `${lang} row ${i}: lower limit`)
    cmp(g(m[2]), c.b, `${lang} row ${i}: upper limit`)
    for (const x of pts(c.a, c.b, 5)) cmp(ev(m[3], { x }), c.f(x), `${lang} row ${i}: integrand at ${x}`)
    cmp(ev(strip(r[1]), { x: 0.7 }), c.g(0.7), `${lang} row ${i}: u`)
    const lim = dollars(r[2])
    cmp(ev(lim[0], {}), c.ua, `${lang} row ${i}: new lower limit`)
    cmp(ev(lim[1], {}), c.ub, `${lang} row ${i}: new upper limit`)
    const val = strip(r[3])
    const tail = val.match(/\\approx(-?[0-9.]+)$/)
    if (tail) cmp(Number(tail[1]), Number(c.value.toFixed(4)), `${lang} row ${i}: the decimal value`, 1e-12)
    cmp(ev(val.replace(/\\approx.*$/, ''), {}), c.value, `${lang} row ${i}: the value`)
  })
  for (const s of ['u=x^3+1', '\\left[\\frac23u^{3/2}\\right]_0^2=\\frac23\\cdot2\\sqrt2=\\frac{4\\sqrt2}{3}\\approx1.8856', '\\frac{1-e^{-2}}{2}\\approx0.4323', '$0.4908$', '\\int_1^0\\left(-u^2\\right)du=\\int_0^1u^2\\,du=\\frac13', '\\frac12\\int_1^1e^{-u}\\,du=0']) has('definite-integrals', lang, s)
  cmp(D.AREA.xe.wrong, (1 - Math.exp(-2)) / 2, 'the wrong value of the last row')
  cmp(simpson((x) => Math.sin(x) * Math.cos(x) ** 2, 0, Math.PI / 2), 1 / 3, 'sin x cos² x', 1e-9)
  cmp(simpson((x) => x * Math.exp(-x * x), -1, 1), 0, 'x e^(-x²) over a symmetric interval', 1e-12)

  // 9. when substitution fails
  has('when-it-fails', lang, '\\sin x-x\\cos x+C')
  cmp(deriv((x) => Math.sin(x) - x * Math.cos(x), 0.9), 0.9 * Math.sin(0.9), 'x sin x antiderivative', 1e-6)
  cmp(deriv(Math.atan, 0.9), 1 / (1 + 0.81), 'arctan', 1e-7)

  // 10. the mistakes: each claimed wrong statement really is wrong
  const mk = rows('mistakes', lang).slice(1)
  ok(mk.length === 9 && mk.every((r) => r[0].startsWith('❌ ')), `${lang}: nine mistakes, each starting with a cross`)
  ok(Math.abs(deriv((x) => Math.sin(x * x), 1.2) - D.CHECK.cosx2.f(1.2)) > 0.1, 'mistake 2 is wrong')
  ok(Math.abs(deriv((x) => Math.sin(3 * x + 1), 0.4) - Math.cos(1.6)) > 0.1, 'mistake 3 is wrong')
  ok(Math.abs(deriv((x) => Math.sin(x * x) / (2 * x), 1.3) - Math.cos(1.69)) > 0.05, 'mistake 4 is wrong')
  ok(Math.abs(D.AREA.xe.wrong - D.AREA.xe.value) > 0.05, 'mistake 5 is wrong')
  ok(Math.abs(deriv((x) => Math.log(Math.abs(Math.cos(x))), 0.7) - Math.tan(0.7)) > 0.5, 'mistake 8 is wrong')
  has('mistakes', lang, '-\\ln\\vert\\cos x\\vert+C')

  // the key points
  const kp = art.keyPoints.map((q) => q[lang]).join(' ')
  for (const s of ['\\int_a^b f(g(x))\\,g\'(x)\\,dx=\\int_{g(a)}^{g(b)}f(u)\\,du', 'du=g\'(x)\\,dx']) ok(kp.includes(s), `${lang}: key points ${s}`)
}

/* ------------------------------------------------------------------ practice */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
const answers = (id) => steps[id].blanks.map((b) => b.answer)
{
  // p1: ∫_0^2 x/(x²+1) dx, u = x² + 1
  const p1 = answers('p1')
  cmp(p1[0], 0 * 0 + 1, 'p1 u(0)')
  cmp(p1[1], 2 * 2 + 1, 'p1 u(2)')
  cmp(p1[2], simpson((x) => x / (x * x + 1), 0, 2), 'p1 value', 1e-4)
  cmp(0.5 * Math.log(5), p1[2], 'p1 is half ln 5', 1e-4)
  // p2: ∫_0^{π/2} sin x cos² x dx, u = cos x
  const p2 = answers('p2')
  cmp(p2[0], Math.cos(0), 'p2 u(0)')
  cmp(p2[1], Math.cos(Math.PI / 2), 'p2 u(π/2)', 1e-12)
  cmp(p2[2], simpson((x) => Math.sin(x) * Math.cos(x) ** 2, 0, Math.PI / 2), 'p2 value', 1e-4)
  // p3
  cmp(answers('p3')[0], simpson((x) => x * Math.sqrt(x + 1), 0, 3, 4000), 'p3 value', 1e-4)
  cmp(116 / 15, answers('p3')[0], 'p3 is 116/15', 1e-4)
  // p4
  const p4 = answers('p4')
  cmp(p4[0], Math.sin(Math.PI / 2), 'p4 u(π/2)')
  cmp(p4[1], simpson((x) => Math.cos(x) / (1 + Math.sin(x) ** 2), 0, Math.PI / 2), 'p4 value', 1e-4)
  // p5
  cmp(answers('p5')[0], simpson((t) => 2 * t * Math.sqrt(t * t + 9), 0, 4, 4000), 'p5 value', 1e-3)
  // p6: the five statements
  const st = steps.p6
  ok(st.statements.length === 5 && same(st.answer, [true, false, true, false, true]), 'practice 6 answers')
  ok(Math.abs(D.AREA.xe.wrong - D.AREA.xe.value) > 0.05 && D.AREA.xe.ub === 4, 'p6.2: the u integral does not run from 0 to 2')
  ok(near(D.TWO.sincos.diff, 0.5), 'p6.3: two substitutions differ by a constant')
  ok(Math.abs(deriv((x) => Math.sin(x * x) / (2 * x), 1.3) - Math.cos(1.69)) > 0.05, 'p6.4: the division by 2x is wrong')
  ok(Math.cos(0) > Math.cos(Math.PI / 2), 'p6.5: the limits for u = cos x run downward')
  // p7
  const q7 = steps.p7
  ok(q7.answer === 0 && q7.options.length === 4, 'practice 7 shape')
  cmp(deriv((x) => 2 * Math.exp(Math.sqrt(x)), 1.7, 1e-6), Math.exp(Math.sqrt(1.7)) / Math.sqrt(1.7), 'p7: 2 e^√x is the antiderivative', 1e-6)
  for (const s of Object.values(steps)) if (s.blanks) ok(s.blanks.every((b) => b.tol > 0 && b.tol <= 0.01), `${s.id}: tolerance`)
}

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('substitution-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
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
    ok(want.length >= 2 && same(out, want), `${lang} sample:\n${out.join('\n')}`)
  }
}
// the numbers of the Python sample, from the engine
{
  const c = D.AREA.xe
  cmp(c.value, (1 - Math.exp(-4)) / 2, 'the Python value')
  cmp(c.wrong, (1 - Math.exp(-2)) / 2, 'the Python wrong value')
  const lines = comments(code.python, '#')
  ok(lines[0] === `${c.value.toFixed(6)} ${c.value.toFixed(6)} ${c.wrong.toFixed(6)}` && lines[1] === `${c.value.toFixed(6)} ${c.wrong.toFixed(6)}`, 'the Python comment lines come from the engine')
}
// the JavaScript sample: the ratios of the three answers
{
  const c = D.CHECK.cos3
  const want = ['sin(3x+1): 3.000 3.000 3.000', '3 sin(3x+1): 9.000 9.000 9.000', 'sin(3x+1)/3: 1.000 1.000 1.000']
  ok(same(comments(code.javascript, '//'), want) && same(c.candidates.map((q) => q.ratio), [1, 3, 9]), 'the JavaScript comment lines match the engine')
}
// the C++ sample: the same arithmetic in JavaScript, line by line
for (let i = 1; i <= 3; i++) {
  const x = i * 0.5
  const a = Math.sin(x) ** 2 / 2
  const b = -(Math.cos(x) ** 2) / 2
  const line = `x = ${x.toFixed(1)}; sin2/2 ${a.toFixed(5)}; -cos2/2 ${b.toFixed(5)}; difference ${(a - b).toFixed(5)}`
  ok(code.cpp.includes(line), `C++ line: ${line}`)
  ok([a, b].every((v) => Math.abs(Math.abs(v * 1e5 % 1) - 0.5) > 0.02), `C++ line ${x}: rounding is safe`)
  cmp(a, D.TWO.sincos.a.F(x), `C++ a at ${x}`)
  cmp(b, D.TWO.sincos.b.F(x), `C++ b at ${x}`)
}

/* ------------------------------------------------------------------ the widgets */

const used = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'widget').map((b) => b.name))
ok(same(used, ['sbpick', 'sbtwo', 'sbcheck', 'sbarea']), `widgets: ${used}`)
const registry = fs.readFileSync(path.join(ROOT, 'src/components/article/Widgets.tsx'), 'utf8')
for (const name of used) ok(registry.includes(`case '${name}':`), `${name} is drawn`)

/* formulas of the widgets: the site's own renderer must know every command, or it prints the backslash on the page */
const T = await load(path.join(ROOT, 'src/lib/tex.ts'), 't.mjs')
const sources = fs.readFileSync(path.join(ROOT, 'src/components/article/SubstWidgets.tsx'), 'utf8') + fs.readFileSync(path.join(LIB, 'src/lib/subst.ts'), 'utf8')
const commands = new Set([...sources.matchAll(/\\\\([a-zA-Z]+)/g)].map((m) => m[1]))
ok(commands.size >= 12, `widget commands found: ${[...commands]}`)
const prose = art.sections.flatMap((s) => s.blocks.filter((b) => b.kind === 'text').flatMap((b) => [b.text.en, b.text.id])).join('\n')
const proseCommands = new Set([...prose.matchAll(/\\([a-zA-Z]+)/g)].map((m) => m[1]))
for (const [c, where] of [...[...commands].map((c) => [c, 'widgets']), ...[...proseCommands].map((c) => [c, 'article text'])]) {
  const sample = c === 'left' || c === 'right' ? '\\left(1\\right)' : `\\${c}{1}{2}`
  ok(!T.tex(sample, false).replace(/<[^>]+>/g, '').includes(`\\${c}`), `the renderer does not know \\${c} (${where})`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`substitution check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}`)
process.exit(bad ? 1 : 0)
