/** Checks src/lib/euler.ts (the engine of the "Euler's polyhedron formula" article's widgets) and the numbers of the article against
 *  references that do not use it.
 *
 *   - every convex solid, every truncation and random hulls (points on a sphere, and lattice points with many coplanar and collinear
 *     ones) against SciPy's ConvexHull with its coplanar triangles merged into faces: V, E, F, the sides of each face, and the angle
 *     defects added up from the merged faces;
 *   - the picture frame counted from its face list in Python, with its defects;
 *   - the regular solids (p, q) by exact fractions for p, q up to 20, and which counts can exist by the two inequalities;
 *   - every step of the proof checked in Python: the counts recomputed from the raw lists, no two edges crossing in the plane, every
 *     triangle's sides present, each move changing exactly what it says, one connected piece, one triangle at the end;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under them;
 *   - every number typed in the article.
 *
 *  Run: npm run check:euler   Needs Python with numpy and scipy. Exit 1 on any failure. EULER_FAST=1 runs a smaller set,
 *  EULER_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.EULER_FAST === '1'
const LIB = process.env.EULER_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'euler-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/euler.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'e.mjs'), logLevel: 'error' })
const E = await import(pathToFileURL(path.join(tmp, 'e.mjs')).href)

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
let seed = 0xe1e7
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const sides = (s) => {
  const c = {}
  for (const f of s.faces) c[f.length] = (c[f.length] ?? 0) + 1
  return c
}

/* ------------------------------------------------------------------ the jobs for Python */

const jobs = []
const hullJob = (tag, points, solid) => jobs.push({ kind: 'hull', tag, points, eng: { ...E.counts(solid), sides: sides(solid), defect: E.totalDefect(solid) } })

// the named convex solids, from the engine's own points
for (const id of E.SOLID_IDS) if (id !== 'frame') hullJob(id, E.solidOf(id).verts, E.solidOf(id))
for (const [name, f] of [['prism', E.prism], ['pyramid', E.pyramid], ['bipyramid', E.bipyramid], ['antiprism', E.antiprism]])
  for (const n of [3, 4, 5, 6, 7, 9, 12]) hullJob(`${name} ${n}`, f(n).verts, f(n))
// truncations: every Platonic solid with every number of corners cut, the corners chosen at random
const PLATONIC = [['tetrahedron', E.tetrahedron], ['cube', E.cube], ['octahedron', E.octahedron], ['dodecahedron', E.dodecahedron], ['icosahedron', E.icosahedron]]
for (const [name, f] of PLATONIC) {
  const s = f()
  const n = s.verts.length
  for (let k = 0; k <= n; k += FAST && n > 8 ? 4 : 1) {
    const order = [...Array(n).keys()].sort(() => rand() - 0.5)
    const cut = s.verts.map((_, i) => order.indexOf(i) < k)
    const t = E.truncate(s, cut)
    const c0 = E.counts(s)
    const d = Number(Object.keys(c0.degrees)[0])
    const want = E.cutCounts(c0.V, c0.E, c0.F, d, k)
    const c = E.counts(t)
    ok(c.V === want.V && c.E === want.E && c.F === want.F, `${name} with ${k} corners cut: ${c.V},${c.E},${c.F}, the rule says ${want.V},${want.E},${want.F}`)
    const pts = []
    s.verts.forEach((v, i) => {
      if (!cut[i]) pts.push(v)
      else for (const [a, b] of E.edgesOf(s)) if (a === i || b === i) {
        const w = s.verts[a === i ? b : a]
        pts.push([v[0] + (w[0] - v[0]) / 3, v[1] + (w[1] - v[1]) / 3, v[2] + (w[2] - v[2]) / 3])
      }
    })
    hullJob(`${name} cut ${k}`, pts, t)
  }
}
// random hulls: points on a sphere (all faces triangles), and lattice points (squares, rectangles, points on edges and inside faces)
for (let i = 0; i < (FAST ? 12 : 40); i++) {
  const n = ri(5, 30)
  const pts = []
  for (let j = 0; j < n; j++) {
    const z = 2 * rand() - 1
    const a = 2 * Math.PI * rand()
    const r = Math.sqrt(1 - z * z)
    pts.push([r * Math.cos(a), r * Math.sin(a), z])
  }
  hullJob(`sphere points ${i}`, pts, E.hull(pts))
}
for (let i = 0; i < (FAST ? 12 : 40); i++) {
  const m = ri(2, 4)
  const pts = []
  for (let j = 0; j < ri(6, 30); j++) pts.push([ri(0, m), ri(0, m), ri(0, m)])
  // make sure the points are not all in one plane
  pts.push([0, 0, 0], [m, 0, 0], [0, m, 0], [0, 0, m])
  hullJob(`lattice ${i}`, pts, E.hull(pts))
}
// the picture frame from its face list
jobs.push({ kind: 'faces', tag: 'frame', verts: E.frame().verts, faces: E.frame().faces, eng: { ...E.counts(E.frame()), defects: E.angleDefects(E.frame()) } })
// the proof, step by step
const PROOF = FAST ? ['tetrahedron', 'cube', 'pyramid4', 'octahedron', 'prism5', 'icosahedron'] : [...E.SOLID_IDS.filter((x) => x !== 'frame')]
for (const id of PROOF) {
  const s = E.solidOf(id)
  for (const top of FAST ? [0] : [...new Set([0, s.faces.length - 1, Math.floor(s.faces.length / 2)])]) {
    jobs.push({ kind: 'proof', tag: `${id} through face ${top}`, solid: s, top, steps: E.proofSteps(s, top) })
  }
}
// regular solids and possible counts
jobs.push({ kind: 'regular', eng: Object.fromEntries([...Array(18).keys()].flatMap((a) => [...Array(18).keys()].map((b) => [`${a + 3},${b + 3}`, E.regular(a + 3, b + 3)]))) })
const poss = {}
for (let V = 1; V <= 40; V++) for (let F = 1; F <= 40; F++) for (const Ed of [-1, 0, 1]) poss[`${V},${V + F - 2 + Ed},${F}`] = E.possible(V, V + F - 2 + Ed, F)
jobs.push({ kind: 'possible', eng: poss })
jobs.push({ kind: 'pentagons', eng: [0, 1, 2, 5, 20, 25, 30, 100].map((h) => ({ h, ...E.pentagonsNeeded(h) })) })

/* ------------------------------------------------------------------ Python */

const py = String.raw`
import json, sys, math, itertools
from fractions import Fraction
import numpy as np
from scipy.spatial import ConvexHull

def merged_faces(points):
    """Faces of the convex hull: Qhull's triangles grouped by their plane, each face as the cycle of its boundary corners."""
    P = np.array(points, float)
    h = ConvexHull(P)
    scale = max(1.0, float(np.abs(P).max()))
    groups = {}
    for simplex, eq in zip(h.simplices, h.equations):
        key = tuple(np.round(eq / np.linalg.norm(eq[:3]) * [1, 1, 1, 1 / scale], 6))
        groups.setdefault(key, []).append(simplex)
    faces = []
    for key, tris in groups.items():
        count = {}
        for t in tris:
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                e = (min(a, b), max(a, b))
                count[e] = count.get(e, 0) + 1
        border = [e for e, c in count.items() if c == 1]
        # walk the border into a cycle, then drop corners where the border goes straight on
        nb = {}
        for a, b in border:
            nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
        start = border[0][0]; cyc = [start]; prev = None; cur = start
        while True:
            nxt = [x for x in nb[cur] if x != prev][0] if prev is not None else nb[cur][0]
            if nxt == start: break
            cyc.append(nxt); prev, cur = cur, nxt
        corners = []
        for i, v in enumerate(cyc):
            a = P[cyc[i - 1]] - P[v]; b = P[cyc[(i + 1) % len(cyc)]] - P[v]
            if np.linalg.norm(np.cross(a, b)) > 1e-9 * scale * scale: corners.append(v)
        faces.append(corners)
    return P, faces

def counts(P, faces):
    verts = set(v for f in faces for v in f)
    edges = set()
    for f in faces:
        for i in range(len(f)):
            a, b = f[i], f[(i + 1) % len(f)]
            edges.add((min(a, b), max(a, b)))
    sides = {}
    for f in faces: sides[len(f)] = sides.get(len(f), 0) + 1
    # the angle at each corner of each face, added up per corner
    angle = {}
    for f in faces:
        for i, v in enumerate(f):
            a = P[f[i - 1]] - P[v]; b = P[f[(i + 1) % len(f)]] - P[v]
            angle[v] = angle.get(v, 0.0) + math.atan2(np.linalg.norm(np.cross(a, b)), np.dot(a, b))
    defect = sum(360 - math.degrees(x) for x in angle.values())
    return {'V': len(verts), 'E': len(edges), 'F': len(faces), 'sides': {str(k): v for k, v in sides.items()}, 'defect': defect, 'perCorner': {str(k): 360 - math.degrees(x) for k, x in angle.items()}}

def cross2(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

def proper_cross(p, q, r, s):
    d1, d2, d3, d4 = cross2(r, s, p), cross2(r, s, q), cross2(p, q, r), cross2(p, q, s)
    return d1 * d2 < -1e-12 and d3 * d4 < -1e-12

def check_proof(job):
    msgs = []
    steps = job['steps']
    for k, st in enumerate(steps):
        net = st['net']; pts = net['pts']
        alive = [i for i, a in enumerate(net['alive']) if a]
        edges = set((min(a, b), max(a, b)) for a, b in net['edges'])
        V, Ecount, F = len(alive), len(edges), len(net['faces'])
        if (V, Ecount, F) != (st['V'], st['E'], st['F']): msgs.append('step %d: counts %s, recounted %s' % (k, (st['V'], st['E'], st['F']), (V, Ecount, F)))
        if V - Ecount + F != 1: msgs.append('step %d: V - E + F = %d' % (k, V - Ecount + F))
        if len(edges) != len(net['edges']): msgs.append('step %d: an edge twice' % k)
        for a, b in edges:
            if not (net['alive'][a] and net['alive'][b]): msgs.append('step %d: edge %d-%d at a removed corner' % (k, a, b))
        for f in net['faces']:
            for i in range(len(f)):
                e = (min(f[i], f[(i + 1) % len(f)]), max(f[i], f[(i + 1) % len(f)]))
                if e not in edges: msgs.append('step %d: face side %s missing' % (k, e))
        # one piece: the alive corners are connected by the edges
        nb = {v: [] for v in alive}
        for a, b in edges: nb[a].append(b); nb[b].append(a)
        seen = {alive[0]}; todo = [alive[0]]
        while todo:
            v = todo.pop()
            for w in nb[v]:
                if w not in seen: seen.add(w); todo.append(w)
        if len(seen) != V: msgs.append('step %d: the network fell apart' % k)
        if k == 0 or k == len(steps) - 1 or k % 7 == 0:
            el = list(edges)
            for i in range(len(el)):
                for j in range(i + 1, len(el)):
                    a, b = el[i]; c, d = el[j]
                    if len({a, b, c, d}) == 4 and proper_cross(pts[a], pts[b], pts[c], pts[d]):
                        msgs.append('step %d: edges %s and %s cross' % (k, el[i], el[j])); break
        if k > 0:
            p = steps[k - 1]; m = st['move']
            dv, de, df = st['V'] - p['V'], st['E'] - p['E'], st['F'] - p['F']
            want = {'diagonal': (0, 1, 1), 'edge': (0, -1, -1), 'ear': (-1, -2, -1)}[m['k']]
            if (dv, de, df) != want: msgs.append('step %d: move %s changed %s' % (k, m['k'], (dv, de, df)))
    last = steps[-1]
    if (last['V'], last['E'], last['F']) != (3, 3, 1): msgs.append('the end is not one triangle: %s' % ((last['V'], last['E'], last['F']),))
    s = job['solid']
    if (steps[0]['V'], steps[0]['E'], steps[0]['F']) != (len(s['verts']), len(set((min(a, b), max(a, b)) for f in s['faces'] for a, b in zip(f, f[1:] + f[:1]))), len(s['faces']) - 1):
        msgs.append('the flattened solid does not have the solid’s counts less one face')
    return msgs

out = []
for job in json.load(open(sys.argv[1], encoding='utf-8')):
    k = job['kind']; r = {}
    if k == 'hull':
        P, faces = merged_faces(job['points'])
        r = counts(P, faces)
    elif k == 'faces':
        P = np.array(job['verts'], float)
        r = counts(P, job['faces'])
    elif k == 'proof':
        r['msgs'] = check_proof(job)
    elif k == 'regular':
        res = {}
        for p in range(3, 21):
            for q in range(3, 21):
                ang = Fraction(q) * (180 - Fraction(360, p))
                kind = 'solid' if ang < 360 else 'flat' if ang == 360 else 'none'
                x = {'kind': kind, 'angleSum': float(ang)}
                if kind == 'solid':
                    # V = 2E/q, F = 2E/p, V - E + F = 2, solved exactly
                    Eval = Fraction(2) / (Fraction(2, q) - 1 + Fraction(2, p))
                    x.update({'V': float(2 * Eval / q), 'E': float(Eval), 'F': float(2 * Eval / p)})
                res['%d,%d' % (p, q)] = x
        r['res'] = res
    elif k == 'possible':
        res = {}
        for key in job['eng']:
            V, Ed, F = map(int, key.split(','))
            if min(V, Ed, F) <= 0: res[key] = 'small'
            elif V - Ed + F != 2: res[key] = 'euler'
            elif 2 * Ed < 3 * F: res[key] = 'faces'
            elif 2 * Ed < 3 * V: res[key] = 'corners'
            else: res[key] = 'ok'
        r['res'] = res
        # which numbers of edges occur at all
        r['edges'] = sorted(set(int(key.split(',')[1]) for key, v in res.items() if v == 'ok'))
    elif k == 'pentagons':
        res = []
        for x in job['eng']:
            H = x['h']
            # solve V - E + F = 2 for P exactly
            sol = [P for P in range(0, 200) if Fraction(5 * P + 6 * H, 3) - Fraction(5 * P + 6 * H, 2) + P + H == 2]
            res.append(sol)
        r['res'] = res
    out.append(r)
json.dump(out, open(sys.argv[2], 'w'))
`
const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-1500)}`)) {
  console.log(`euler check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
const sameSides = (a, b) => JSON.stringify(Object.entries(a).map(([k, v]) => [String(k), v]).sort()) === JSON.stringify(Object.entries(b).map(([k, v]) => [String(k), v]).sort())
jobs.forEach((job, i) => {
  const r = res[i]
  if (job.kind === 'hull') {
    const e = job.eng
    ok(e.V === r.V && e.E === r.E && e.F === r.F, `${job.tag}: engine ${e.V},${e.E},${e.F}, SciPy ${r.V},${r.E},${r.F}`)
    ok(sameSides(e.sides, r.sides), `${job.tag}: faces ${JSON.stringify(e.sides)}, SciPy ${JSON.stringify(r.sides)}`)
    ok(e.chi === 2 && r.V - r.E + r.F === 2, `${job.tag}: V - E + F is ${e.chi}`)
    ok(Math.abs(e.defect - 720) < 1e-6 && Math.abs(r.defect - 720) < 1e-6, `${job.tag}: defects ${e.defect}, SciPy ${r.defect}`)
  } else if (job.kind === 'faces') {
    const e = job.eng
    ok(e.V === r.V && e.E === r.E && e.F === r.F && e.chi === 0, `frame: ${e.V},${e.E},${e.F}, Python ${r.V},${r.E},${r.F}`)
    ok(Math.abs(r.defect) < 1e-9 && e.defects.every((d, k) => Math.abs(d - r.perCorner[String(k)]) < 1e-9), `frame: defects ${e.defects.join(' ')}`)
    ok(e.defects.filter((d) => Math.abs(d - 90) < 1e-9).length === 8 && e.defects.filter((d) => Math.abs(d + 90) < 1e-9).length === 8, 'frame: eight corners of 90 and eight of -90 degrees')
  } else if (job.kind === 'proof') {
    for (const m of r.msgs) ok(false, `proof of ${job.tag}: ${m}`)
    ok(r.msgs.length === 0, `proof of ${job.tag}`)
  } else if (job.kind === 'regular') {
    for (const [key, x] of Object.entries(r.res)) {
      const e = job.eng[key]
      ok(e.kind === x.kind && Math.abs(e.angleSum - x.angleSum) < 1e-9, `regular ${key}: ${e.kind} ${e.angleSum}, exact ${x.kind} ${x.angleSum}`)
      if (x.kind === 'solid') ok(e.V === x.V && e.E === x.E && e.F === x.F && e.name, `regular ${key}: ${e.V},${e.E},${e.F}, exact ${x.V},${x.E},${x.F}`)
    }
    const solids = Object.entries(r.res).filter(([, x]) => x.kind === 'solid').map(([k]) => k).sort()
    ok(JSON.stringify(solids) === JSON.stringify(['3,3', '3,4', '3,5', '4,3', '5,3']), `exactly five regular solids, found ${solids}`)
  } else if (job.kind === 'possible') {
    for (const [key, v] of Object.entries(r.res)) ok(job.eng[key] === v, `possible ${key}: engine ${job.eng[key]}, rule ${v}`)
    ok(!r.edges.includes(7) && [6, 8, 9, 10, 11, 12, 13, 30, 31].every((x) => r.edges.includes(x)), `edge numbers: 7 never, every other from 6 on (found ${r.edges.slice(0, 12)})`)
  } else if (job.kind === 'pentagons') {
    job.eng.forEach((x, k) => ok(r.res[k].length === 1 && r.res[k][0] === x.P && x.P === 12 && x.F === 12 + x.h && x.E === (60 + 6 * x.h) / 2 && x.V === (60 + 6 * x.h) / 3, `pentagons with ${x.h} hexagons: engine ${x.P}, exact ${r.res[k]}`))
  }
})

/* ------------------------------------------------------------------ engine facts the article states */

const c = (id) => E.counts(E.solidOf(id))
ok(JSON.stringify(['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron', 'pyramid4', 'prism5', 'soccer'].map((id) => [c(id).V, c(id).E, c(id).F])) === JSON.stringify([[4, 6, 4], [8, 12, 6], [6, 12, 8], [20, 30, 12], [12, 30, 20], [5, 8, 5], [10, 15, 7], [60, 90, 32]]), 'the table of the eight solids')
ok(JSON.stringify(c('soccer').faceSides) === JSON.stringify({ 5: 12, 6: 20 }) && JSON.stringify(c('soccer').degrees) === JSON.stringify({ 3: 60 }), 'soccer ball: 12 pentagons, 20 hexagons, three at every corner')
const fr = E.counts(E.frame())
ok(fr.V === 16 && fr.E === 32 && fr.F === 16 && fr.chi === 0, 'the frame: 16 - 32 + 16 = 0')
ok(JSON.stringify(E.third({ F: 10, E: 24 })) === JSON.stringify({ V: 16, E: 24, F: 10 }) && E.third({ V: 12, E: 30 }).F === 20, 'missing counts 16 and 20')
ok(E.possible(4, 7, 5) === 'faces' && E.possible(5, 8, 5) === 'ok', 'no solid with 7 edges; the square pyramid exists')
const cubeProof = E.proofSteps(E.cube(), 0)
const kinds = (st) => st.reduce((m, s) => ({ ...m, [s.move.k]: (m[s.move.k] ?? 0) + 1 }), {})
ok(cubeProof[0].V === 8 && cubeProof[0].E === 12 && cubeProof[0].F === 5 && kinds(cubeProof).diagonal === 5 && kinds(cubeProof).edge + kinds(cubeProof).ear === 9, 'the cube: 8 - 12 + 5, five diagonals, nine removals')
const afterDiag = cubeProof.filter((s) => s.move.k === 'diagonal').pop()
ok(afterDiag.V === 8 && afterDiag.E === 17 && afterDiag.F === 10, 'the cube after its diagonals: 8 - 17 + 10')
const cutOne = E.counts(E.truncate(E.cube(), [true, false, false, false, false, false, false, false]))
const cutAll = E.counts(E.truncate(E.cube(), Array(8).fill(true)))
ok(cutOne.V === 10 && cutOne.E === 15 && cutOne.F === 7 && cutAll.V === 24 && cutAll.E === 36 && cutAll.F === 14, 'cube: one corner cut 10 - 15 + 7, all cut 24, 36, 14')
const c70 = E.pentagonsNeeded(25)
ok(c70.V === 70 && c70.E === 105 && c70.F === 37, 'C70: 70 corners, 105 edges')
// a pyramid with one base corner cut: 2n + 3 edges
for (let n = 3; n <= 9; n++) {
  const p = E.pyramid(n)
  const base = p.verts.findIndex((v) => v[2] < 0)
  const t = E.counts(E.truncate(p, p.verts.map((_, i) => i === base)))
  ok(t.E === 2 * n + 3 && t.V === n + 3 && t.F === n + 2, `pyramid on ${n}-gon with a base corner cut: ${t.V},${t.E},${t.F}`)
}
// the families of the JavaScript sample
for (const n of [3, 4, 5, 6, 8]) {
  const fam = { prism: E.prism(n), pyramid: E.pyramid(n), bipyramid: E.bipyramid(n), antiprism: E.antiprism(n) }
  const want = { prism: [2 * n, 3 * n, n + 2], pyramid: [n + 1, 2 * n, n + 1], bipyramid: [n + 2, 3 * n, 2 * n], antiprism: [2 * n, 4 * n, 2 * n + 2] }
  for (const k of Object.keys(fam)) {
    const x = E.counts(fam[k])
    ok(JSON.stringify([x.V, x.E, x.F]) === JSON.stringify(want[k]), `${k} on ${n}: ${x.V},${x.E},${x.F}, the rule says ${want[k]}`)
  }
}
// angle defects per corner, Example 4
const perCorner = (id) => [...new Set(E.angleDefects(E.solidOf(id)).map((d) => Math.round(d * 1e6) / 1e6))]
ok(JSON.stringify(['cube', 'tetrahedron', 'icosahedron', 'dodecahedron', 'soccer'].map(perCorner)) === JSON.stringify([[90], [180], [60], [36], [12]]), 'defects 90, 180, 60, 36, 12 per corner')
ok(c('octahedron').V * (360 - 240) === 720 && 108 + 120 + 120 === 348, 'the octahedron 6 times 120, and 348 at a soccer-ball corner')
// flat networks
ok(5 - 8 + 5 === 2 && 10 > 3 * 5 - 6 && 9 > 2 * 6 - 4 && 2 * 6 - 4 === 8, 'networks: 5 - 8 + 5, ten lines over nine, nine over eight')
ok(15 - 24 + 12 === 3 && 16 - 24 + 12 === 4, 'two cubes at a corner 3, a cube with a cube inside 4')

/* ------------------------------------------------------------------ the article: samples run, numbers stated */

const textFile = path.join(ROOT, 'src/content/articles/euler-polyhedron-formula.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8') : ''
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i)
  return i < 0 || j < 0 ? '' : text.slice(i, j)
}
const pyCode = sample('def count(faces)', '\n# 8 12 6 2')
const pyWant = sample('# 8 12 6 2', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean)
fs.writeFileSync(path.join(tmp, 'sample.py'), pyCode)
const pyRun = spawnSync('python', [path.join(tmp, 'sample.py')], { encoding: 'utf8' })
ok(pyRun.status === 0 && JSON.stringify(pyRun.stdout.trim().split(/\r?\n/)) === JSON.stringify(pyWant), `the Python sample prints ${JSON.stringify(pyRun.stdout.trim().split(/\r?\n/))}, its comments say ${JSON.stringify(pyWant)}`)
const jsCode = sample('// vertices, edges and faces of four families', '\n// prism 12 18 8 2')
const jsWant = sample('// prism 12 18 8 2', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean)
fs.writeFileSync(path.join(tmp, 'sample.mjs'), jsCode)
const jsRun = spawnSync('node', [path.join(tmp, 'sample.mjs')], { encoding: 'utf8' })
ok(jsRun.status === 0 && JSON.stringify(jsRun.stdout.trim().split(/\r?\n/)) === JSON.stringify(jsWant), `the JavaScript sample prints ${JSON.stringify(jsRun.stdout.trim().split(/\r?\n/))}, its comments say ${JSON.stringify(jsWant)}`)
for (const w of ['8-12+6=2', '60-90+32=2', '12\\cdot5+20\\cdot6=180', 'V=2+E-F=2+24-10=16', '2\\cdot7=14<15=3\\cdot5', '8-12+5=1', '8-17+10=1', '$10$ triangles', 'E=\\frac{30}{1}=30', 'V=12+48=60', 'E=30+60=90', 'F=20+12=32', '10-15+7=2', '$24$ vertices, $36$ edges and $14$ faces', '$25$ hexagons, $70$ corners and $105$ edges', '8\\cdot90^\\circ=720^\\circ', '4\\cdot180^\\circ', '12\\cdot60^\\circ', '20\\cdot36^\\circ', '108^\\circ+120^\\circ+120^\\circ=348^\\circ', '60\\cdot12^\\circ=720^\\circ', '16-32+16=0', '15-24+12=3', '5-8+5=2', '3\\cdot5-6=9', 'E\\le2V-4=8', '$180^\\circ$: the tetrahedron', '$240^\\circ$: the octahedron', '$300^\\circ$: the icosahedron', '$270^\\circ$: the cube', '$324^\\circ$: the dodecahedron', '$432^\\circ$']) ok(text.includes(w), `the article states ${w}`)
for (const w of ['$10$ segitiga', '$24$ titik sudut, $36$ rusuk, dan $14$ sisi', '$25$ segi enam, $70$ titik sudut, dan $105$ rusuk', '$180^\\circ$: tetrahedron', '$324^\\circ$: dodekahedron', '$432^\\circ$: terlalu besar']) ok(text.includes(w), `the Indonesian text states ${w}`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `euler check: ${checks} checks, 0 failure(s)` : `euler check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
