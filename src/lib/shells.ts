/** Volumes by cylindrical shells: shells of a few solids, the shell set-up of the regions of lib/volumes, and the
 *  napkin ring. Pure numbers and TeX strings, checked by tools/check-shells.mjs. */

import { across, frac, piTex, toNumber, type AxisKind, type Frac, type Region, type Strip } from './volumes'

/* ------------------------------------------------------------------------ 1. a solid built from shells */

export type SolidKey = 'parabola' | 'root' | 'lens' | 'side'
export const SOLID_KEYS: SolidKey[] = ['parabola', 'root', 'lens', 'side']

export interface Solid {
  /** the thickness variable, measured across the axis; the axis is the line v = axis */
  v: 'x' | 'y'
  a: number
  b: number
  axis: number
  /** the two ends of the strip at p, measured along the axis */
  lo: (p: number) => number
  hi: (p: number) => number
  radiusTex: string
  heightTex: string
  /** the volume divided by pi */
  vol: Frac
}

const root = (q: number): number => Math.sqrt(Math.max(0, q))

export const SOLIDS: Record<SolidKey, Solid> = {
  parabola: { v: 'x', a: 0, b: 3, axis: -1, lo: () => 0, hi: (x) => 3 * x - x * x, radiusTex: 'x+1', heightTex: '3x-x^2', vol: frac(45, 2) },
  root: { v: 'x', a: 0, b: 4, axis: 0, lo: () => 0, hi: root, radiusTex: 'x', heightTex: '\\sqrt x', vol: frac(128, 5) },
  lens: { v: 'x', a: 0, b: 1, axis: 0, lo: (x) => x * x, hi: (x) => x, radiusTex: 'x', heightTex: 'x-x^2', vol: frac(1, 6) },
  side: { v: 'y', a: 0, b: 2, axis: 0, lo: (y) => y * y, hi: () => 4, radiusTex: 'y', heightTex: '4-y^2', vol: frac(8) },
}

export interface Shell {
  /** the ends of its strip and the middle, in the thickness variable */
  p0: number
  p1: number
  mid: number
  /** inner and outer radius */
  inner: number
  outer: number
  /** mean radius and height */
  r: number
  h: number
  volume: number
}

/** n shells, each as high as the region in the middle of its strip. */
export function shellsOf(s: Solid, n: number): Shell[] {
  const w = (s.b - s.a) / n
  return Array.from({ length: n }, (_, i) => {
    const p0 = s.a + w * i
    const p1 = s.a + w * (i + 1)
    const mid = (p0 + p1) / 2
    const d0 = Math.abs(p0 - s.axis)
    const d1 = Math.abs(p1 - s.axis)
    const r = Math.abs(mid - s.axis)
    const h = s.hi(mid) - s.lo(mid)
    return { p0, p1, mid, inner: Math.min(d0, d1), outer: Math.max(d0, d1), r, h, volume: 2 * Math.PI * r * h * w }
  })
}
export const shellSum = (s: Solid, n: number): number => shellsOf(s, n).reduce((t, q) => t + q.volume, 0)
export const solidVolume = (s: Solid): number => toNumber(s.vol) * Math.PI
export const solidVolumeTex = (s: Solid): string => piTex(s.vol)

/** Parentheses around a sum or a difference. */
export const wrap = (tex: string): string => (/[+-]/.test(tex) ? `\\left(${tex}\\right)` : tex)

export const shellIntegralTex = (lo: string, hi: string, radius: string, height: string, v: string): string => `V=2\\pi\\int_{${lo}}^{${hi}}${wrap(radius)}${wrap(height)}\\,d${v}`

/* ------------------------------------------------------------------------ 2. shells on the regions of lib/volumes */

export type Method = 'shells' | 'washers'
export const METHODS: Method[] = ['shells', 'washers']

/** Shells are read from the strips parallel to the axis: a horizontal axis needs y, a vertical one x. */
export const shellStrip = (r: Region, kind: AxisKind): Strip => (kind === 'h' ? r.y : r.x)

/** The shell of the strip at p, for an axis c that does not cut the region. */
export function shellAt(r: Region, kind: AxisKind, c: number, p: number): { radius: number; height: number } {
  const s = shellStrip(r, kind)
  return { radius: Math.abs(p - c), height: s.hi.f(p) - s.lo.f(p) }
}

/** Radius and height as TeX. Every region starts at 0, so an axis before the region has c ≤ 0. */
export function shellTex(r: Region, kind: AxisKind, c: number): { radius: string; height: string } {
  const s = shellStrip(r, kind)
  const v = kind === 'h' ? 'y' : 'x'
  const beyond = c >= across(r, kind)[1]
  return {
    radius: beyond ? `${c}-${v}` : c === 0 ? v : `${v}+${-c}`,
    height: s.lo.num === 0 ? s.hi.tex : `${s.hi.tex}-${s.lo.tex}`,
  }
}

/* ------------------------------------------------------------------------ 3. the napkin ring */

/** The radius of the hole that leaves a ring of height h from a sphere of radius R. */
export const holeRadius = (R: number, h: number): number => root(R * R - (h * h) / 4)
/** The ring, added up shell by shell: from the hole to the sphere. */
export const ringByShells = (R: number, a: number): number => ((4 * Math.PI) / 3) * root(R * R - a * a) ** 3
export const ringVolume = (h: number): number => (Math.PI * h ** 3) / 6
/** For a height that is a whole or half number. */
export const ringVolumeTex = (h: number): string => piTex(frac(Math.round(2 * h) ** 3, 48))
/** The area of the ring's cross-section at height y above its middle. */
export const ringSlice = (h: number, y: number): number => Math.PI * Math.max(0, (h * h) / 4 - y * y)
