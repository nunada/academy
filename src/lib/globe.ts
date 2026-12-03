/** An orthographic globe: the Earth seen from far away, centered on a chosen point, with north up. Lines and land shapes are
 *  cut where they go round the back, and a land shape that runs over the edge is closed along the edge (the limb), so it can
 *  be filled. Screen coordinates here are on the unit disc with y pointing up; the widget scales and flips them. */

export type Vec3 = [number, number, number]
export type Pt = [number, number]

const DEG = Math.PI / 180

/** The unit vector of a point on the globe: x toward (0°, 0°), y toward (0°, 90° E), z toward the North Pole. */
export const vec = (lat: number, lon: number): Vec3 => [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)]
export const toLatLon = (v: Vec3): { lat: number; lon: number } => ({ lat: Math.atan2(v[2], Math.hypot(v[0], v[1])) / DEG, lon: Math.atan2(v[1], v[0]) / DEG })
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: Vec3): Vec3 => {
  const n = Math.hypot(a[0], a[1], a[2])
  return [a[0] / n, a[1] / n, a[2] / n]
}

/** The view from above (lat, lon): `e` points at the viewer, `east` to the right and `north` up on the screen. At a pole the
 *  meridian of `lon` runs down the screen. */
export interface View {
  e: Vec3
  east: Vec3
  north: Vec3
}
export function view(lat: number, lon: number): View {
  const f = lat * DEG
  const l = lon * DEG
  return {
    e: vec(lat, lon),
    east: [-Math.sin(l), Math.cos(l), 0],
    north: [-Math.sin(f) * Math.cos(l), -Math.sin(f) * Math.sin(l), Math.cos(f)],
  }
}

/** Screen position (unit disc, y up) and depth: depth ≥ 0 is the near side. */
export function project(v: Vec3, w: View): { x: number; y: number; depth: number } {
  return { x: dot(v, w.east), y: dot(v, w.north), depth: dot(v, w.e) }
}

/** The points of a closed ring of [lon, lat] corners, with extra points on each great-circle edge so no step is over `step` degrees. */
export function densify(ring: [number, number][], step = 2): Vec3[] {
  const out: Vec3[] = []
  for (let k = 0; k < ring.length; k++) {
    const a = vec(ring[k][1], ring[k][0])
    const b = vec(ring[(k + 1) % ring.length][1], ring[(k + 1) % ring.length][0])
    out.push(...arc(a, b, step).slice(0, -1))
  }
  return out
}

/** Points along the great circle from a to b (both included), at most `step` degrees apart. */
export function arc(a: Vec3, b: Vec3, step = 2): Vec3[] {
  const w = Math.acos(Math.max(-1, Math.min(1, dot(a, b))))
  const n = Math.max(1, Math.ceil(w / DEG / step))
  if (w < 1e-12) return [a, b]
  const out: Vec3[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const s1 = Math.sin((1 - t) * w) / Math.sin(w)
    const s2 = Math.sin(t * w) / Math.sin(w)
    out.push(unit([s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]]))
  }
  return out
}

/** The whole great circle through a and b (not equal or opposite), starting at a, `n` points. */
export function fullCircle(a: Vec3, b: Vec3, n = 180): Vec3[] {
  const c = unit(cross(cross(a, b), a))
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * Math.PI * i) / n
    return [Math.cos(t) * a[0] + Math.sin(t) * c[0], Math.cos(t) * a[1] + Math.sin(t) * c[1], Math.cos(t) * a[2] + Math.sin(t) * c[2]] as Vec3
  })
}

/** Where the edge from a near point a (depth da ≥ 0) to a far point b (depth db < 0) crosses the limb: a point of depth exactly 0. */
function limbPoint(a: Vec3, b: Vec3, da: number, db: number, w: View): Pt {
  const t = da / (da - db)
  const p: Vec3 = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]
  const x = dot(p, w.east)
  const y = dot(p, w.north)
  const r = Math.hypot(x, y)
  return [x / r, y / r]
}

/** The visible pieces of an open line: runs of screen points, each ending exactly on the limb where the line goes round the back. */
export function clipLine(vs: Vec3[], w: View): Pt[][] {
  const runs: Pt[][] = []
  let cur: Pt[] = []
  for (let i = 0; i < vs.length; i++) {
    const p = project(vs[i], w)
    if (i > 0) {
      const q = project(vs[i - 1], w)
      if (q.depth >= 0 && p.depth < 0) {
        cur.push(limbPoint(vs[i - 1], vs[i], q.depth, p.depth, w))
        runs.push(cur)
        cur = []
      } else if (q.depth < 0 && p.depth >= 0) cur.push(limbPoint(vs[i], vs[i - 1], p.depth, q.depth, w))
    }
    if (p.depth >= 0) cur.push([p.x, p.y])
  }
  if (cur.length) runs.push(cur)
  return runs.filter((r) => r.length > 1)
}

/** True when the ring turns counterclockwise seen from outside the globe, around its own middle. */
export function counterclockwise(vs: Vec3[]): boolean {
  const area: Vec3 = [0, 0, 0]
  const mid: Vec3 = [0, 0, 0]
  for (let i = 0; i < vs.length; i++) {
    const c = cross(vs[i], vs[(i + 1) % vs.length])
    for (let k = 0; k < 3; k++) {
      area[k] += c[k]
      mid[k] += vs[i][k]
    }
  }
  return dot(area, mid) > 0
}

/** The visible part of a land shape (a ring smaller than a hemisphere) as closed loops of screen points. Where the shape runs
 *  round the back, the loop follows the limb: walking the ring counterclockwise, the land is on the left, so from the point
 *  where the coast goes behind, the edge of the land runs counterclockwise along the limb to the next point where a coast
 *  comes back to the front. */
export function clipRing(ring: Vec3[], w: View): Pt[][] {
  const vs = counterclockwise(ring) ? ring : [...ring].reverse()
  const n = vs.length
  const P = vs.map((v) => project(v, w))
  if (P.every((p) => p.depth >= 0)) return [P.map((p): Pt => [p.x, p.y])]
  if (P.every((p) => p.depth < 0)) return []
  // the visible stretches of the coast, each from the point it comes to the front to the point it goes behind
  const start = P.findIndex((p, i) => p.depth >= 0 && P[(i + n - 1) % n].depth < 0)
  const chains: { pts: Pt[]; inAt: number; outAt: number }[] = []
  let cur: Pt[] | null = null
  let inAt = 0
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n
    const j = (i + 1) % n
    const prev = (i + n - 1) % n
    if (P[i].depth >= 0) {
      if (P[prev].depth < 0) {
        const c = limbPoint(vs[i], vs[prev], P[i].depth, P[prev].depth, w)
        cur = [c]
        inAt = Math.atan2(c[1], c[0])
      }
      cur!.push([P[i].x, P[i].y])
      if (P[j].depth < 0) {
        const c = limbPoint(vs[i], vs[j], P[i].depth, P[j].depth, w)
        cur!.push(c)
        chains.push({ pts: cur!, inAt, outAt: Math.atan2(c[1], c[0]) })
        cur = null
      }
    }
  }
  // join: from each chain's end go counterclockwise along the limb to the nearest start of a chain
  const ccw = (from: number, to: number) => {
    let d = to - from
    while (d < 0) d += 2 * Math.PI
    while (d >= 2 * Math.PI) d -= 2 * Math.PI
    // a coast that only grazes the limb comes back at the same angle it left; rounding may put that a hair behind, which
    // would read as a walk all the way round (no shape smaller than a hemisphere needs that)
    return d > 2 * Math.PI - 1e-6 ? 0 : d
  }
  const used = new Array(chains.length).fill(false)
  const loops: Pt[][] = []
  for (let s = 0; s < chains.length; s++) {
    if (used[s]) continue
    const loop: Pt[] = []
    const coast: Pt[] = []
    let c = s
    while (!used[c]) {
      used[c] = true
      loop.push(...chains[c].pts)
      coast.push(...chains[c].pts)
      let next = -1
      let best = Infinity
      chains.forEach((o, k) => {
        const d = ccw(chains[c].outAt, o.inAt)
        if (d < best) {
          best = d
          next = k
        }
      })
      const steps = Math.ceil(best / (3 * DEG))
      for (let t = 1; t < steps; t++) {
        const a = chains[c].outAt + (best * t) / steps
        loop.push([Math.cos(a), Math.sin(a)])
      }
      c = next
    }
    // a loop of the visible land turns counterclockwise; one that does not came from a coast crossing itself at the limb,
    // and then the coast alone, closed by a short chord, is the honest picture
    loops.push(signedArea(loop) >= 0 ? loop : coast)
  }
  return loops
}

/** Twice the signed area of a closed screen loop (positive when it turns counterclockwise, y up). */
export function signedArea(loop: Pt[]): number {
  let a = 0
  for (let i = 0; i < loop.length; i++) {
    const [x0, y0] = loop[i]
    const [x1, y1] = loop[(i + 1) % loop.length]
    a += x0 * y1 - x1 * y0
  }
  return a
}
