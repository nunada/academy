/** The engine of the "Rotation and Revolution of the Earth" article.
 *
 *  The Sun's place comes from the same Meeus series the hilal engine uses (lib/hilal.ts); on top of it sit the things
 *  the article is about: the day against the stars and against the Sun, the speed of a point on the turning Earth,
 *  the seasons (declination, noon altitude, length of the day), the equinoxes, solstices and apsides, the equation of
 *  time, the Foucault pendulum and the leap-year rules. Angles are in degrees, times are Julian days (UT) unless the
 *  name says otherwise. */

import { jdFromMs, jdOfDate, msFromJd, norm180, norm360, nutation, siderealTime, sunEcliptic, toEquatorial, ttFromUt, AU_KM } from './hilal'

export { jdFromMs, jdOfDate, msFromJd, norm180, norm360, AU_KM }

const RAD = Math.PI / 180
const sin = (d: number) => Math.sin(d * RAD)
const cos = (d: number) => Math.cos(d * RAD)

/* ------------------------------------------------------------------------------------------ rotation */

/** Earth's angular speed against the stars, radians per second (IERS). */
export const OMEGA = 7.292115e-5
/** The stellar day, seconds: one turn against the fixed stars. */
export const STELLAR_DAY = (2 * Math.PI) / OMEGA
/** The mean sidereal day, seconds: one turn against the March equinox point, which itself creeps backward. */
export const SIDEREAL_DAY = 86164.0905
export const SOLAR_DAY = 86400
/** Lengths of the year, days. */
export const SIDEREAL_YEAR = 365.256363
export const TROPICAL_YEAR = 365.24219
/** The equatorial and polar radius of the Earth, km (WGS 84), and the square of its eccentricity. */
export const R_EQ = 6378.137
export const R_POL = 6356.752314
const E2 = 1 - (R_POL / R_EQ) ** 2

/** The radius of the circle a point at geodetic latitude `lat` goes round in a day, km. */
export const parallelRadius = (lat: number) => (R_EQ * cos(lat)) / Math.sqrt(1 - E2 * sin(lat) ** 2)
/** The speed of that point from the rotation alone, meters per second. */
export const rotationSpeed = (lat: number) => OMEGA * parallelRadius(lat) * 1000
/** The mean speed along the orbit, km/s, treating it as a circle of the mean radius (the error is under 0.01%). */
export const orbitSpeed = () => (2 * Math.PI * AU_KM) / (SIDEREAL_YEAR * 86400)
/** The aberration of starlight from that speed, arcseconds. */
export const aberration = () => (orbitSpeed() / 299792.458 / RAD) * 3600

/** The solar day of a planet from its rotation against the stars and its year, in the same unit. A rotation against
 *  the sense of the orbit is negative. 1/solar = 1/rotation − 1/year; a negative result means the Sun rises in the west. */
export const solarDay = (rotation: number, year: number) => 1 / (1 / rotation - 1 / year)

export interface Planet {
  key: string
  en: string
  id: string
  /** rotation against the stars, hours (negative: backward) */
  rotation: number
  /** the year, days of 24 hours */
  year: number
}
/** NASA's planetary fact sheet. */
export const PLANETS: Planet[] = [
  { key: 'earth', en: 'Earth', id: 'Bumi', rotation: 23.9345, year: 365.256 },
  { key: 'mars', en: 'Mars', id: 'Mars', rotation: 24.6229, year: 686.98 },
  { key: 'mercury', en: 'Mercury', id: 'Merkurius', rotation: 1407.6, year: 87.969 },
  { key: 'venus', en: 'Venus', id: 'Venus', rotation: -5832.6, year: 224.701 },
  { key: 'jupiter', en: 'Jupiter', id: 'Jupiter', rotation: 9.925, year: 4332.59 },
]

/* ------------------------------------------------------------------------------------------ the Sun seen from Earth */

export interface SunNow {
  /** apparent ecliptic longitude, right ascension, declination */
  lon: number
  ra: number
  dec: number
  /** distance, km */
  dist: number
  /** apparent solar time minus mean solar time, minutes */
  eot: number
}
export function sunAt(jdUT: number): SunNow {
  const tt = ttFromUt(jdUT)
  const nut = nutation(tt)
  const s = sunEcliptic(tt, nut)
  const q = toEquatorial(s, nut.eps)
  // Meeus 28.1
  const t = (tt - 2451545) / 365250
  const L0 = 280.4664567 + 360007.6982779 * t + 0.03032028 * t * t + t ** 3 / 49931 - t ** 4 / 15300 - t ** 5 / 2000000
  const eot = norm180(L0 - 0.0057183 - q.ra + nut.dpsi * cos(nut.eps)) * 4
  return { lon: s.lon, ra: q.ra, dec: q.dec, dist: s.dist, eot }
}

/** The point on the globe with the Sun straight overhead. */
export function subsolar(jdUT: number): { lat: number; lon: number } {
  const s = sunAt(jdUT)
  const gmst = siderealTime(jdUT, nutation(ttFromUt(jdUT)))
  return { lat: s.dec, lon: norm180(s.ra - gmst) }
}

/** The tilt of the axis against the orbit, degrees (with nutation). */
export const tilt = (jdUT: number) => nutation(ttFromUt(jdUT)).eps

/* ------------------------------------------------------------------------------------------ seasons */

/** The altitude of the Sun's center at sunrise and sunset: 34′ of refraction and 16′ of semidiameter. */
export const H0 = -0.8333

/** The altitude of the Sun `hours` after solar noon at latitude `lat` with declination `dec`. */
export function sunAltitude(lat: number, dec: number, hours: number): number {
  const s = sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(15 * hours)
  return Math.asin(Math.max(-1, Math.min(1, s))) / RAD
}
/** The altitude of the Sun at solar noon, and the side it is seen on. */
export function noonAltitude(lat: number, dec: number): { alt: number; side: 'north' | 'south' | 'overhead' } {
  const d = dec - lat
  return { alt: 90 - Math.abs(d), side: Math.abs(d) < 0.05 ? 'overhead' : d > 0 ? 'north' : 'south' }
}
/** Hours from sunrise to sunset: cos H = (sin h0 − sin φ sin δ) / (cos φ cos δ). 0 in the polar night, 24 in the
 *  midnight sun. */
export function dayLength(lat: number, dec: number, h0 = H0): number {
  const c = (sin(h0) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec))
  if (c >= 1) return 0
  if (c <= -1) return 24
  return (2 * Math.acos(c)) / RAD / 15
}
/** Solar noon in clock time (hours) at longitude `lon` (east positive) in a zone `tz` hours ahead of UTC. */
export const solarNoonClock = (lon: number, tz: number, eotMinutes: number) => 12 + tz - lon / 15 - eotMinutes / 60

/** "06:05" from hours, rounded to the minute and wrapped into one day. */
export function clock(hours: number): string {
  const m = ((Math.round(hours * 60) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** The moment near `guess` when the Sun's apparent longitude is `target` (0: March equinox, 90: June solstice …). */
export function sunLongitudeAt(target: number, guess: number): number {
  let t = guess
  for (let i = 0; i < 30; i++) {
    const step = norm180(sunAt(t).lon - target) / 0.9856
    t -= step
    if (Math.abs(step) < 1e-7) break
  }
  return t
}
export interface Seasons {
  march: number
  june: number
  september: number
  december: number
}
export function seasons(year: number): Seasons {
  return {
    march: sunLongitudeAt(0, jdOfDate(year, 3, 21)),
    june: sunLongitudeAt(90, jdOfDate(year, 6, 21)),
    september: sunLongitudeAt(180, jdOfDate(year, 9, 23)),
    december: sunLongitudeAt(270, jdOfDate(year, 12, 21)),
  }
}

/** The moment near `guess` (±`span` days) when the distance to the Sun is smallest (sign 1) or largest (sign −1). */
export function apsis(sign: 1 | -1, guess: number, span = 8): number {
  const f = (t: number) => sign * sunAt(t).dist
  const g = (Math.sqrt(5) - 1) / 2
  let a = guess - span
  let b = guess + span
  let c = b - g * (b - a)
  let d = a + g * (b - a)
  let fc = f(c)
  let fd = f(d)
  for (let i = 0; i < 40; i++) {
    if (fc < fd) {
      b = d
      d = c
      fd = fc
      c = b - g * (b - a)
      fc = f(c)
    } else {
      a = c
      c = d
      fc = fd
      d = a + g * (b - a)
      fd = f(d)
    }
  }
  return (a + b) / 2
}

/** The points of the analemma: the equation of time and the declination at 12:00 UT on each day of a year. */
export function analemma(year: number): { jd: number; eot: number; dec: number }[] {
  const out: { jd: number; eot: number; dec: number }[] = []
  for (let jd = jdOfDate(year, 1, 1) + 0.5; jd < jdOfDate(year + 1, 1, 1); jd += 1) {
    const s = sunAt(jd)
    out.push({ jd, eot: s.eot, dec: s.dec })
  }
  return out
}

/* ------------------------------------------------------------------------------------------ Foucault's pendulum */

/** The turning of the swing plane, degrees per hour; positive: clockwise seen from above (the northern hemisphere). */
export const foucaultRate = (lat: number) => ((OMEGA * 3600) / RAD) * sin(lat)
/** Hours for the plane to turn once round; infinite at the equator. */
export const foucaultPeriod = (lat: number) => (lat === 0 ? Infinity : 360 / Math.abs(foucaultRate(lat)))

/* ------------------------------------------------------------------------------------------ calendars */

export const isLeapGregorian = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
export const isLeapJulian = (y: number) => y % 4 === 0
/** Days by which a calendar with `mean` days a year falls behind the seasons after `years` years. */
export const drift = (mean: number, years: number) => (mean - TROPICAL_YEAR) * years
export const JULIAN_MEAN = 365.25
export const GREGORIAN_MEAN = 365 + 97 / 400
/** The period of the precession of the axis from the two years: the equinox comes round early by their difference. */
export const precessionYears = () => TROPICAL_YEAR / (SIDEREAL_YEAR - TROPICAL_YEAR)

/** A point on the circle of radius `r` degrees around the point opposite the Sun, as [lat, lon] pairs: the edge of the
 *  night (r = 90 + H0) or of the darker twilights (r = 84, 72). */
export function nightCircle(sub: { lat: number; lon: number }, r: number, n = 180): { lat: number; lon: number }[] {
  const lat0 = -sub.lat
  const lon0 = norm180(sub.lon + 180)
  return Array.from({ length: n }, (_, i) => {
    const t = (360 * i) / n
    const lat = Math.asin(sin(lat0) * cos(r) + cos(lat0) * sin(r) * cos(t)) / RAD
    const lon = lon0 + Math.atan2(sin(t) * sin(r) * cos(lat0), cos(r) - sin(lat0) * sin(lat)) / RAD
    return { lat, lon: norm180(lon) }
  })
}
