/** The qibla direction: the numbers behind the "Qibla direction" article's widgets.
 *
 *   - `qibla`: the direction of the great circle from a place to the Kaaba, as an azimuth clockwise from true north, with the parts of
 *     the spherical triangle (north pole, place, Kaaba) that the formula uses, and the distance;
 *   - `fromCardinal`, `compassPoint`: an azimuth in words (W 25.2° N, northwest);
 *   - `rhumb`, `greatCirclePath`, `rhumbPath`: the straight line of a Mercator map against the shortest way;
 *   - `destination`, `missDistance`, `groundOffset`: how far a small error in the direction carries you;
 *   - `sunPosition`, `sunOverKaaba`, `shadowTimes`: the sun, the two days a year it stands over the Kaaba, and the times on any day
 *     when the shadow of a vertical stick lies along the qibla.
 *
 *  The sun uses the low-precision formulas of the Astronomical Almanac (good to about 0.01° between 1950 and 2050). The checker
 *  (tools/check-qibla.mjs) tests everything against references that do not use this file: 3D vectors for the directions, a walk at a
 *  constant bearing for the rhumb line, and Meeus's solar coordinates written separately in Python for the sun. */

import { EARTH_RADIUS } from './sphere'

export { EARTH_RADIUS }

const DEG = Math.PI / 180

/** The Kaaba in Mecca, degrees north and east. */
export const KAABA = { lat: 21.4225, lon: 39.8262 }

/** The point on the other side of the Earth from the Kaaba, where every direction leads to it. */
export const ANTIPODE = { lat: -KAABA.lat, lon: KAABA.lon - 180 }

export const norm360 = (x: number): number => ((x % 360) + 360) % 360
export const norm180 = (x: number): number => norm360(x + 180) - 180

export interface QiblaResult {
  /** degrees clockwise from true north, 0 ≤ azimuth < 360; null at the Kaaba, at its antipode and at a pole */
  azimuth: number | null
  special: 'none' | 'kaaba' | 'antipode' | 'pole'
  /** the sides of the spherical triangle at the north pole: 90° − latitude of the place, 90° − latitude of the Kaaba */
  colatPlace: number
  colatKaaba: number
  /** the angle at the pole: the Kaaba's longitude minus the place's, between −180° and 180° (positive = the Kaaba is east) */
  dLon: number
  /** the two parts of tan Q = sin Δλ / (cos φ tan φK − sin φ cos Δλ) */
  numerator: number
  denominator: number
  /** the angle at the Earth's center (degrees) and the distance along the surface (km) */
  angle: number
  distance: number
}

/** The qibla from the point (lat, lon), by the four-part formula of spherical trigonometry. */
export function qibla(lat: number, lon: number, target = KAABA): QiblaResult {
  const f1 = lat * DEG
  const f2 = target.lat * DEG
  const dLon = norm180(target.lon - lon)
  const dl = dLon * DEG
  const numerator = Math.sin(dl)
  const denominator = Math.cos(f1) * Math.tan(f2) - Math.sin(f1) * Math.cos(dl)
  // the same angle without tan, so that nothing blows up: multiply both parts by cos φK > 0
  const az = norm360(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / DEG)
  const hav = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2
  const c = 2 * Math.asin(Math.min(1, Math.sqrt(hav)))
  const angle = c / DEG
  const special = angle < 1e-7 ? 'kaaba' : angle > 180 - 1e-7 ? 'antipode' : Math.abs(lat) > 90 - 1e-9 ? 'pole' : 'none'
  return {
    azimuth: special === 'none' ? (az >= 360 - 1e-12 ? 0 : az) : null,
    special,
    colatPlace: 90 - lat,
    colatKaaba: 90 - target.lat,
    dLon,
    numerator,
    denominator,
    angle,
    distance: c * EARTH_RADIUS,
  }
}

const CARD_EN = ['N', 'E', 'S', 'W']
const CARD_ID = ['U', 'T', 'S', 'B']

/** An azimuth as the nearest cardinal direction turned toward the next one: 295.15° is W 25.15° N (from west, 25.15° toward north).
 *  `turn` is between 0 and 45; `from` and `toward` index N, E, S, W. */
export function fromCardinal(az: number): { from: number; toward: number; turn: number; en: string; id: string } {
  const a = norm360(az)
  const from = Math.round(a / 90) % 4
  const off = norm180(a - 90 * from)
  const toward = off >= 0 ? (from + 1) % 4 : (from + 3) % 4
  const turn = Math.abs(off)
  const t = turn.toFixed(2)
  return { from, toward, turn, en: `${CARD_EN[from]} ${t}° ${CARD_EN[toward]}`, id: `${CARD_ID[from]} ${t}° ${CARD_ID[toward]}` }
}

const POINTS_EN = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']
const POINTS_ID = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut']

/** The nearest of the eight compass points, in words. */
export function compassPoint(az: number): { en: string; id: string } {
  const k = Math.round(norm360(az) / 45) % 8
  return { en: POINTS_EN[k], id: POINTS_ID[k] }
}

/* ------------------------------------------------------------------------ maps: rhumb line against great circle */

const psi = (f: number): number => Math.log(Math.tan(Math.PI / 4 + f / 2))

/** The rhumb line (loxodrome) from point 1 to point 2: the constant bearing that is a straight line on a Mercator map, and its length. */
export function rhumb(lat1: number, lon1: number, lat2: number, lon2: number): { bearing: number; distance: number } {
  const f1 = lat1 * DEG
  const f2 = lat2 * DEG
  const dl = norm180(lon2 - lon1) * DEG
  const dpsi = psi(f2) - psi(f1)
  const q = Math.abs(dpsi) > 1e-12 ? (f2 - f1) / dpsi : Math.cos(f1)
  return { bearing: norm360(Math.atan2(dl, dpsi) / DEG), distance: Math.hypot(f2 - f1, q * dl) * EARTH_RADIUS }
}

type Vec = [number, number, number]
const toVec = (lat: number, lon: number): Vec => [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)]
const toLatLon = (v: Vec): { lat: number; lon: number } => ({ lat: Math.atan2(v[2], Math.hypot(v[0], v[1])) / DEG, lon: Math.atan2(v[1], v[0]) / DEG })

/** n + 1 points along the great circle from point 1 to point 2 (not for antipodal points). */
export function greatCirclePath(lat1: number, lon1: number, lat2: number, lon2: number, n = 64): { lat: number; lon: number }[] {
  const a = toVec(lat1, lon1)
  const b = toVec(lat2, lon2)
  const w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
  const out: { lat: number; lon: number }[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    if (w < 1e-12) {
      out.push({ lat: lat1, lon: lon1 })
      continue
    }
    const s1 = Math.sin((1 - t) * w) / Math.sin(w)
    const s2 = Math.sin(t * w) / Math.sin(w)
    out.push(toLatLon([s1 * a[0] + s2 * b[0], s1 * a[1] + s2 * b[1], s1 * a[2] + s2 * b[2]]))
  }
  return out
}

/** n + 1 points along the rhumb line from point 1 to point 2; longitudes run continuously from lon1 (they may pass ±180). */
export function rhumbPath(lat1: number, lon1: number, lat2: number, lon2: number, n = 64): { lat: number; lon: number }[] {
  const p1 = psi(lat1 * DEG)
  const p2 = psi(lat2 * DEG)
  const dl = norm180(lon2 - lon1)
  const out: { lat: number; lon: number }[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    out.push({ lat: (2 * Math.atan(Math.exp(p1 + t * (p2 - p1))) - Math.PI / 2) / DEG, lon: lon1 + t * dl })
  }
  return out
}

/** The point reached from (lat, lon) after `distance` km along the great circle that starts at azimuth `az`. */
export function destination(lat: number, lon: number, az: number, distance: number): { lat: number; lon: number } {
  const f1 = lat * DEG
  const d = distance / EARTH_RADIUS
  const t = az * DEG
  const f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(t))
  const l2 = lon * DEG + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2))
  return { lat: f2 / DEG, lon: norm180(l2 / DEG) }
}

/** Travel the full distance to the Kaaba but on a direction `err` degrees off: how far from the Kaaba you end (km).
 *  In the isosceles spherical triangle with two sides δ = distance / R and the angle err between them, the third side m has
 *  sin(m/2) = sin δ · sin(err/2). */
export function missDistance(distance: number, err: number): number {
  const d = distance / EARTH_RADIUS
  const s = Math.min(1, Math.abs(Math.sin(d) * Math.sin((err * DEG) / 2)))
  return 2 * Math.asin(s) * EARTH_RADIUS
}

/** On the ground: walk `length` along the cardinal direction nearest to the qibla, then step `offset` sideways toward the next
 *  cardinal direction; the line from the start to that point is the qibla. Also the sideways error of an angle off by `err` degrees. */
export function groundOffset(az: number, length: number, err = 0): { offset: number; turn: number; slip: number } {
  const c = fromCardinal(az)
  return { offset: length * Math.tan(c.turn * DEG), turn: c.turn, slip: length * Math.tan(Math.abs(err) * DEG) }
}

/* ------------------------------------------------------------------------ the sun */

export const julianDay = (ms: number): number => ms / 86400000 + 2440587.5

export interface SunNow {
  /** declination and right ascension (degrees) */
  dec: number
  ra: number
  /** Greenwich mean sidereal time (degrees) */
  gmst: number
  /** the equation of time in minutes: apparent solar time minus mean solar time */
  eqTime: number
  /** the point on the Earth with the sun straight overhead */
  subLat: number
  subLon: number
}

/** The sun at the moment `ms` (milliseconds since 1970 UTC), by the Astronomical Almanac's low-precision formulas. */
export function sunPosition(ms: number): SunNow {
  const n = julianDay(ms) - 2451545.0
  const L = norm360(280.46 + 0.9856474 * n)
  const g = norm360(357.528 + 0.9856003 * n) * DEG
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * DEG
  const eps = (23.439 - 0.0000004 * n) * DEG
  const ra = norm360(Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / DEG)
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) / DEG
  const gmst = norm360(280.46061837 + 360.98564736629 * n)
  return { dec, ra, gmst, eqTime: 4 * norm180(L - ra), subLat: dec, subLon: norm180(ra - gmst) }
}

/** The sun seen from (lat, lon) at the moment `ms`: altitude above the horizon without refraction, and azimuth clockwise from north. */
export function sunAt(ms: number, lat: number, lon: number): { alt: number; az: number; dec: number } {
  const s = sunPosition(ms)
  const H = norm180(s.gmst + lon - s.ra) * DEG
  const f = lat * DEG
  const d = s.dec * DEG
  const alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H)) / DEG
  const az = norm360(Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(d) * Math.cos(f)) / DEG + 180)
  return { alt, az, dec: s.dec }
}

/** The angle (degrees) between the point under the sun and the Kaaba at the moment `ms`. */
export function sunFromKaaba(ms: number): number {
  const s = sunPosition(ms)
  return qibla(s.subLat, s.subLon).angle
}

/** The two moments of `year` when the sun passes closest to the point straight above the Kaaba (late May and mid July), with that
 *  closest angle. The sun passes nearest once a day, at noon in Mecca: a scan every 10 minutes finds each day's nearest moment
 *  (refined by a golden-section search), and the best day before and after the June solstice wins. */
export function sunOverKaaba(year: number): { ms: number; angle: number }[] {
  const daily = dailyNearest(year)
  const solstice = Date.UTC(year, 5, 21)
  const best = (xs: { ms: number; angle: number }[]) => xs.reduce((a, b) => (b.angle < a.angle ? b : a))
  return [best(daily.filter((x) => x.ms < solstice)), best(daily.filter((x) => x.ms >= solstice))]
}

/** Each day's nearest passage of the sun to the Kaaba's zenith, from May to August, while it is within 1°. */
export function dailyNearest(year: number): { ms: number; angle: number }[] {
  const start = Date.UTC(year, 4, 1)
  const end = Date.UTC(year, 7, 31)
  const step = 600000
  const out: { ms: number; angle: number }[] = []
  let prev2 = sunFromKaaba(start)
  let prev1 = sunFromKaaba(start + step)
  for (let t = start + 2 * step; t <= end; t += step) {
    const cur = sunFromKaaba(t)
    if (prev1 < prev2 && prev1 <= cur && prev1 < 1) {
      let a = t - 2 * step
      let b = t
      const r = (Math.sqrt(5) - 1) / 2
      for (let i = 0; i < 60; i++) {
        const x1 = b - r * (b - a)
        const x2 = a + r * (b - a)
        if (sunFromKaaba(x1) < sunFromKaaba(x2)) b = x2
        else a = x1
      }
      const ms = (a + b) / 2
      out.push({ ms, angle: sunFromKaaba(ms) })
    }
    prev2 = prev1
    prev1 = cur
  }
  return out
}

export interface ShadowTime {
  ms: number
  /** 'face': the sun stands in the qibla direction, so the shadow points away from it and you face the sun;
   *  'shadow': the sun stands opposite, so the shadow itself points along the qibla */
  kind: 'face' | 'shadow'
  alt: number
}

/** The moments on the local calendar day (year, month 1–12, day) at UTC offset `tz` hours when the sun's azimuth equals the qibla
 *  azimuth or its opposite, with the sun above the horizon. A scan every minute and bisection to a tenth of a second. */
export function shadowTimes(lat: number, lon: number, year: number, month: number, day: number, tz: number): ShadowTime[] {
  const q = qibla(lat, lon).azimuth
  if (q === null) return []
  const start = Date.UTC(year, month - 1, day) - tz * 3600000
  const out: ShadowTime[] = []
  for (const [kind, target] of [['face', q], ['shadow', norm360(q + 180)]] as const) {
    const f = (t: number) => norm180(sunAt(t, lat, lon).az - target)
    let t0 = start
    let f0 = f(t0)
    for (let i = 1; i <= 1440; i++) {
      const t1 = start + i * 60000
      const f1 = f(t1)
      if ((f0 === 0 || f0 * f1 < 0) && Math.abs(f0 - f1) < 90) {
        let a = t0
        let b = t1
        let fa = f0
        for (let k = 0; k < 40 && b - a > 100; k++) {
          const m = (a + b) / 2
          const fm = f(m)
          if (fa * fm <= 0) b = m
          else {
            a = m
            fa = fm
          }
        }
        const ms = (a + b) / 2
        const alt = sunAt(ms, lat, lon).alt
        if (alt > 0) out.push({ ms, kind, alt })
      }
      t0 = t1
      f0 = f1
    }
  }
  return out.sort((x, y) => x.ms - y.ms)
}

/* ------------------------------------------------------------------------ places */

export interface Place {
  name: { en: string; id: string }
  lat: number
  lon: number
  /** standard time, hours from UTC (daylight saving time is not applied) */
  tz: number
  zone?: string
}

export const PLACES: Place[] = [
  { name: { en: 'Banda Aceh', id: 'Banda Aceh' }, lat: 5.5483, lon: 95.3238, tz: 7, zone: 'WIB' },
  { name: { en: 'Medan', id: 'Medan' }, lat: 3.5952, lon: 98.6722, tz: 7, zone: 'WIB' },
  { name: { en: 'Padang', id: 'Padang' }, lat: -0.9471, lon: 100.4172, tz: 7, zone: 'WIB' },
  { name: { en: 'Jakarta', id: 'Jakarta' }, lat: -6.2088, lon: 106.8456, tz: 7, zone: 'WIB' },
  { name: { en: 'Bandung', id: 'Bandung' }, lat: -6.9175, lon: 107.6191, tz: 7, zone: 'WIB' },
  { name: { en: 'Yogyakarta', id: 'Yogyakarta' }, lat: -7.7956, lon: 110.3695, tz: 7, zone: 'WIB' },
  { name: { en: 'Surabaya', id: 'Surabaya' }, lat: -7.2575, lon: 112.7521, tz: 7, zone: 'WIB' },
  { name: { en: 'Pontianak', id: 'Pontianak' }, lat: -0.0263, lon: 109.3425, tz: 7, zone: 'WIB' },
  { name: { en: 'Denpasar', id: 'Denpasar' }, lat: -8.6705, lon: 115.2126, tz: 8, zone: 'WITA' },
  { name: { en: 'Makassar', id: 'Makassar' }, lat: -5.1477, lon: 119.4327, tz: 8, zone: 'WITA' },
  { name: { en: 'Manado', id: 'Manado' }, lat: 1.4748, lon: 124.8421, tz: 8, zone: 'WITA' },
  { name: { en: 'Ambon', id: 'Ambon' }, lat: -3.6954, lon: 128.1814, tz: 9, zone: 'WIT' },
  { name: { en: 'Jayapura', id: 'Jayapura' }, lat: -2.5337, lon: 140.7181, tz: 9, zone: 'WIT' },
  { name: { en: 'Merauke', id: 'Merauke' }, lat: -8.4991, lon: 140.4049, tz: 9, zone: 'WIT' },
  { name: { en: 'Kuala Lumpur', id: 'Kuala Lumpur' }, lat: 3.139, lon: 101.6869, tz: 8 },
  { name: { en: 'Medina', id: 'Madinah' }, lat: 24.4672, lon: 39.6111, tz: 3 },
  { name: { en: 'Cairo', id: 'Kairo' }, lat: 30.0444, lon: 31.2357, tz: 2 },
  { name: { en: 'Istanbul', id: 'Istanbul' }, lat: 41.0082, lon: 28.9784, tz: 3 },
  { name: { en: 'London', id: 'London' }, lat: 51.5074, lon: -0.1278, tz: 0 },
  { name: { en: 'Cape Town', id: 'Cape Town' }, lat: -33.9249, lon: 18.4241, tz: 2 },
  { name: { en: 'Tokyo', id: 'Tokyo' }, lat: 35.6762, lon: 139.6503, tz: 9 },
  { name: { en: 'Sydney', id: 'Sydney' }, lat: -33.8688, lon: 151.2093, tz: 10 },
  { name: { en: 'New York', id: 'New York' }, lat: 40.7128, lon: -74.006, tz: -5 },
  { name: { en: 'Los Angeles', id: 'Los Angeles' }, lat: 34.0522, lon: -118.2437, tz: -8 },
  { name: { en: 'Anchorage', id: 'Anchorage' }, lat: 61.2181, lon: -149.9003, tz: -9 },
]

export const placeByName = (en: string): Place => {
  const p = PLACES.find((x) => x.name.en === en)
  if (!p) throw new Error(`no place ${en}`)
  return p
}
