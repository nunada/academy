/** The Rubik's cube in three dimensions, for the article's 3D pictures: where each of the 54 stickers sits in space, how a
 *  face turn rotates its layer, and the polygons of a view in drawing order (a painter's algorithm).
 *
 *  Coordinates: x to the right (R), y up (U), z to the front (F); the 26 cubies sit at the points with coordinates in
 *  {−1, 0, 1}, not all 0. The stickers follow the facelet order of `rubik.ts` (U1..U9, R1..R9, F1..F9, D1..D9, L1..L9,
 *  B1..B9, each face read row by row as seen from outside it), so `facelets(cube)` colors them directly.
 *  Checked by tools/check-rubik.mjs: turning the stickers of any position in space must give the stickers of the
 *  position after the move. */

import type { Face } from './rubik'

export type V3 = [number, number, number]

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** The outward normal of each face. */
export const NORMAL: Record<Face, V3> = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] }

export interface Sticker {
  /** 0..53, the facelet index */
  index: number
  face: Face
  /** the cubie it is stuck on */
  cubie: V3
  normal: V3
}

/** The cubie under row r, column c of a face, each 0..2, as the face is read from outside. */
function cubieAt(face: Face, r: number, c: number): V3 {
  switch (face) {
    case 'U':
      return [c - 1, 1, r - 1] // back row first
    case 'D':
      return [c - 1, -1, 1 - r] // front row first
    case 'F':
      return [c - 1, 1 - r, 1]
    case 'B':
      return [1 - c, 1 - r, -1] // seen from behind, R is on the left
    case 'R':
      return [1, 1 - r, 1 - c] // seen from the right, F is on the left
    case 'L':
      return [-1, 1 - r, c - 1] // seen from the left, B is on the left
  }
}

const FACE_ORDER: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']
export const STICKERS: Sticker[] = FACE_ORDER.flatMap((face, fi) =>
  Array.from({ length: 9 }, (_, k): Sticker => ({ index: fi * 9 + k, face, cubie: cubieAt(face, Math.floor(k / 3), k % 3), normal: NORMAL[face] })),
)

/** The 26 visible cubies. */
export const CUBIES: V3[] = []
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) CUBIES.push([x, y, z])

/** Kind of a cubie by how many of its coordinates are not 0. */
export const kindOf = (p: V3): 'corner' | 'edge' | 'center' => {
  const n = p.filter((v) => v !== 0).length
  return n === 3 ? 'corner' : n === 2 ? 'edge' : 'center'
}

/** Does the layer turned by `face` contain this point (a cubie, or a sticker's cubie)? */
export const inLayer = (p: V3, face: Face): boolean => dot(p, NORMAL[face]) > 0.5

/** The angle in radians, about the outward normal of the face, of `turns` clockwise quarter turns seen from outside:
 *  clockwise seen from outside is negative about the outward axis (right-hand rule). A three-quarter turn is drawn as a
 *  quarter turn back. */
export const turnAngle = (turns: 1 | 2 | 3): number => (turns === 3 ? Math.PI / 2 : (-Math.PI / 2) * turns)

/** Rotate p by angle a about the unit axis n (Rodrigues' formula). */
export function rotate(p: V3, n: V3, a: number): V3 {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const k = dot(n, p) * (1 - c)
  const cross: V3 = [n[1] * p[2] - n[2] * p[1], n[2] * p[0] - n[0] * p[2], n[0] * p[1] - n[1] * p[0]]
  return [p[0] * c + cross[0] * s + n[0] * k, p[1] * c + cross[1] * s + n[1] * k, p[2] * c + cross[2] * s + n[2] * k]
}

/** The facelet index of the sticker on cubie `p` facing `n` (both rounded), or −1. */
export function stickerAt(p: V3, n: V3): number {
  const r = (v: V3) => v.map((x) => Math.round(x)).join(',')
  const key = r(p) + '|' + r(n)
  return STICKERS.find((s) => r(s.cubie) + '|' + r(s.normal) === key)?.index ?? -1
}

/* ------------------------------------------------------------------------------------------------ the view */

/** A view: turn the cube by `yaw` about the vertical axis, then tilt it by `pitch` toward the viewer. */
export interface View {
  yaw: number
  pitch: number
}
/** Into view coordinates: x right, y up, z toward the viewer. */
export function toView(p: V3, v: View): V3 {
  const cy = Math.cos(v.yaw)
  const sy = Math.sin(v.yaw)
  const x1 = p[0] * cy + p[2] * sy
  const z1 = -p[0] * sy + p[2] * cy
  const cp = Math.cos(v.pitch)
  const sp = Math.sin(v.pitch)
  return [x1, p[1] * cp - z1 * sp, p[1] * sp + z1 * cp]
}

export interface Poly {
  /** screen points (x right, y down), in units of one cubie */
  pts: [number, number][]
  /** the facelet index for a sticker, −1 for the black plastic, −2 for the core */
  sticker: number
  /** the cubie it belongs to */
  cubie: V3
  /** how much light the face catches, 0..1, from a lamp above, left and in front of the viewer */
  light: number
}

const LAMP: V3 = (() => {
  const l: V3 = [-0.35, 0.55, 0.76]
  const n = Math.hypot(...l)
  return [l[0] / n, l[1] / n, l[2] / n]
})()

export interface SceneOptions {
  /** a layer in the middle of a turn: the face and the angle turned so far, in radians about its outward normal */
  turning?: { face: Face; angle: number } | null
  /** extra space between cubies, 0 for a whole cube */
  gap?: number
  /** half the side of a sticker, at most 0.5 */
  sticker?: number
  /** draw the core ball at the middle (seen only when the cubies are pulled apart) */
  core?: boolean
}

/** The polygons of the cube in the order to paint them, back to front. Each cubie is a convex box, so its own faces
 *  need only back-face culling; the cubies are sorted by the depth of their centers, which is exact for a grid of equal
 *  boxes seen in parallel projection. A layer that is turning is separated from the rest by a plane: the side of the
 *  plane away from the viewer is painted first. */
export function scene(v: View, opt: SceneOptions = {}): Poly[] {
  const gap = opt.gap ?? 0
  const half = 0.5
  const st = opt.sticker ?? 0.43
  const t = opt.turning ?? null
  const place = (c: V3, q: V3): V3 => {
    // q is a point given relative to the cubie's center, in the cube's resting frame
    const at = add(scale(c, 1 + gap), q)
    return t && inLayer(c, t.face) ? rotate(at, NORMAL[t.face], t.angle) : at
  }
  const turnN = (c: V3, n: V3): V3 => (t && inLayer(c, t.face) ? rotate(n, NORMAL[t.face], t.angle) : n)
  const proj = (p: V3): [number, number] => {
    const w = toView(p, v)
    return [w[0], -w[1]]
  }
  type Item = { depth: number; group: number; polys: Poly[] }
  const items: Item[] = []
  // which group is behind: the turning layer lies on the + side of its normal
  let layerInFront = true
  if (t) layerInFront = toView(rotate(NORMAL[t.face], NORMAL[t.face], t.angle), v)[2] > 0
  const AXES: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
  for (const c of CUBIES) {
    const polys: Poly[] = []
    for (const n of AXES) {
      const nn = turnN(c, n)
      const nv = toView(nn, v)
      if (nv[2] <= 1e-9) continue
      const light = Math.max(0, dot(nv, LAMP))
      // two directions along the face
      const u: V3 = n[0] !== 0 ? [0, 1, 0] : [1, 0, 0]
      const w: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]
      const corner = (a: number, b: number, h: number, out: number): [number, number] => proj(place(c, add(scale(n, out), add(scale(u, a * h), scale(w, b * h)))))
      polys.push({ pts: [corner(-1, -1, half, half), corner(1, -1, half, half), corner(1, 1, half, half), corner(-1, 1, half, half)], sticker: -1, cubie: c, light })
      const s = stickerAt(c, n)
      if (s >= 0) polys.push({ pts: [corner(-1, -1, st, half + 0.002), corner(1, -1, st, half + 0.002), corner(1, 1, st, half + 0.002), corner(-1, 1, st, half + 0.002)], sticker: s, cubie: c, light })
    }
    const center = toView(place(c, [0, 0, 0]), v)[2]
    const moving = !!t && inLayer(c, t.face)
    items.push({ depth: center, group: !t ? 0 : moving === layerInFront ? 1 : 0, polys })
  }
  if (opt.core) {
    // the hidden core, a ball at the middle, painted between the cubies behind it and those in front
    const pts = Array.from({ length: 24 }, (_, k): [number, number] => [0.42 * Math.cos((k * Math.PI) / 12), 0.42 * Math.sin((k * Math.PI) / 12)])
    items.push({ depth: 0, group: 0, polys: [{ pts, sticker: -2, cubie: [0, 0, 0], light: 1 }] })
  }
  items.sort((a, b) => a.group - b.group || a.depth - b.depth)
  return items.flatMap((i) => i.polys)
}

/** The sticker indices that can be seen in a view of a whole cube at rest: the ones whose face points to the viewer. */
export const visibleStickers = (v: View): number[] => STICKERS.filter((s) => toView(s.normal, v)[2] > 1e-9).map((s) => s.index)
