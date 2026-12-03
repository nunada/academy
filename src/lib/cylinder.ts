/** The cylinder: the numbers behind the "Cylinder" article's widgets.
 *
 *   - `cylinder`: a right circular cylinder of radius r and height h: base area, volume πr²h, lateral area 2πrh, surface 2πr(r + h), the longest rod inside;
 *     with a choice of π (the true value, 22/7 or 3.14, as school books use);
 *   - `pipe`: a hollow cylinder (a tube) with outer radius R and inner radius r;
 *   - `archimedes`: the cone, the sphere and the cylinder of the same radius and height 2r, whose volumes are as 1 : 2 : 3;
 *   - `bestCan`: the cylinder of least surface for a given volume, whose height equals its diameter;
 *   - `tankVolume`, `tankDepth`: how much liquid a cylinder lying on its side holds at a given depth, and the depth for a given amount.
 *
 *  The checker (tools/check-cylinder.mjs) tests all of it against references that do not use it: integrals of cross-sections and of the surface by SciPy,
 *  a numerical minimizer for the can, and Monte Carlo points for the tank. */

export type PiMode = 'pi' | '22/7' | '3.14'
export const piOf = (m: PiMode): number => (m === 'pi' ? Math.PI : m === '22/7' ? 22 / 7 : 3.14)

export interface Cylinder {
  r: number
  h: number
  baseArea: number
  circumference: number
  volume: number
  /** the curved surface, which unrolls into a rectangle 2πr by h */
  lateral: number
  /** two bases and the curved surface */
  surface: number
  /** the longest straight rod that fits inside: across a diameter at the bottom to the opposite side at the top */
  diagonal: number
}

export function cylinder(r: number, h: number, mode: PiMode = 'pi'): Cylinder {
  const p = piOf(mode)
  return {
    r,
    h,
    baseArea: p * r * r,
    circumference: 2 * p * r,
    volume: p * r * r * h,
    lateral: 2 * p * r * h,
    surface: 2 * p * r * (r + h),
    diagonal: Math.hypot(2 * r, h),
  }
}

export interface Pipe {
  /** the ring at each end */
  ring: number
  volume: number
  outer: number
  inner: number
  /** outside, inside and the two rings */
  surface: number
  /** the wall thickness */
  thickness: number
}

/** A tube of outer radius R, inner radius r < R and length h. */
export function pipe(R: number, r: number, h: number): Pipe {
  const ring = Math.PI * (R * R - r * r)
  return { ring, volume: ring * h, outer: 2 * Math.PI * R * h, inner: 2 * Math.PI * r * h, surface: 2 * Math.PI * (R + r) * h + 2 * ring, thickness: R - r }
}

/** The cone, the sphere and the cylinder of radius r and height 2r (the sphere just fits inside the cylinder, the cone stands in it). */
export function archimedes(r: number): { cone: number; sphere: number; cylinder: number; sphereArea: number; lateral: number; cylinderArea: number } {
  const c = Math.PI * r * r * 2 * r
  return { cone: c / 3, sphere: (2 * c) / 3, cylinder: c, sphereArea: 4 * Math.PI * r * r, lateral: 4 * Math.PI * r * r, cylinderArea: 6 * Math.PI * r * r }
}

/** The closed cylinder of volume V with the least surface: r = (V / 2π)^(1/3), h = 2r. */
export function bestCan(V: number): { r: number; h: number; surface: number } {
  const r = Math.cbrt(V / (2 * Math.PI))
  return { r, h: 2 * r, surface: 6 * Math.PI * r * r }
}

/** The surface of the closed cylinder of volume V and radius r. */
export const canSurface = (V: number, r: number): number => 2 * Math.PI * r * r + (2 * V) / r

/** The area of the part of a circle of radius r below a horizontal line at height d above its lowest point, 0 ≤ d ≤ 2r. */
export function segmentArea(r: number, d: number): number {
  const x = Math.min(2 * r, Math.max(0, d))
  const c = (r - x) / r
  return r * r * Math.acos(Math.max(-1, Math.min(1, c))) - (r - x) * Math.sqrt(Math.max(0, 2 * r * x - x * x))
}

/** A cylinder of radius r and length L lying on its side, filled to depth d: the volume of liquid. */
export const tankVolume = (r: number, L: number, d: number): number => segmentArea(r, d) * L

/** The depth at which the lying cylinder holds the fraction f (0..1) of its volume, by bisection (the area grows with the depth). */
export function tankDepth(r: number, f: number): number {
  const target = Math.max(0, Math.min(1, f)) * Math.PI * r * r
  let lo = 0
  let hi = 2 * r
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (segmentArea(r, mid) < target) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
