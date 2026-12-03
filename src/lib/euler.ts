/* Euler's polyhedron formula: solids as corner points and faces, their counts V, E, F, the angle defects of Descartes,
 * corners cut off (the soccer ball), the five Platonic solids from (p, q), which counts a convex solid can have, and the
 * proof by flattening a solid into a network and taking it apart one triangle at a time.
 *
 * Every solid is a list of points and a list of faces, each face the indices of its corners in order, counterclockwise
 * seen from outside. A convex solid is built by `hull` from its points alone, so nothing about its faces is typed by hand. */

export type Vec3 = [number, number, number]
export type Vec2 = [number, number]

export interface Solid {
  verts: Vec3[]
  faces: number[][]
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const mul = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: Vec3): number => Math.sqrt(dot(a, a))
const unit = (a: Vec3): Vec3 => mul(a, 1 / len(a))

/* ------------------------------------------------------------------------------------------------ the convex hull */

/** The convex solid spanned by the points: every plane through three of them that has all the others on one side is a face,
 *  and the points on that plane, in order around it, are its corners (a point inside a face or inside an edge is dropped).
 *  O(n⁴), fine for the 60 corners of a soccer ball. */
export function hull(points: Vec3[]): Solid {
  const scaleOf = Math.max(1e-9, ...points.map((p) => len(p)))
  const eps = 1e-7 * scaleOf
  // equal points count once
  const pts: Vec3[] = []
  for (const p of points) if (!pts.some((q) => len(sub(p, q)) < eps)) pts.push(p)
  const n = pts.length
  const seen = new Set<string>()
  const rawFaces: { normal: Vec3; on: number[] }[] = []
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        const c = cross(sub(pts[j], pts[i]), sub(pts[k], pts[i]))
        if (len(c) < eps * scaleOf) continue
        let normal = unit(c)
        const d = dot(normal, pts[i])
        let above = 0
        let below = 0
        const on: number[] = []
        for (let m = 0; m < n; m++) {
          const s = dot(normal, pts[m]) - d
          if (s > eps) above++
          else if (s < -eps) below++
          else on.push(m)
          if (above && below) break
        }
        if (above && below) continue
        if (above) normal = mul(normal, -1)
        const key = on.join(',')
        if (seen.has(key)) continue
        seen.add(key)
        rawFaces.push({ normal, on })
      }
  // order each face's points around it (counterclockwise seen from outside), keeping only its corners
  const faces: number[][] = rawFaces.map(({ normal, on }) => {
    const c = mul(on.reduce((s, m) => add(s, pts[m]), [0, 0, 0] as Vec3), 1 / on.length)
    const u = unit(sub(pts[on[0]], c))
    const w = cross(normal, u)
    const flat = on.map((m) => ({ m, x: dot(sub(pts[m], c), u), y: dot(sub(pts[m], c), w) }))
    return corners2d(flat).map((p) => p.m)
  })
  // renumber: only the points that are corners of some face
  const used = [...new Set(faces.flat())].sort((a, b) => a - b)
  const index = new Map(used.map((m, i) => [m, i]))
  return { verts: used.map((m) => pts[m]), faces: faces.map((f) => f.map((m) => index.get(m)!)) }
}

/** The corners of a convex polygon given as points in its plane, counterclockwise, without the points inside it or on its sides.
 *  A point is not a corner when it lies inside a triangle of three others or on its sides (a point in the middle of a side of
 *  the polygon lies on a side of such a triangle); the corners are then sorted by their angle around their center. No ordering of nearly equal coordinates is involved, so rounding in the
 *  last digit cannot turn the middle of a side into a corner. */
function corners2d<P extends { x: number; y: number }>(points: P[]): P[] {
  const span = Math.max(1e-300, ...points.flatMap((p) => [Math.abs(p.x), Math.abs(p.y)]))
  const tol = 1e-9 * span * span
  const turn = (o: P, a: P, b: P) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const inTriangle = (p: P, a: P, b: P, c: P) => {
    const area = turn(a, b, c)
    if (Math.abs(area) <= tol) return false
    const k = Math.sign(area)
    return k * turn(a, b, p) >= -tol && k * turn(b, c, p) >= -tol && k * turn(c, a, p) >= -tol
  }
  const n = points.length
  const corner = points.map((p, i) => {
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++) {
        if (a === i || b === i) continue
        for (let c = b + 1; c < n; c++) if (c !== i && inTriangle(p, points[a], points[b], points[c])) return false
      }
    return true
  })
  const out = points.filter((_, i) => corner[i])
  const cx = out.reduce((s, p) => s + p.x, 0) / out.length
  const cy = out.reduce((s, p) => s + p.y, 0) / out.length
  return out.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx))
}

/* ------------------------------------------------------------------------------------------------ counting */

/** The edges of a solid, each once, as [smaller index, larger index]. */
export function edgesOf(s: Solid): [number, number][] {
  const out = new Map<string, [number, number]>()
  for (const f of s.faces)
    for (let i = 0; i < f.length; i++) {
      const a = f[i]
      const b = f[(i + 1) % f.length]
      const e: [number, number] = a < b ? [a, b] : [b, a]
      out.set(e.join(','), e)
    }
  return [...out.values()]
}

export interface Counts {
  V: number
  E: number
  F: number
  /** V − E + F, the Euler characteristic */
  chi: number
  /** how many faces have 3, 4, 5, … sides */
  faceSides: Record<number, number>
  /** how many corners have 3, 4, 5, … edges */
  degrees: Record<number, number>
}

export function counts(s: Solid): Counts {
  const E = edgesOf(s)
  const faceSides: Record<number, number> = {}
  for (const f of s.faces) faceSides[f.length] = (faceSides[f.length] ?? 0) + 1
  const deg = new Array(s.verts.length).fill(0)
  for (const [a, b] of E) {
    deg[a]++
    deg[b]++
  }
  const degrees: Record<number, number> = {}
  for (const d of deg) degrees[d] = (degrees[d] ?? 0) + 1
  const V = s.verts.length
  const F = s.faces.length
  return { V, E: E.length, F, chi: V - E.length + F, faceSides, degrees }
}

/** The angle defect of each corner, in degrees: 360 minus the angles of the faces that meet there. */
export function angleDefects(s: Solid): number[] {
  const sum = new Array(s.verts.length).fill(0)
  for (const f of s.faces)
    for (let i = 0; i < f.length; i++) {
      const p = s.verts[f[i]]
      const a = sub(s.verts[f[(i + f.length - 1) % f.length]], p)
      const b = sub(s.verts[f[(i + 1) % f.length]], p)
      sum[f[i]] += Math.atan2(len(cross(a, b)), dot(a, b))
    }
  return sum.map((x) => 360 - (x * 180) / Math.PI)
}

/** The total angle defect: 720 degrees for every solid without holes (Descartes), 360·χ in general. */
export const totalDefect = (s: Solid): number => angleDefects(s).reduce((a, b) => a + b, 0)

/* ------------------------------------------------------------------------------------------------ the solids */

const PHI = (1 + Math.sqrt(5)) / 2
/** the three cyclic orders (x, y, z), (y, z, x), (z, x, y) of a point with every choice of signs */
const cyclic = (a: number, b: number, c: number): Vec3[] => {
  const out: Vec3[] = []
  for (const sa of a ? [1, -1] : [1]) for (const sb of b ? [1, -1] : [1]) for (const sc of c ? [1, -1] : [1]) {
    const p: Vec3 = [sa * a, sb * b, sc * c]
    out.push(p, [p[1], p[2], p[0]], [p[2], p[0], p[1]])
  }
  return out
}
const ring = (n: number, z: number, r = 1, turn = 0): Vec3[] =>
  Array.from({ length: n }, (_, i) => [r * Math.cos(((2 * i + turn) * Math.PI) / n), r * Math.sin(((2 * i + turn) * Math.PI) / n), z] as Vec3)

export const tetrahedron = (): Solid => hull([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]])
export const cube = (): Solid => hull([-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as Vec3))))
export const octahedron = (): Solid => hull([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]])
export const icosahedron = (): Solid => hull(cyclic(0, 1, PHI))
export const dodecahedron = (): Solid => hull([...cube().verts, ...cyclic(0, 1 / PHI, PHI)])
/** a prism on a regular n-gon */
export const prism = (n: number): Solid => hull([...ring(n, -0.8), ...ring(n, 0.8)])
/** a pyramid on a regular n-gon */
export const pyramid = (n: number): Solid => hull([...ring(n, -0.7), [0, 0, 1]])
/** two pyramids glued base to base */
export const bipyramid = (n: number): Solid => hull([...ring(n, 0), [0, 0, 1.1], [0, 0, -1.1]])
/** two n-gons, one turned half a step, joined by a band of triangles */
export const antiprism = (n: number): Solid => hull([...ring(n, -0.6), ...ring(n, 0.6, 1, 1)])

/** A picture frame: a square ring with a square hole, 16 corners, 32 edges, 16 faces, so V − E + F = 0. Not convex, so its faces are listed. */
export function frame(): Solid {
  const verts: Vec3[] = []
  // corners 0-3 outer top, 4-7 inner top, 8-11 outer bottom, 12-15 inner bottom, each square counterclockwise seen from above
  const sq = (r: number, z: number) => [[-r, -r, z], [r, -r, z], [r, r, z], [-r, r, z]] as Vec3[]
  verts.push(...sq(1.5, 0.35), ...sq(0.6, 0.35), ...sq(1.5, -0.35), ...sq(0.6, -0.35))
  const faces: number[][] = []
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    faces.push([i, j, 4 + j, 4 + i]) // top, seen from above
    faces.push([12 + i, 12 + j, 8 + j, 8 + i]) // bottom, seen from below
    faces.push([8 + i, 8 + j, j, i]) // outside wall
    faces.push([4 + i, 4 + j, 12 + j, 12 + i]) // inside wall, facing the hole
  }
  return { verts, faces }
}

/** Corners cut off: each chosen corner is replaced by a small face through the points a fraction t along its edges (t ≤ 1/3 keeps
 *  neighboring cuts apart). Cutting every corner at t = 1/3 gives the truncated solids: the icosahedron becomes the soccer ball. */
export function truncate(s: Solid, cut: boolean[], t = 1 / 3): Solid {
  const nb: number[][] = s.verts.map(() => [])
  for (const [a, b] of edgesOf(s)) {
    nb[a].push(b)
    nb[b].push(a)
  }
  const pts: Vec3[] = []
  s.verts.forEach((v, i) => {
    if (!cut[i]) pts.push(v)
    else for (const w of nb[i]) pts.push(add(v, mul(sub(s.verts[w], v), t)))
  })
  return hull(pts)
}

/** What cutting k corners of degree d does: V + k(d − 1), E + k·d, F + k. */
export const cutCounts = (V: number, E: number, F: number, d: number, k: number) => ({ V: V + k * (d - 1), E: E + k * d, F: F + k })

export type SolidId = 'tetrahedron' | 'cube' | 'octahedron' | 'dodecahedron' | 'icosahedron' | 'prism5' | 'pyramid4' | 'bipyramid3' | 'antiprism4' | 'soccer' | 'frame'

export const SOLID_IDS: SolidId[] = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron', 'pyramid4', 'prism5', 'bipyramid3', 'antiprism4', 'soccer', 'frame']

const memo = new Map<SolidId, Solid>()
export function solidOf(id: SolidId): Solid {
  const hit = memo.get(id)
  if (hit) return hit
  let s: Solid
  switch (id) {
    case 'tetrahedron':
      s = tetrahedron()
      break
    case 'cube':
      s = cube()
      break
    case 'octahedron':
      s = octahedron()
      break
    case 'dodecahedron':
      s = dodecahedron()
      break
    case 'icosahedron':
      s = icosahedron()
      break
    case 'prism5':
      s = prism(5)
      break
    case 'pyramid4':
      s = pyramid(4)
      break
    case 'bipyramid3':
      s = bipyramid(3)
      break
    case 'antiprism4':
      s = antiprism(4)
      break
    case 'soccer': {
      const ico = icosahedron()
      s = truncate(ico, ico.verts.map(() => true))
      break
    }
    default:
      s = frame()
  }
  memo.set(id, s)
  return s
}

/* ------------------------------------------------------------------------------------------------ Platonic solids */

export type PlatonicName = 'tetrahedron' | 'cube' | 'octahedron' | 'dodecahedron' | 'icosahedron'

export interface Regular {
  p: number
  q: number
  /** the angles of the q faces at one corner, in degrees */
  angleSum: number
  kind: 'solid' | 'flat' | 'none'
  V?: number
  E?: number
  F?: number
  name?: PlatonicName
}

/** Faces that are regular p-gons, q of them at every corner: a solid only when the q angles add up to less than 360 degrees. */
export function regular(p: number, q: number): Regular {
  const angleSum = q * (180 - 360 / p)
  const room = 2 * p + 2 * q - p * q // 4 − (p − 2)(q − 2)
  if (room < 0) return { p, q, angleSum, kind: 'none' }
  if (room === 0) return { p, q, angleSum, kind: 'flat' }
  const E = (2 * p * q) / room
  const names: Record<string, PlatonicName> = { '3,3': 'tetrahedron', '4,3': 'cube', '3,4': 'octahedron', '5,3': 'dodecahedron', '3,5': 'icosahedron' }
  return { p, q, angleSum, kind: 'solid', V: (2 * E) / q, E, F: (2 * E) / p, name: names[`${p},${q}`] }
}

/* ------------------------------------------------------------------------------------------------ which counts are possible */

export type Verdict = 'ok' | 'euler' | 'faces' | 'corners' | 'small'

/** Whether a convex solid with V corners, E edges and F faces exists (Steinitz, 1906): V − E + F = 2, every face has at least
 *  three edges (2E ≥ 3F) and every corner at least three (2E ≥ 3V). */
export function possible(V: number, E: number, F: number): Verdict {
  if (![V, E, F].every((x) => Number.isInteger(x) && x > 0)) return 'small'
  if (V - E + F !== 2) return 'euler'
  if (2 * E < 3 * F) return 'faces'
  if (2 * E < 3 * V) return 'corners'
  return 'ok'
}

/** The third count from the other two, by V − E + F = 2. */
export function third(known: { V?: number; E?: number; F?: number }): { V: number; E: number; F: number } | null {
  const { V, E, F } = known
  if (V !== undefined && E !== undefined && F === undefined) return { V, E, F: 2 - V + E }
  if (V !== undefined && F !== undefined && E === undefined) return { V, E: V + F - 2, F }
  if (E !== undefined && F !== undefined && V === undefined) return { V: 2 + E - F, E, F }
  return null
}

/** The number of pentagons on a ball made of pentagons and hexagons with three faces at every corner: always 12. From
 *  F = P + H, E = (5P + 6H)/2, V = (5P + 6H)/3 and V − E + F = 2, which leaves P/6 = 2. */
export const pentagonsNeeded = (hexagons: number): { P: number; V: number; E: number; F: number } => {
  const P = 12
  const sides = 5 * P + 6 * hexagons
  return { P, V: sides / 3, E: sides / 2, F: P + hexagons }
}

/* ------------------------------------------------------------------------------------------------ the proof: flatten, then take apart */

export interface Net {
  /** the corners in the plane */
  pts: Vec2[]
  /** which corners are still there */
  alive: boolean[]
  edges: [number, number][]
  /** the regions inside the outline (the face that was taken out is not one of them) */
  faces: number[][]
}

export type ProofMove =
  | { k: 'flat' }
  | { k: 'diagonal'; edge: [number, number] }
  | { k: 'edge'; edge: [number, number] }
  | { k: 'ear'; vertex: number; edges: [[number, number], [number, number]] }

export interface ProofStep {
  move: ProofMove
  net: Net
  V: number
  E: number
  F: number
}

const edgeKey = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`)

/** Look at the solid from just outside its face `top` (a Schlegel diagram): that face becomes the outline and every other face a
 *  region inside it, with no two edges crossing. */
export function flatten(s: Solid, top = 0): Net {
  const f = s.faces[top]
  const c = mul(f.reduce((acc, i) => add(acc, s.verts[i]), [0, 0, 0] as Vec3), 1 / f.length)
  const n = unit(cross(sub(s.verts[f[1]], s.verts[f[0]]), sub(s.verts[f[2]], s.verts[f[0]])))
  // the eye above the face, below the planes of all the other faces
  const planes = s.faces.map((g) => {
    const m = unit(cross(sub(s.verts[g[1]], s.verts[g[0]]), sub(s.verts[g[2]], s.verts[g[0]])))
    return { m, d: dot(m, s.verts[g[0]]) }
  })
  let h = 4 * Math.max(...s.verts.map((v) => len(sub(v, c))))
  const eyeAt = (h: number) => add(c, mul(n, h))
  while (planes.some((pl, g) => g !== top && dot(pl.m, eyeAt(h)) - pl.d > -1e-9)) h /= 1.5
  // close enough that the far side shrinks well inside the outline (a far eye draws the cube as two nearly equal squares)
  const depth = Math.max(...s.verts.map((v) => dot(sub(c, v), n)))
  h = Math.min(h * 0.85, 0.5 * depth)
  const eye = eyeAt(h)
  // turned so that a side of the outline lies along the top
  const phi = Math.PI / 2 + Math.PI / f.length
  const u0 = unit(sub(s.verts[f[0]], c))
  const w0 = cross(n, u0)
  const u = add(mul(u0, Math.cos(phi)), mul(w0, -Math.sin(phi)))
  const w = cross(n, u)
  // central projection onto the plane of the top face, from the eye
  const pts: Vec2[] = s.verts.map((v) => {
    const d = sub(v, eye)
    const k = -h / dot(d, n)
    const p = add(eye, mul(d, k))
    return [dot(sub(p, c), u), dot(sub(p, c), w)]
  })
  // scale to fit a square of half-width 1
  const r = Math.max(...pts.map((p) => Math.hypot(p[0], p[1])))
  return {
    pts: pts.map((p) => [p[0] / r, p[1] / r]),
    alive: s.verts.map(() => true),
    edges: edgesOf(s),
    faces: s.faces.filter((_, i) => i !== top).map((g) => [...g]),
  }
}

const countNet = (net: Net) => ({ V: net.alive.filter(Boolean).length, E: net.edges.length, F: net.faces.length })
const copyNet = (net: Net): Net => ({ pts: net.pts, alive: [...net.alive], edges: net.edges.map((e) => [...e] as [number, number]), faces: net.faces.map((f) => [...f]) })

/** Every step of the proof: take out the top face and flatten (V − E + F = 1 now), cut every region into triangles with diagonals
 *  (each adds one edge and one region), then remove the triangles from the outside one at a time, either one outer edge (E − 1,
 *  F − 1) or, for a triangle with two outer edges, those two edges and the corner between them (V − 1, E − 2, F − 1), until one
 *  triangle is left: 3 − 3 + 1 = 1. Put the top face back and the count is 2. */
export function proofSteps(s: Solid, top = 0): ProofStep[] {
  let net = flatten(s, top)
  const steps: ProofStep[] = [{ move: { k: 'flat' }, net, ...countNet(net) }]
  // triangulate: a fan of diagonals from the first corner of every region with more than three sides
  for (let fi = 0; fi < net.faces.length; fi++) {
    while (net.faces[fi].length > 3) {
      const f = net.faces[fi]
      const next = copyNet(net)
      const edge: [number, number] = f[0] < f[2] ? [f[0], f[2]] : [f[2], f[0]]
      next.edges.push(edge)
      next.faces[fi] = [f[0], ...f.slice(2)]
      next.faces.push([f[0], f[1], f[2]])
      net = next
      steps.push({ move: { k: 'diagonal', edge }, net, ...countNet(net) })
    }
  }
  // take the triangles apart from the outside
  while (net.faces.length > 1) {
    const use = new Map<string, number>()
    for (const f of net.faces) for (let i = 0; i < 3; i++) use.set(edgeKey(f[i], f[(i + 1) % 3]), (use.get(edgeKey(f[i], f[(i + 1) % 3])) ?? 0) + 1)
    const outer = (a: number, b: number) => use.get(edgeKey(a, b)) === 1
    const onOutline = new Set<number>()
    for (const [a, b] of net.edges) if (outer(a, b)) onOutline.add(a).add(b)
    let done = false
    // first a triangle with one outer edge whose third corner is inside: removing that edge keeps one piece
    for (let fi = 0; fi < net.faces.length && !done; fi++) {
      const f = net.faces[fi]
      for (let i = 0; i < 3 && !done; i++) {
        const a = f[i]
        const b = f[(i + 1) % 3]
        const c = f[(i + 2) % 3]
        if (outer(a, b) && !outer(b, c) && !outer(c, a) && !onOutline.has(c)) {
          const next = copyNet(net)
          next.edges = next.edges.filter((e) => edgeKey(e[0], e[1]) !== edgeKey(a, b))
          next.faces.splice(fi, 1)
          net = next
          steps.push({ move: { k: 'edge', edge: a < b ? [a, b] : [b, a] }, net, ...countNet(net) })
          done = true
        }
      }
    }
    // then an ear: a triangle with two outer edges, removed with the corner between them
    for (let fi = 0; fi < net.faces.length && !done; fi++) {
      const f = net.faces[fi]
      for (let i = 0; i < 3 && !done; i++) {
        const a = f[(i + 2) % 3]
        const b = f[i]
        const c = f[(i + 1) % 3]
        if (outer(a, b) && outer(b, c) && !outer(c, a)) {
          const next = copyNet(net)
          next.edges = next.edges.filter((e) => edgeKey(e[0], e[1]) !== edgeKey(a, b) && edgeKey(e[0], e[1]) !== edgeKey(b, c))
          next.alive[b] = false
          next.faces.splice(fi, 1)
          net = next
          steps.push({ move: { k: 'ear', vertex: b, edges: [a < b ? [a, b] : [b, a], b < c ? [b, c] : [c, b]] }, net, ...countNet(net) })
          done = true
        }
      }
    }
    if (!done) throw new Error('no triangle can be taken away')
  }
  return steps
}

/* ------------------------------------------------------------------------------------------------ drawing */

/** A view of the solid turned by `yaw` about the upright axis and tilted by `pitch` toward the reader, as screen points (y down)
 *  with depth, and for every face whether it faces the reader. */
export function view(s: Solid, yaw: number, pitch: number) {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  const turned: Vec3[] = s.verts.map(([x, y, z]) => {
    const x1 = cy * x - sy * y
    const y1 = sy * x + cy * y
    // the reader looks along +y1 after the tilt; screen right is x1, screen up is z
    return [x1, cp * y1 - sp * z, sp * y1 + cp * z]
  })
  const front = s.faces.map((f) => {
    const a = turned[f[0]]
    const n = cross(sub(turned[f[1]], a), sub(turned[f[2]], a))
    return n[1] < 0
  })
  return { pts: turned.map((p) => [p[0], -p[2]] as Vec2), depth: turned.map((p) => p[1]), front }
}
