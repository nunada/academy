/** Checks src/lib/ellipse.ts (the engine of the "Ellipse" article's widgets) and the numbers of the article against
 *  references that do not use it.
 *
 *   - the general equation Ax² + Cy² + Dx + Ey + F = 0: thousands of whole-number coefficient sets, the widget's presets
 *     among them, where SymPy shifts the equation to the center the engine found and must get A X² + C Y² − K exactly,
 *     and the kind (ellipse, circle, point, empty, hyperbola, parabola, none) is decided again by other means;
 *     toGeneral read back through general();
 *   - exact square roots: k²·r equals the number and r is square-free, by SymPy's factorization, and the TeX forms;
 *   - the parts: the sum of the focal distances is 2a at points all round, the focal radii, the directrix property
 *     PF = e·PD, the latus rectum as a chord through the focus, vertical ellipses;
 *   - the perimeter against mpmath's complete elliptic integral 4a·E(e²) at 30 digits, from circles to b/a = 10⁻⁹, and
 *     Ramanujan's two formulas and the two circle guesses against their own formulas in mpmath;
 *   - the reflection: equal angles with the normal, the outward unit normal at right angles to the curve, the path 2a;
 *     the tangent line;
 *   - Kepler's equation solved to the last bit (mpmath residual) for e up to 0.999, and the orbit points: on the
 *     ellipse with the Sun at a focus, between perihelion and aphelion, equal areas in equal times, the vis-viva speed
 *     against mpmath and r·v at the two ends equal (angular momentum);
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under them;
 *   - the numbers typed in the article, recomputed, in both languages.
 *
 *  Run: npm run check:ellipse   Needs Python with sympy and mpmath. Exit 1 on any failure. ELL_FAST=1 runs a smaller
 *  set, ELL_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.ELL_FAST === '1'
const LIB = process.env.ELL_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ell-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/ellipse.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'g.mjs'), logLevel: 'error' })
const G = await import(pathToFileURL(path.join(tmp, 'g.mjs')).href)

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
let seed = 0xe11
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const pick = (a) => a[Math.floor(rand() * a.length)]
const S = (x) => x.toString()
const fs_ = (f) => (f ? [S(f.n), S(f.d)] : null)
const close = (x, y, tol = 1e-12) => Math.abs(x - y) <= tol * Math.max(1, Math.abs(x), Math.abs(y))
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
const jobs = []

/* ------------------------------------------------------------------ the general equation */

{
  const src = fs.readFileSync(path.join(ROOT, 'src/components/article/EllipseWidgets.tsx'), 'utf8')
  const block = src.slice(src.indexOf('const PRESETS'), src.indexOf(']\n\n', src.indexOf('const PRESETS')))
  const presets = [...block.matchAll(/\[(-?\d+), (-?\d+), (-?\d+), (-?\d+), (-?\d+)\]/g)].map((m) => m.slice(1, 6).map(Number))
  ok(presets.length === 9, `the widget has 9 presets, found ${presets.length}`)
  const sets = [...presets]
  const N = FAST ? 600 : 3000
  for (let i = 0; i < N; i++) {
    const r = rand()
    const small = () => ri(-9, 9)
    if (r < 0.15) sets.push([rand() < 0.2 ? 0 : small(), rand() < 0.2 ? 0 : small(), small(), small(), small()])
    else if (r < 0.3) {
      // a point or nothing: F at K = 0 or just past it
      const A = ri(1, 20) * pick([1, -1])
      const C = ri(1, 20) * Math.sign(A)
      const h = ri(-9, 9)
      const k = ri(-9, 9)
      sets.push([A, C, -2 * A * h, -2 * C * k, A * h * h + C * k * k + pick([0, 0, 1, -1, 5])])
    } else if (r < 0.75) {
      // a real ellipse or circle from a center and squared half-widths, scaled
      const h = ri(-20, 20)
      const k = ri(-20, 20)
      const p = ri(1, 60)
      const q = rand() < 0.15 ? p : ri(1, 60)
      const s = pick([1, 1, -1, 2, 3])
      sets.push(G.toGeneral(h, k, p, q).map((x) => x * s))
    } else sets.push([ri(-999, 999), ri(-999, 999), ri(-999, 999), ri(-999, 999), ri(-999, 999)])
  }
  const items = sets.map((co) => {
    const g = G.general(...co.map((x) => G.fr(x)))
    return { co, kind: g.kind, h: fs_(g.h), k: fs_(g.k), K: fs_(g.K), rx2: fs_(g.rx2), ry2: fs_(g.ry2) }
  })
  jobs.push({ kind: 'general', items })
  const kinds = new Set(items.map((i) => i.kind))
  ok(['ellipse', 'circle', 'point', 'empty', 'hyperbola', 'parabola', 'none'].every((k) => kinds.has(k)), `every kind turns up: ${[...kinds]}`)
  const pk = presets.map((co) => G.general(...co.map((x) => G.fr(x))).kind).join(',')
  ok(pk === 'ellipse,ellipse,ellipse,ellipse,ellipse,circle,point,empty,hyperbola', `the presets cover the kinds: ${pk}`)

  // toGeneral read back
  let badRound = 0
  for (let i = 0; i < (FAST ? 200 : 1000); i++) {
    const h = ri(-30, 30)
    const k = ri(-30, 30)
    const p = ri(1, 400)
    const q = ri(1, 400)
    const g = G.general(...G.toGeneral(h, k, p, q).map((x) => G.fr(x)))
    const fine = g.h && g.h.n === BigInt(h) && g.h.d === 1n && g.k.n === BigInt(k) && g.k.d === 1n && g.rx2.n === BigInt(p) && g.rx2.d === 1n && g.ry2.n === BigInt(q) && g.ry2.d === 1n && g.kind === (p === q ? 'circle' : 'ellipse')
    if (!fine && badRound++ < 3) console.log(`toGeneral(${h}, ${k}, ${p}, ${q}) read back as ${JSON.stringify({ ...g, h: fs_(g.h), k: fs_(g.k), K: fs_(g.K), rx2: fs_(g.rx2), ry2: fs_(g.ry2) })}`)
  }
  ok(badRound === 0, `toGeneral read back through general (${badRound} wrong)`)
  const ex = G.general(G.fr(4), G.fr(9), G.fr(-16), G.fr(54), G.fr(61))
  ok(ex.kind === 'ellipse' && ex.h.n === 2n && ex.k.n === -3n && ex.K.n === 36n && ex.rx2.n === 9n && ex.ry2.n === 4n, 'the worked example: center (2, -3), K = 36, 9 and 4')
  // fractions in, as the engine allows
  const fg = G.general(G.fr(1, 2), G.fr(1, 3), G.fr(1), G.fr(0), G.fr(-1))
  ok(fg.kind === 'ellipse' && fg.h.n === -1n && fg.K.n === 3n && fg.K.d === 2n && fg.rx2.n === 3n && fg.ry2.n === 9n && fg.ry2.d === 2n, `fractional coefficients: ${JSON.stringify({ h: fs_(fg.h), K: fs_(fg.K), rx2: fs_(fg.rx2), ry2: fs_(fg.ry2) })}`)
}

/* ------------------------------------------------------------------ exact square roots */

{
  const items = []
  for (let i = 0; i < (FAST ? 300 : 1500); i++) {
    const n = BigInt(rand() < 0.5 ? ri(0, 2000) : ri(1, 30) ** 2 * ri(1, 50))
    const d = BigInt(rand() < 0.5 ? ri(1, 50) : ri(1, 12) ** 2)
    const a = G.fr(n, d)
    const s = G.sqrtFr(a)
    items.push({ a: fs_(a), k: fs_(s.k), r: S(s.r) })
    ok(close(G.surdNum(s), Math.sqrt(Number(n) / Number(d)), 1e-14), `surdNum of √(${n}/${d}) = ${G.surdNum(s)}`)
  }
  jobs.push({ kind: 'surd', items })
  let threw = false
  try {
    G.sqrtFr(G.fr(-1))
  } catch {
    threw = true
  }
  ok(threw, 'the root of a negative number is refused')
  for (const [n, d, tex] of [[9, 4, '\\frac{3}{2}'], [5, 1, '\\sqrt{5}'], [12, 1, '2\\sqrt{3}'], [3, 2, '\\frac{\\sqrt{6}}{2}'], [9, 8, '\\frac{3\\sqrt{2}}{4}'], [1, 2, '\\frac{\\sqrt{2}}{2}'], [0, 1, '0'], [36, 1, '6'], [5, 4, '\\frac{\\sqrt{5}}{2}']]) {
    const t = G.surdTex(G.sqrtFr(G.fr(n, d)))
    ok(t === tex, `surdTex √(${n}/${d}) = ${t}, want ${tex}`)
  }
  // the fraction arithmetic on its own, with denominators on both sides
  let badFr = 0
  for (let i = 0; i < 400; i++) {
    const a = [BigInt(ri(-50, 50)), BigInt(ri(1, 30))]
    const b = [BigInt(ri(-50, 50)), BigInt(ri(1, 30))]
    const A = G.fr(...a)
    const B = G.fr(...b)
    const same = (f, n, d) => f.n * d === n * f.d && f.d > 0n && (f.n === 0n ? f.d === 1n : true)
    if (!same(G.add(A, B), a[0] * b[1] + b[0] * a[1], a[1] * b[1])) badFr++
    if (!same(G.sub(A, B), a[0] * b[1] - b[0] * a[1], a[1] * b[1])) badFr++
    if (!same(G.mul(A, B), a[0] * b[0], a[1] * b[1])) badFr++
    if (b[0] !== 0n && !same(G.div(A, B), a[0] * b[1], a[1] * b[0])) badFr++
  }
  ok(badFr === 0, `fraction arithmetic (${badFr} wrong)`)
  let divThrew = false
  try {
    G.div(G.fr(1), G.fr(0))
  } catch {
    divThrew = true
  }
  ok(divThrew, 'dividing by zero is refused')
  ok(G.frTex(G.fr(-1, 2)) === '-\\frac{1}{2}' && G.frTex(G.fr(6, 3)) === '2' && G.frTex(G.fr(3, -4)) === '-\\frac{3}{4}', 'frTex')
}

/* ------------------------------------------------------------------ the parts */

{
  let badParts = 0
  const fail = (m) => {
    if (badParts++ < 4) console.log(m)
  }
  for (let i = 0; i < (FAST ? 300 : 1500); i++) {
    const el = { h: ri(-50, 50) / 4, k: ri(-50, 50) / 4, rx: 0.1 + rand() * 20, ry: 0.1 + rand() * 20 }
    if (i % 17 === 0) el.ry = el.rx
    const P = G.parts(el)
    const horiz = el.rx >= el.ry
    const a = Math.max(el.rx, el.ry)
    const b = Math.min(el.rx, el.ry)
    const tag = JSON.stringify(el)
    if (P.horizontal !== horiz || P.a !== a || P.b !== b) fail(`${tag}: axes ${P.a}, ${P.b}, horizontal ${P.horizontal}`)
    // the foci are on the major axis, symmetric about the center
    const [F1, F2] = P.foci
    if (!close((F1[0] + F2[0]) / 2, el.h) || !close((F1[1] + F2[1]) / 2, el.k) || (horiz ? F1[1] !== el.k : F1[0] !== el.h)) fail(`${tag}: foci ${JSON.stringify(P.foci)}`)
    // points all round: the sum of the focal distances is 2a
    for (let j = 0; j < 12; j++) {
      const t = rand() * 2 * Math.PI
      const X = [el.h + el.rx * Math.cos(t), el.k + el.ry * Math.sin(t)]
      if (!close(dist(X, F1) + dist(X, F2), 2 * a, 1e-11)) fail(`${tag}: PF1 + PF2 = ${dist(X, F1) + dist(X, F2)} at t = ${t}, 2a = ${2 * a}`)
      // the directrix on the side of F2: PF2 = e·PD
      if (P.c > 1e-6 * a) {
        const along = horiz ? X[0] - el.h : X[1] - el.k
        const pd = P.directrix - along
        if (!close(dist(X, F2), P.e * pd, 1e-9)) fail(`${tag}: PF = ${dist(X, F2)}, e·PD = ${P.e * pd}`)
      }
    }
    // vertices and co-vertices on the curve, at a and b from the center
    for (const V of P.vertices) if (!close(dist(V, [el.h, el.k]), a) || !close(((V[0] - el.h) / el.rx) ** 2 + ((V[1] - el.k) / el.ry) ** 2, 1)) fail(`${tag}: vertex ${V}`)
    for (const V of P.coVertices) if (!close(dist(V, [el.h, el.k]), b) || !close(((V[0] - el.h) / el.rx) ** 2 + ((V[1] - el.k) / el.ry) ** 2, 1)) fail(`${tag}: co-vertex ${V}`)
    // the latus rectum: the chord through F2 across the major axis
    const half = horiz ? el.ry * Math.sqrt(Math.max(0, 1 - ((F2[0] - el.h) / el.rx) ** 2)) : el.rx * Math.sqrt(Math.max(0, 1 - ((F2[1] - el.k) / el.ry) ** 2))
    if (!close(P.latus, 2 * half, 1e-9)) fail(`${tag}: latus rectum ${P.latus}, chord ${2 * half}`)
    if (!close(P.area, Math.PI * el.rx * el.ry) || !close(P.e, P.c / a) || !close(P.c * P.c + b * b, a * a, 1e-12)) fail(`${tag}: area, e or c`)
    if (el.rx === el.ry && (P.c !== 0 || P.directrix !== Infinity || P.e !== 0)) fail(`${tag}: a circle has c = 0, e = 0 and no directrix`)
    // focal radii a ± ex at the origin-centered copy
    const t = rand() * 2 * Math.PI
    const [x, y] = G.pointAt(a, b, t)
    const [r1, r2] = G.focalRadii(a, b, x)
    if (!close(r1, Math.hypot(x + P.c, y), 1e-11) || !close(r2, Math.hypot(x - P.c, y), 1e-11)) fail(`${tag}: focal radii ${r1}, ${r2}`)
  }
  ok(badParts === 0, `parts of the ellipse (${badParts} wrong)`)
  const p53 = G.parts({ h: 0, k: 0, rx: 5, ry: 3 })
  ok(p53.c === 4 && p53.e === 0.8 && p53.directrix === 6.25 && close(p53.latus, 3.6) && JSON.stringify(p53.foci) === '[[-4,0],[4,0]]', 'x²/25 + y²/9 = 1: c = 4, e = 0.8, directrix 6.25, latus rectum 3.6')
  const p35 = G.parts({ h: 0, k: 0, rx: 3, ry: 5 })
  ok(!p35.horizontal && JSON.stringify(p35.foci) === '[[0,-4],[0,4]]' && JSON.stringify(p35.vertices) === '[[0,-5],[0,5]]', 'x²/9 + y²/25 = 1 stands up, foci (0, ±4)')
}

/* ------------------------------------------------------------------ area and perimeter */

{
  const items = []
  const add = (a, b) => items.push({ a, b, P: G.perimeter(a, b), r1: G.ramanujan1(a, b), r2: G.ramanujan2(a, b), m: G.meanCircle(a, b), q: G.rmsCircle(a, b) })
  for (let i = 0; i < (FAST ? 200 : 1000); i++) {
    const a = 0.01 + rand() * 100
    const ratio = pick([rand(), rand(), 1 - rand() * 1e-3, 10 ** -(rand() * 9), 1])
    rand() < 0.5 ? add(a, a * ratio) : add(a * ratio, a)
  }
  for (const [a, b] of [[5, 3], [3, 5], [10, 1], [1, 1], [1, 1e-9], [1e6, 1], [7, 7], [2, 1], [0.5, 0.25]]) add(a, b)
  jobs.push({ kind: 'perimeter', items })
  ok(G.perimeter(3, 0) === 12 && G.perimeter(0, 3) === 12, 'a flat ellipse has perimeter 4a')
  ok(close(G.perimeter(2, 2), 4 * Math.PI, 1e-15), 'a circle has perimeter 2πr')
  ok(close(G.agm(1, Math.SQRT1_2), 0.8472130847939790866, 1e-15), "Gauss's constant: AGM(1, 1/√2)")
}

/* ------------------------------------------------------------------ reflection and the tangent */

{
  let badRef = 0
  for (let i = 0; i < (FAST ? 400 : 2000); i++) {
    const a = 0.5 + rand() * 20
    const b = a * pick([rand(), 1 - rand() * 0.01, 0.05 + rand() * 0.1, 1])
    const t = rand() * 2 * Math.PI
    const R = G.reflectAt(a, b, t)
    const c = Math.sqrt(a * a - b * b)
    const tang = [-a * Math.sin(t), b * Math.cos(t)]
    const fine =
      close(R.P[0], a * Math.cos(t)) && close(R.P[1], b * Math.sin(t)) &&
      Math.abs(Math.hypot(...R.normal) - 1) < 1e-12 &&
      Math.abs(R.normal[0] * tang[0] + R.normal[1] * tang[1]) < 1e-9 * Math.hypot(...tang) &&
      R.normal[0] * R.P[0] + R.normal[1] * R.P[1] > 0 &&
      Math.abs(R.angle1 - R.angle2) < 1e-7 &&
      // the angle to F2, measured here from the inward normal
      (() => {
        const w = [c - R.P[0], -R.P[1]]
        const lw = Math.hypot(...w)
        if (lw < 1e-9) return true
        const cos = -(w[0] * R.normal[0] + w[1] * R.normal[1]) / lw
        return Math.abs(Math.cos(R.angle2) - cos) < 1e-9
      })() &&
      R.angle1 >= 0 && R.angle1 < Math.PI / 2 + 1e-12 &&
      close(R.path, 2 * a, 1e-11) &&
      // the reflected ray from F1, mirrored in the normal, points to F2
      (() => {
        const u = [R.P[0] + c, R.P[1]]
        const lu = Math.hypot(...u)
        const d = [u[0] / lu, u[1] / lu]
        const dn = d[0] * R.normal[0] + d[1] * R.normal[1]
        const out = [d[0] - 2 * dn * R.normal[0], d[1] - 2 * dn * R.normal[1]]
        const w = [c - R.P[0], -R.P[1]]
        const lw = Math.hypot(...w)
        return lw < 1e-9 || Math.abs(out[0] * w[1] - out[1] * w[0]) / lw < 1e-7 && out[0] * w[0] + out[1] * w[1] > 0
      })()
    if (!fine && badRef++ < 3) console.log(`reflectAt(${a}, ${b}, ${t}) = ${JSON.stringify(R)}`)
  }
  ok(badRef === 0, `reflection (${badRef} wrong)`)
  const [p, q, r] = G.tangentAt(5, 3, 3, 2.4)
  ok(close(p, 3 / 25) && close(q, 4 / 15) && r === 1, 'the tangent at (3, 2.4) on x²/25 + y²/9 = 1 is 3x/25 + 4y/15 = 1')
  // the tangent line meets the ellipse only at the point
  let badTan = 0
  for (let i = 0; i < 300; i++) {
    const a = 1 + rand() * 9
    const b = 1 + rand() * 9
    const t = rand() * 2 * Math.PI
    const [x0, y0] = G.pointAt(a, b, t)
    const [A, B, C] = G.tangentAt(a, b, x0, y0)
    if (!close(A * x0 + B * y0, C)) badTan++
    // a point a little along the line is outside
    const d = [-B, A]
    const X = [x0 + 0.01 * d[0], y0 + 0.01 * d[1]]
    if ((X[0] / a) ** 2 + (X[1] / b) ** 2 <= 1) badTan++
  }
  ok(badTan === 0, `tangent lines (${badTan} wrong)`)
}

/* ------------------------------------------------------------------ Kepler */

{
  const items = []
  for (let i = 0; i < (FAST ? 400 : 2000); i++) {
    const e = pick([rand(), rand() * 0.1, 0.9 + rand() * 0.099, 0.967, 0, 0.999])
    const M = (rand() - 0.3) * 30
    items.push({ M, e, E: G.keplerE(M, e) })
  }
  for (const M of [0, Math.PI, 2 * Math.PI, -Math.PI, 1e-9, 2 * Math.PI - 1e-9]) for (const e of [0, 0.5, 0.967, 0.999]) items.push({ M, e, E: G.keplerE(M, e) })
  jobs.push({ kind: 'kepler', items })

  let badOrbit = 0
  const fail = (m) => {
    if (badOrbit++ < 4) console.log(m)
  }
  const speeds = []
  for (const body of [...G.BODIES, { key: 'x', a: 3, e: 0.5 }, { key: 'y', a: 2, e: 0 }, { key: 'z', a: 1, e: 0.99 }]) {
    const { a, e } = body
    const b = a * Math.sqrt(1 - e * e)
    const c = a * e
    const n = FAST ? 200 : 1000
    let area = 0
    let prev = G.orbitAt(a, e, 0)
    for (let i = 1; i <= n; i++) {
      const f = i / n
      const O = G.orbitAt(a, e, f)
      // on the ellipse centered at (-c, 0), the Sun at the origin
      if (!close(((O.x + c) / a) ** 2 + (O.y / b) ** 2, 1, 1e-11)) fail(`${body.key} at ${f}: (${O.x}, ${O.y}) is off the ellipse`)
      if (!close(O.r, Math.hypot(O.x, O.y), 1e-11) || O.r < a * (1 - e) * (1 - 1e-12) || O.r > a * (1 + e) * (1 + 1e-12)) fail(`${body.key} at ${f}: r = ${O.r}`)
      if (!close(O.v, G.V_EARTH * Math.sqrt(2 / O.r - 1 / a), 1e-12)) fail(`${body.key} at ${f}: v = ${O.v}`)
    }
    // the second law: the area swept from the Sun, in thin triangles, grows evenly with time
    const fine = 40000
    for (let i = 1; i <= fine / 2; i++) {
      const O = G.orbitAt(a, e, i / fine)
      area += (prev.x * O.y - prev.y * O.x) / 2
      prev = O
      if (i === fine / 8 || i === fine / 4 || i === (3 * fine) / 8 || i === fine / 2) {
        const want = (i / fine) * Math.PI * a * b
        if (!close(area, want, 1e-5)) fail(`${body.key}: area swept by ${i / fine} of a period is ${area}, want ${want}`)
      }
    }
    const p0 = G.orbitAt(a, e, 0)
    const p1 = G.orbitAt(a, e, 0.5)
    if (!close(p0.x, a * (1 - e)) || Math.abs(p0.y) > 1e-12 || !close(p1.x, -a * (1 + e), 1e-12)) fail(`${body.key}: perihelion ${p0.x}, aphelion ${p1.x}`)
    if (!close(p0.r * p0.v, p1.r * p1.v, 1e-12)) fail(`${body.key}: r·v at perihelion ${p0.r * p0.v}, at aphelion ${p1.r * p1.v}`)
    // the second law: equal steps of time, so later dots are closer in angle where the body is far away
    const q = G.orbitAt(a, e, 0.25)
    if (!(q.x < (e > 0 ? 0 : 1e-9)) && e > 0.01) fail(`${body.key}: a quarter period after perihelion it should be past the minor axis seen from the Sun`)
    speeds.push({ a, e, r: [p0.r, p1.r], v: [p0.v, p1.v] })
    if (!close(G.period(a), a ** 1.5) || !close(G.perihelion(a, e), a * (1 - e)) || !close(G.aphelion(a, e), a * (1 + e))) fail(`${body.key}: period or extremes`)
  }
  ok(badOrbit === 0, `orbits (${badOrbit} wrong)`)
  jobs.push({ kind: 'visviva', items: speeds })
  const earth = G.BODIES.find((b) => b.key === 'earth')
  const halley = G.BODIES.find((b) => b.key === 'halley')
  ok(earth.a === 1 && earth.e === 0.0167 && halley.a === 17.8 && halley.e === 0.967, 'Earth and Halley in the widget')
  ok(G.BODIES.map((b) => b.key).join() === 'earth,mercury,mars,jupiter,pluto,halley', 'the six bodies of the widget')
  ok(G.AU_MKM === 149.6 && G.V_EARTH === 29.78, 'AU = 149.6 million km and 29.78 km/s')
}

/* ------------------------------------------------------------------ the numbers the article states */

const body = (k) => G.BODIES.find((b) => b.key === k)
const pct = (x, want) => ((x - want) / want) * 100
const P53 = G.perimeter(5, 3)
const claims = [
  ['b/a at e = 0.0167', Math.sqrt(1 - 0.0167 ** 2), 0.99986, 5],
  ['b/a at e = 0.5', Math.sqrt(0.75), 0.866, 3],
  ['b/a at e = 0.9', Math.sqrt(1 - 0.81), 0.436, 3],
  ['b/a at e = 0.967', Math.sqrt(1 - 0.967 ** 2), 0.255, 3],
  ['b/a at e = 0.99', Math.sqrt(1 - 0.99 ** 2), 0.141, 3],
  ['87% as wide', 100 * Math.sqrt(0.75), 87, 0],
  ['√5', Math.sqrt(5), 2.236, 3],
  ['15π', 15 * Math.PI, 47.12, 2],
  ['perimeter 5, 3', P53, 25.527, 5],
  ['π(a+b)', G.meanCircle(5, 3), 25.1327, 4],
  ['rms circle', G.rmsCircle(5, 3), 25.9062, 4],
  ['Ramanujan I', G.ramanujan1(5, 3), 25.52699, 5],
  ['Ramanujan II', G.ramanujan2(5, 3), 25.526999, 6],
  ['error π(a+b) %', pct(G.meanCircle(5, 3), P53), -1.5, 1],
  ['error rms %', pct(G.rmsCircle(5, 3), P53), 1.5, 1],
  ['error Ramanujan I %', pct(G.ramanujan1(5, 3), P53), -0.00005, 5],
  ['error Ramanujan II, 10^-9 %', pct(G.ramanujan2(5, 3), P53) * 1e9, -2.4, 1],
  ['perimeter 10, 1', G.perimeter(10, 1), 40.64, 2],
  ['π·11', G.meanCircle(10, 1), 34.56, 2],
  ['Earth c, million km', 149.6 * 0.0167, 2.5, 1],
  ['Earth nearest', 149.6 * (1 - 0.0167), 147.1, 1],
  ['Earth farthest', 149.6 * (1 + 0.0167), 152.1, 1],
  ['Earth fastest', G.orbitAt(1, 0.0167, 0).v, 30.3, 1],
  ['Earth slowest', G.orbitAt(1, 0.0167, 0.5).v, 29.3, 1],
  ['t = 60°: x', 5 * Math.cos(Math.PI / 3), 2.5, 1],
  ['t = 60°: y', 3 * Math.sin(Math.PI / 3), 2.598, 3],
  ['t = 60°: angle', (Math.atan2(3 * Math.sin(Math.PI / 3), 2.5) * 180) / Math.PI, 46, 0],
  ['Mars nearest', 1.524 * (1 - 0.0934), 1.38, 2],
  ['Mars nearest, million km', 1.524 * (1 - 0.0934) * 149.6, 207, 0],
  ['table area', 0.6 * Math.PI, 1.88, 2],
  ['Kepler e of Mars', 0.0934, 0.093, 3],
  ['√(42.25 − 36)', Math.sqrt(42.25 - 36), 2.5, 9],
  ['exact 10, 1', G.perimeter(10, 1), 40.6, 1],
]
const table = [
  ['mercury', 0.307, 0.467, 0.241, 3, 3],
  ['earth', 0.983, 1.017, 1.0, 3, 3],
  ['mars', 1.382, 1.666, 1.88, 3, 2],
  ['jupiter', 4.951, 5.455, 11.87, 3, 2],
  ['pluto', 29.66, 49.3, 248, 2, 0],
  ['halley', 0.587, 35.0, 75, 3, 0],
]
for (const [k, near, far, T, places, tp] of table) {
  const { a, e } = body(k)
  claims.push([`${k} nearest`, G.perihelion(a, e), near, places], [`${k} farthest`, G.aphelion(a, e), far, k === 'halley' ? 1 : places], [`${k} period`, G.period(a), T, tp])
}
jobs.push({ kind: 'claims', items: claims })

/* ------------------------------------------------------------------ Python */

const py = String.raw`
import json, sys
from fractions import Fraction as F
import sympy as sp
import mpmath as mp

jobs = json.load(open(sys.argv[1]))
out = []
X, Y = sp.symbols('X Y')

def fr(p):
    return None if p is None else F(int(p[0]), int(p[1]))

def rel(a, b):
    return abs(a - b) / max(1, abs(a), abs(b))

for job in jobs:
    msgs = []
    kind = job['kind']
    if kind == 'general':
        for it in job['items']:
            A, C, D, E, Fc = [sp.Integer(v) for v in it['co']]
            tag = f"general{tuple(it['co'])} = {it['kind']}"
            if A == 0 and C == 0: want = 'none'
            elif A == 0 or C == 0: want = 'parabola'
            elif A * C < 0: want = 'hyperbola'
            else: want = None
            if want is not None:
                if it['kind'] != want:
                    msgs.append(f'{tag}, want {want}')
                continue
            h, k, K = fr(it['h']), fr(it['k']), fr(it['K'])
            if h is None or k is None or K is None:
                msgs.append(f'{tag} without a center')
                continue
            h, k, K = sp.Rational(h.numerator, h.denominator), sp.Rational(k.numerator, k.denominator), sp.Rational(K.numerator, K.denominator)
            shifted = sp.expand(A * (X + h) ** 2 + C * (Y + k) ** 2 + D * (X + h) + E * (Y + k) + Fc)
            if sp.expand(shifted - (A * X ** 2 + C * Y ** 2 - K)) != 0:
                msgs.append(f'{tag}: center ({h}, {k}) and K = {K} do not complete the square, the shift gives {shifted}')
                continue
            # the real points of A X^2 + C Y^2 = K with A, C of one sign
            if K == 0: want = 'point'
            elif (K > 0) != (A > 0): want = 'empty'
            elif A == C: want = 'circle'
            else: want = 'ellipse'
            if it['kind'] != want:
                msgs.append(f'{tag}, want {want}')
            if want in ('ellipse', 'circle'):
                if fr(it['rx2']) != F(int(K.p), int(K.q)) / int(A) or fr(it['ry2']) != F(int(K.p), int(K.q)) / int(C):
                    msgs.append(f"{tag}: half-widths squared {it['rx2']}, {it['ry2']}")
                # a point of the curve: the vertex along x satisfies the original equation
                rx = sp.sqrt(sp.Rational(K) / A)
                if sp.simplify(A * (h + rx) ** 2 + C * k ** 2 + D * (h + rx) + E * k + Fc) != 0:
                    msgs.append(f'{tag}: (h + rx, k) is not on the curve')
    elif kind == 'surd':
        for it in job['items']:
            a, k, r = fr(it['a']), fr(it['k']), int(it['r'])
            if k < 0 or r < 1 or k * k * r != a:
                msgs.append(f"sqrtFr({a}) = ({k})·√{r}, squared {k * k * r}")
            elif any(e > 1 for e in sp.factorint(r).values()):
                msgs.append(f'sqrtFr({a}) = ({k})·√{r}, and {r} is not square-free')
            elif a == 0 and r != 1:
                msgs.append(f'sqrtFr(0) leaves √{r}')
    elif kind == 'perimeter':
        mp.mp.dps = 30
        for it in job['items']:
            a, b = mp.mpf(it['a']), mp.mpf(it['b'])
            A, B = max(a, b), min(a, b)
            P = 4 * A * mp.ellipe(1 - (B / A) ** 2)
            if rel(P, it['P']) > 3e-14:
                msgs.append(f"perimeter({it['a']}, {it['b']}) = {it['P']}, mpmath {mp.nstr(P, 20)}, off by {mp.nstr(rel(P, it['P']), 3)}")
            r1 = mp.pi * (3 * (a + b) - mp.sqrt((3 * a + b) * (a + 3 * b)))
            hh = ((a - b) / (a + b)) ** 2
            r2 = mp.pi * (a + b) * (1 + 3 * hh / (10 + mp.sqrt(4 - 3 * hh)))
            m = mp.pi * (a + b)
            q = 2 * mp.pi * mp.sqrt((a * a + b * b) / 2)
            for name, want, got in (('ramanujan1', r1, it['r1']), ('ramanujan2', r2, it['r2']), ('meanCircle', m, it['m']), ('rmsCircle', q, it['q'])):
                if rel(want, got) > 1e-13:
                    msgs.append(f"{name}({it['a']}, {it['b']}) = {got}, mpmath {mp.nstr(want, 17)}")
            # Ramanujan II is never above the truth, and even for a segment (4a against 14πa/11) it is within 4.2e-4
            if r2 > P * (1 + mp.mpf('1e-15')) or (P - r2) / P > mp.mpf('4.2e-4'):
                msgs.append(f"ramanujan2({it['a']}, {it['b']}) = {r2}, true {P}")
    elif kind == 'kepler':
        mp.mp.dps = 40
        for it in job['items']:
            M, e, E = mp.mpf(it['M']), mp.mpf(it['e']), mp.mpf(it['E'])
            res = E - e * mp.sin(E) - M
            if abs(res) > 4e-15 * max(1, abs(M)):
                msgs.append(f"keplerE({it['M']}, {it['e']}) = {it['E']}, residual {mp.nstr(res, 3)}")
    elif kind == 'visviva':
        mp.mp.dps = 30
        for it in job['items']:
            a, e = mp.mpf(it['a']), mp.mpf(it['e'])
            for r, v in zip(it['r'], it['v']):
                want = mp.mpf('29.78') * mp.sqrt(2 / mp.mpf(r) - 1 / a)
                if rel(want, v) > 1e-13:
                    msgs.append(f"speed at r = {r} on a = {it['a']}: {v}, mpmath {want}")
            if rel(mp.mpf(it['r'][0]), a * (1 - e)) > 1e-13 or rel(mp.mpf(it['r'][1]), a * (1 + e)) > 1e-13:
                msgs.append(f"ends of the orbit a = {it['a']}, e = {it['e']}: {it['r']}")
    elif kind == 'claims':
        for name, v, want, places in job['items']:
            if abs(v - want) > 0.5 * 10 ** -places + 1e-12:
                msgs.append(f'the article says {name} is {want}, it is {v}')
    out.append(msgs)
json.dump(out, open(sys.argv[2], 'w'))
`

const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-1500)}`)) {
  console.log(`ellipse check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  for (const m of res[i].slice(0, 6)) ok(false, m)
  ok(res[i].length === 0, `${job.kind} job: ${res[i].length} wrong`)
})

/* ------------------------------------------------------------------ the article: samples run, facts stated */

const textFile = path.join(ROOT, 'src/content/articles/ellipse.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8').replace(/\r\n/g, '\n') : ''
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i)
  return i < 0 || j < 0 ? '' : text.slice(i, j)
}
const runSample = (lang, code, want) => {
  const f = path.join(tmp, lang === 'py' ? 'sample.py' : 'sample.mjs')
  fs.writeFileSync(f, code)
  const r = spawnSync(lang === 'py' ? 'python' : 'node', [f], { encoding: 'utf8' })
  const got = r.stdout.trim().split(/\r?\n/)
  ok(code && want.length > 0 && r.status === 0 && JSON.stringify(got) === JSON.stringify(want), `the ${lang} sample prints ${JSON.stringify(got)}, its comments say ${JSON.stringify(want)} ${r.stderr ?? ''}`)
}
runSample('py', sample("import math\n\n# the exact perimeter by Gauss's", '\n# 25.526999'), sample('# 25.526999', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean))
runSample('js', sample("// the exact perimeter by Gauss's", '\n// 25.526998863'), sample('// 25.526998863', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean))

for (const w of [
  // English
  '$c=\\sqrt{25-9}=4$, the vertices are $(\\pm5,0)$ and the foci $(\\pm4,0)$',
  'with foci $(0,\\pm4)$',
  '$4(x^2-4x)+9(y^2+6y)=-61$',
  '$-61+16+81=36$: $4(x-2)^2+9(y+3)^2=36$',
  '$\\frac{(x-2)^2}{9}+\\frac{(y+3)^2}{4}=1$',
  '$c=\\sqrt{9-4}=\\sqrt5\\approx2.236$. The vertices are $(-1,-3)$ and $(5,-3)$, and the foci $(2\\pm\\sqrt5,\\,-3)$',
  '| $0.0167$ | $0.99986$ |',
  '| $0.5$ | $0.866$ |',
  '| $0.9$ | $0.436$ |',
  '| $0.967$ | $0.255$ |',
  '| $0.99$ | $0.141$ |',
  'still $87\\%$ as wide',
  'the right directrix is $x=6.25$; the vertex $(5,0)$ is $1$ from the focus $(4,0)$ and $1.25$ from the line, and $\\frac{1}{1.25}=0.8$',
  '$\\frac{18}{5}=3.6$',
  '$15\\pi\\approx47.12$',
  'the true perimeter is $25.52700$',
  '| $\\pi(a+b)$ | $25.1327$ | $-1.5\\%$ |',
  '| $25.9062$ | $+1.5\\%$ |',
  '| $25.52699$ | $-0.00005\\%$ |',
  '| $25.526999$ | $-2.4\\cdot10^{-9}\\%$ |',
  'the perimeter is $40.64$ while $\\pi(a+b)$ gives $34.56$',
  'At $(3,2.4)$ on $\\frac{x^2}{25}+\\frac{y^2}{9}=1$ it is $\\frac{3x}{25}+\\frac{4y}{15}=1$',
  '(AU, $149.6$ million km)',
  '$c=ae\\approx2.5$ million km',
  '$147.1$ million km, in early January and farthest, $152.1$ million km',
  'about $30.3$ and $29.3$ km/s',
  '| Mercury | $0.387$ | $0.2056$ | $0.307$ | $0.467$ | $0.241$ |',
  '| Earth | $1.000$ | $0.0167$ | $0.983$ | $1.017$ | $1.000$ |',
  '| Mars | $1.524$ | $0.0934$ | $1.382$ | $1.666$ | $1.88$ |',
  '| Jupiter | $5.203$ | $0.0484$ | $4.951$ | $5.455$ | $11.87$ |',
  '| Pluto | $39.48$ | $0.2488$ | $29.66$ | $49.30$ | $248$ |',
  "| Halley's comet | $17.8$ | $0.967$ | $0.587$ | $35.0$ | $75$ |",
  'the point is $(2.5,\\,2.598)$, at an angle of about $46^\\circ$',
  'with $e\\approx0.093$',
  "it is $1.5\\%$ short already for $a=5$, $b=3$",
  '$2.5$ million km from the center',
  // Indonesian
  '$c=\\sqrt{9-4}=\\sqrt5\\approx2{,}236$',
  '| $0{,}0167$ | $0{,}99986$ |',
  '| $0{,}5$ | $0{,}866$ |',
  '| $0{,}9$ | $0{,}436$ |',
  '| $0{,}967$ | $0{,}255$ |',
  '| $0{,}99$ | $0{,}141$ |',
  'masih $87\\%$ dari panjangnya',
  'direktris kanannya $x=6{,}25$; titik puncak $(5,0)$ berjarak $1$ dari titik api $(4,0)$ dan $1{,}25$ dari garis itu, dan $\\frac{1}{1{,}25}=0{,}8$',
  '$\\frac{18}{5}=3{,}6$',
  '$15\\pi\\approx47{,}12$',
  'keliling sebenarnya $25{,}52700$',
  '| $\\pi(a+b)$ | $25{,}1327$ | $-1{,}5\\%$ |',
  '| $25{,}9062$ | $+1{,}5\\%$ |',
  '| $25{,}52699$ | $-0{,}00005\\%$ |',
  '| $25{,}526999$ | $-2{,}4\\cdot10^{-9}\\%$ |',
  'kelilingnya $40{,}64$, sedangkan $\\pi(a+b)$ memberi $34{,}56$',
  'Di $(3,\\ 2{,}4)$ pada',
  '(SA, $149{,}6$ juta km)',
  '$c=ae\\approx2{,}5$ juta km',
  '$147{,}1$ juta km, pada awal Januari dan paling jauh, $152{,}1$ juta km',
  'sekitar $30{,}3$ dan $29{,}3$ km/s',
  '| Merkurius | $0{,}387$ | $0{,}2056$ | $0{,}307$ | $0{,}467$ | $0{,}241$ |',
  '| Bumi | $1{,}000$ | $0{,}0167$ | $0{,}983$ | $1{,}017$ | $1{,}000$ |',
  '| Mars | $1{,}524$ | $0{,}0934$ | $1{,}382$ | $1{,}666$ | $1{,}88$ |',
  '| Jupiter | $5{,}203$ | $0{,}0484$ | $4{,}951$ | $5{,}455$ | $11{,}87$ |',
  '| Pluto | $39{,}48$ | $0{,}2488$ | $29{,}66$ | $49{,}30$ | $248$ |',
  '| Komet Halley | $17{,}8$ | $0{,}967$ | $0{,}587$ | $35{,}0$ | $75$ |',
  'titiknya $(2{,}5,\\ 2{,}598)$, pada sudut sekitar $46^\\circ$',
  'dengan $e\\approx0{,}093$',
  'selisihnya sudah $1{,}5\\%$ untuk $a=5$, $b=3$',
  '$2{,}5$ juta km dari pusat',
  // practice
  'answer: [true, false, false, true, false, true]',
  "blanks: [{ label: 'c =', answer: 3 }]",
  "blanks: [{ label: 'e =', answer: 0.8, tol: 0.01 }]",
  "{ label: 'h =', answer: 3 },\n              { label: 'k =', answer: -1 },",
  "answer: 0.6 * Math.PI, tol: 0.01",
  "answer: 5 }]",
  "blanks: [{ label: 'T =', answer: 8 }]",
  'answer: 1.524 * (1 - 0.0934), tol: 0.01',
  '$1.524\\cdot0.9066\\approx1.38$ AU, about $207$ million km',
  '$1{,}524\\cdot0{,}9066\\approx1{,}38$ SA, sekitar $207$ juta km',
  '$\\pi\\cdot1\\cdot0.6\\approx1.88$ square meters',
  '$\\pi\\cdot1\\cdot0{,}6\\approx1{,}88$ meter persegi',
  '$b=\\sqrt{42.25-36}=\\sqrt{6.25}=2.5$, so the bed is $2b=5$ m wide',
  '$b=\\sqrt{42{,}25-36}=\\sqrt{6{,}25}=2{,}5$, sehingga petaknya selebar $2b=5$ m',
  'The exact value is $40.64$',
  'Nilai tepatnya $40{,}64$',
  'answer: 1,\n',
]) ok(text.includes(w), `the article states ${w}`)

// the practice answers, worked out again
ok(Math.sqrt(25 - 16) === 3 && Math.sqrt(100 - 36) / 10 === 0.8 && Math.sqrt(4 ** 3) === 8 && 2 * Math.sqrt(6.5 ** 2 - 36) === 5, 'practice: c = 3, e = 0.8, T = 8, width 5')
{
  const g = G.general(G.fr(1), G.fr(4), G.fr(-6), G.fr(8), G.fr(9))
  ok(g.h.n === 3n && g.k.n === -1n && g.K.n === 4n && g.kind === 'ellipse', 'practice: x² + 4y² − 6x + 8y + 9 = 0 has center (3, −1)')
  const n = G.general(G.fr(1), G.fr(2), G.fr(0), G.fr(0), G.fr(4))
  ok(n.kind === 'empty', 'practice: x² + 2y² + 4 = 0 has no points')
  const m = G.general(G.fr(1), G.fr(4), G.fr(0), G.fr(0), G.fr(10))
  ok(m.kind === 'empty', 'the text: x² + 4y² + 10 = 0 has no points')
  // the quiz options are the values they claim to be, and the second is the closest
  const options = [[Math.PI * 11, 34.6], [G.perimeter(10, 1), 40.6], [2 * Math.PI * Math.sqrt(10), 19.9], [20, 20]]
  for (const [v, shown] of options) ok(Math.abs(v - shown) < 0.05, `a quiz option shows ${shown} for ${v}`)
  const truth = G.perimeter(10, 1)
  const best = options.reduce((bi, [v], i) => (Math.abs(v - truth) < Math.abs(options[bi][0] - truth) ? i : bi), 0)
  ok(best === 1, `the perimeter quiz: option ${best} is closest`)
  for (const w of ['$34.6$, from $\\pi(a+b)$', '$19.9$, from $2\\pi\\sqrt{ab}$', '$34{,}6$, dari $\\pi(a+b)$', '$19{,}9$, dari $2\\pi\\sqrt{ab}$']) ok(text.includes(w), `the quiz states ${w}`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `ellipse check: ${checks} checks, 0 failure(s)` : `ellipse check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
