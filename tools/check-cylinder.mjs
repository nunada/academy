/** Checks src/lib/cylinder.ts (the engine of the "Cylinder" article's widgets) and the numbers of the article against references that do not use it.
 *
 *   - volume and surfaces from the convex hull of a cylinder built from a 1500-sided polygon (SciPy), and the lateral area as a surface integral;
 *   - the longest rod inside as the largest distance between points of the solid;
 *   - pipes from integrals over the ring; the cone, the sphere and the cylinder of Archimedes from integrals of their cross-sections;
 *   - the can of least surface from a numerical minimizer;
 *   - the liquid in a lying tank from the integral of the chord width, and the depth for a fraction from a root finder (brentq);
 *   - the school values with π = 22/7 and 3.14, and every number typed in the article.
 *
 *  Run: npm run check:cylinder   Needs Python with numpy and scipy. Exit 1 on any failure. CYL_FAST=1 runs a smaller set, CYL_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.CYL_FAST === '1'
const LIB = process.env.CYL_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cylinder-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/cylinder.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'c.mjs'), logLevel: 'error' })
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
let seed = 0xc11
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
  jobs.push({ kind: 'cyl', r, h, eng: C.cylinder(r, h) })
}
for (let i = 0; i < N; i++) {
  const R = rf(0.5, 10)
  const r = rf(0.05, R * 0.95)
  const h = rf(0.5, 50)
  jobs.push({ kind: 'pipe', R, r, h, eng: C.pipe(R, r, h) })
}
for (let i = 0; i < N / 2; i++) {
  const r = rf(0.2, 10)
  jobs.push({ kind: 'arch', r, eng: C.archimedes(r) })
}
for (let i = 0; i < N; i++) {
  const V = rf(1, 5000)
  jobs.push({ kind: 'can', V, eng: C.bestCan(V), at: [0.5, 1, 2].map((m) => C.canSurface(V, C.bestCan(V).r * m)) })
}
for (let i = 0; i < N * 2; i++) {
  const r = rf(0.1, 5)
  const d = rf(0, 2 * r)
  jobs.push({ kind: 'seg', r, d, eng: C.segmentArea(r, d) })
}
for (const f of [0.01, 0.1, 0.25, 0.3, 0.5, 0.75, 0.9, 0.99]) {
  const r = rf(0.2, 3)
  jobs.push({ kind: 'depth', r, f, eng: C.tankDepth(r, f) })
}

const py = String.raw`
import json, sys, math
import numpy as np
from scipy.spatial import ConvexHull
from scipy import integrate, optimize

out = []
for job in json.load(open(sys.argv[1], encoding='utf-8')):
    k = job['kind']; r = {}
    if k == 'cyl':
        R, h = job['r'], job['h']
        n = 1500
        t = np.linspace(0, 2 * math.pi, n, endpoint=False)
        ring = np.stack([R * np.cos(t), R * np.sin(t)], axis=1)
        pts = np.concatenate([np.column_stack([ring, np.zeros(n)]), np.column_stack([ring, np.full(n, h)])])
        hl = ConvexHull(pts)
        # a 1500-gon has area (n/2) R^2 sin(2 pi / n): rescale to the circle so that only the hull's measuring is tested
        poly = n / 2 * math.sin(2 * math.pi / n)
        r['volume'] = hl.volume / poly * math.pi
        side = n * math.sin(math.pi / n)
        r['lateral'] = integrate.dblquad(lambda z, th: R, 0, 2 * math.pi, 0, h)[0]
        r['surface'] = (hl.area - 2 * poly * R * R) / side * math.pi + 2 * math.pi * R * R
        sel = pts[np.random.default_rng(1).choice(len(pts), 600, replace=False)]
        top = pts[pts[:, 2] > 0]; bot = pts[pts[:, 2] == 0]
        r['diagonal'] = max(np.linalg.norm(top[i] - bot[(i + n // 2) % n]) for i in range(0, n, 97))
    elif k == 'pipe':
        R, a, h = job['R'], job['r'], job['h']
        ringA = integrate.dblquad(lambda th, rho: rho, a, R, 0, 2 * math.pi)[0]
        r['ring'] = ringA; r['volume'] = ringA * h
        r['surface'] = 2 * math.pi * R * h + 2 * math.pi * a * h + 2 * ringA
    elif k == 'arch':
        R = job['r']
        r['sphere'] = integrate.quad(lambda z: math.pi * (R * R - z * z), -R, R)[0]
        r['cone'] = integrate.quad(lambda z: math.pi * (R * z / (2 * R)) ** 2, 0, 2 * R)[0]
        r['cylinder'] = integrate.quad(lambda z: math.pi * R * R, 0, 2 * R)[0]
        # the sphere's area as a surface of revolution: 2 pi x sqrt(1 + x'^2) dz with x = sqrt(R^2 - z^2)
        r['sphereArea'] = integrate.quad(lambda z: 2 * math.pi * math.sqrt(R * R - z * z) * math.sqrt(1 + z * z / (R * R - z * z)), -R, R, limit=200)[0]
    elif k == 'can':
        V = job['V']
        res = optimize.minimize_scalar(lambda x: 2 * math.pi * x * x + 2 * V / x, bounds=(1e-3, 1e3), method='bounded', options={'xatol': 1e-10})
        r['r'] = res.x; r['surface'] = res.fun; r['h'] = V / (math.pi * res.x * res.x)
    elif k == 'seg':
        R, d = job['r'], job['d']
        r['area'] = integrate.quad(lambda y: 2 * math.sqrt(max(0.0, R * R - y * y)), -R, d - R, limit=200)[0]
    elif k == 'depth':
        R, f = job['r'], job['f']
        g = lambda d: integrate.quad(lambda y: 2 * math.sqrt(max(0.0, R * R - y * y)), -R, d - R, limit=200)[0] - f * math.pi * R * R
        r['depth'] = optimize.brentq(g, 0, 2 * R, xtol=1e-13)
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
  console.log(`cylinder check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  const r = res[i]
  const e = job.eng
  if (job.kind === 'cyl') {
    ok(close(e.volume, r.volume, 1e-9), `cylinder ${job.r},${job.h}: volume ${e.volume} against the hull ${r.volume}`)
    ok(close(e.lateral, r.lateral, 1e-9), `cylinder ${job.r},${job.h}: lateral ${e.lateral} against the integral ${r.lateral}`)
    ok(close(e.surface, r.surface, 1e-7), `cylinder ${job.r},${job.h}: surface ${e.surface} against the hull ${r.surface}`)
    ok(close(e.diagonal, r.diagonal, 1e-6), `cylinder ${job.r},${job.h}: rod ${e.diagonal} against ${r.diagonal}`)
    ok(close(e.baseArea * job.h, e.volume, 1e-12) && close(e.circumference * job.h, e.lateral, 1e-12), 'base times height, circumference times height')
  } else if (job.kind === 'pipe') {
    ok(close(e.ring, r.ring, 1e-9) && close(e.volume, r.volume, 1e-9) && close(e.surface, r.surface, 1e-9), `pipe ${job.R},${job.r},${job.h}: ${JSON.stringify(e)} against ${JSON.stringify(r)}`)
    ok(close(e.thickness, job.R - job.r, 1e-12), 'pipe: thickness')
  } else if (job.kind === 'arch') {
    ok(close(e.sphere, r.sphere, 1e-9) && close(e.cone, r.cone, 1e-9) && close(e.cylinder, r.cylinder, 1e-9), `Archimedes ${job.r}: volumes`)
    ok(close(e.sphereArea, r.sphereArea, 1e-6) && close(e.lateral, e.sphereArea, 1e-12), `Archimedes ${job.r}: the sphere's area ${e.sphereArea} against ${r.sphereArea}`)
    ok(close(e.cone * 2, e.sphere, 1e-12) && close(e.cone * 3, e.cylinder, 1e-12) && close(e.sphereArea * 1.5, e.cylinderArea, 1e-12), `Archimedes ${job.r}: 1 : 2 : 3, and two thirds of the surface`)
  } else if (job.kind === 'can') {
    ok(close(e.r, r.r, 1e-6) && close(e.surface, r.surface, 1e-9) && close(e.h, r.h, 1e-6) && close(e.h, 2 * e.r, 1e-12), `can ${job.V}: r ${e.r}, h ${e.h} against ${r.r}, ${r.h}`)
    ok(job.at[1] < job.at[0] && job.at[1] < job.at[2] && close(job.at[1], e.surface, 1e-12), `can ${job.V}: the best radius beats half and double`)
  } else if (job.kind === 'seg') {
    ok(Math.abs(e - r.area) < 1e-9 * Math.max(1, job.r * job.r), `segment ${job.r},${job.d}: ${e} against the integral ${r.area}`)
  } else if (job.kind === 'depth') {
    ok(Math.abs(e - r.depth) < 1e-9 * Math.max(1, job.r), `depth for ${job.f} in radius ${job.r}: ${e} against ${r.depth}`)
  }
})

/* ------------------------------------------------------------------ school values and the numbers of the article */

const s = C.cylinder(7, 10, '22/7')
ok(close(s.baseArea, 154, 1e-12) && close(s.volume, 1540, 1e-12) && close(s.lateral, 440, 1e-12) && close(s.surface, 748, 1e-12), 'r 7, h 10 with 22/7: 154, 1540, 440, 748')
const t = C.cylinder(7, 10)
ok(t.volume.toFixed(2) === '1539.38' && t.lateral.toFixed(2) === '439.82' && t.surface.toFixed(2) === '747.70', 'with pi: 1539.38, 439.82, 747.70')
ok(C.cylinder(7, 10, '3.14').volume.toFixed(1) === '1538.6', 'with 3.14: 1538.6')
ok((C.cylinder(0.5, 1.2).volume * 1000).toFixed(0) === '942' && C.cylinder(0.5, 1.2).volume.toFixed(3) === '0.942', 'the water tank: 0.942 m3, 942 L')
ok(close(1540 / 154, 10, 1e-12) && close(1100 / ((22 / 7) * 10), 35, 1e-12) && Math.sqrt(35).toFixed(2) === '5.92' && close(440 / 10 / (2 * 22 / 7), 7, 1e-12) && (1000 / (Math.PI * 25)).toFixed(2) === '12.73', 'Examples 4 to 6 and the one-liter cylinder')
const p = C.pipe(5, 4, 100)
ok(p.ring.toFixed(2) === '28.27' && p.volume.toFixed(1) === '2827.4' && ((p.volume * 7.85) / 1000).toFixed(1) === '22.2', 'the steel tube: 28.27, 2827.4 cm3, 22.2 kg')
const a = C.archimedes(3)
ok(a.cone.toFixed(2) === '56.55' && a.sphere.toFixed(2) === '113.10' && a.cylinder.toFixed(2) === '169.65' && a.sphereArea.toFixed(2) === '113.10', 'Archimedes with r 3')
const tank = C.tankVolume(1, 3, 0.5)
ok(tank.toFixed(2) === '1.84' && ((tank / (3 * Math.PI)) * 100).toFixed(1) === '19.6' && (3 * Math.PI).toFixed(2) === '9.42' && ((C.tankVolume(1, 3, 1.5) / (3 * Math.PI)) * 100).toFixed(1) === '80.4', 'the lying tank: 1.84 m3, 19.6 and 80.4 percent of 9.42')
ok(C.tankDepth(1, 0.1).toFixed(3) === '0.313' && C.tankDepth(1, 0.9).toFixed(3) === '1.687' && close(C.tankDepth(1, 0.5), 1, 1e-12), 'the dipstick: 0.313, 1.687, and half at the middle')
const can = C.bestCan(330)
const slim = 330 / (Math.PI * 3.3 * 3.3)
const slimS = C.canSurface(330, 3.3)
ok(can.r.toFixed(3) === '3.745' && can.h.toFixed(2) === '7.49' && can.surface.toFixed(1) === '264.4' && slim.toFixed(2) === '9.65' && slimS.toFixed(1) === '268.4' && ((slimS / can.surface - 1) * 100).toFixed(1) === '1.5', 'the 330 mL can')
ok(close(C.cylinder(3, 7, '22/7').volume, 198, 1e-12) && close(C.cylinder(7, 5, '22/7').lateral, 220, 1e-12) && close(C.cylinder(7, 5, '22/7').surface, 528, 1e-12) && close((22 / 7) * 5 * 14, 220, 1e-12) && C.cylinder(10, 20, '3.14').volume === 6280, 'practice answers 198, 220, 528, 220, 6.28 L')
ok(close(C.piOf('22/7'), 22 / 7, 0) && C.piOf('3.14') === 3.14 && C.piOf('pi') === Math.PI, 'the three values of pi')
const text = fs.readFileSync(path.join(ROOT, 'src/content/articles/cylinder.ts'), 'utf8')
for (const w of ['1539.38', '439.82', '747.70', '1538.6', '0.942', '942', '5.92', '12.73', '28.27', '2827.4', '22.2', '56.55', '113.10', '169.65', '19.6', '80.4', '1.84', '9.42', '0.313', '1.687', '3.745', '7.49', '264.4', '9.65', '268.4']) ok(text.includes(w), `the article states ${w}`)
for (const w of ['1539{,}38', '747{,}70', '0{,}942', '5{,}92', '12{,}73', '2827{,}4', '19{,}6', '80{,}4', '0{,}313', '1{,}687', '3{,}745', '264{,}4', '268{,}4']) ok(text.includes(w), `the Indonesian text states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `cylinder check: ${checks} checks, 0 failure(s)` : `cylinder check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
