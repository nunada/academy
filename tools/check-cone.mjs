/** Checks src/lib/cone.ts (the engine of the "Cone" article's widgets) and the numbers of the article against references that do not use it.
 *
 *   - volume from the integral of the circular cross-sections, and from the convex hull of a cone on a 1500-sided polygon (SciPy);
 *   - the lateral area as a surface integral of the parametrized side, the slant height as the largest distance from the apex to the rim;
 *   - the net: a sector of radius s whose arc is the circumference and whose area is the lateral area;
 *   - the cone rolled from a paper sector by measuring arc and radius, and the best sector by a numerical maximizer;
 *   - frustums from integrals of their cross-sections and of their sides;
 *   - the filled part of a glass or a pile by integrals, and the depth for a fraction by a root finder (brentq);
 *   - conic sections rebuilt in 3D from the cone and the plane, fitted by least squares, named by the discriminant, with the eccentricity
 *     of the fitted equation; the engine's curve points lie on both the cone and the plane;
 *   - the school values with π = 22/7 and 3.14, and every number typed in the article.
 *
 *  Run: npm run check:cone   Needs Python with numpy and scipy. Exit 1 on any failure. CONE_FAST=1 runs a smaller set, CONE_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.CONE_FAST === '1'
const LIB = process.env.CONE_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cone-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/cone.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'c.mjs'), logLevel: 'error' })
const C = await import(pathToFileURL(path.join(tmp, 'c.mjs')).href)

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
const close = (x, y, rel = 1e-9) => Math.abs(x - y) <= rel * Math.max(1, Math.abs(x), Math.abs(y))
let seed = 0xc0e
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rf = (lo, hi) => lo + rand() * (hi - lo)

const jobs = []
const N = FAST ? 12 : 40
for (let i = 0; i < N; i++) {
  const r = rf(0.2, 20)
  const h = rf(0.2, 30)
  jobs.push({ kind: 'cone', r, h, eng: C.cone(r, h) })
}
for (let i = 0; i < N / 2; i++) {
  const R = rf(1, 30)
  const theta = rf(5, 355)
  jobs.push({ kind: 'sector', R, theta, eng: C.coneFromSector(R, theta) })
}
for (let i = 0; i < 4; i++) {
  const R = rf(1, 30)
  jobs.push({ kind: 'paper', R, eng: C.bestPaperCone(R) })
}
for (let i = 0; i < N; i++) {
  const R = rf(0.5, 20)
  const r = i % 5 === 0 ? R : rf(0, 20)
  const h = rf(0.2, 30)
  jobs.push({ kind: 'frustum', R, r, h, eng: C.frustum(R, r, h) })
}
for (let i = 0; i < N; i++) {
  const k = i === 0 ? 0 : i === 1 ? 1 : rand()
  const down = i % 2 === 0
  const f = rand()
  jobs.push({ kind: 'fill', k, down, f, eng: C.fillFraction(k, down), depth: C.fillDepth(f, down) })
}
// conics: random cones and planes, plus the exact cases (circle, parabola) and near-misses on either side of the parabola
const conicCases = []
for (let i = 0; i < N; i++) conicCases.push([rf(10, 70), rf(3, 90)])
for (const a of [15, 30, 45, 60]) conicCases.push([a, 90], [a, a], [a, a - 2], [a, a + 2], [a, 5])
for (const [alpha, beta] of conicCases) {
  const z0 = rf(0.5, 2)
  const H = z0 + rf(1, 3)
  jobs.push({ kind: 'conic', alpha, beta, z0, H, eng: C.conic(alpha, beta), curve: C.conicCurve(alpha, beta, z0, H, 60) })
}

const py = String.raw`
import json, sys, math
import numpy as np
from scipy.spatial import ConvexHull
from scipy import integrate, optimize

def lateral_integral(R1, R2, h):
    # the side between radius R1 at height 0 and radius R2 at height h, parametrized by (u, th): X = ((R1 + (R2 - R1) u) cos th, (...) sin th, h u)
    def dA(u, th):
        rho = R1 + (R2 - R1) * u
        Xu = np.array([(R2 - R1) * math.cos(th), (R2 - R1) * math.sin(th), h])
        Xt = np.array([-rho * math.sin(th), rho * math.cos(th), 0.0])
        return np.linalg.norm(np.cross(Xu, Xt))
    return integrate.dblquad(dA, 0, 2 * math.pi, 0, 1)[0]

def gen_eccentricity(A, B, Cc, D, E, F):
    M = np.array([[A, B / 2, D / 2], [B / 2, Cc, E / 2], [D / 2, E / 2, F]])
    det = np.linalg.det(M)
    eta = 1.0 if det < 0 else -1.0
    root = math.sqrt((A - Cc) ** 2 + B * B)
    return math.sqrt(max(0.0, 2 * root / (eta * (A + Cc) + root)))

out = []
for job in json.load(open(sys.argv[1], encoding='utf-8')):
    k = job['kind']; r = {}
    if k == 'cone':
        R, h = job['r'], job['h']
        r['volume'] = integrate.quad(lambda z: math.pi * (R * (1 - z / h)) ** 2, 0, h)[0]
        n = 1500
        t = np.linspace(0, 2 * math.pi, n, endpoint=False)
        ring = np.column_stack([R * np.cos(t), R * np.sin(t), np.zeros(n)])
        pts = np.vstack([ring, [[0, 0, h]]])
        poly = n / 2 * math.sin(2 * math.pi / n)
        r['hullVolume'] = ConvexHull(pts).volume / poly * math.pi
        r['lateral'] = lateral_integral(R, 0.0, h)
        r['s'] = max(np.linalg.norm(p - np.array([0, 0, h])) for p in ring[::37])
        # the half-angle between the axis (down from the apex) and a line of the side
        v = ring[0] - np.array([0, 0, h])
        r['halfAngle'] = math.degrees(math.acos(np.dot(v, [0, 0, -1]) / np.linalg.norm(v)))
    elif k == 'sector':
        Rs, th = job['R'], job['theta']
        arc = integrate.quad(lambda a: Rs, 0, math.radians(th))[0]
        rad = arc / (2 * math.pi)
        r['r'] = rad; r['h'] = math.sqrt(Rs * Rs - rad * rad)
        r['area'] = integrate.dblquad(lambda rho, a: rho, 0, math.radians(th), 0, Rs)[0]
    elif k == 'paper':
        Rs = job['R']
        def vol(th):
            rad = Rs * th / 360; hh = math.sqrt(max(0.0, Rs * Rs - rad * rad))
            return math.pi * rad * rad * hh / 3
        res = optimize.minimize_scalar(lambda th: -vol(th), bounds=(1, 359), method='bounded', options={'xatol': 1e-10})
        r['theta'] = res.x; r['volume'] = -res.fun
    elif k == 'frustum':
        R1, R2, h = job['R'], job['r'], job['h']
        r['volume'] = integrate.quad(lambda z: math.pi * (R1 + (R2 - R1) * z / h) ** 2, 0, h)[0]
        r['lateral'] = lateral_integral(R1, R2, h)
        r['s'] = math.dist((R1, 0), (R2, h))
    elif k == 'fill':
        kk, down, f = job['k'], job['down'], job['f']
        # a cone of radius 1 and height 1; point down the radius at height z is z, point up it is 1 - z
        rad = (lambda z: z) if down else (lambda z: 1 - z)
        full = integrate.quad(lambda z: math.pi * rad(z) ** 2, 0, 1)[0]
        part = lambda d: integrate.quad(lambda z: math.pi * rad(z) ** 2, 0, d)[0] / full
        r['fraction'] = part(kk)
        r['depth'] = optimize.brentq(lambda d: part(d) - f, 0, 1, xtol=1e-14) if 0 < f < 1 else f
    elif k == 'conic':
        al, be, z0, H = math.radians(job['alpha']), math.radians(job['beta']), job['z0'], job['H']
        T = math.tan(al)
        u = np.array([math.sin(be), 0.0, math.cos(be)]); v = np.array([0.0, 1.0, 0.0]); P0 = np.array([0.0, 0.0, z0])
        nrm = np.cross(u, v)
        # points of the cone by (z, phi), cut by the plane: n . (X - P0) = 0 is linear in z for each phi
        pts = []
        for phi in np.linspace(0, 2 * math.pi, 721):
            d = np.array([T * math.cos(phi), T * math.sin(phi), 1.0])
            den = np.dot(nrm, d)
            if abs(den) < 1e-12: continue
            z = np.dot(nrm, P0) / den
            if abs(z) > H: continue
            X = z * d
            pts.append((np.dot(X - P0, u), np.dot(X - P0, v)))
        pts = np.array(pts)
        # scale before fitting so that the least-squares problem is well conditioned
        sc = max(1.0, np.abs(pts).max())
        q = pts / sc
        Mx = np.column_stack([q[:, 0] ** 2, q[:, 0] * q[:, 1], q[:, 1] ** 2, q[:, 0], q[:, 1], np.ones(len(q))])
        coef = np.linalg.svd(Mx)[2][-1]
        A, B, Cc, D, E, F = coef
        disc = B * B - 4 * A * Cc
        scale = max(abs(A), abs(Cc))
        r['disc'] = disc / (scale * scale)
        r['e'] = gen_eccentricity(A, B, Cc, D, E, F)
        r['resid'] = float(np.abs(Mx @ coef).max())
        # the engine's points mapped back to 3D: on the cone and inside |z| <= H
        worst = 0.0; zmax = 0.0
        for line in job['curve']:
            for t, y in line:
                X = P0 + t * u + y * v
                worst = max(worst, abs(X[0] ** 2 + X[1] ** 2 - (X[2] * T) ** 2) / max(1.0, (X[2] * T) ** 2))
                zmax = max(zmax, abs(X[2]))
        r['onCone'] = worst; r['zmax'] = zmax
        r['count'] = len(pts)
        # how many nappes the plane meets inside |z| <= H: a hyperbola has a branch on each, but a finite cone may hold only one
        zs = [np.dot(P0 + t * u + y * v, [0, 0, 1]) for t, y in pts]
        r['nappes'] = int(any(z > 1e-9 for z in zs)) + int(any(z < -1e-9 for z in zs))
    out.append(r)
json.dump(out, open(sys.argv[2], 'w'))
`
const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-800)}`)) {
  console.log(`cone check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  const r = res[i]
  const e = job.eng
  if (job.kind === 'cone') {
    const tag = `cone ${job.r},${job.h}`
    ok(close(e.volume, r.volume, 1e-9), `${tag}: volume ${e.volume} against the integral ${r.volume}`)
    ok(close(e.volume, r.hullVolume, 1e-9), `${tag}: volume ${e.volume} against the hull ${r.hullVolume}`)
    ok(close(e.lateral, r.lateral, 1e-7), `${tag}: lateral ${e.lateral} against the surface integral ${r.lateral}`)
    ok(close(e.surface, r.lateral + Math.PI * job.r * job.r, 1e-7), `${tag}: surface`)
    ok(close(e.s, r.s, 1e-12), `${tag}: slant ${e.s} against ${r.s}`)
    ok(close(e.halfAngle, r.halfAngle, 1e-9), `${tag}: half-angle ${e.halfAngle} against ${r.halfAngle}`)
    // the net: a sector of radius s whose arc is the circumference and whose area is the side
    ok(close((e.sectorAngle / 360) * 2 * Math.PI * e.s, e.circumference, 1e-12) && close((e.sectorAngle / 360) * Math.PI * e.s * e.s, r.lateral, 1e-7), `${tag}: the sector of ${e.sectorAngle} degrees`)
    ok(close(e.baseArea * job.h, 3 * e.volume, 1e-12), `${tag}: a third of base times height`)
  } else if (job.kind === 'sector') {
    ok(close(e.r, r.r, 1e-9) && close(e.h, r.h, 1e-9) && close(e.lateral, r.area, 1e-7) && close(e.s, job.R, 1e-12), `sector ${job.R},${job.theta}: cone r ${e.r} h ${e.h} against ${r.r}, ${r.h}`)
    ok(close(e.sectorAngle, job.theta, 1e-9), `sector ${job.R},${job.theta}: rolls back to the same angle`)
  } else if (job.kind === 'paper') {
    ok(Math.abs(e.theta - r.theta) < 1e-4 && close(e.volume, r.volume, 1e-10), `paper ${job.R}: ${e.theta}, ${e.volume} against ${r.theta}, ${r.volume}`)
    const c = C.coneFromSector(job.R, e.theta)
    ok(close(c.r, e.r, 1e-12) && close(c.h, e.h, 1e-9) && close(c.volume, e.volume, 1e-9), `paper ${job.R}: the best sector rolls into the best cone`)
  } else if (job.kind === 'frustum') {
    const tag = `frustum ${job.R},${job.r},${job.h}`
    ok(close(e.volume, r.volume, 1e-9), `${tag}: volume ${e.volume} against ${r.volume}`)
    ok(close(e.lateral, r.lateral, 1e-7), `${tag}: lateral ${e.lateral} against ${r.lateral}`)
    ok(close(e.s, r.s, 1e-12) && close(e.surface, r.lateral + Math.PI * (job.R ** 2 + job.r ** 2), 1e-7), `${tag}: slant and surface`)
    if (job.R !== job.r) {
      const big = Math.max(job.R, job.r)
      const whole = C.cone(big, e.whole).volume
      ok(close(whole - e.tip, e.volume, 1e-9), `${tag}: the whole cone ${whole} minus the tip ${e.tip} is ${e.volume}`)
      ok(close(e.tip, C.cone(Math.min(job.R, job.r), e.whole - job.h).volume, 1e-9), `${tag}: the tip is a cone`)
    } else ok(close(e.volume, Math.PI * job.R * job.R * job.h, 1e-12) && e.tip === 0, `${tag}: equal radii is a cylinder`)
  } else if (job.kind === 'fill') {
    ok(Math.abs(e - r.fraction) < 1e-10, `fill ${job.k} ${job.down ? 'down' : 'up'}: ${e} against ${r.fraction}`)
    ok(Math.abs(job.depth - r.depth) < 1e-9, `depth for ${job.f} ${job.down ? 'down' : 'up'}: ${job.depth} against ${r.depth}`)
    ok(Math.abs(C.fillFraction(job.depth, job.down) - job.f) < 1e-12, `depth for ${job.f}: fills back to it`)
  } else if (job.kind === 'conic') {
    const tag = `conic alpha ${job.alpha.toFixed(2)} beta ${job.beta.toFixed(2)}`
    ok(r.resid < 1e-8 && r.count > 20, `${tag}: the 3D points do not fit a conic (${r.resid}, ${r.count} points)`)
    const want = Math.abs(job.beta - 90) < 1e-12 ? 'circle' : Math.abs(job.beta - job.alpha) < 1e-12 ? 'parabola' : r.disc < 0 ? 'ellipse' : 'hyperbola'
    ok(e.kind === want, `${tag}: named ${e.kind}, the fitted discriminant ${r.disc} says ${want}`)
    if (want === 'parabola') ok(Math.abs(r.disc) < 1e-6, `${tag}: a parabola has discriminant 0, fitted ${r.disc}`)
    ok(Math.abs(e.e - r.e) < 1e-6 * Math.max(1, e.e), `${tag}: eccentricity ${e.e} against the fitted ${r.e}`)
    ok(r.onCone < 1e-9 && r.zmax <= job.H + 1e-9, `${tag}: the drawn curve leaves the cone (${r.onCone}) or its height (${r.zmax})`)
    const pieces = job.curve.length
    const expect = want === 'hyperbola' ? r.nappes : 1
    ok(pieces === expect || (want === 'ellipse' && pieces <= 2), `${tag}: ${pieces} pieces drawn for a ${want}`)
    // each piece is a continuous curve: no jump larger than a tenth of the drawing
    const all = job.curve.flat()
    const span = Math.max(...all.map((p) => Math.hypot(p[0], p[1])), 1)
    ok(job.curve.every((line) => line.every((p, j) => j === 0 || Math.hypot(p[0] - line[j - 1][0], p[1] - line[j - 1][1]) < span / 5)), `${tag}: a piece of the curve jumps`)
  }
})

/* ------------------------------------------------------------------ school values and the numbers of the article */

const a = C.cone(7, 24, '22/7')
ok(a.s === 25 && close(a.baseArea, 154, 1e-12) && close(a.volume, 1232, 1e-12) && close(a.lateral, 550, 1e-12) && close(a.surface, 704, 1e-12) && close(a.sectorAngle, 100.8, 1e-12), 'r 7, h 24 with 22/7: 25, 154, 1232, 550, 704, 100.8 degrees')
const b = C.cone(7, 24)
ok(b.volume.toFixed(2) === '1231.50' && b.lateral.toFixed(2) === '549.78' && b.surface.toFixed(2) === '703.72', 'with pi: 1231.50, 549.78, 703.72')
ok(C.cone(7, 24, '3.14').volume.toFixed(2) === '1230.88', 'with 3.14: 1230.88')
const c = C.cone(3, 4)
ok(c.s === 5 && c.volume.toFixed(2) === '37.70' && c.lateral.toFixed(2) === '47.12' && c.surface.toFixed(2) === '75.40' && close(c.sectorAngle, 216, 1e-12) && C.cone(3, 4, '3.14').volume.toFixed(2) === '37.68', 'r 3, h 4: s 5, 12 pi, 15 pi, 24 pi, 216 degrees')
ok(C.cone(2.5, 12).volume.toFixed(2) === '78.54', 'the ice cream cone: 78.54')
ok(C.cone(3, 4).volume.toFixed(2) === (12 * Math.PI).toFixed(2) && C.cone(4, 3).volume.toFixed(2) === '50.27' && ((2 * C.cone(12 / 5, 9 / 5).volume + 0) > 0) && close(C.cone(12 / 5, 9 / 5).volume + C.cone(12 / 5, 16 / 5).volume, (48 * Math.PI) / 5, 1e-12) && ((48 * Math.PI) / 5).toFixed(2) === '30.16', 'the 3-4-5 triangle turned: 12 pi, 16 pi, 48 pi / 5')
const hat = C.coneFromSector(20, 216)
ok(close(hat.r, 12, 1e-12) && close(hat.h, 16, 1e-12) && hat.volume.toFixed(2) === '2412.74', 'the party hat: r 12, h 16, 2412.74')
const best = C.bestPaperCone(10)
ok(best.theta.toFixed(1) === '293.9' && best.h.toFixed(2) === '5.77' && best.r.toFixed(2) === '8.16' && best.volume.toFixed(1) === '403.1', 'the best paper cone of radius 10: 293.9, 5.77, 8.16, 403.1')
ok(C.coneFromSector(10, 180).volume.toFixed(1) === '226.7' && C.coneFromSector(10, 300).volume.toFixed(1) === '402.0', 'paper cones: half a circle 226.7, 300 degrees 402.0')
const fr = C.frustum(14, 7, 24)
ok(close(fr.s, 25, 1e-12) && close(fr.whole, 48, 1e-12) && fr.volume.toFixed(2) === '8620.53' && fr.lateral.toFixed(2) === '1649.34', 'the frustum 14, 7, 24: s 25, whole 48, 8620.53, 1649.34')
ok(close((22 / 7) * 8 * 343, 8624, 1e-12) && close(C.cone(14, 48, '22/7').volume, 9856, 1e-12) && close(C.cone(7, 24, '22/7').volume, 1232, 1e-12) && close((22 / 7) * 21 * 25, 1650, 1e-12), 'with 22/7: 8624 = 9856 - 1232, lateral 1650')
const bucket = C.frustum(15, 10, 30)
ok(bucket.volume.toFixed(1) === '14922.6' && (bucket.volume / 1000).toFixed(1) === '14.9' && bucket.s.toFixed(2) === '30.41', 'the bucket: 14922.6 cm3, 14.9 L, slant 30.41')
ok(C.fillFraction(0.5) === 0.125 && C.fillFraction(0.5, false) === 0.875 && C.fillDepth(0.5).toFixed(4) === '0.7937' && C.fillDepth(0.5, false).toFixed(4) === '0.2063', 'the glass: an eighth at half the height, half at 0.7937')
ok(C.cone(5, 10).volume.toFixed(1) === '261.8' && (10 * C.fillDepth(0.5)).toFixed(2) === '7.94', 'the cocktail glass: 261.8 mL, half at 7.94 cm')
ok(C.cone(3, 4).halfAngle.toFixed(2) === '36.87' && (360 - C.bestPaperCone(10).theta).toFixed(1) === '66.1', 'the half-angle 36.87 and the gap 66.1')
ok(C.fillDepth(0.25).toFixed(3) === '0.630' && C.fillDepth(0.75).toFixed(3) === '0.909', 'a quarter and three quarters of a glass: 0.630, 0.909')
ok(C.conic(30, 45).e.toFixed(4) === '0.8165' && C.conic(30, 30).kind === 'parabola' && C.conic(30, 20).e.toFixed(3) === '1.085' && C.conic(30, 90).kind === 'circle' && C.conic(30, 60).e.toFixed(4) === '0.5774', 'conics of the 30 degree cone: 0.5774, 0.8165, parabola, 1.085')
ok(close(C.frustum(4, 2, 3).volume, 28 * Math.PI, 1e-12) && close(C.cone(7, 12, '22/7').volume, 616, 1e-12) && C.cone(5, 12).s === 13 && close((22 / 7) * 7 * 10, 220, 1e-12) && close(C.heightFromSlant(4, 12) ** 2, 128, 1e-12) && close(C.cone(4, Math.sqrt(128)).sectorAngle, 120, 1e-9), 'practice answers 616, 13, 220, 374, 120, 28')
ok(close((22 / 7) * 7 * 10 + 154, 374, 1e-12) && Number.isNaN(C.heightFromSlant(5, 4)), 'surface 374, and no cone when s <= r')
ok(close(C.piOf('22/7'), 22 / 7, 0) && C.piOf('3.14') === 3.14 && C.piOf('pi') === Math.PI, 'the three values of pi')
const textFile = path.join(ROOT, 'src/content/articles/cone.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8') : ''
for (const w of ['1231.50', '549.78', '703.72', '1230.88', '100.8', '37.70', '47.12', '75.40', '78.54', '30.16', '2412.74', '293.9', '5.77', '8.16', '403.1', '226.7', '8620.53', '14922.6', '14.9', '30.41', '0.7937', '7.94', '261.8', '0.8165', '1.085', '0.5774', '36.87', '66.1', '12.5', '0.630', '0.909']) ok(text.includes(w), `the article states ${w}`)
for (const w of ['1231{,}50', '549{,}78', '703{,}72', '1230{,}88', '100{,}8', '37{,}70', '78{,}54', '2412{,}74', '293{,}9', '403{,}1', '8620{,}53', '14922{,}6', '0{,}7937', '7{,}94', '0{,}8165', '1{,}085', '36{,}87', '66{,}1', '12{,}5', '0{,}630', '0{,}909']) ok(text.includes(w), `the Indonesian text states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `cone check: ${checks} checks, 0 failure(s)` : `cone check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
