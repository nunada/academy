/** The cone: the numbers behind the "Cone" article's widgets.
 *
 *   - `cone`: a right circular cone of radius r and height h: slant height, base area, volume ⅓πr²h, lateral area πrs, surface πr(r + s),
 *     the angle of the sector its side unrolls into and the half-angle at the apex; with a choice of π (the true value, 22/7 or 3.14);
 *   - `coneFromSector`: the cone a paper sector of radius R and angle θ rolls into, and `bestPaperCone`, the sector that holds the most;
 *   - `frustum`: a cone with its tip cut off parallel to the base (a bucket, a lampshade);
 *   - `fillFraction`, `fillDepth`: how much of a cone standing point down (a glass) or point up (a pile) is filled at a given depth, and the reverse;
 *   - `conic`, `conicCurve`: the curve a plane cuts from a double cone, its name and its eccentricity, and points of it in the plane.
 *
 *  The checker (tools/check-cone.mjs) tests all of it against references that do not use it: integrals of cross-sections and of the surface
 *  by SciPy, a numerical maximizer for the paper cone, a root finder for the depths, and the conic rebuilt from the cone and the plane in 3D
 *  and fitted by least squares. */

export type PiMode = 'pi' | '22/7' | '3.14'
export const piOf = (m: PiMode): number => (m === 'pi' ? Math.PI : m === '22/7' ? 22 / 7 : 3.14)

const DEG = Math.PI / 180

export interface Cone {
  r: number
  h: number
  /** the slant height, from the apex to the rim of the base */
  s: number
  baseArea: number
  circumference: number
  volume: number
  /** the curved side, which unrolls into a sector of radius s */
  lateral: number
  /** the base and the curved side */
  surface: number
  /** the angle of that sector, in degrees: 360 r / s */
  sectorAngle: number
  /** the angle between the axis and the side, in degrees */
  halfAngle: number
}

export function cone(r: number, h: number, mode: PiMode = 'pi'): Cone {
  const p = piOf(mode)
  const s = Math.hypot(r, h)
  return {
    r,
    h,
    s,
    baseArea: p * r * r,
    circumference: 2 * p * r,
    volume: (p * r * r * h) / 3,
    lateral: p * r * s,
    surface: p * r * (r + s),
    sectorAngle: (360 * r) / s,
    halfAngle: Math.atan2(r, h) / DEG,
  }
}

/** The height from the radius and the slant height, or NaN when s ≤ r (no such cone). */
export const heightFromSlant = (r: number, s: number): number => (s > r ? Math.sqrt(s * s - r * r) : NaN)

/** The cone that a sector of radius R and angle θ (degrees, 0 < θ < 360) rolls into: its slant is R and its rim is the arc. */
export function coneFromSector(R: number, theta: number): Cone {
  const r = (R * theta) / 360
  return cone(r, Math.sqrt(Math.max(0, R * R - r * r)))
}

/** The sector of a circle of radius R that rolls into the cone of largest volume: h = R/√3, r = R√(2/3), θ = 360√(2/3) ≈ 293.9°. */
export function bestPaperCone(R: number): { theta: number; r: number; h: number; volume: number } {
  const r = R * Math.sqrt(2 / 3)
  const h = R / Math.sqrt(3)
  return { theta: 360 * Math.sqrt(2 / 3), r, h, volume: (Math.PI * r * r * h) / 3 }
}

export interface Frustum {
  R: number
  r: number
  h: number
  s: number
  volume: number
  lateral: number
  surface: number
  /** the height of the whole cone it was cut from (Infinity when R = r, a cylinder) */
  whole: number
  /** the volume of the tip that was cut off */
  tip: number
}

/** A frustum with bottom radius R, top radius r and height h. */
export function frustum(R: number, r: number, h: number): Frustum {
  const s = Math.hypot(h, R - r)
  const volume = (Math.PI * h * (R * R + R * r + r * r)) / 3
  const lateral = Math.PI * (R + r) * s
  const big = Math.max(R, r)
  const small = Math.min(R, r)
  const whole = big > small ? (h * big) / (big - small) : Infinity
  const tip = big > small ? (Math.PI * small * small * (whole - h)) / 3 : 0
  return { R, r, h, s, volume, lateral, surface: lateral + Math.PI * (R * R + r * r), whole, tip }
}

/** The fraction of a cone's volume filled to the fraction k of its height (0..1), standing point down (a glass) or point up (a pile, a funnel on its rim). */
export function fillFraction(k: number, pointDown = true): number {
  const x = Math.max(0, Math.min(1, k))
  return pointDown ? x ** 3 : 1 - (1 - x) ** 3
}

/** The fraction of the height to fill for the fraction f of the volume. */
export function fillDepth(f: number, pointDown = true): number {
  const x = Math.max(0, Math.min(1, f))
  return pointDown ? Math.cbrt(x) : 1 - Math.cbrt(1 - x)
}

export type ConicKind = 'circle' | 'ellipse' | 'parabola' | 'hyperbola'

/** The section of a double cone with half-angle α by a plane at angle β to the axis (degrees; 90 is across the axis) that does not pass
 *  through the apex: its eccentricity is e = cos β / cos α, a circle at e = 0, an ellipse below 1, a parabola at 1, a hyperbola above. */
export function conic(alpha: number, beta: number): { kind: ConicKind; e: number } {
  const e = Math.abs(Math.cos(beta * DEG)) / Math.cos(alpha * DEG)
  const tol = 1e-9
  const kind: ConicKind = e < tol ? 'circle' : Math.abs(e - 1) < tol ? 'parabola' : e < 1 ? 'ellipse' : 'hyperbola'
  return { kind, e: e < tol ? 0 : e }
}

/** Points of the conic in the plane's own coordinates (t along the steepest line of the plane, y across), as polylines.
 *  The double cone is x² + y² = (z tan α)² with |z| ≤ H, and the plane passes through the point at height z0 on the axis. */
export function conicCurve(alpha: number, beta: number, z0 = 1, H = 2.5, n = 160): [number, number][][] {
  const T = Math.tan(alpha * DEG)
  const sb = Math.sin(beta * DEG)
  const cb = Math.cos(beta * DEG)
  // a point of the plane is (t sin β, y, z0 + t cos β); on the cone y² = T²(z0 + t cos β)² − t² sin² β = a t² + b t + c
  const a = T * T * cb * cb - sb * sb
  const b = 2 * T * T * z0 * cb
  const c = T * T * z0 * z0
  const y2 = (t: number) => a * t * t + b * t + c
  // the part of the plane inside |z| ≤ H
  let lo = -Infinity
  let hi = Infinity
  if (Math.abs(cb) > 1e-12) {
    const t1 = (-H - z0) / cb
    const t2 = (H - z0) / cb
    lo = Math.min(t1, t2)
    hi = Math.max(t1, t2)
  }
  // where y² ≥ 0: between or outside the roots of the quadratic
  const roots: number[] = []
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) > 1e-12) roots.push(-c / b)
  } else {
    const disc = b * b - 4 * a * c
    if (disc >= 0) {
      const q = -0.5 * (b + Math.sign(b || 1) * Math.sqrt(disc))
      const r1 = q / a
      const r2 = q !== 0 ? c / q : r1
      roots.push(Math.min(r1, r2), Math.max(r1, r2))
    }
  }
  const cuts = [lo, ...roots.filter((t) => t > lo && t < hi), hi].filter((t) => Number.isFinite(t))
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    // β = 90°: the plane is across the axis and the curve is the circle between the two roots
    cuts.length = 0
    cuts.push(...roots)
  }
  const isRoot = (t: number) => roots.some((r) => Math.abs(r - t) < 1e-12)
  const out: [number, number][][] = []
  for (let i = 0; i + 1 < cuts.length; i++) {
    const t0 = cuts[i]
    const t1 = cuts[i + 1]
    if (y2((t0 + t1) / 2) < 0) continue
    // spacing like a cosine so that points crowd where the curve turns at a root
    const ts: number[] = []
    for (let j = 0; j <= n; j++) ts.push(t0 + ((t1 - t0) * (1 - Math.cos((Math.PI * j) / n))) / 2)
    const upper = ts.map((t): [number, number] => [t, Math.sqrt(Math.max(0, y2(t)))])
    const lower = ts.map((t): [number, number] => [t, -Math.sqrt(Math.max(0, y2(t)))])
    const r0 = isRoot(t0)
    const r1 = isRoot(t1)
    if (r0 && r1) out.push([...upper, ...lower.reverse()])
    else if (r0) out.push([...lower.reverse(), ...upper.slice(1)])
    else if (r1) out.push([...upper, ...lower.reverse().slice(1)])
    else out.push(upper, lower)
  }
  return out
}
