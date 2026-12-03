/** The pyramid: the numbers behind the "Pyramid" article's widgets.
 *
 *   - `pyramidCounts`: corners, edges and faces of a pyramid on an n-gon: n + 1, 2n, n + 1;
 *   - `pyramid`: any pyramid, right or oblique, from the corners of its base and its apex: volume (a third of base times height), the lateral triangles, the lateral
 *     edges and the angles of the faces at the apex;
 *   - `regularPyramid`: the right pyramid on a regular polygon, with its slant height, the angle of a face and of an edge with the base;
 *   - `frustum`: the pyramid with its top cut off by a plane parallel to the base, h/3 (A1 + √(A1A2) + A2), and the same as a difference of two pyramids;
 *   - `sliceSums`: the volume as a stack of thin slabs, from below and from above, closing in on a third;
 *   - `pyramidNet`: the net of a regular pyramid, the base with a triangle folded out on each side;
 *   - `tetrahedron`, `GIZA`, `seked`: the regular tetrahedron and the Great Pyramid.
 *
 *  The checker (tools/check-pyramid.mjs) tests all of it against references that do not use it: the corners as coordinates, volumes and surfaces from the convex hull
 *  (SciPy), angles from dot products, exact fractions for the slabs, and the papyri's numbers. */

import { polygonArea, polygonPerimeter, regularBase, regularPolygon, type P2, type P3 } from './prism'

export type { P2, P3 }

const DEG = 180 / Math.PI
const sub3 = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross3 = (u: P3, v: P3): P3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const dot3 = (u: P3, v: P3): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
const len3 = (u: P3): number => Math.sqrt(dot3(u, u))

/** The corners, edges and faces of a pyramid on an n-gon, and V − E + F. */
export function pyramidCounts(n: number): { V: number; E: number; F: number; chi: number } {
  return { V: n + 1, E: 2 * n, F: n + 1, chi: n + 1 - 2 * n + (n + 1) }
}

export interface Pyramid {
  baseArea: number
  perimeter: number
  /** the height: the distance from the apex to the plane of the base */
  height: number
  volume: number
  /** the area of each lateral triangle, and their sum */
  faces: number[]
  lateral: number
  surface: number
  /** the lateral edges, from each corner of the base to the apex */
  edges: number[]
  /** the angle of each lateral triangle at the apex, in degrees, and their sum (less than 360 for a real pyramid) */
  apexAngles: number[]
  apexSum: number
}

/** The pyramid whose base is the convex polygon `base` (in the plane z = 0, corners in order) and whose apex is `apex` (z > 0). */
export function pyramid(base: P2[], apex: P3): Pyramid {
  const A = polygonArea(base)
  const corners = base.map(([x, y]): P3 => [x, y, 0])
  const faces: number[] = []
  const edges: number[] = []
  const apexAngles: number[] = []
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i]
    const b = corners[(i + 1) % corners.length]
    faces.push(len3(cross3(sub3(b, a), sub3(apex, a))) / 2)
    edges.push(len3(sub3(apex, a)))
    const u = sub3(a, apex)
    const v = sub3(b, apex)
    apexAngles.push(Math.acos(Math.max(-1, Math.min(1, dot3(u, v) / (len3(u) * len3(v))))) * DEG)
  }
  const lateral = faces.reduce((s, f) => s + f, 0)
  return {
    baseArea: A,
    perimeter: polygonPerimeter(base),
    height: apex[2],
    volume: (A * apex[2]) / 3,
    faces,
    lateral,
    surface: A + lateral,
    edges,
    apexAngles,
    apexSum: apexAngles.reduce((s, f) => s + f, 0),
  }
}

export interface RegularPyramid extends Pyramid {
  n: number
  s: number
  /** the slant height: the height of a lateral triangle, √(h² + a²) with a the apothem of the base */
  slant: number
  /** a lateral edge, √(h² + R²) with R the circumradius of the base */
  edge: number
  /** the angle between a lateral face and the base, atan(h / a), and between a lateral edge and the base, atan(h / R), in degrees */
  faceAngle: number
  edgeAngle: number
}

/** The right pyramid on the regular n-gon of side s, with height h. */
export function regularPyramid(n: number, s: number, h: number): RegularPyramid {
  const b = regularBase(n, s)
  const p = pyramid(regularPolygon(n, s), [0, 0, h])
  const slant = Math.hypot(h, b.apothem)
  return {
    ...p,
    // the formulas a regular pyramid allows: n equal triangles of base s and height `slant`
    lateral: (b.perimeter * slant) / 2,
    surface: b.area + (b.perimeter * slant) / 2,
    n,
    s,
    slant,
    edge: Math.hypot(h, b.circumradius),
    faceAngle: Math.atan2(h, b.apothem) * DEG,
    edgeAngle: Math.atan2(h, b.circumradius) * DEG,
  }
}

export interface Frustum {
  /** the areas of the bottom and of the top */
  A1: number
  A2: number
  volume: number
  /** the same volume as the whole pyramid minus the small one cut off: H is the height of the whole one */
  H: number
  whole: number
  cut: number
  slant: number
  lateral: number
  surface: number
}

/** The frustum of a regular pyramid on an n-gon: bottom side s1, top side s2 < s1, height h. */
export function frustum(n: number, s1: number, s2: number, h: number): Frustum {
  const b1 = regularBase(n, s1)
  const b2 = regularBase(n, s2)
  const A1 = b1.area
  const A2 = b2.area
  const H = (h * s1) / (s1 - s2)
  const whole = (A1 * H) / 3
  const cut = (A2 * (H - h)) / 3
  const slant = Math.hypot(h, b1.apothem - b2.apothem)
  const lateral = ((b1.perimeter + b2.perimeter) * slant) / 2
  return { A1, A2, volume: (h / 3) * (A1 + Math.sqrt(A1 * A2) + A2), H, whole, cut, slant, lateral, surface: A1 + A2 + lateral }
}

/** The volume of a pyramid of base area 1 and height 1 as k slabs of thickness 1/k: the slab at height i/k is a prism with the cross-section there. From below every
 *  slab is too small (it takes the section at its top), from above too big; both are fractions of the form m / 6k² and they close in on 1/3. */
export function sliceSums(k: number): { lower: number; upper: number; lowerN: number; upperN: number; d: number } {
  // the section at distance t from the apex has area t²; slab i (i = 1..k) runs from (i-1)/k to i/k
  const d = 6 * k * k * k
  const upperN = k * (k + 1) * (2 * k + 1)
  const lowerN = (k - 1) * k * (2 * k - 1)
  return { lower: lowerN / d, upper: upperN / d, lowerN, upperN, d }
}

export interface PyramidNet {
  base: P2[]
  /** the apex of the triangle folded out over side i (from corner i to corner i + 1) */
  tips: P2[]
  /** the angle of each triangle at the apex, and n times it */
  apexAngle: number
  apexSum: number
  /** the area of the net, which is the surface area of the pyramid */
  area: number
}

/** The net of the regular pyramid: the base, and over each side a triangle with the slant height, folded flat outward. */
export function pyramidNet(n: number, s: number, h: number): PyramidNet {
  const base = regularPolygon(n, s)
  const p = regularPyramid(n, s, h)
  const tips = base.map(([x1, y1], i): P2 => {
    const [x2, y2] = base[(i + 1) % n]
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    const L = Math.hypot(mx, my)
    return [mx + (mx / L) * p.slant, my + (my / L) * p.slant]
  })
  const apexAngle = 2 * Math.atan2(s / 2, p.slant) * DEG
  return { base, tips, apexAngle, apexSum: n * apexAngle, area: p.surface }
}

/** The regular tetrahedron of edge a: four equilateral triangles. */
export function tetrahedron(a: number): { volume: number; height: number; surface: number } {
  return { volume: (a * a * a) / (6 * Math.SQRT2), height: a * Math.sqrt(2 / 3), surface: Math.sqrt(3) * a * a }
}

/** The Great Pyramid of Giza as built: the side of the square base and the height, in meters (the top is now about 8 m lower). */
export const GIZA = { side: 230.33, height: 146.6 }

/** The Egyptian seked: how many palms the face runs back for one cubit (7 palms) of rise; the Great Pyramid's is 5½. */
export const seked = (halfSide: number, height: number): number => (7 * halfSide) / height
