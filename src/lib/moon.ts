/** The Moon's rotation and revolution, for the "Rotation and Revolution of the Moon" article's widgets: the months,
 *  the phases and the terminator, rising times near the equator, libration from Kepler's equation, the Moon's path
 *  around the Sun, and the calendar and eclipse cycles.
 *
 *  Mean motions only: the real Moon runs up to about half a day ahead of or behind these, which the article says.
 *  Checked by tools/check-moon.mjs against mpmath. */

import { keplerE } from './ellipse'

/* ------------------------------------------------------------------------------------------ constants */

/** Days for one orbit against the stars, and the same time for one rotation. */
export const SIDEREAL_MONTH = 27.321662
/** Days from new moon to new moon. */
export const SYNODIC_MONTH = 29.530589
/** Days from a node of the orbit back to the same node. */
export const DRACONIC_MONTH = 27.212221
/** Days from perigee to perigee. */
export const ANOMALISTIC_MONTH = 27.55455
/** Earth's orbit against the stars, and the year of the seasons, in days. */
export const SIDEREAL_YEAR = 365.256363
export const TROPICAL_YEAR = 365.24219

/** The Moon's orbit (semi-major axis in km and eccentricity), its radius, Earth's radius and the astronomical unit, in km. */
export const MOON_A_KM = 384400
export const MOON_E = 0.0549
export const MOON_R_KM = 1737.4
export const EARTH_R_KM = 6371
export const AU_KM = 149.6e6
/** The Sun's mass in Earth masses. */
export const SUN_EARTH_MASS = 332946
/** The tilt of the Moon's equator to its orbit, which sets the libration in latitude, in degrees. */
export const LAT_LIBRATION_DEG = 6.68
/** How fast the Moon moves away from Earth, measured by laser ranging, in cm per year. */
export const RECESSION_CM_PER_YEAR = 3.8

const TAU = 2 * Math.PI
/** x mod m in [0, m). */
export const mod = (x: number, m: number) => ((x % m) + m) % m

/* ------------------------------------------------------------------------------------------ months */

/** The synodic period from the sidereal one: the Moon must gain a whole turn on the Sun, which moves the same way. */
export const synodic = (sidereal: number, year: number) => 1 / (1 / sidereal - 1 / year)
/** And back: the sidereal period from the synodic one. */
export const siderealFrom = (syn: number, year: number) => 1 / (1 / syn + 1 / year)

/** The Moon's motion in degrees per day against the stars and against the Sun. */
export const degPerDayStars = () => 360 / SIDEREAL_MONTH
export const degPerDaySun = () => 360 / SYNODIC_MONTH

/** How many minutes later the Moon crosses the meridian each day: it comes back every 24·S/(S − 1) hours. */
export const dailyDelayMinutes = (syn = SYNODIC_MONTH) => 1440 / (syn - 1)

export interface MonthState {
  /** Earth's angle around the Sun since the start, degrees */
  earth: number
  /** the Moon's direction from Earth against the stars, turned since the start, degrees */
  moon: number
  /** the Moon's angle east of the Sun as seen from Earth, 0 to 360 */
  elong: number
}
/** t days after a new moon: Earth has gone 360t/Y around the Sun, the Moon 360t/P against the stars. */
export function monthState(t: number): MonthState {
  const earth = (360 * t) / SIDEREAL_YEAR
  const moon = (360 * t) / SIDEREAL_MONTH
  return { earth, moon, elong: mod(moon - earth, 360) }
}

/* ------------------------------------------------------------------------------------------ rotation */

export interface SyncState {
  /** the Moon's angle around Earth, degrees */
  orbit: number
  /** how far the Moon has turned on its axis against the stars, degrees */
  spin: number
  /** the longitude on the Moon that faces Earth, 0 = the middle of the near side, in [0, 360) */
  facing: number
}
/** t days into an orbit; a Moon that rotates turns once per orbit, one that does not keeps facing the same star. */
export function syncState(t: number, rotates: boolean): SyncState {
  const orbit = (360 * t) / SIDEREAL_MONTH
  const spin = rotates ? orbit : 0
  return { orbit, spin, facing: mod(orbit - spin, 360) }
}

/* ------------------------------------------------------------------------------------------ phases */

export interface PhaseName {
  en: string
  id: string
}
export const PHASES: PhaseName[] = [
  { en: 'new moon', id: 'bulan baru' },
  { en: 'waxing crescent', id: 'sabit awal' },
  { en: 'first quarter', id: 'kuartal pertama' },
  { en: 'waxing gibbous', id: 'cembung awal' },
  { en: 'full moon', id: 'purnama' },
  { en: 'waning gibbous', id: 'cembung akhir' },
  { en: 'last quarter', id: 'kuartal akhir' },
  { en: 'waning crescent', id: 'sabit akhir' },
]

/** The Moon's angle east of the Sun at an age in days, 0 to 360. */
export const elongation = (age: number) => 360 * mod(age / SYNODIC_MONTH, 1)
/** The lit part of the disk, 0 at new moon and 1 at full moon (the Sun taken as very far away). */
export const litFraction = (age: number) => (1 - Math.cos((TAU * age) / SYNODIC_MONTH)) / 2
/** Which of the eight names: each covers an eighth of the month centered on its moment. */
export const phaseIndex = (age: number) => Math.round(8 * mod(age / SYNODIC_MONTH, 1)) % 8
/** Waxing from new moon up to full moon. */
export const waxing = (age: number) => mod(age / SYNODIC_MONTH, 1) < 0.5

/** The terminator on the disk of radius 1 seen from Earth: a point (x, y) is lit when side·x > c·√(1 − y²), with
 *  c = cos(elongation) and side = 1 when the Sun is to the right (waxing, seen from the northern hemisphere). The
 *  edge between light and dark is half an ellipse with half-width |c|. */
export function terminator(age: number): { side: 1 | -1; c: number } {
  return { side: waxing(age) ? 1 : -1, c: Math.cos((TAU * age) / SYNODIC_MONTH) }
}

/** Rising, crossing the meridian and setting, in hours after midnight, near the equator, where the Moon is up for
 *  about twelve hours: it crosses the meridian 24·elongation/360 hours after the Sun does at noon. */
export function moonTimes(age: number): { rise: number; transit: number; set: number } {
  const transit = mod(12 + (24 * elongation(age)) / 360, 24)
  return { rise: mod(transit - 6, 24), transit, set: mod(transit + 6, 24) }
}

/** A known new moon, 2000 January 6 at 18:14 UTC, as milliseconds since 1970. */
export const NEW_MOON_2000 = Date.UTC(2000, 0, 6, 18, 14)
/** The mean age of the Moon in days at a moment given in milliseconds since 1970. */
export const moonAge = (ms: number) => mod((ms - NEW_MOON_2000) / 86400000, SYNODIC_MONTH)

/* ------------------------------------------------------------------------------------------ libration */

/** The libration in longitude, in degrees, a fraction f of an anomalistic month after perigee: the Moon turns at a
 *  steady rate but moves along its ellipse faster near perigee, so the point facing Earth drifts by the true anomaly
 *  minus the mean anomaly. Positive: a strip beyond the east limb comes into view. */
export function librationLon(f: number, e = MOON_E): number {
  const M = TAU * mod(f, 1)
  const E = keplerE(M, e)
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2))
  let d = ((nu - M) * 180) / Math.PI
  if (d > 180) d -= 360
  if (d <= -180) d += 360
  return d
}
/** The libration in latitude, in degrees, a fraction g of a draconic month after the ascending node. Positive: past
 *  the north pole. */
export const librationLat = (g: number) => LAT_LIBRATION_DEG * Math.sin(TAU * g)

/** Orthographic view of the Moon from Earth, with the point (lon0, lat0) facing us; degrees in, the unit disk out,
 *  east to the right and north up. `visible` says whether the point is on the side turned to us. */
export function project(lon: number, lat: number, lon0: number, lat0: number): { x: number; y: number; visible: boolean } {
  const r = Math.PI / 180
  const [l, b, l0, b0] = [lon * r, lat * r, lon0 * r, lat0 * r]
  const x = Math.cos(b) * Math.sin(l - l0)
  const y = Math.cos(b0) * Math.sin(b) - Math.sin(b0) * Math.cos(b) * Math.cos(l - l0)
  const z = Math.sin(b0) * Math.sin(b) + Math.cos(b0) * Math.cos(b) * Math.cos(l - l0)
  return { x, y, visible: z > 0 }
}

/* ------------------------------------------------------------------------------------------ the path around the Sun */

const W_YEAR = TAU / SIDEREAL_YEAR
const W_MONTH = TAU / SIDEREAL_MONTH

/** The Moon's position around the Sun in km, t days after a new moon, with the Earth–Moon distance multiplied by k
 *  and the month kept the same. */
export function pathPoint(t: number, k = 1): [number, number] {
  const E = W_YEAR * t
  const m = Math.PI + W_MONTH * t
  return [AU_KM * Math.cos(E) + k * MOON_A_KM * Math.cos(m), AU_KM * Math.sin(E) + k * MOON_A_KM * Math.sin(m)]
}
/** How sharply the path bends at day t, as a multiple of the bend of Earth's orbit (1/R): positive toward the Sun's
 *  side (to the left of the motion), negative away from it. The curvature is (v × a)/|v|³. */
export function pathBend(t: number, k = 1): number {
  const E = W_YEAR * t
  const m = Math.PI + W_MONTH * t
  const d = k * MOON_A_KM
  const vx = -AU_KM * W_YEAR * Math.sin(E) - d * W_MONTH * Math.sin(m)
  const vy = AU_KM * W_YEAR * Math.cos(E) + d * W_MONTH * Math.cos(m)
  const ax = -AU_KM * W_YEAR * W_YEAR * Math.cos(E) - d * W_MONTH * W_MONTH * Math.cos(m)
  const ay = -AU_KM * W_YEAR * W_YEAR * Math.sin(E) - d * W_MONTH * W_MONTH * Math.sin(m)
  return ((vx * ay - vy * ax) / Math.hypot(vx, vy) ** 3) * AU_KM
}
/** The bend of the path, v × a, is never below (RΩ − kdω)(RΩ² − kdω²): with k under the ratio of the two pulls the path
 *  always bends toward the Sun, between the two ratios it has wiggles that bend away, and past the speed ratio it loops. */
export const convexLimit = () => (AU_KM * W_YEAR * W_YEAR) / (MOON_A_KM * W_MONTH * W_MONTH)
export const loopLimit = () => (AU_KM * W_YEAR) / (MOON_A_KM * W_MONTH)
export function pathKind(k: number): 'convex' | 'wavy' | 'loops' {
  if (k < convexLimit()) return 'convex'
  if (k < loopLimit()) return 'wavy'
  return 'loops'
}
/** How many times harder the Sun pulls on the Moon than Earth does. */
export const sunPullRatio = () => SUN_EARTH_MASS * (MOON_A_KM / AU_KM) ** 2

/* ------------------------------------------------------------------------------------------ calendars and eclipses */

/** Twelve synodic months, the length of a Hijri year, and how many days earlier it starts in the solar year. */
export const hijriYear = () => 12 * SYNODIC_MONTH
export const hijriDrift = () => TROPICAL_YEAR - hijriYear()
/** Years for a Hijri month to pass through every season and come back. */
export const seasonCycle = () => TROPICAL_YEAR / hijriDrift()
/** The tabular Hijri calendar: 11 leap years of 355 days in 30 years, the others of 354. */
export const TABULAR_30_YEARS = 19 * 354 + 11 * 355

/** The eclipse year: how long the Sun takes to come back to the same node of the Moon's orbit. */
export const eclipseYear = () => 1 / (1 / DRACONIC_MONTH - 1 / SYNODIC_MONTH)
/** The Saros: 223 synodic months, close to 242 draconic and 239 anomalistic months. */
export const saros = () => ({ synodic: 223 * SYNODIC_MONTH, draconic: 242 * DRACONIC_MONTH, anomalistic: 239 * ANOMALISTIC_MONTH })
