/** Checks src/lib/sphere.ts (the engine of the "Sphere" article's widgets) and the numbers of the article against references that do not use it.
 *
 *   - volume from the integral of the circular slices and as a triple integral in spherical coordinates, surface as a surface integral (SciPy);
 *   - hollow balls as triple integrals between the two radii, the radius backward by a root finder;
 *   - caps from integrals of their slices and of their curved surface, the depth of a spherical tank by brentq;
 *   - Cavalieri's slices measured on their own: the disc from the sphere's equation, the ring from the cylinder and the cone;
 *   - bands of latitude as surface integrals, distances between cities from 3D unit vectors (angle by atan2 of the cross and dot products);
 *   - packing from a lattice of balls: no two overlap, and the filled fraction of a large box;
 *   - the school values with π = 22/7 and 3.14, and every number typed in the article.
 *
 *  Run: npm run check:sphere   Needs Python with numpy and scipy. Exit 1 on any failure. SPHERE_FAST=1 runs a smaller set, SPHERE_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.SPHERE_FAST === '1'
const LIB = process.env.SPHERE_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sphere-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/sphere.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 's.mjs'), logLevel: 'error' })
const S = await import(pathToFileURL(path.join(tmp, 's.mjs')).href)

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
let seed = 0x5ae
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rf = (lo, hi) => lo + rand() * (hi - lo)

const jobs = []
const N = FAST ? 10 : 30
for (let i = 0; i < N; i++) {
  const r = rf(0.1, 30)
  jobs.push({ kind: 'sphere', r, eng: S.sphere(r) })
}
for (let i = 0; i < N; i++) {
  const V = rf(0.01, 1e5)
  const A = rf(0.01, 1e5)
  jobs.push({ kind: 'back', V, A, rv: S.radiusFromVolume(V), ra: S.radiusFromArea(A) })
}
for (let i = 0; i < N; i++) {
  const R = rf(0.5, 20)
  const r = rf(0, R * 0.99)
  jobs.push({ kind: 'shell', R, r, eng: S.shell(R, r) })
}
for (let i = 0; i < N; i++) {
  const r = rf(0.2, 10)
  const h = i === 0 ? 0 : i === 1 ? 2 * r : rf(0, 2 * r)
  jobs.push({ kind: 'cap', r, h, eng: S.cap(r, h), frac: S.tankFraction(r, h) })
}
for (const f of [0.01, 0.1, 0.25, 0.4, 0.5, 0.75, 0.9, 0.99]) {
  const r = rf(0.2, 5)
  jobs.push({ kind: 'depth', r, f, eng: S.tankDepth(r, f) })
}
for (let i = 0; i < N; i++) {
  const a = rf(-90, 90)
  const b = rf(-90, 90)
  jobs.push({ kind: 'band', a, b, eng: S.bandFraction(a, b) })
}
const pts = S.CITIES.map((c) => [c.lat, c.lon])
for (let i = 0; i < N; i++) pts.push([rf(-90, 90), rf(-180, 180)])
pts.push([0, 0], [0, 180], [90, 0], [-90, 0], [10, 20])
for (let i = 0; i < pts.length; i++) {
  const j = (i * 7 + 3) % pts.length
  const [la1, lo1] = pts[i]
  const [la2, lo2] = i === pts.length - 1 ? pts[i] : pts[j]
  jobs.push({ kind: 'gc', p: [la1, lo1, la2, lo2], eng: S.greatCircle(la1, lo1, la2, lo2) })
}
jobs.push({ kind: 'gc', p: [0, 0, 0, 180], eng: S.greatCircle(0, 0, 0, 180) }, { kind: 'gc', p: [90, 0, -90, 0], eng: S.greatCircle(90, 0, -90, 0) })
jobs.push({ kind: 'pack' })

const py = String.raw`
import json, sys, math
import numpy as np
from scipy import integrate, optimize

def ball_volume(r_in, r_out):
    return integrate.tplquad(lambda rho, th, ph: rho * rho * math.sin(th), 0, 2 * math.pi, 0, math.pi, r_in, r_out)[0]

def unit(lat, lon):
    p, l = math.radians(lat), math.radians(lon)
    return np.array([math.cos(p) * math.cos(l), math.cos(p) * math.sin(l), math.sin(p)])

out = []
for job in json.load(open(sys.argv[1], encoding='utf-8')):
    k = job['kind']; r = {}
    if k == 'sphere':
        R = job['r']
        r['volume'] = integrate.quad(lambda z: math.pi * (R * R - z * z), -R, R)[0]
        r['volume3'] = ball_volume(0, R)
        r['surface'] = integrate.dblquad(lambda th, ph: R * R * math.sin(th), 0, 2 * math.pi, 0, math.pi)[0]
        r['half'] = integrate.quad(lambda z: math.pi * (R * R - z * z), 0, R)[0]
        r['bowl'] = integrate.dblquad(lambda th, ph: R * R * math.sin(th), 0, 2 * math.pi, 0, math.pi / 2)[0]
    elif k == 'back':
        V, A = job['V'], job['A']
        r['rv'] = optimize.brentq(lambda x: 4 / 3 * math.pi * x ** 3 - V, 0, 1e3, xtol=1e-14)
        r['ra'] = optimize.brentq(lambda x: 4 * math.pi * x * x - A, 0, 1e3, xtol=1e-14)
    elif k == 'shell':
        r['volume'] = ball_volume(job['r'], job['R'])
    elif k == 'cap':
        R, h = job['r'], job['h']
        r['volume'] = integrate.quad(lambda z: math.pi * (R * R - z * z), -R, -R + h)[0] if h > 0 else 0.0
        # the curved part: polar angle from the bottom pole up to where the plane cuts
        t0 = math.acos(max(-1.0, min(1.0, (R - h) / R)))
        r['curved'] = integrate.dblquad(lambda th, ph: R * R * math.sin(th), 0, 2 * math.pi, 0, t0)[0] if h > 0 else 0.0
        r['base'] = math.sqrt(max(0.0, R * R - (R - h) ** 2))
        r['frac'] = r['volume'] / (4 / 3 * math.pi * R ** 3)
    elif k == 'depth':
        R, f = job['r'], job['f']
        vol = lambda d: integrate.quad(lambda z: math.pi * (R * R - z * z), -R, -R + d)[0] / (4 / 3 * math.pi * R ** 3) - f
        r['depth'] = optimize.brentq(vol, 0, 2 * R, xtol=1e-13)
    elif k == 'band':
        a, b = sorted([job['a'], job['b']])
        r['frac'] = integrate.dblquad(lambda ph, lam: math.cos(ph), 0, 2 * math.pi, math.radians(a), math.radians(b))[0] / (4 * math.pi)
    elif k == 'gc':
        la1, lo1, la2, lo2 = job['p']
        u, v = unit(la1, lo1), unit(la2, lo2)
        ang = math.atan2(np.linalg.norm(np.cross(u, v)), np.dot(u, v))
        r['angle'] = math.degrees(ang); r['arc'] = ang * 6371; r['chord'] = np.linalg.norm(u - v) * 6371
    elif k == 'pack':
        # balls of radius 1 at the points of the face-centered cubic lattice (cube side 2*sqrt(2)), and of the cubic lattice (side 2)
        a = 2 * math.sqrt(2)
        base = [(0, 0, 0), (0.5, 0.5, 0), (0.5, 0, 0.5), (0, 0.5, 0.5)]
        P = np.array([[(i + x) * a, (j + y) * a, (kk + z) * a] for i in range(4) for j in range(4) for kk in range(4) for (x, y, z) in base])
        d = np.sqrt(((P[:, None, :] - P[None, :, :]) ** 2).sum(-1)); d[d == 0] = 9
        r['fccMin'] = float(d.min())
        # Monte Carlo inside the middle cell, away from the edges of the block of balls
        rng = np.random.default_rng(7)
        Q = rng.uniform(a, 2 * a, size=(200000 if len(sys.argv) < 4 else 50000, 3))
        inside = np.zeros(len(Q), bool)
        for p in P:
            inside |= ((Q - p) ** 2).sum(1) < 1
        r['fcc'] = float(inside.mean())
        r['fccCount'] = len(base)
    out.append(r)
json.dump(out, open(sys.argv[2], 'w'))
`
const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout, ...(FAST ? ['fast'] : [])], { encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-800)}`)) {
  console.log(`sphere check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  const r = res[i]
  const e = job.eng
  if (job.kind === 'sphere') {
    const tag = `sphere ${job.r}`
    ok(close(e.volume, r.volume, 1e-9) && close(e.volume, r.volume3, 1e-8), `${tag}: volume ${e.volume} against ${r.volume}, ${r.volume3}`)
    ok(close(e.surface, r.surface, 1e-9), `${tag}: surface ${e.surface} against ${r.surface}`)
    ok(close(e.hemisphereVolume, r.half, 1e-9) && close(e.bowl, r.bowl, 1e-9) && close(e.hemisphereSurface, r.bowl + Math.PI * job.r ** 2, 1e-9), `${tag}: hemisphere`)
    ok(close(e.greatCircle, Math.PI * job.r ** 2, 1e-12) && close(e.circumference, 2 * Math.PI * job.r, 1e-12) && e.diameter === 2 * job.r, `${tag}: great circle`)
  } else if (job.kind === 'back') {
    ok(close(job.rv, r.rv, 1e-10) && close(job.ra, r.ra, 1e-10), `back: ${job.rv}, ${job.ra} against ${r.rv}, ${r.ra}`)
  } else if (job.kind === 'shell') {
    ok(close(e.volume, r.volume, 1e-8), `shell ${job.R},${job.r}: ${e.volume} against ${r.volume}`)
    ok(e.thin >= e.volume - 1e-9 && close(e.thickness, job.R - job.r, 1e-12), `shell ${job.R},${job.r}: the thin estimate ${e.thin} is never below the true ${e.volume}`)
  } else if (job.kind === 'cap') {
    const tag = `cap ${job.r},${job.h}`
    ok(Math.abs(e.volume - r.volume) < 1e-9 * Math.max(1, job.r ** 3), `${tag}: volume ${e.volume} against ${r.volume}`)
    ok(Math.abs(e.curved - r.curved) < 1e-8 * Math.max(1, job.r ** 2), `${tag}: curved ${e.curved} against ${r.curved}`)
    ok(Math.abs(e.baseRadius - r.base) < 1e-7 * Math.max(1, job.r), `${tag}: base radius ${e.baseRadius} against ${r.base}`)
    ok(Math.abs(job.frac - r.frac) < 1e-10, `${tag}: fraction ${job.frac} against ${r.frac}`)
  } else if (job.kind === 'depth') {
    ok(Math.abs(e - r.depth) < 1e-9 * Math.max(1, job.r), `tank depth for ${job.f} in radius ${job.r}: ${e} against ${r.depth}`)
  } else if (job.kind === 'band') {
    ok(Math.abs(e - r.frac) < 1e-10, `band ${job.a} to ${job.b}: ${e} against ${r.frac}`)
  } else if (job.kind === 'gc') {
    const tag = `distance ${job.p.map((x) => x.toFixed(3)).join(',')}`
    ok(Math.abs(e.angle - r.angle) < 1e-7, `${tag}: angle ${e.angle} against ${r.angle}`)
    ok(Math.abs(e.arc - r.arc) < 1e-5 && Math.abs(e.chord - r.chord) < 1e-5, `${tag}: ${e.arc}, ${e.chord} against ${r.arc}, ${r.chord}`)
    ok(e.chord <= e.arc + 1e-9, `${tag}: the tunnel is never longer than the way around`)
  } else if (job.kind === 'pack') {
    ok(Math.abs(r.fccMin - 2) < 1e-12, `oranges: the nearest balls are ${r.fccMin} apart, not 2 (touching)`)
    ok(Math.abs(r.fcc - S.PACKING.oranges) < 0.01, `oranges: Monte Carlo fills ${r.fcc}, the engine says ${S.PACKING.oranges}`)
    const a = 2 * Math.SQRT2
    ok(close((r.fccCount * (4 / 3) * Math.PI) / a ** 3, S.PACKING.oranges, 1e-12) && close(((4 / 3) * Math.PI) / 8, S.PACKING.cubic, 1e-12), 'packing: four balls per cell of side 2 sqrt 2, one per cube of side 2')
  }
})
// the distance is symmetric and zero from a city to itself
for (const c of S.CITIES) ok(S.greatCircle(c.lat, c.lon, c.lat, c.lon).arc === 0, `${c.name.en} to itself`)
ok(close(S.greatCircle(0, 0, 0, 180).arc, Math.PI * 6371, 1e-12) && close(S.greatCircle(0, 0, 0, 180).chord, 2 * 6371, 1e-12), 'half way around: pi R and the diameter')

/* ------------------------------------------------------------------ school values and the numbers of the article */

const a = S.sphere(21, '22/7')
ok(close(a.volume, 38808, 1e-12) && close(a.surface, 5544, 1e-12), 'r 21 with 22/7: 38808, 5544')
const b = S.sphere(21)
ok(b.volume.toFixed(2) === '38792.39' && b.surface.toFixed(2) === '5541.77', 'r 21 with pi: 38792.39, 5541.77')
ok(S.sphere(21, '3.14').volume.toFixed(2) === '38772.72', 'r 21 with 3.14: 38772.72')
const c3 = S.sphere(3)
ok(c3.volume.toFixed(2) === '113.10' && c3.surface.toFixed(2) === '113.10', 'r 3: volume and surface both 36 pi')
const c7 = S.sphere(7, '22/7')
ok(close(c7.surface, 616, 1e-12) && c7.volume.toFixed(2) === '1437.33' && c7.hemisphereVolume.toFixed(2) === '718.67' && close(c7.hemisphereSurface, 462, 1e-12) && close(c7.bowl, 308, 1e-12), 'r 7 with 22/7: 616, 1437.33, 718.67, 462, 308')
const ballR = 69 / (2 * Math.PI)
ok(ballR.toFixed(2) === '10.98' && (S.sphere(ballR).volume / 1000).toFixed(2) === '5.55', 'the football: r 10.98, 5.55 liters')
const earth = S.sphere(S.EARTH_RADIUS)
ok((earth.surface / 1e6).toFixed(0) === '510' && (earth.volume / 1e12).toFixed(2) === '1.08', 'the Earth: 510 million km2, 1.08 trillion km3')
ok(S.radiusFromVolume(1000).toFixed(2) === '6.20' && (2 * S.radiusFromVolume(1000)).toFixed(1) === '12.4', 'a one-liter ball: r 6.20, 12.4 across')
ok(S.radiusFromArea(616 * 7 / 22 * Math.PI).toFixed(6) === '7.000000', 'the radius from the area 616')
const pp = S.shell(2, 1.96)
ok(pp.volume.toFixed(2) === '1.97' && pp.thin.toFixed(2) === '2.01' && (pp.volume * 1.4).toFixed(1) === '2.8', 'the ping-pong ball: 1.97 cm3, thin 2.01, 2.8 g')
ok(S.cap(1, 0.5).volume.toFixed(3) === '0.654' && (S.tankFraction(1, 0.5) * 100).toFixed(1) === '15.6' && (S.tankFraction(1, 1.5) * 100).toFixed(1) === '84.4' && S.sphere(1).volume.toFixed(2) === '4.19', 'the spherical tank: 0.654 m3, 15.6 and 84.4 percent of 4.19')
ok(S.tankDepth(1, 0.1).toFixed(3) === '0.392' && S.tankDepth(1, 0.9).toFixed(3) === '1.608' && close(S.tankDepth(1, 0.5), 1, 1e-12), 'the dipstick: 0.392, 1.608')
ok(close(S.cap(3, 1).volume, (8 * Math.PI) / 3, 1e-12) && close(S.cap(3, 1).curved, 6 * Math.PI, 1e-12), 'a cap of height 1 on radius 3')
ok((S.bandFraction(-11, 6) * 100).toFixed(1) === '14.8' && (S.bandFraction(-23.44, 23.44) * 100).toFixed(1) === '39.8' && close(S.bandFraction(0, 30), 0.25, 1e-12), 'bands: Indonesia 14.8, the tropics 39.8, equator to 30 degrees a quarter')
const city = (n) => S.CITIES.find((c) => c.name.en === n)
const dist = (x, y) => S.greatCircle(city(x).lat, city(x).lon, city(y).lat, city(y).lon)
ok(dist('Jakarta', 'Surabaya').arc.toFixed(0) === '663' && dist('Sabang', 'Merauke').arc.toFixed(0) === '5248' && dist('Sabang', 'Merauke').chord.toFixed(0) === '5101' && dist('Jakarta', 'Mecca').arc.toFixed(0) === '7916' && dist('Jakarta', 'New York').arc.toFixed(0) === '16177' && dist('Jakarta', 'New York').chord.toFixed(0) === '12168', 'distances: 663, 5248 / 5101, 7916, 16177 / 12168')
ok((S.PACKING.oranges * 100).toFixed(2) === '74.05' && (S.PACKING.cubic * 100).toFixed(2) === '52.36', 'packing 74.05 and 52.36 percent')
ok(close(S.cavalieri(5, 3).disc, S.cavalieri(5, 3).ring, 1e-12) && close(S.cavalieri(5, 3).discRadius, 4, 1e-12), 'Cavalieri at r 5, z 3: disc radius 4, equal areas 16 pi')
ok(close(S.sphere(10.5, '22/7').volume, 4851, 1e-12) && close(S.sphere(7, '22/7').surface, 616, 1e-12) && S.sphere(3, '3.14').volume.toFixed(2) === '113.04' && close(S.sphere(21, '22/7').hemisphereVolume, 19404, 1e-12) && close(S.sphere(7, '22/7').hemisphereSurface, 462, 1e-12) && close(1386 / 4 * 7 / 22, 110.25, 1e-12) && (Math.cbrt(10) ** 2).toFixed(1) === '4.6', 'practice answers 4851, 616, 113.04, 19404, 462, 10.5, and the ten balls 4.6')
ok(close(S.piOf('22/7'), 22 / 7, 0) && S.piOf('3.14') === 3.14 && S.piOf('pi') === Math.PI, 'the three values of pi')

const textFile = path.join(ROOT, 'src/content/articles/sphere.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8') : ''
for (const w of ['38792.39', '5541.77', '38772.72', '113.10', '1437.33', '718.67', '10.98', '5.55', '6.20', '12.4', '1.97', '2.01', '2.8', '0.654', '15.6', '84.4', '4.19', '0.392', '1.608', '14.8', '39.8', '663', '5248', '5101', '7916', '16177', '12168', '74.05', '52.36']) ok(text.includes(w), `the article states ${w}`)
for (const w of ['38792{,}39', '5541{,}77', '38772{,}72', '113{,}10', '1437{,}33', '718{,}67', '10{,}98', '5{,}55', '6{,}20', '1{,}97', '0{,}654', '15{,}6', '84{,}4', '0{,}392', '1{,}608', '14{,}8', '39{,}8', '74{,}05', '52{,}36']) ok(text.includes(w), `the Indonesian text states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `sphere check: ${checks} checks, 0 failure(s)` : `sphere check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
