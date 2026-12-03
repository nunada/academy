/** The sphere: the numbers behind the "Sphere" article's widgets.
 *
 *   - `sphere`: a sphere of radius r: volume ⁴⁄₃πr³, surface 4πr², the great circle, and the hemisphere (solid and as a bowl);
 *     with a choice of π (the true value, 22/7 or 3.14);
 *   - `radiusFromVolume`, `radiusFromArea`: the sizes backward;
 *   - `shell`: a hollow ball with outer radius R and inner radius r;
 *   - `cap`: a cap of height h cut from a sphere, and `tankFraction`, `tankDepth`: a spherical tank filled to a depth;
 *   - `cavalieri`: the slice of a hemisphere and of a cylinder with a cone taken out, at the same height (they are equal);
 *   - `bandFraction`, `greatCircle`, `CITIES`: the Earth as a sphere: the part between two latitudes, the distance along the surface and through it;
 *   - `PACKING`: how much of space balls can fill.
 *
 *  The checker (tools/check-sphere.mjs) tests all of it against references that do not use it: integrals of slices and of the surface by
 *  SciPy, a root finder for the depths, 3D vectors for the distances, and a lattice of balls for the packing. */

export type PiMode = 'pi' | '22/7' | '3.14'
export const piOf = (m: PiMode): number => (m === 'pi' ? Math.PI : m === '22/7' ? 22 / 7 : 3.14)

const DEG = Math.PI / 180

export interface Sphere {
  r: number
  diameter: number
  volume: number
  surface: number
  /** the area and the circumference of a great circle, the largest circle on the sphere */
  greatCircle: number
  circumference: number
  hemisphereVolume: number
  /** a solid hemisphere: the curved half and the flat great circle, 3πr² */
  hemisphereSurface: number
  /** a hemisphere as a bowl, without the flat face: 2πr² */
  bowl: number
}

export function sphere(r: number, mode: PiMode = 'pi'): Sphere {
  const p = piOf(mode)
  return {
    r,
    diameter: 2 * r,
    volume: (4 / 3) * p * r * r * r,
    surface: 4 * p * r * r,
    greatCircle: p * r * r,
    circumference: 2 * p * r,
    hemisphereVolume: (2 / 3) * p * r * r * r,
    hemisphereSurface: 3 * p * r * r,
    bowl: 2 * p * r * r,
  }
}

/** The radius of the sphere with volume V. */
export const radiusFromVolume = (V: number): number => Math.cbrt((3 * V) / (4 * Math.PI))
/** The radius of the sphere with surface area S. */
export const radiusFromArea = (S: number): number => Math.sqrt(S / (4 * Math.PI))

/** A hollow ball with outer radius R and inner radius r < R: the volume of its material, and the thin-shell estimate 4πR²t. */
export function shell(R: number, r: number): { volume: number; thin: number; thickness: number } {
  return { volume: (4 / 3) * Math.PI * (R * R * R - r * r * r), thin: 4 * Math.PI * R * R * (R - r), thickness: R - r }
}

/** A cap of height h (0 ≤ h ≤ 2r) cut from a sphere of radius r by a plane: its volume, its curved area and the radius of its flat circle. */
export function cap(r: number, h: number): { volume: number; curved: number; baseRadius: number } {
  const x = Math.max(0, Math.min(2 * r, h))
  return { volume: (Math.PI * x * x * (3 * r - x)) / 3, curved: 2 * Math.PI * r * x, baseRadius: Math.sqrt(Math.max(0, x * (2 * r - x))) }
}

/** The fraction of a spherical tank of radius r filled to depth d. */
export const tankFraction = (r: number, d: number): number => cap(r, d).volume / ((4 / 3) * Math.PI * r * r * r)

/** The depth at which a spherical tank of radius r holds the fraction f of its volume, by bisection (the volume grows with the depth). */
export function tankDepth(r: number, f: number): number {
  const target = Math.max(0, Math.min(1, f))
  let lo = 0
  let hi = 2 * r
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (tankFraction(r, mid) < target) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** At height z above the flat face (0 ≤ z ≤ r): the slice of a hemisphere of radius r, a disc of radius √(r² − z²), and the slice of the
 *  cylinder of radius and height r with the cone (apex at the bottom, radius z at height z) taken out, a ring between z and r. */
export function cavalieri(r: number, z: number): { discRadius: number; disc: number; ring: number } {
  const discRadius = Math.sqrt(Math.max(0, r * r - z * z))
  return { discRadius, disc: Math.PI * discRadius * discRadius, ring: Math.PI * r * r - Math.PI * z * z }
}

/** The fraction of a sphere's surface between latitudes a and b (degrees): (sin b − sin a) / 2, Archimedes' hat-box theorem. */
export const bandFraction = (a: number, b: number): number => Math.abs(Math.sin(b * DEG) - Math.sin(a * DEG)) / 2

/** Two points given by latitude and longitude (degrees) on a sphere of radius R: the angle between them at the center (degrees),
 *  the distance along the surface (a great circle) and the straight distance through the sphere (the chord). */
export function greatCircle(lat1: number, lon1: number, lat2: number, lon2: number, R = 6371): { angle: number; arc: number; chord: number } {
  const p1 = lat1 * DEG
  const p2 = lat2 * DEG
  const dl = (lon2 - lon1) * DEG
  const hav = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2
  const s = 2 * Math.asin(Math.min(1, Math.sqrt(hav)))
  return { angle: s / DEG, arc: s * R, chord: 2 * R * Math.sin(s / 2) }
}

/** Cities with latitude and longitude in degrees (north and east positive). */
export const CITIES: { name: { en: string; id: string }; lat: number; lon: number }[] = [
  { name: { en: 'Jakarta', id: 'Jakarta' }, lat: -6.2088, lon: 106.8456 },
  { name: { en: 'Surabaya', id: 'Surabaya' }, lat: -7.2575, lon: 112.7521 },
  { name: { en: 'Medan', id: 'Medan' }, lat: 3.5952, lon: 98.6722 },
  { name: { en: 'Makassar', id: 'Makassar' }, lat: -5.1477, lon: 119.4327 },
  { name: { en: 'Jayapura', id: 'Jayapura' }, lat: -2.5337, lon: 140.7181 },
  { name: { en: 'Sabang', id: 'Sabang' }, lat: 5.8926, lon: 95.3238 },
  { name: { en: 'Merauke', id: 'Merauke' }, lat: -8.4991, lon: 140.4049 },
  { name: { en: 'Tokyo', id: 'Tokyo' }, lat: 35.6762, lon: 139.6503 },
  { name: { en: 'Mecca', id: 'Mekah' }, lat: 21.3891, lon: 39.8579 },
  { name: { en: 'London', id: 'London' }, lat: 51.5074, lon: -0.1278 },
  { name: { en: 'New York', id: 'New York' }, lat: 40.7128, lon: -74.006 },
]

/** The Earth's mean radius in kilometers. */
export const EARTH_RADIUS = 6371

/** How much of space equal balls fill: stacked in a square grid (each ball in its own cube), and stacked like oranges at a market (the densest). */
export const PACKING = { cubic: Math.PI / 6, oranges: Math.PI / (3 * Math.SQRT2) }
