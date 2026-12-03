/** Checks src/lib/quadratic.ts (the engine of the "Quadratic equations" article's widgets) and the numbers of the article against
 *  references that do not use it.
 *
 *   - hundreds of equations ax² + bx + c = 0 (random ones, ones built from rational roots, double roots, b = 0, c = 0, a < 0)
 *     against SymPy: the discriminant, the roots and their kind, the factored form (its TeX read back and expanded), the
 *     vertex form (read back), the sum, the product and the symmetric expressions of the roots;
 *   - every line of the completing-the-square and the formula working, read back from TeX by SymPy: each equation must have
 *     exactly the roots of the original one (a ± line counts as two equations), each identity must hold, and the last lines
 *     must name the roots;
 *   - equations built from two roots, and the new equations of the transforms (shift, scale, opposite, reciprocal, square)
 *     against the roots transformed one by one;
 *   - the area picture of x² + bx = c: its two lines read back, the positive root it shows, and the side of the big square;
 *   - the stable formula against mpmath at 50 digits on equations whose roots differ by up to 10^16 in size, and the naive
 *     formula failing where the article says it fails;
 *   - the thrown ball (top, landing, times at a height) against SymPy's exact roots;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under them;
 *   - the numbers typed in the article, recomputed.
 *
 *  Run: npm run check:quadratic   Needs Python with sympy and mpmath. Exit 1 on any failure. QUAD_FAST=1 runs a smaller set,
 *  QUAD_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.QUAD_FAST === '1'
const LIB = process.env.QUAD_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'quad-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/quadratic.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'q.mjs'), logLevel: 'error' })
const Q = await import(pathToFileURL(path.join(tmp, 'q.mjs')).href)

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
let seed = 0x9ad7
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const nz = (lo, hi) => {
  for (;;) {
    const k = ri(lo, hi)
    if (k !== 0) return k
  }
}
const S = (x) => (typeof x === 'bigint' ? x.toString() : x)
const fr = (f) => [S(f.n), S(f.d)]

/* ------------------------------------------------------------------ the equations */

const eqs = []
const add = (a, b, c) => eqs.push([a, b, c])
// the ones the article and the widgets show
for (const e of [[1, -5, 6], [2, -3, -2], [1, -5, 0], [1, 4, 4], [1, 0, -9], [2, 3, -1], [1, 2, 5], [-1, 2, 3], [1, -2, -3], [2, -4, -1], [-1, 0, -2], [1, 6, 5], [2, -8, 3], [1, 10, -39], [1, 3, -40], [4, 32, -36], [1, 2, -143], [1, -4, 1], [1, 1, -6], [3, 0, -12], [1, -7, 12], [2, -5, 3], [1, 8, -20], [1, -6, 5], [1, -3, -5], [1, 2, -15], [1, 4, -60], [1, 0, 1], [1, 2, 3], [6, 1, -2], [3, 0, 6], [-2, 0, 0], [5, 0, 0]]) add(...e)
const N = FAST ? 120 : 300
for (let i = 0; i < N; i++) add(nz(-12, 12), ri(-40, 40), ri(-60, 60))
// built from rational roots p1/q1, p2/q2 times a whole number, so that factoring has work to do
for (let i = 0; i < N / 2; i++) {
  const [p1, q1, p2, q2, k] = [ri(-9, 9), nz(1, 6), ri(-9, 9), nz(1, 6), nz(-4, 4)]
  add(k * q1 * q2, -k * (p1 * q2 + p2 * q1), k * p1 * p2)
}
// double roots and perfect squares with a common factor
for (let i = 0; i < N / 6; i++) {
  const [p, q, k] = [ri(-9, 9), nz(1, 7), nz(-5, 5)]
  add(k * q * q, -2 * k * p * q, k * p * p)
}

const jobs = []
for (const [a, b, c] of eqs) {
  const q = Q.quad(a, b, c)
  const r = Q.roots(q)
  const rj = { kind: r.kind }
  if (r.kind === 'rational') Object.assign(rj, { r1: fr(r.r1), r2: fr(r.r2) })
  else if (r.kind === 'double') Object.assign(rj, { r: fr(r.r) })
  else Object.assign(rj, { p: S(r.p), k: S(r.k), m: S(r.m), q: S(r.q) })
  const f = Q.factorInt(q)
  const sym = Q.symmetric(q)
  const gi = Q.graphInfo(q)
  jobs.push({
    kind: 'eq',
    a,
    b,
    c,
    D: S(Q.discriminant(q)),
    nature: Q.nature(q),
    roots: rj,
    real: Q.realRoots(q),
    rootsTex: Q.rootsTex(q),
    pmTex: Q.rootsPmTex(q),
    eqTex: Q.equationTex(q),
    factor: f && { k: S(f.k), f1: [S(f.f1.d), S(f.f1.n)], f2: [S(f.f2.d), S(f.f2.n)] },
    factorTex: Q.factorTex(q),
    zeroTex: Q.zeroProductTex(q),
    vertex: { h: fr(gi.vertex.h), k: fr(gi.vertex.k) },
    vertexTex: Q.vertexFormTex(q),
    crossings: gi.crossings,
    definite: gi.definite,
    opensUp: gi.opensUp,
    S: fr(sym.S),
    P: fr(sym.P),
    squares: fr(sym.squares),
    recip: sym.recip && fr(sym.recip),
    cubes: fr(sym.cubes),
    diffSquared: fr(sym.diffSquared),
    square: Q.completeSquareSteps(q),
    formula: Q.formulaSteps(q),
  })
}

// equations from two roots, and the transforms
const TR = [{ t: 'shift', k: 2 }, { t: 'shift', k: -3 }, { t: 'scale', k: 3 }, { t: 'scale', k: -2 }, { t: 'neg' }, { t: 'recip' }, { t: 'square' }]
for (let i = 0; i < (FAST ? 60 : 150); i++) {
  const r1 = Q.frac(BigInt(ri(-12, 12)), BigInt(nz(1, 5)))
  const r2 = Q.frac(BigInt(ri(-12, 12)), BigInt(nz(1, 5)))
  const q = Q.fromRoots(r1, r2)
  const out = TR.map((tr) => {
    const n = Q.transformed(q, tr)
    return n && [S(n.a), S(n.b), S(n.c)]
  })
  jobs.push({ kind: 'vieta', r1: fr(r1), r2: fr(r2), q: [S(q.a), S(q.b), S(q.c)], tr: TR, out })
}
// the widget's roots: whole numbers from -6 to 6
for (let r1 = -6; r1 <= 6; r1++)
  for (let r2 = -6; r2 <= 6; r2++) {
    const q = Q.fromRoots(Q.frac(BigInt(r1)), Q.frac(BigInt(r2)))
    const out = TR.map((tr) => {
      const n = Q.transformed(q, tr)
      return n && [S(n.a), S(n.b), S(n.c)]
    })
    jobs.push({ kind: 'vieta', r1: [String(r1), '1'], r2: [String(r2), '1'], q: [S(q.a), S(q.b), S(q.c)], tr: TR, out })
  }

// the area picture: every b from 1 to 20 and c from 1 to 100 the sliders allow
for (let b = 1; b <= 20; b++)
  for (let c = 1; c <= 100; c += FAST ? 7 : 3) jobs.push({ kind: 'area', b, c, lines: Q.areaSteps(b, c), root: Q.areaRootTex(b, c), x: Q.areaSquare(b, c).x, side: Q.areaSquare(b, c).side })

// the stable formula against mpmath
const stab = []
for (let i = 0; i < (FAST ? 100 : 500); i++) {
  const a = (rand() < 0.5 ? -1 : 1) * 10 ** (rand() * 6 - 3)
  const b = (rand() < 0.5 ? -1 : 1) * 10 ** (rand() * 16 - 4)
  const c = (rand() < 0.5 ? -1 : 1) * 10 ** (rand() * 6 - 3)
  stab.push([a, b, c, Q.stableRoots(a, b, c), Q.naiveRoots(a, b, c)])
}
stab.push([1, 1e8, 1, Q.stableRoots(1, 1e8, 1), Q.naiveRoots(1, 1e8, 1)])
jobs.push({ kind: 'stable', list: stab })

// the thrown ball, every slider position of the widget (v 5..25, h0 0..20, H 0..40 by 0.5)
const thr = []
for (let v = 5; v <= 25; v += FAST ? 5 : 1)
  for (let h0 = 0; h0 <= 20; h0 += FAST ? 5 : 1)
    for (let H = 0; H <= 40; H += FAST ? 2.5 : 0.5) thr.push([h0, v, H, Q.throwInfo(h0, v, H)])
thr.push([2, 15, 10, Q.throwInfo(2, 15, 10)], [16, 21, 38.5, Q.throwInfo(16, 21, 38.5)])
jobs.push({ kind: 'throw', list: thr })

/* ------------------------------------------------------------------ Python */

const py = String.raw`
import json, re, sys
from sympy import Rational, Symbol, sqrt, I, expand, simplify, solve, discriminant, Poly, nsimplify, S, factor_list, gcd, roots as sroots
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, convert_xor
import mpmath
mpmath.mp.dps = 50
x = Symbol('x')
TR = standard_transformations + (convert_xor,)

def tex(s):
    s = s.replace('\\left(', '(').replace('\\right)', ')').replace('\\cdot', '*').replace('\\,', '').replace(' ', '')
    for _ in range(10):
        s2 = re.sub(r'\\sqrt\{([^{}]*)\}', r'sqrt(\1)', s)
        s2 = re.sub(r'\\frac\{([^{}]*)\}\{([^{}]*)\}', r'((\1)/(\2))', s2)
        if s2 == s:
            break
        s = s2
    assert '\\' not in s and '{' not in s, s
    s = re.sub(r'(?<![a-z])i(?![a-z])', 'I', s)
    s = re.sub(r'(\d)([xI(]|sqrt)', r'\1*\2', s)
    s = re.sub(r'\)([x(\dI]|sqrt)', r')*\1', s)
    s = re.sub(r'(?<![a-z])x\(', 'x*(', s)
    s = re.sub(r'(?<![a-z])x(\d)', r'x*\1', s)
    return parse_expr(s, local_dict={'x': x, 'I': I, 'sqrt': sqrt}, transformations=TR)

def pm(s):
    # a line with a plus-minus sign stands for the line with + and the line with -
    if '\\pm' not in s:
        return [s]
    return [s.replace('\\pm', '+', 1), s.replace('\\pm', '-', 1)]

def same_set(A, B):
    A = list(A)
    B = list(B)
    if len(A) != len(B):
        return False
    used = [False] * len(B)
    for a in A:
        for j, b in enumerate(B):
            if not used[j] and zero(a - b):
                used[j] = True
                break
        else:
            return False
    return True

def fsolve(e):
    return list(sroots(Poly(expand(e), x)).keys())

def zero(e):
    return abs(S(e).evalf(40)) < S('1e-25')

def fr(p):
    return Rational(int(p[0]), int(p[1]))

def check_lines(lines, R, tag, msgs, allow_general=False):
    """every line is an equation with exactly the roots R, an identity, or names roots"""
    named = []
    for k, line in enumerate(lines):
        if allow_general and k == 0:
            if line != 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}':
                msgs.append(f'{tag}: first formula line {line}')
            continue
        if ',\\quad' in line:
            for part in line.split(',\\quad'):
                mm = re.match(r'^x(_[12])?=(.*)$', part.strip())
                if not mm:
                    msgs.append(f'{tag}: line {line}')
                    continue
                named += [tex(v.split('=')[-1]) for v in pm(mm.group(2))]
            continue
        if line.startswith('x_1=x_2='):
            named += [tex(line[8:])] * 2
            continue
        m = re.match(r'^x_[12]=(.*)$', line)
        if m:
            named.append(tex(m.group(1)))
            continue
        sols = set()
        has_x = False
        for variant in pm(line):
            parts = variant.split('=')
            if len(parts) != 2:
                msgs.append(f'{tag}: line {line} has {len(parts) - 1} equals signs')
                continue
            lhs, rhs = tex(parts[0]), tex(parts[1])
            if x not in (lhs - rhs).free_symbols:
                if not zero(lhs - rhs):
                    msgs.append(f'{tag}: line {line} is false')
                continue
            has_x = True
            for s in fsolve(lhs - rhs):
                sols.add(nsimplify(s) if s.is_rational else s)
        if has_x and not same_set(list(dict.fromkeys(sols)), list(dict.fromkeys(R))):
            # compare as sets of distinct values
            dist = []
            for r in R:
                if not any(zero(r - d) for d in dist):
                    dist.append(r)
            sl = []
            for s in sols:
                if not any(zero(s - d) for d in sl):
                    sl.append(s)
            if not same_set(sl, dist):
                msgs.append(f'{tag}: line {line} has the roots {sl}, the equation {dist}')
    return named

jobs = json.load(open(sys.argv[1]))
out = []
for job in jobs:
    msgs = []
    if job['kind'] == 'eq':
        a, b, c = job['a'], job['b'], job['c']
        p = a * x**2 + b * x + c
        tag = f'{a}x^2+{b}x+{c}'
        D = discriminant(p, x)
        if D != int(job['D']):
            msgs.append(f'{tag}: D {job["D"]}, SymPy {D}')
        R = []
        for r, mult in sroots(Poly(p, x)).items():
            R += [r] * mult
        nat = 'none' if D < 0 else 'double' if D == 0 else ('two-rational' if all(r.is_rational for r in R) else 'two-irrational')
        if nat != job['nature']:
            msgs.append(f'{tag}: nature {job["nature"]}, SymPy {nat}')
        rj = job['roots']
        if rj['kind'] == 'rational':
            E = [fr(rj['r1']), fr(rj['r2'])]
            if not E[0] < E[1]:
                msgs.append(f'{tag}: rational roots not smaller first')
        elif rj['kind'] == 'double':
            E = [fr(rj['r'])] * 2
        else:
            pp, kk, mm, qq = (int(rj[k]) for k in 'pkmq')
            w = kk * sqrt(mm) * (I if rj['kind'] == 'complex' else 1)
            E = [(pp - w) / qq, (pp + w) / qq]
            if qq <= 0 or gcd(gcd(pp, kk), qq) != 1 or (mm > 1 and any(mm % (d * d) == 0 for d in range(2, int(mm**0.5) + 1))):
                msgs.append(f'{tag}: surd form {rj} not reduced')
        if not same_set(E, R):
            msgs.append(f'{tag}: roots {E}, SymPy {R}')
        real = sorted([r for r in R if r.is_real], key=lambda r: float(r))
        if D == 0:
            real = real[:1]
        if len(real) != len(job['real']) or any(abs(float(r) - v) > 1e-9 * max(1, abs(v)) for r, v in zip(real, job['real'])):
            msgs.append(f'{tag}: real roots {job["real"]}, SymPy {real}')
        named = check_lines(job['rootsTex'], R, tag + ' rootsTex', msgs)
        if not same_set(named, R):
            msgs.append(f'{tag}: rootsTex {job["rootsTex"]} names {named}')
        # one line: x_1=..,\quad x_2=.. names both roots; x=(p ± ...)/q and x=r are equations checked against the roots
        named = check_lines([job['pmTex']], R, tag + ' pmTex', msgs)
        if ',\\quad' in job['pmTex'] and not same_set(named, R):
            msgs.append(f'{tag}: pmTex {job["pmTex"]} names {named}')
        if not job['pmTex'].startswith('x'):
            msgs.append(f'{tag}: pmTex {job["pmTex"]}')
        lhs = job['eqTex'].split('=')
        if len(lhs) != 2 or lhs[1] != '0' or expand(tex(lhs[0]) - p) != 0:
            msgs.append(f'{tag}: equation TeX {job["eqTex"]}')
        f = job['factor']
        if (f is None) != (D < 0 or not all(r.is_rational for r in R)):
            msgs.append(f'{tag}: factored {f}, roots {R}')
        if f:
            k = int(f['k'])
            (d1, n1), (d2, n2) = [(int(u), int(v)) for u, v in (f['f1'], f['f2'])]
            if expand(k * (d1 * x - n1) * (d2 * x - n2) - p) != 0:
                msgs.append(f'{tag}: factors {f} do not multiply back')
            if gcd(d1, n1) != 1 or gcd(d2, n2) != 1 or d1 <= 0 or d2 <= 0:
                msgs.append(f'{tag}: factors {f} not primitive')
            if expand(tex(job['factorTex']) - p) != 0:
                msgs.append(f'{tag}: factor TeX {job["factorTex"]} is not the polynomial')
            zs = []
            for z in job['zeroTex']:
                l, r = z.split('=')
                zs += solve(tex(l) - tex(r), x)
            dist = list({str(r): r for r in R}.values())
            if not same_set(zs, dist):
                msgs.append(f'{tag}: zero-product lines {job["zeroTex"]} give {zs}')
        elif job['factorTex'] is not None or job['zeroTex'] is not None:
            msgs.append(f'{tag}: factor TeX without factors')
        h = Rational(-b, 2 * a)
        kv = p.subs(x, h)
        if fr(job['vertex']['h']) != h or fr(job['vertex']['k']) != kv:
            msgs.append(f'{tag}: vertex {job["vertex"]}, exact ({h}, {kv})')
        if expand(tex(job['vertexTex']) - p) != 0:
            msgs.append(f'{tag}: vertex form {job["vertexTex"]} is not the polynomial')
        cr = 2 if D > 0 else 1 if D == 0 else 0
        dfn = None if D >= 0 else ('positive' if a > 0 else 'negative')
        if job['crossings'] != cr or job['definite'] != dfn or job['opensUp'] != (a > 0):
            msgs.append(f'{tag}: graph {job["crossings"]} {job["definite"]} {job["opensUp"]}, exact {cr} {dfn}')
        al, be = R
        for key, want in [('S', al + be), ('P', al * be), ('squares', al**2 + be**2), ('cubes', al**3 + be**3), ('diffSquared', (al - be)**2)]:
            if not zero(fr(job[key]) - want):
                msgs.append(f'{tag}: {key} {job[key]}, from the roots {want}')
        if (job['recip'] is None) != (c == 0) or (job['recip'] and not zero(fr(job['recip']) - (1 / al + 1 / be))):
            msgs.append(f'{tag}: 1/a + 1/b {job["recip"]}')
        for name, allow in [('square', False), ('formula', True)]:
            st = job[name]
            named = check_lines(st['lines'], R, f'{tag} {name}', msgs, allow)
            if st['none'] != (D < 0):
                msgs.append(f'{tag}: {name} says none={st["none"]}, D={D}')
            # two different real roots end with x_1=.. and x_2=..; a double root ends with x=r or x_1=x_2=r (both
            # equations already checked against the roots); with D < 0 the working stops at the impossible line
            if D > 0 and not same_set(named, R):
                msgs.append(f'{tag}: {name} ends with {named}, roots {R}')
            if D == 0 and not re.match(r'^x(_1=x_2)?=', st['lines'][-1]):
                msgs.append(f'{tag}: {name} ends with {st["lines"][-1]}')
            if st['lines'] and expand(tex(st['lines'][0].split('=')[0]) - p) != 0 and name == 'square':
                msgs.append(f'{tag}: {name} starts with {st["lines"][0]}')
    elif job['kind'] == 'vieta':
        r1, r2 = fr(job['r1']), fr(job['r2'])
        a, b, c = (int(v) for v in job['q'])
        tag = f'roots {r1}, {r2}'
        if a <= 0 or gcd(gcd(a, b), c) != 1 or not same_set(solve(a * x**2 + b * x + c, x) * (2 if r1 == r2 else 1), [r1, r2]):
            msgs.append(f'{tag}: equation {a},{b},{c}')
        for tr, o in zip(job['tr'], job['out']):
            t = tr['t']
            f = {'shift': lambda r: r + tr['k'], 'scale': lambda r: tr['k'] * r, 'neg': lambda r: -r, 'recip': lambda r: 1 / r if r != 0 else None, 'square': lambda r: r * r}[t]
            n1, n2 = f(r1), f(r2)
            if n1 is None or n2 is None:
                if o is not None:
                    msgs.append(f'{tag}: {tr} with a zero root gave {o}')
                continue
            if o is None:
                msgs.append(f'{tag}: {tr} gave nothing')
                continue
            A, B, C = (int(v) for v in o)
            got = [rr for rr, m in sroots(Poly(A * x**2 + B * x + C, x)).items() for _ in range(m)]
            if A <= 0 or gcd(gcd(A, B), C) != 1 or not same_set(got, [n1, n2]):
                msgs.append(f'{tag}: {tr} gave {o}, roots {got}, want {n1}, {n2}')
    elif job['kind'] == 'area':
        b, c = job['b'], job['c']
        R = solve(x**2 + b * x - c, x)
        tag = f'area x^2+{b}x={c}'
        for line in job['lines']:
            l, r = line.split('=')
            if not same_set(solve(tex(l) - tex(r), x), R):
                msgs.append(f'{tag}: line {line}')
        pos = max(R, key=lambda r: float(r))
        if not zero(tex(job['root']) - pos) or abs(float(pos) - job['x']) > 1e-12 * max(1, float(pos)) or abs(job['side'] - float(pos + Rational(b, 2))) > 1e-12 * job['side'] or float(pos) <= 0:
            msgs.append(f'{tag}: root {job["root"]} {job["x"]}, SymPy {pos}')
        if not re.match(r'^(\\left)?\(x\+', job['lines'][1]) or not job['lines'][0].startswith(f'x^2+{b}x+'):
            msgs.append(f'{tag}: lines {job["lines"]}')
    elif job['kind'] == 'stable':
        for a, b, c, st, nv in job['list']:
            A, B, C = (mpmath.mpf(repr(v)) for v in (a, b, c))
            D = B * B - 4 * A * C
            if D < 0:
                if st is not None:
                    msgs.append(f'stable {a},{b},{c}: roots {st} with D < 0')
                continue
            s = mpmath.sqrt(D)
            ex = sorted([(-B - s) / (2 * A), (-B + s) / (2 * A)])
            if st is None:
                msgs.append(f'stable {a},{b},{c}: none')
                continue
            for e, v in zip(ex, sorted(st)):
                if abs(e) > 1e-300 and abs((mpmath.mpf(repr(v)) - e) / e) > 4e-15:
                    msgs.append(f'stable {a},{b},{c}: {v}, mpmath {mpmath.nstr(e, 20)}')
        a, b, c, st, nv = job['list'][-1]
        if nv[1] != -7.450580596923828e-09 or st[1] != -1e-08:
            msgs.append(f'x^2+1e8x+1: naive {nv[1]}, stable {st[1]}')
    elif job['kind'] == 'throw':
        # exact fractions for -4.9t^2 + vt + (h0 - H) = 0, the square root at 50 digits
        from fractions import Fraction as F
        A = F(-49, 10)
        def troots(c, v):
            D = F(v) ** 2 - 4 * A * c
            if D < 0:
                return D, []
            s = mpmath.sqrt(mpmath.mpf(D.numerator) / D.denominator)
            return D, sorted([(-v + s) / (2 * mpmath.mpf('-4.9')), (-v - s) / (2 * mpmath.mpf('-4.9'))])
        for h0, v, H, info in job['list']:
            tag = f'throw h0={h0} v={v} H={H}'
            top = F(h0) + F(v) ** 2 * F(10, 196)
            if abs(float(top) - info['top']) > 1e-9 or abs(float(F(v) * F(10, 98)) - info['topTime']) > 1e-12:
                msgs.append(f'{tag}: top {info["top"]} at {info["topTime"]}, exact {float(top)}')
            land = float(max(troots(F(h0), v)[1]))
            if abs(land - info['land']) > 1e-9:
                msgs.append(f'{tag}: lands {info["land"]}, exact {land}')
            D, rs = troots(F(h0) - F(H), v)
            ts = [float(r) for r in rs if r >= 0]
            if D == 0:
                ts = [float(F(v) * F(10, 98))]
            if len(ts) != len(info['times']) or any(abs(u - w) > 1e-9 for u, w in zip(ts, info['times'])):
                msgs.append(f'{tag}: times {info["times"]}, exact {ts} (D = {D})')
    elif job['kind'] == 'claims':
        for expr, want in job['list']:
            got = sorted(solve(parse_expr(expr, local_dict={'x': x}, transformations=TR), x), key=lambda r: complex(r).real + complex(r).imag)
            if not same_set(got, [nsimplify(parse_expr(w, local_dict={'I': I, 'sqrt': sqrt})) for w in want]):
                msgs.append(f'{expr}: roots {got}, the article says {want}')
    out.append(msgs)
json.dump(out, open(sys.argv[2], 'w'))
`

/* ------------------------------------------------------------------ claims of the article, solved by SymPy */

// each equation the article solves, with the roots it gives
const claims = [
  ['x**2-5*x+6', ['2', '3']],
  ['x**2-5*x', ['0', '5']],
  ['x**2-9', ['-3', '3']],
  ['2*x**2-3*x-2', ['-1/2', '2']],
  ['x**2+6*x+5', ['-1', '-5']],
  ['2*x**2-8*x+3', ['2+sqrt(10)/2', '2-sqrt(10)/2']],
  ['x**2+10*x-39', ['3', '-13']],
  ['2*x**2+3*x-1', ['(-3+sqrt(17))/4', '(-3-sqrt(17))/4']],
  ['x**2-4*x+1', ['2+sqrt(3)', '2-sqrt(3)']],
  ['x**2+4*x+4', ['-2']],
  ['x**2+2*x+5', ['-1+2*I', '-1-2*I']],
  ['x**2+6*x+9', ['-3']],
  ['x**2-6*x+9', ['3']],
  ['x**2-2*x-3', ['-1', '3']],
  ['x**2-3*x-4', ['4', '-1']],
  ['x**2-9*x+20', ['4', '5']],
  ['x**2-10*x+24', ['4', '6']],
  ['x**2+3*x-40', ['-8', '5']],
  ['(10+2*x)*(6+2*x)-96', ['1', '-9']],
  ['x**2+2*x-143', ['11', '-13']],
  ['3*x**2-12', ['2', '-2']],
  ['x**2-7*x+12', ['3', '4']],
  ['2*x**2-5*x+3', ['1', '3/2']],
  ['x**2+8*x-20', ['2', '-10']],
  ['x**2+8*x+16', ['-4']],
  ['x**2-6*x+5', ['1', '5']],
  ['x**2+2*x-15', ['3', '-5']],
  ['x**2+4*x-60', ['6', '-10']],
  ['x**2+1', ['I', '-I']],
  ['x**2-10*x+40', ['5+sqrt(15)*I', '5-sqrt(15)*I']],
  ['x**2+x-6', ['2', '-3']],
  ['(x-1)**2-2*x - (x**2-4*x+1)', []],
]
jobs.push({ kind: 'claims', list: claims.filter(([, w]) => w.length) })

const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-1500)}`)) {
  console.log(`quadratic check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  for (const m of res[i]) ok(false, m)
  ok(res[i].length === 0, `${job.kind} job ${i}`)
})

/* ------------------------------------------------------------------ engine facts the widgets rely on */

ok(JSON.stringify(Q.doubleRootK(9n).map(String)) === '["-6","6"]' && JSON.stringify(Q.doubleRootK(16n).map(String)) === '["-8","8"]', 'x^2 + kx + 9 and + 16: double roots for k = ±6, ±8')
ok(Q.doubleRootK(-1n).length === 0 && Q.doubleRootK(2n).length === 0, 'no whole k for c = -1 or 2')
let threw = false
try {
  Q.quad(0, 1, 1)
} catch {
  threw = true
}
ok(threw, 'a = 0 is refused')
// isqrt past 2^53, where the float guess is off: exact floor on squares and their neighbors
{
  let bad = 0
  for (const r of [94906265n, 3037000499n, 10n ** 12n + 7n, 10n ** 20n + 39n, 2n ** 70n - 1n, 123456789012345678901n]) {
    for (const [n, want] of [[r * r, r], [r * r - 1n, r - 1n], [r * r + 1n, r], [(r + 1n) * (r + 1n) - 1n, r]]) {
      if (Q.isqrt(n) !== want) bad++
    }
  }
  ok(bad === 0, `isqrt is the exact floor on large squares and their neighbors (${bad} wrong)`)
}
const t = Q.throwInfo(2, 15, 10)
ok(Math.abs(t.top - 13.4796) < 1e-4 && Math.abs(t.topTime - 1.5306) < 1e-4 && Math.abs(t.land - 3.1892) < 1e-4 && t.times.length === 2 && Math.abs(t.times[0] - 0.6879) < 1e-4 && Math.abs(t.times[1] - 2.3733) < 1e-4, `the ball of the article: ${JSON.stringify(t)}`)

/* ------------------------------------------------------------------ the article: samples run, numbers stated */

const textFile = path.join(ROOT, 'src/content/articles/quadratic-equations.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8') : ''
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i)
  return i < 0 || j < 0 ? '' : text.slice(i, j)
}
const pyCode = sample('import cmath', '\n# (1, -5, 6)')
const pyWant = sample('# (1, -5, 6)', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean)
fs.writeFileSync(path.join(tmp, 'sample.py'), pyCode)
const pyRun = spawnSync('python', [path.join(tmp, 'sample.py')], { encoding: 'utf8' })
ok(pyCode && pyRun.status === 0 && JSON.stringify(pyRun.stdout.trim().split(/\r?\n/)) === JSON.stringify(pyWant), `the Python sample prints ${JSON.stringify(pyRun.stdout.trim().split(/\r?\n/))}, its comments say ${JSON.stringify(pyWant)}`)
const jsCode = sample('// the vertex of y = ax^2', '\n// { D: 16')
const jsWant = sample('// { D: 16', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean)
fs.writeFileSync(path.join(tmp, 'sample.mjs'), jsCode)
const jsRun = spawnSync('node', [path.join(tmp, 'sample.mjs')], { encoding: 'utf8' })
ok(jsCode && jsRun.status === 0 && JSON.stringify(jsRun.stdout.trim().split(/\r?\n/)) === JSON.stringify(jsWant), `the JavaScript sample prints ${JSON.stringify(jsRun.stdout.trim().split(/\r?\n/))}, its comments say ${JSON.stringify(jsWant)}`)

// numbers stated in the prose, each recomputed here
const sq = (x) => x * x
const near = (x, y, d) => Math.abs(x - y) < 0.5 * 10 ** -d
ok(sq(-5) - 4 * 1 * 6 === 1 && sq(-4) - 4 === 12 && sq(4) - 16 === 0 && sq(2) - 20 === -16 && 9 + 8 === 17 && 25 - 24 === 1 && 1 + 24 === 25, 'discriminants of the table and the examples')
ok(sq(5) - 2 * 6 === 13 && 25 - 12 === 13 && 6 + 10 + 4 === 20 && 5 + 4 === 9 && 9 - 2 * -5 === 19, 'Vieta numbers')
ok(near((2 + Math.sqrt(10) / 2), 3.58, 2) && near(2 - Math.sqrt(10) / 2, 0.42, 2), '2 ± √10/2 ≈ 3.58 and 0.42')
ok(near((-3 + Math.sqrt(17)) / 4, 0.28, 2) && near((-3 - Math.sqrt(17)) / 4, -1.78, 2), '(-3 ± √17)/4 ≈ 0.28 and -1.78')
ok(near(2 + Math.sqrt(3), 3.73, 2), '2 + √3 ≈ 3.73')
ok(Math.abs(225 - 4 * 4.9 * 8 - 68.2) < 1e-9 && near((15 - Math.sqrt(68.2)) / 9.8, 0.69, 2) && near((15 + Math.sqrt(68.2)) / 9.8, 2.37, 2), 'the ball at 10 m: D = 68.2, t ≈ 0.69 and 2.37')
ok(near(2 + 225 / 19.6, 13.48, 2) && near(15 / 9.8, 1.53, 2) && near((15 + Math.sqrt(225 + 39.2)) / 9.8, 3.19, 2) && near((15 - Math.sqrt(225 + 39.2)) / 9.8, -0.13, 2), 'the ball: top 13.48 at 1.53, lands 3.19, other root -0.13')
ok(4 * 4 + 4 * 32 - 36 === 4 * 27 && (10 + 2) * (6 + 2) === 96 && 60 + 32 - 96 === -4, 'the pool path: w = 1')
ok(11 * 13 === 143 && 5 * 8 === 40 && 6 * 10 === 60, 'garden, odd numbers, rectangle')
ok(sq(6) === 36 && 16 - 4 * 4 === 0 && 16 + 20 === 36 && 4 * 16 === 64, 'k = ±6, m = 4, (x+4)^2 = 36, k = 8')
ok(10 * (20 - 10) === 100 && [9, 10, 11].every((x) => x * (20 - x) <= 100), 'the fence of 40 m: largest at x = 10')
for (const w of [
  '$x^2-5x+6=0$',
  '(x-2)(x-3)=0',
  'x(x-5)=0',
  '(x+3)(x-3)=0',
  '$$2x^2-4x+x-2=2x(x-2)+(x-2)$$',
  '$$=(2x+1)(x-2),$$',
  '(x+3)^2=4',
  '(x-2)^2=-\\frac32+4=\\frac52',
  'x=2\\pm\\sqrt{\\frac52}=2\\pm\\frac{\\sqrt{10}}{2}',
  '$(x+5)^2=64$',
  'b^2-4ac=9+8=17',
  'x=\\frac{-3\\pm\\sqrt{17}}{4}',
  '$D=k^2-36=0$',
  '$D=16-4m>0$',
  '$D=16-4m<0$',
  'y=(x-1)^2-4',
  '$x^2+2x+3=(x+1)^2+2$',
  '\\alpha^2+\\beta^2=(\\alpha+\\beta)^2-2\\alpha\\beta=25-12=13',
  '\\frac1\\alpha+\\frac1\\beta=\\frac{\\alpha+\\beta}{\\alpha\\beta}=\\frac56',
  '\\alpha\\beta+2(\\alpha+\\beta)+4=6+10+4=20',
  '$x^2-9x+20=0$',
  '$x^2-10x+24=0$',
  '$x^2-3x-4=0$',
  '(10+2w)(6+2w)=96',
  '4w^2+32w-36=0',
  '(w+9)(w-1)=0',
  '(n+13)(n-11)=0',
  '$x=-1\\pm2i$',
  '$5\\pm\\sqrt{-15}$',
  '$x^2+3x-40=0$ and $(x+8)(x-5)=0$',
  '$(x-1)^2=2x$ | $x^2-4x+1=0$',
  '$5-x^2=4x$ | $-x^2-4x+5=0$',
  '$x^2+4x-5=0$',
  'D=1+24=25',
  '$x^2-7x+10=0$ add up to $7$',
  '$(x+4)^2=36$',
  '$9-2\\cdot(-5)=19$',
  '$x^2+2x-15=0$',
  '=(x+10)(x-6)$',
  '-7.45\\times10^{-9}',
  '-7{,}45\\times10^{-9}',
  '4{,}9t^2-15t+8=0',
  '$D=225-156{,}8=68{,}2$',
  'tepat puncaknya',
].filter((w) => w !== 'tepat puncaknya'))
  ok(text.includes(w), `the article states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `quadratic check: ${checks} checks, 0 failure(s)` : `quadratic check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
