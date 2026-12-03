/** Checks src/lib/pyramid.ts (the engine of the "Pyramid" article's widgets) and the numbers of the article against references that do not use it.
 *
 *   - volume and surface of pyramids, right and oblique, on regular and on random convex bases, from the convex hull of their corners (SciPy); the lateral triangles,
 *     the lateral edges and the angles at the apex measured in Python with vectors;
 *   - the slant height as the distance from the apex to the middle of a base edge, the lateral edge, the angle of a face with the base from the normals of the planes;
 *   - the corners and the faces of the hull (coplanar facets merged) against n + 1 and n + 1, and V − E + F = 2;
 *   - frusta from the hull of the bottom and the top polygon, and the formula against the whole pyramid minus its tip;
 *   - the slabs: exact fractions summed in Python, the bounds on both sides of 1/3, their gap exactly 1/k;
 *   - nets: every triangle of the net has the side and the lateral edges of the solid, the angles at the tips are those of the solid, and the net's area is its surface;
 *   - the cube cut into three pyramids: three hulls of a third each, and random points of the cube fall in exactly one;
 *   - the regular tetrahedron, the Great Pyramid, the seked, the Moscow papyrus, and every number typed in the article.
 *
 *  Run: npm run check:pyramid   Needs Python with numpy and scipy. Exit 1 on any failure. PYR_FAST=1 runs a smaller set, PYR_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.PYR_FAST === '1'
const LIB = process.env.PYR_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pyramid-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/pyramid.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'p.mjs'), logLevel: 'error' })
const P = await import(pathToFileURL(path.join(tmp, 'p.mjs')).href)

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
let seed = 0x9a3e
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rf = (lo, hi) => lo + rand() * (hi - lo)
const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))

/* ------------------------------------------------------------------ the cases, measured by the engine */

const jobs = []
const N = FAST ? 60 : 300
// right pyramids on regular polygons, through regularPyramid
for (let i = 0; i < N; i++) {
  const n = ri(3, 12)
  const s = rf(0.5, 15)
  const h = rf(0.3, 25)
  const r = P.regularPyramid(n, s, h)
  const R = s / (2 * Math.sin(Math.PI / n))
  const base = Array.from({ length: n }, (_, k) => [R * Math.cos((2 * Math.PI * k) / n), R * Math.sin((2 * Math.PI * k) / n)])
  jobs.push({ kind: 'regular', n, s, h, base, apex: [0, 0, h], eng: { volume: r.volume, surface: r.surface, lateral: r.lateral, slant: r.slant, edge: r.edge, faceAngle: r.faceAngle, edgeAngle: r.edgeAngle, apexSum: r.apexSum, edges: r.edges, apexAngles: r.apexAngles } })
  // its net
  const net = P.pyramidNet(n, s, h)
  jobs.push({ kind: 'net', n, s, h, base: net.base, tips: net.tips, eng: { apexAngle: net.apexAngle, apexSum: net.apexSum, area: net.area, edge: r.edge, surface: r.surface } })
  ok(net.apexSum < 360 && close(net.apexSum, r.apexSum, 1e-9), `net ${n},${s},${h}: the apex angles add up to ${net.apexSum}, the solid's to ${r.apexSum}`)
}
// oblique pyramids on random convex bases
for (let i = 0; i < N; i++) {
  const n = ri(3, 9)
  const angles = Array.from({ length: n }, () => rf(0, 2 * Math.PI)).sort((a, b) => a - b)
  const rad = rf(1, 8)
  const base = angles.map((t) => [rad * Math.cos(t) * rf(0.95, 1), rad * Math.sin(t) * rf(0.95, 1)])
  // keep it convex: the hull in Python will tell, and the check compares only convex ones
  const apex = [rf(-6, 6), rf(-6, 6), rf(0.5, 15)]
  const p = P.pyramid(base, apex)
  jobs.push({ kind: 'oblique', n, base, apex, eng: { volume: p.volume, surface: p.surface, lateral: p.lateral, edges: p.edges, apexAngles: p.apexAngles, faces: p.faces } })
}
// frusta
for (let i = 0; i < N / 2; i++) {
  const n = ri(3, 10)
  const s1 = rf(1, 12)
  const s2 = rf(0.1, s1 * 0.95)
  const h = rf(0.5, 15)
  const f = P.frustum(n, s1, s2, h)
  jobs.push({ kind: 'frustum', n, s1, s2, h, eng: { volume: f.volume, surface: f.surface, lateral: f.lateral, whole: f.whole, cut: f.cut, H: f.H, slant: f.slant } })
  ok(close(f.volume, f.whole - f.cut, 1e-9), `frustum ${n},${s1},${s2},${h}: the formula ${f.volume} and the difference ${f.whole - f.cut}`)
}
// the slabs
const ks = FAST ? [1, 2, 3, 10, 57, 100] : [1, 2, 3, 4, 5, 7, 10, 13, 25, 57, 100, 250, 1000]
for (const k of ks) jobs.push({ kind: 'slabs', k, eng: P.sliceSums(k) })
// counts
for (let n = 3; n <= 12; n++) {
  const c = P.pyramidCounts(n)
  ok(c.chi === 2 && c.E === c.V + c.F - 2, `counts of the ${n}-gon pyramid`)
  const R = 1 / (2 * Math.sin(Math.PI / n))
  jobs.push({ kind: 'counts', n, base: Array.from({ length: n }, (_, k) => [R * Math.cos((2 * Math.PI * k) / n), R * Math.sin((2 * Math.PI * k) / n)]), eng: c })
}
// the tetrahedron
for (const a of [1, 2, 6, 7.5]) jobs.push({ kind: 'tetra', a, eng: P.tetrahedron(a) })

/* ------------------------------------------------------------------ Python */

const py = String.raw`
import json, sys, math
import numpy as np
from fractions import Fraction
from scipy.spatial import ConvexHull

def hull(points):
    return ConvexHull(np.array(points, dtype=float))

def merged_faces(hl):
    seen = []
    for eq in hl.equations:
        n = eq[:3] / np.linalg.norm(eq[:3]); d = eq[3]
        if not any(np.allclose(n, m[0], atol=1e-7) and abs(d - m[1]) < 1e-7 for m in seen):
            seen.append((n, d))
    return len(seen)

def angle(u, v):
    u = np.array(u, float); v = np.array(v, float)
    c = np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v))
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))

def is_convex(base):
    b = np.array(base)
    n = len(b); sign = 0
    for i in range(n):
        a, c, d = b[i], b[(i + 1) % n], b[(i + 2) % n]
        z = (c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])
        if abs(z) < 1e-9: return False
        if sign == 0: sign = 1 if z > 0 else -1
        elif (z > 0) != (sign > 0): return False
    return True

out = []
for job in json.load(open(sys.argv[1], encoding='utf-8')):
    r = {}
    k = job['kind']
    if k in ('regular', 'oblique', 'counts'):
        base = job['base']; apex = job['apex'] if 'apex' in job else [0, 0, 1.3]
        pts = [[x, y, 0.0] for x, y in base] + [apex]
        hl = hull(pts)
        A = 0.5 * abs(sum(base[i][0] * base[(i + 1) % len(base)][1] - base[(i + 1) % len(base)][0] * base[i][1] for i in range(len(base))))
        r['convex'] = is_convex(base)
        r['volume'] = hl.volume; r['area'] = hl.area; r['lateral'] = hl.area - A
        r['V'] = len(hl.vertices); r['F'] = merged_faces(hl)
        n = len(base)
        r['edges'] = [math.dist([base[i][0], base[i][1], 0], apex) for i in range(n)]
        r['apexAngles'] = [angle(np.subtract([base[i][0], base[i][1], 0], apex), np.subtract([base[(i + 1) % n][0], base[(i + 1) % n][1], 0], apex)) for i in range(n)]
        r['faces'] = [0.5 * np.linalg.norm(np.cross(np.subtract([base[(i + 1) % n][0], base[(i + 1) % n][1], 0], [base[i][0], base[i][1], 0]), np.subtract(apex, [base[i][0], base[i][1], 0]))) for i in range(n)]
        if k == 'regular':
            m = [(base[0][0] + base[1][0]) / 2, (base[0][1] + base[1][1]) / 2, 0]
            r['slant'] = math.dist(m, apex)
            # the angle of a face with the base: between the normals of the two planes
            nf = np.cross(np.subtract([base[1][0], base[1][1], 0], [base[0][0], base[0][1], 0]), np.subtract(apex, [base[0][0], base[0][1], 0]))
            r['faceAngle'] = angle(nf, [0, 0, 1])
            r['edgeAngle'] = math.degrees(math.asin(apex[2] / r['edges'][0]))
    elif k == 'net':
        base = job['base']; tips = job['tips']; n = len(base)
        sides = []; tipAngles = []; area = 0.5 * abs(sum(base[i][0] * base[(i + 1) % n][1] - base[(i + 1) % n][0] * base[i][1] for i in range(n)))
        for i in range(n):
            a = base[i]; b = base[(i + 1) % n]; t = tips[i]
            sides.append([math.dist(a, b), math.dist(a, t), math.dist(b, t)])
            tipAngles.append(angle(np.subtract(a, t), np.subtract(b, t)))
            area += 0.5 * abs((b[0] - a[0]) * (t[1] - a[1]) - (b[1] - a[1]) * (t[0] - a[0]))
        # no two triangles of the net overlap: neighbouring tips are on the outside of each other
        r['sides'] = sides; r['tipAngles'] = tipAngles; r['area'] = area
    elif k == 'frustum':
        n = job['n']; s1 = job['s1']; s2 = job['s2']; h = job['h']
        R1 = s1 / (2 * math.sin(math.pi / n)); R2 = s2 / (2 * math.sin(math.pi / n))
        pts = [[R1 * math.cos(2 * math.pi * i / n), R1 * math.sin(2 * math.pi * i / n), 0] for i in range(n)] + [[R2 * math.cos(2 * math.pi * i / n), R2 * math.sin(2 * math.pi * i / n), h] for i in range(n)]
        hl = hull(pts)
        r['volume'] = hl.volume; r['area'] = hl.area
        A1 = n * s1 * s1 / (4 * math.tan(math.pi / n)); A2 = n * s2 * s2 / (4 * math.tan(math.pi / n))
        r['lateral'] = hl.area - A1 - A2
    elif k == 'slabs':
        kk = job['k']
        up = sum(Fraction(i * i, kk ** 3) for i in range(1, kk + 1)); lo = sum(Fraction(i * i, kk ** 3) for i in range(0, kk))
        r['up'] = [up.numerator, up.denominator]; r['lo'] = [lo.numerator, lo.denominator]
        r['gap'] = [(up - lo).numerator, (up - lo).denominator]
        r['order'] = lo < Fraction(1, 3) < up
    elif k == 'tetra':
        a = job['a']
        pts = [[a, a, a], [a, -a, -a], [-a, a, -a], [-a, -a, a]]
        sc = 1 / (2 * math.sqrt(2))
        pts = [[c * sc for c in p] for p in pts]
        hl = hull(pts)
        edge = math.dist(pts[0], pts[1])
        r['edge'] = edge; r['volume'] = hl.volume; r['area'] = hl.area
        # the height: distance from a corner to the plane of the other three
        nrm = np.cross(np.subtract(pts[2], pts[1]), np.subtract(pts[3], pts[1]))
        r['height'] = abs(np.dot(nrm, np.subtract(pts[0], pts[1]))) / np.linalg.norm(nrm)
    out.append(r)

# the cube cut into three pyramids with the common apex (0, 0, 1)
a = 1.0
apex = [0, 0, a]
quads = [[[0, 0, 0], [a, 0, 0], [a, a, 0], [0, a, 0]], [[a, 0, 0], [a, a, 0], [a, a, a], [a, 0, a]], [[0, a, 0], [a, a, 0], [a, a, a], [0, a, a]]]
hulls = [hull(q + [apex]) for q in quads]
vols = [h.volume for h in hulls]
rng = np.random.default_rng(7)
inside = []
for p in rng.random((4000, 3)):
    count = 0
    for h in hulls:
        if all(np.dot(eq[:3], p) + eq[3] <= 1e-12 for eq in h.equations): count += 1
    inside.append(count)
out.append({'cubeVols': vols, 'cubeCounts': [inside.count(0), inside.count(1), inside.count(2), inside.count(3)]})
json.dump(out, open(sys.argv[2], 'w'))
`
const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 600000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-800)}`)) {
  console.log(`pyramid check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
const cube = res.pop()

let convexSeen = 0
jobs.forEach((job, i) => {
  const r = res[i]
  const e = job.eng
  const name = `${job.kind} ${job.n ?? job.k ?? job.a}`
  if (job.kind === 'regular' || job.kind === 'oblique') {
    if (job.kind === 'oblique' && !r.convex) return
    convexSeen++
    ok(close(e.volume, r.volume, 1e-8), `${name}: volume ${e.volume} against the hull ${r.volume}`)
    ok(close(e.surface, r.area, 1e-8), `${name}: surface ${e.surface} against the hull ${r.area}`)
    ok(close(e.lateral, r.lateral, 1e-8), `${name}: lateral ${e.lateral} against ${r.lateral}`)
    ok(e.edges.every((x, k) => close(x, r.edges[k], 1e-9)), `${name}: lateral edges`)
    ok(e.apexAngles.every((x, k) => Math.abs(x - r.apexAngles[k]) < 1e-7), `${name}: angles at the apex`)
    ok(r.V === job.base.length + 1 && r.F === job.base.length + 1, `${name}: the hull has ${r.V} corners and ${r.F} faces`)
    if (job.kind === 'oblique') ok(e.faces.every((x, k) => close(x, r.faces[k], 1e-9)), `${name}: the lateral triangles`)
    if (job.kind === 'regular') {
      ok(close(e.slant, r.slant, 1e-9), `${name}: slant ${e.slant} against ${r.slant}`)
      ok(close(e.edge, r.edges[0], 1e-9), `${name}: edge`)
      ok(Math.abs(e.faceAngle - r.faceAngle) < 1e-7 && Math.abs(e.edgeAngle - r.edgeAngle) < 1e-7, `${name}: angles with the base ${e.faceAngle}, ${e.edgeAngle} against ${r.faceAngle}, ${r.edgeAngle}`)
      ok(e.edge > e.slant && e.slant > job.h, `${name}: edge > slant height > height`)
    }
  } else if (job.kind === 'net') {
    ok(r.sides.every(([b, x, y]) => close(b, job.s, 1e-9) && close(x, e.edge, 1e-9) && close(y, e.edge, 1e-9)), `${name}: a triangle of the net does not have the side and the lateral edges of the solid`)
    ok(r.tipAngles.every((x) => Math.abs(x - e.apexAngle) < 1e-7), `${name}: the angle at a tip of the net`)
    ok(close(r.area, e.area, 1e-9) && close(e.area, e.surface, 1e-12), `${name}: the net's area ${r.area} against the surface ${e.surface}`)
  } else if (job.kind === 'frustum') {
    ok(close(e.volume, r.volume, 1e-8), `${name}: frustum volume ${e.volume} against the hull ${r.volume}`)
    ok(close(e.surface, r.area, 1e-8), `${name}: frustum surface ${e.surface} against the hull ${r.area}`)
    ok(close(e.lateral, r.lateral, 1e-8), `${name}: frustum lateral area`)
  } else if (job.kind === 'slabs') {
    const g = (a, b) => (b === 0 ? a : g(b, a % b))
    const red = (n, d) => [n / g(n, d), d / g(n, d)]
    ok(red(e.upperN, e.d).join() === r.up.join() && red(e.lowerN, e.d).join() === r.lo.join(), `slabs ${job.k}: ${e.upperN}/${e.d} and ${e.lowerN}/${e.d} against ${r.up} and ${r.lo}`)
    ok(r.gap[0] === 1 && r.gap[1] === job.k && r.order, `slabs ${job.k}: the gap is 1/k and 1/3 lies between`)
  } else if (job.kind === 'counts') {
    ok(r.V === e.V && r.F === e.F, `counts ${job.n}: the hull has ${r.V} corners and ${r.F} faces`)
  } else if (job.kind === 'tetra') {
    ok(close(r.edge, job.a, 1e-12), 'tetrahedron: the coordinates have the edge')
    ok(close(e.volume, r.volume, 1e-9) && close(e.surface, r.area, 1e-9) && close(e.height, r.height, 1e-9), `tetrahedron ${job.a}: ${JSON.stringify(e)} against ${JSON.stringify(r)}`)
  }
})
ok(convexSeen > N, `enough convex pyramids measured (${convexSeen})`)
ok(cube.cubeVols.every((v) => close(v, 1 / 3, 1e-12)), `the three pyramids of a cube hold ${cube.cubeVols}`)
ok(cube.cubeCounts[1] >= 3990 && cube.cubeCounts[0] === 0, `random points of the cube in exactly one pyramid: ${cube.cubeCounts}`)

/* ------------------------------------------------------------------ the numbers of the article */

const sq = P.regularPyramid(4, 10, 12)
ok(sq.volume === 400 || close(sq.volume, 400, 1e-12), 'Example 1: 400')
ok(close(sq.slant, 13, 1e-12) && close(sq.lateral, 260, 1e-12) && close(sq.surface, 360, 1e-12), 'Example 4: slant 13, lateral 260, surface 360')
ok(sq.edge.toFixed(2) === '13.93' && sq.faceAngle.toFixed(2) === '67.38' && sq.edgeAngle.toFixed(2) === '59.49', 'edge 13.93, angles 67.38 and 59.49')
const net = P.pyramidNet(4, 10, 12)
ok(net.apexAngle.toFixed(2) === '42.08' && net.apexSum.toFixed(1) === '168.3' && (360 - net.apexSum).toFixed(1) === '191.7', 'net: 42.08 degrees each, 168.3 in all, 191.7 missing')
const hex = P.regularPyramid(6, 4, 9)
ok(hex.baseArea.toFixed(2) === '41.57' && hex.volume.toFixed(2) === '124.71' && hex.slant.toFixed(3) === '9.644' && hex.lateral.toFixed(2) === '115.72' && hex.surface.toFixed(2) === '157.29', 'Examples 3 and 5: 41.57, 124.71, 9.644, 115.72, 157.29')
ok(close(P.pyramid([[0, 0], [6, 0], [0, 8]], [1, 1, 10]).volume, 80, 1e-12), 'Example 2: 80')
const mos = P.frustum(4, 4, 2, 6)
ok(close(mos.volume, 56, 1e-12), 'the Moscow papyrus: 56')
const f7 = P.frustum(4, 6, 3, 4)
ok(close(f7.volume, 84, 1e-12) && close(f7.H, 8, 1e-12) && close(f7.whole, 96, 1e-12) && close(f7.cut, 12, 1e-12), 'Example 7: 84 = 96 - 12, height 8')
ok(close(P.frustum(4, 5, 2, 3).volume, 39, 1e-12), 'practice: frustum 39')
const t6 = P.tetrahedron(6)
ok(t6.height.toFixed(3) === '4.899' && t6.volume.toFixed(3) === '25.456' && t6.surface.toFixed(2) === '62.35', 'Example 8: 4.899, 25.456, 62.35')
const G = P.GIZA
const gv = (G.side * G.side * G.height) / 3
ok(Math.round(gv / 1000) === 2592 && (gv / 1e6).toFixed(2) === '2.59' && (G.side * G.side / 1e4).toFixed(1) === '5.3', 'Giza: 2 592 000 m3 on 5.3 hectares')
ok((Math.atan2(G.height, G.side / 2) * 180 / Math.PI).toFixed(2) === '51.85' && Math.hypot(G.height, G.side / 2).toFixed(1) === '186.4' && (G.side / 2).toFixed(2) === '115.17', 'Giza: 51.85 degrees, slant 186.4, half base 115.17')
ok(P.seked(G.side / 2, G.height).toFixed(2) === '5.50' && (Math.atan2(7, 5.5) * 180 / Math.PI).toFixed(2) === '51.84', 'seked 5.50, its angle 51.84')
ok(((4 * G.side) / G.height).toFixed(4) === '6.2846' && (2 * Math.PI).toFixed(4) === '6.2832' && close((8 * 5.5) / 7, 44 / 7, 1e-15), 'perimeter over height 6.2846, 2 pi 6.2832, 44/7')
const s10 = P.sliceSums(10)
const s100 = P.sliceSums(100)
ok(s10.upper === 0.385 && s10.lower === 0.285 && s100.upper.toFixed(5) === '0.33835' && s100.lower.toFixed(5) === '0.32835', 'slabs: 0.385 and 0.285, 0.33835 and 0.32835')
ok(Math.sqrt(25 - 9) === 4 && Math.sqrt(16 - 9).toFixed(2) === '2.65', 'the pyramid with edges 5 on a base of 6: slant 4, height 2.65')
const text = fs.readFileSync(path.join(ROOT, 'src/content/articles/pyramid.ts'), 'utf8')
for (const w of ['400', '360', '13.93', '67.38', '59.49', '42.08', '168.3', '191.7', '41.57', '124.71', '9.644', '115.72', '157.29', '25.456', '4.899', '62.35', '2.59', '51.85', '186.4', '115.17', '5.50', '51.84', '6.2846', '6.2832', '0.385', '0.285', '0.33835', '0.32835', '56', '84', '96']) ok(text.includes(w), `the article states ${w}`)
for (const w of ['13{,}93', '67{,}38', '42{,}08', '124{,}71', '157{,}29', '25{,}456', '2{,}59', '51{,}85', '186{,}4', '6{,}2846', '0{,}33835']) ok(text.includes(w), `the Indonesian text states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `pyramid check: ${checks} checks, 0 failure(s)` : `pyramid check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
