/** The young crescent (hilal) at sunset, for the "Start of Ramadan" article's widgets: where the Sun and the Moon are,
 *  when the Sun and the Moon set, the conjunction, and the criteria that Indonesia, Muhammadiyah, Saudi Arabia and the
 *  others use to decide on which evening a new Hijri month begins.
 *
 *  Positions follow Jean Meeus, Astronomical Algorithms (2nd ed., 1998): nutation from chapter 22 (main terms), the
 *  Sun from chapter 25 (about 0.01°), parallax from chapter 40 and the Moon from chapter 47 (the ELP-2000/82 series
 *  truncated to 120 terms, about 10″ in longitude). That is ample for altitudes and elongations given to a hundredth of
 *  a degree, and for conjunction times to about a minute. Checked by tools/check-hilal.mjs against Meeus's worked
 *  examples and against BMKG's published table for 383 Indonesian cities.
 *
 *  Longitudes are east-positive, times are Julian days (UT unless a name says TT), angles are degrees. */

/* ------------------------------------------------------------------------------------------ angles and time */

const RAD = Math.PI / 180
const sin = (d: number) => Math.sin(d * RAD)
const cos = (d: number) => Math.cos(d * RAD)
const tan = (d: number) => Math.tan(d * RAD)
const asin = (x: number) => Math.asin(Math.max(-1, Math.min(1, x))) / RAD
const atan2 = (y: number, x: number) => Math.atan2(y, x) / RAD

/** x mod 360 in [0, 360). */
export const norm360 = (x: number) => ((x % 360) + 360) % 360
/** x mod 360 in [−180, 180). */
export const norm180 = (x: number) => norm360(x + 180) - 180

/** Julian day of a moment given in milliseconds since 1970 (UT). */
export const jdFromMs = (ms: number) => ms / 86400000 + 2440587.5
export const msFromJd = (jd: number) => (jd - 2440587.5) * 86400000
/** Julian day at 0h UT of a calendar date. */
export const jdOfDate = (y: number, m: number, d: number) => jdFromMs(Date.UTC(y, m - 1, d))

/** ΔT = TT − UT in seconds: measured values to 2025, then the trend of the last decade (about 69 s), which is all
 *  the accuracy the hilal needs (a few seconds of ΔT move the Moon by a few arcseconds). */
const DT_TABLE: [number, number][] = [
  [1990, 56.86], [1995, 60.78], [2000, 63.83], [2005, 64.69], [2010, 66.07], [2015, 67.64], [2020, 69.36], [2025, 69.1],
]
export function deltaT(year: number): number {
  if (year <= DT_TABLE[0][0]) return DT_TABLE[0][1]
  for (let i = 1; i < DT_TABLE.length; i++) {
    const [y1, v1] = DT_TABLE[i]
    if (year <= y1) {
      const [y0, v0] = DT_TABLE[i - 1]
      return v0 + ((v1 - v0) * (year - y0)) / (y1 - y0)
    }
  }
  return 69.1 + 0.03 * (year - 2025) ** 2 / 10
}
/** TT Julian day from UT. */
export const ttFromUt = (jd: number) => jd + deltaT(2000 + (jd - 2451545) / 365.25) / 86400

/* ------------------------------------------------------------------------------------------ nutation */

export interface Nutation {
  /** nutation in longitude, degrees */
  dpsi: number
  /** true obliquity of the ecliptic, degrees */
  eps: number
}
/** The four main terms of the nutation (Meeus 22, about 0.5″) and the obliquity (22.2). */
export function nutation(jdTT: number): Nutation {
  const T = (jdTT - 2451545) / 36525
  const om = 125.04452 - 1934.136261 * T
  const Ls = 280.4665 + 36000.7698 * T
  const Lm = 218.3165 + 481267.8813 * T
  const dpsi = (-17.2 * sin(om) - 1.32 * sin(2 * Ls) - 0.23 * sin(2 * Lm) + 0.21 * sin(2 * om)) / 3600
  const deps = (9.2 * cos(om) + 0.57 * cos(2 * Ls) + 0.1 * cos(2 * Lm) - 0.09 * cos(2 * om)) / 3600
  const eps0 = 23 + 26 / 60 + (21.448 - 46.815 * T - 0.00059 * T * T + 0.001813 * T ** 3) / 3600
  return { dpsi, eps: eps0 + deps }
}

/* ------------------------------------------------------------------------------------------ the Sun */

export interface Ecliptic {
  /** apparent geocentric ecliptic longitude and latitude, degrees */
  lon: number
  lat: number
  /** distance in km */
  dist: number
}
export const AU_KM = 149597870.7

/** The Sun's apparent position (Meeus 25, the "higher accuracy" form of the chapter with nutation and aberration). */
export function sunEcliptic(jdTT: number, nut = nutation(jdTT)): Ecliptic {
  const T = (jdTT - 2451545) / 36525
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M)
  // the largest perturbations by Venus, Jupiter and the Moon, and a long-period term (Meeus, Astronomical Formulae
  // for Calculators, 1988, whose arguments count centuries from 1900: T + 1 here); they take the error from about
  // 0.01° to a few thousandths
  const T0 = T + 1
  const pA = 153.23 + 22518.7541 * T0
  const pB = 216.57 + 45037.5082 * T0
  const pC = 312.69 + 32964.3577 * T0
  const pD = 350.74 + 445267.1142 * T0 - 0.00144 * T0 * T0
  const pE = 231.19 + 20.2 * T0
  const pH = 353.4 + 65928.7155 * T0
  const dL = 0.00134 * cos(pA) + 0.00154 * cos(pB) + 0.002 * cos(pC) + 0.00179 * sin(pD) + 0.00178 * sin(pE)
  const dR = 0.00000543 * sin(pA) + 0.00001575 * sin(pB) + 0.00001627 * sin(pC) + 0.00003076 * cos(pD) + 0.00000927 * sin(pH)
  const R = (1.000001018 * (1 - e * e)) / (1 + e * cos(M + C)) + dR
  // aberration −20.4898″/R, and the nutation
  const lon = norm360(L0 + C + dL + nut.dpsi - 20.4898 / 3600 / R)
  return { lon, lat: 0, dist: R * AU_KM }
}

/* ------------------------------------------------------------------------------------------ the Moon */

/** Meeus table 47.A: multiples of D, M, M′, F, then the coefficients of Σl (sine, 10⁻⁶ degree) and Σr (cosine, m). */
const LR: number[][] = [
  [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0], [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0], [2, -2, -1, 0, 2048, -4950], [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0], [4, -1, -1, 0, 1215, -3958], [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258], [2, 1, 1, 0, -810, 2616], [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117], [2, 2, -1, 0, -700, 2354], [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0], [4, 0, 1, 0, 549, -1423], [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571], [1, 0, -2, 0, -487, -1739], [2, 1, 0, -2, -399, 0],
  [0, 0, 2, -2, -381, -4421], [1, 1, 1, 0, 351, 0], [3, 0, -2, 0, -340, 0],
  [4, 0, -3, 0, 330, 0], [2, -1, 2, 0, 327, 0], [0, 2, 1, 0, -323, 1165],
  [1, 1, -1, 0, 299, 0], [2, 0, 3, 0, 294, 0], [2, 0, -1, -2, 0, 8752],
]
/** Meeus table 47.B: multiples of D, M, M′, F and the coefficient of Σb (sine, 10⁻⁶ degree). */
const B: number[][] = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794],
  [0, 0, 0, 3, -1749], [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475],
  [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335], [0, 0, 3, 1, 1107],
  [4, 0, 0, -1, 1021], [4, 0, -1, 1, 833], [0, 0, 1, -3, 777], [4, 0, -2, 1, 671],
  [2, 0, 0, -3, 607], [2, 0, 2, -1, 596], [2, -1, 1, -1, 491], [2, 0, -2, 1, -451],
  [0, 0, 3, -1, 439], [2, 0, 2, 1, 422], [2, 0, -3, -1, 421], [2, 1, -1, 1, -366],
  [2, 1, 0, 1, -351], [4, 0, 0, 1, 331], [2, -1, 1, 1, 315], [2, -2, 0, -1, 302],
  [0, 0, 1, 3, -283], [2, 1, 1, -1, -229], [1, 1, 0, -1, 223], [1, 1, 0, 1, 223],
  [0, 1, -2, -1, -220], [2, 1, -1, -1, -220], [1, 0, 1, 1, -185], [2, -1, -2, -1, 181],
  [0, 1, 2, 1, -177], [4, 0, -2, -1, 176], [4, -1, -1, -1, 166], [1, 0, 1, -1, -164],
  [4, 0, 1, -1, 132], [1, 0, -1, -1, -119], [4, -1, 0, -1, 115], [2, -2, 0, 1, 107],
]

export interface MoonSums {
  /** mean longitude and the arguments, degrees */
  L: number
  D: number
  M: number
  Mp: number
  F: number
  E: number
  /** the three sums of chapter 47, in their own units */
  sl: number
  sb: number
  sr: number
}
/** The sums Σl, Σb, Σr of Meeus 47 (exported so the checker can compare them with the book's worked example). */
export function moonSums(jdTT: number): MoonSums {
  const T = (jdTT - 2451545) / 36525
  const L = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T ** 3 / 538841 - T ** 4 / 65194000)
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T ** 3 / 545868 - T ** 4 / 113065000)
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T ** 3 / 24490000)
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T ** 3 / 69699 - T ** 4 / 14712000)
  const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T - T ** 3 / 3526000 + T ** 4 / 863310000)
  const A1 = 119.75 + 131.849 * T
  const A2 = 53.09 + 479264.29 * T
  const A3 = 313.45 + 481266.484 * T
  const E = 1 - 0.002516 * T - 0.0000074 * T * T
  const ef = (m: number) => (m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E)
  let sl = 0
  let sr = 0
  for (const [d, m, mp, f, cl, cr] of LR) {
    const arg = d * D + m * M + mp * Mp + f * F
    sl += cl * ef(m) * sin(arg)
    sr += cr * ef(m) * cos(arg)
  }
  let sb = 0
  for (const [d, m, mp, f, cb] of B) sb += cb * ef(m) * sin(d * D + m * M + mp * Mp + f * F)
  sl += 3958 * sin(A1) + 1962 * sin(L - F) + 318 * sin(A2)
  sb += -2235 * sin(L) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(L - Mp) - 115 * sin(L + Mp)
  return { L, D, M, Mp, F, E, sl, sb, sr }
}

/** The Moon's apparent geocentric position (Meeus 47, with the nutation in longitude). */
export function moonEcliptic(jdTT: number, nut = nutation(jdTT)): Ecliptic {
  const s = moonSums(jdTT)
  return { lon: norm360(s.L + s.sl / 1e6 + nut.dpsi), lat: s.sb / 1e6, dist: 385000.56 + s.sr / 1000 }
}

/* ------------------------------------------------------------------------------------------ coordinates */

export interface Equatorial {
  ra: number
  dec: number
  dist: number
}
export function toEquatorial(p: Ecliptic, eps: number): Equatorial {
  const ra = norm360(atan2(sin(p.lon) * cos(eps) - tan(p.lat) * sin(eps), cos(p.lon)))
  const dec = asin(sin(p.lat) * cos(eps) + cos(p.lat) * sin(eps) * sin(p.lon))
  return { ra, dec, dist: p.dist }
}

/** Apparent sidereal time at Greenwich, degrees (Meeus 12.4 with the equation of the equinoxes). */
export function siderealTime(jdUT: number, nut: Nutation): number {
  const T = (jdUT - 2451545) / 36525
  const mean = 280.46061837 + 360.98564736629 * (jdUT - 2451545) + 0.000387933 * T * T - T ** 3 / 38710000
  return norm360(mean + nut.dpsi * cos(nut.eps))
}

export interface Place {
  /** degrees north */
  lat: number
  /** degrees east */
  lon: number
  /** meters above sea level */
  elev?: number
}

/** Topocentric equatorial coordinates (Meeus 40, the rigorous form), for a body at `dist` km. */
export function topocentric(eq: Equatorial, place: Place, lst: number): Equatorial {
  const u = atan2(0.99664719 * tan(place.lat), 1)
  const h = (place.elev ?? 0) / 6378140
  const rs = 0.99664719 * sin(u) + h * sin(place.lat)
  const rc = cos(u) + h * cos(place.lat)
  const sinPi = 6378.14 / eq.dist
  const H = lst - eq.ra
  const dA = atan2(-rc * sinPi * sin(H), cos(eq.dec) - rc * sinPi * cos(H))
  const dec = atan2((sin(eq.dec) - rs * sinPi) * cos(dA), cos(eq.dec) - rc * sinPi * cos(H))
  // the distance from the observer, for the topocentric semidiameter
  const x = eq.dist * cos(eq.dec) * cos(H) - 6378.14 * rc
  const y = eq.dist * cos(eq.dec) * sin(H)
  const z = eq.dist * sin(eq.dec) - 6378.14 * rs
  return { ra: norm360(eq.ra + dA), dec, dist: Math.hypot(x, y, z) }
}

/** Altitude above the true horizon (no refraction) and azimuth from north through east, degrees. */
export function horizontal(eq: Equatorial, place: Place, lst: number): { alt: number; az: number } {
  const H = lst - eq.ra
  const alt = asin(sin(place.lat) * sin(eq.dec) + cos(place.lat) * cos(eq.dec) * cos(H))
  const az = norm360(atan2(-cos(eq.dec) * sin(H), sin(eq.dec) * cos(place.lat) - cos(eq.dec) * sin(place.lat) * cos(H)))
  return { alt, az }
}

/** Atmospheric refraction for a body at true altitude h, degrees (Sæmundsson, standard air). */
export const refraction = (h: number) => (h < -2 ? 0 : 1.02 / tan(h + 10.3 / (h + 5.11)) / 60)
/** The angle between two directions given as (ra, dec) or (lon, lat), degrees. */
export const separation = (a1: number, b1: number, a2: number, b2: number) =>
  Math.acos(Math.max(-1, Math.min(1, sin(b1) * sin(b2) + cos(b1) * cos(b2) * cos(a1 - a2)))) / RAD

/* ------------------------------------------------------------------------------------------ the sky at a moment */

export interface Sky {
  jd: number
  sun: { alt: number; az: number; ra: number; dec: number; dist: number; lon: number }
  /** the Moon: geocentric ra/dec/lon/lat, topocentric altitude (airless) and azimuth, topocentric distance */
  moon: { alt: number; az: number; ra: number; dec: number; dist: number; lon: number; lat: number; topoRa: number; topoDec: number; topoDist: number }
  /** elongation seen from Earth's center and from the observer, degrees */
  elongGeo: number
  elongTopo: number
}
export function skyAt(jdUT: number, place: Place): Sky {
  const tt = ttFromUt(jdUT)
  const nut = nutation(tt)
  const se = sunEcliptic(tt, nut)
  const me = moonEcliptic(tt, nut)
  const sq = toEquatorial(se, nut.eps)
  const mq = toEquatorial(me, nut.eps)
  const lst = norm360(siderealTime(jdUT, nut) + place.lon)
  const st = topocentric(sq, place, lst)
  const mt = topocentric(mq, place, lst)
  const sh = horizontal(st, place, lst)
  const mh = horizontal(mt, place, lst)
  return {
    jd: jdUT,
    sun: { ...sh, ra: sq.ra, dec: sq.dec, dist: se.dist, lon: se.lon },
    moon: { ...mh, ra: mq.ra, dec: mq.dec, dist: me.dist, lon: me.lon, lat: me.lat, topoRa: mt.ra, topoDec: mt.dec, topoDist: mt.dist },
    elongGeo: separation(sq.ra, sq.dec, mq.ra, mq.dec),
    elongTopo: separation(st.ra, st.dec, mt.ra, mt.dec),
  }
}

/** Semidiameters in degrees: the Sun at `dist` km, the Moon at `dist` km from the observer. */
export const sunSD = (dist: number) => (959.63 / 3600) * (AU_KM / dist)
export const moonSD = (dist: number) => asin(1737.4 / dist)

/* ------------------------------------------------------------------------------------------ sunset, moonset, dawn */

/** Solve f(jd) = 0 near a guess by the secant method; f changes by tens of degrees a day, so a few steps do. */
function solve(f: (jd: number) => number, guess: number): number {
  let t0 = guess
  let t1 = guess + 0.01
  let f0 = f(t0)
  let f1 = f(t1)
  for (let i = 0; i < 30 && Math.abs(f1) > 1e-9 && f1 !== f0; i++) {
    const t2 = t1 - (f1 * (t1 - t0)) / (f1 - f0)
    t0 = t1
    f0 = f1
    t1 = Math.max(guess - 0.4, Math.min(guess + 0.4, t2))
    f1 = f(t1)
  }
  return t1
}

/** Sunset on a local calendar date (y, m, d): the moment the Sun's upper limb touches the horizon, refraction 34′
 *  included, as BMKG and the almanacs define it. Returns the Julian day (UT). */
export function sunset(place: Place, y: number, m: number, d: number): number {
  const guess = jdOfDate(y, m, d) + (18 - place.lon / 15) / 24
  return solve((jd) => {
    const s = skyAt(jd, place)
    return s.sun.alt + 34 / 60 + sunSD(s.sun.dist)
  }, guess)
}
/** Moonset after a given sunset: the Moon's upper limb on the horizon with 34′ of refraction; null when the Moon
 *  set before the Sun (the lag is then negative and this returns that earlier moonset). */
export function moonset(place: Place, afterJd: number): number {
  return solve((jd) => {
    const s = skyAt(jd, place)
    return s.moon.alt + 34 / 60 + moonSD(s.moon.topoDist)
  }, afterJd + 0.01)
}
/** Dawn (fajr) on a local calendar date: the Sun 18° below the horizon in the morning. */
export function dawn(place: Place, y: number, m: number, d: number, depression = 18): number {
  const guess = jdOfDate(y, m, d) + (5 - place.lon / 15) / 24
  return solve((jd) => skyAt(jd, place).sun.alt + depression, guess)
}

/* ------------------------------------------------------------------------------------------ the conjunction */

/** The geocentric conjunction (ijtimak) nearest a moment: apparent ecliptic longitudes of the Sun and the Moon equal. */
export function conjunctionNear(jdUT: number): number {
  const f = (jd: number) => {
    const tt = ttFromUt(jd)
    const nut = nutation(tt)
    return norm180(moonEcliptic(tt, nut).lon - sunEcliptic(tt, nut).lon)
  }
  // start from the mean new moon (Meeus 49.1) nearest the moment
  const k = Math.round((jdUT - 2451550.09766) / 29.530588861)
  let t = 2451550.09766 + 29.530588861 * k
  for (let i = 0; i < 20; i++) {
    const step = f(t) / 12.19
    t -= step
    if (Math.abs(step) < 1e-8) break
  }
  return t
}
/** The last conjunction at or before a moment. */
export function conjunctionBefore(jdUT: number): number {
  let c = conjunctionNear(jdUT)
  if (c > jdUT) c = conjunctionNear(c - 29.5)
  return c
}

/* ------------------------------------------------------------------------------------------ the hilal at sunset */

export interface Hilal {
  sunset: number
  moonset: number
  /** minutes from sunset to moonset (negative: the Moon set first) */
  lag: number
  conjunction: number
  /** hours from the conjunction to sunset (negative: the conjunction comes after sunset) */
  age: number
  /** the Moon's center above the horizon at sunset: topocentric, without and with refraction; geocentric */
  altTopo: number
  altObserved: number
  altGeo: number
  /** the Moon's azimuth minus the Sun's, degrees */
  dAz: number
  sunAz: number
  moonAz: number
  elongGeo: number
  elongTopo: number
  /** the lit part of the disk, 0 to 1 */
  illum: number
  /** topocentric semidiameter and crescent width, arcminutes */
  sd: number
  width: number
  /** Odeh (2006): the arc of vision at the best time, the V value and the zone A (easy to the eye) … D (not even
   *  with a telescope) */
  odehV: number
  odehZone: 'A' | 'B' | 'C' | 'D'
}

/** Everything a criterion asks about the evening of a local calendar date. */
export function hilalAt(place: Place, y: number, m: number, d: number): Hilal {
  const ss = sunset(place, y, m, d)
  const s = skyAt(ss, place)
  const ms = moonset(place, ss)
  const conj = conjunctionNear(ss)
  // the geocentric altitude: the same hour angle formula with the geocentric coordinates
  const tt = ttFromUt(ss)
  const nut = nutation(tt)
  const lst = norm360(siderealTime(ss, nut) + place.lon)
  const altGeo = horizontal({ ra: s.moon.ra, dec: s.moon.dec, dist: s.moon.dist }, place, lst).alt
  // the lit part from the phase angle (Meeus 48.3)
  const psi = s.elongGeo
  const i = atan2(s.sun.dist * sin(psi), s.moon.dist - s.sun.dist * cos(psi))
  const illum = (1 + cos(i)) / 2
  const lag = (ms - ss) * 1440
  // Odeh: at the best time, sunset plus 4/9 of the lag
  const b = lag > 0 ? skyAt(ss + ((4 / 9) * lag) / 1440, place) : s
  const arcv = b.moon.alt - b.sun.alt
  const sdb = moonSD(b.moon.topoDist) * 60
  const wb = sdb * (1 - cos(b.elongTopo))
  const odehV = arcv - (-0.1018 * wb ** 3 + 0.7319 * wb ** 2 - 6.3226 * wb + 7.1651)
  const odehZone = odehV >= 5.65 ? 'A' : odehV >= 2 ? 'B' : odehV >= -0.96 ? 'C' : 'D'
  const sd = moonSD(s.moon.topoDist) * 60
  return {
    sunset: ss,
    moonset: ms,
    lag,
    conjunction: conj,
    age: (ss - conj) * 24,
    altTopo: s.moon.alt,
    altObserved: s.moon.alt + refraction(s.moon.alt),
    altGeo,
    dAz: norm180(s.moon.az - s.sun.az),
    sunAz: s.sun.az,
    moonAz: s.moon.az,
    elongGeo: s.elongGeo,
    elongTopo: s.elongTopo,
    illum,
    sd,
    width: sd * (1 - cos(s.elongTopo)),
    odehV,
    odehZone,
  }
}

/* ------------------------------------------------------------------------------------------ places */

export interface City extends Place {
  key: string
  en: string
  id: string
  /** the region, for KHGT's rule about the Americas and for the Indonesian list */
  region: 'indonesia' | 'asia' | 'mideast' | 'africa' | 'europe' | 'americas' | 'oceania'
}
const C = (key: string, en: string, id: string, lat: number, lon: number, region: City['region']): City => ({ key, en, id, lat, lon, region })
/** Places used by the widgets and by the global KHGT scan: the Indonesian points at the two ends of the country,
 *  capitals and the far western coasts where a young Moon is highest before midnight UTC. */
export const CITIES: City[] = [
  C('sabang', 'Sabang', 'Sabang', 5.894, 95.317, 'indonesia'),
  C('bandaaceh', 'Banda Aceh', 'Banda Aceh', 5.554, 95.317, 'indonesia'),
  C('lhoknga', 'Lhoknga (Aceh)', 'Lhoknga (Aceh)', 5.466, 95.242, 'indonesia'),
  C('padang', 'Padang', 'Padang', -0.924, 100.362, 'indonesia'),
  C('jakarta', 'Jakarta', 'Jakarta', -6.175, 106.827, 'indonesia'),
  C('pelabuhanratu', 'Pelabuhan Ratu', 'Pelabuhan Ratu', -7.025, 106.546, 'indonesia'),
  C('yogyakarta', 'Yogyakarta', 'Yogyakarta', -7.797, 110.37, 'indonesia'),
  C('surabaya', 'Surabaya', 'Surabaya', -7.258, 112.752, 'indonesia'),
  C('pontianak', 'Pontianak', 'Pontianak', -0.027, 109.333, 'indonesia'),
  C('makassar', 'Makassar', 'Makassar', -5.147, 119.432, 'indonesia'),
  C('kupang', 'Kupang', 'Kupang', -10.178, 123.607, 'indonesia'),
  C('manado', 'Manado', 'Manado', 1.474, 124.842, 'indonesia'),
  C('jayapura', 'Jayapura', 'Jayapura', -2.533, 140.717, 'indonesia'),
  C('merauke', 'Merauke', 'Merauke', -8.494, 140.401, 'indonesia'),
  C('kualalumpur', 'Kuala Lumpur', 'Kuala Lumpur', 3.139, 101.687, 'asia'),
  C('singapore', 'Singapore', 'Singapura', 1.29, 103.852, 'asia'),
  C('bandarseribegawan', 'Bandar Seri Begawan', 'Bandar Seri Begawan', 4.903, 114.94, 'asia'),
  C('tokyo', 'Tokyo', 'Tokyo', 35.68, 139.77, 'asia'),
  C('dhaka', 'Dhaka', 'Dhaka', 23.81, 90.41, 'asia'),
  C('delhi', 'New Delhi', 'New Delhi', 28.61, 77.21, 'asia'),
  C('karachi', 'Karachi', 'Karachi', 24.86, 67.01, 'asia'),
  C('tashkent', 'Tashkent', 'Tashkent', 41.3, 69.24, 'asia'),
  C('tehran', 'Tehran', 'Teheran', 35.69, 51.39, 'mideast'),
  C('mecca', 'Mecca', 'Makkah', 21.4225, 39.8262, 'mideast'),
  C('riyadh', 'Riyadh', 'Riyadh', 24.71, 46.68, 'mideast'),
  C('muscat', 'Muscat', 'Muskat', 23.59, 58.41, 'mideast'),
  C('istanbul', 'Istanbul', 'Istanbul', 41.01, 28.98, 'mideast'),
  C('ankara', 'Ankara', 'Ankara', 39.93, 32.86, 'mideast'),
  C('cairo', 'Cairo', 'Kairo', 30.04, 31.24, 'africa'),
  C('nairobi', 'Nairobi', 'Nairobi', -1.29, 36.82, 'africa'),
  C('lagos', 'Lagos', 'Lagos', 6.52, 3.38, 'africa'),
  C('dakar', 'Dakar', 'Dakar', 14.69, -17.44, 'africa'),
  C('praia', 'Praia', 'Praia', 14.93, -23.51, 'africa'),
  C('rabat', 'Rabat', 'Rabat', 34.02, -6.84, 'africa'),
  C('capetown', 'Cape Town', 'Cape Town', -33.92, 18.42, 'africa'),
  C('london', 'London', 'London', 51.51, -0.13, 'europe'),
  C('lisbon', 'Lisbon', 'Lisabon', 38.72, -9.14, 'europe'),
  C('reykjavik', 'Reykjavik', 'Reykjavik', 64.15, -21.94, 'europe'),
  C('perth', 'Perth', 'Perth', -31.95, 115.86, 'oceania'),
  C('darwin', 'Darwin', 'Darwin', -12.46, 130.84, 'oceania'),
  C('sydney', 'Sydney', 'Sydney', -33.87, 151.21, 'oceania'),
  C('wellington', 'Wellington', 'Wellington', -41.29, 174.78, 'oceania'),
  C('auckland', 'Auckland', 'Auckland', -36.85, 174.76, 'oceania'),
  C('suva', 'Suva', 'Suva', -18.14, 178.44, 'oceania'),
  C('apia', 'Apia', 'Apia', -13.83, -171.76, 'oceania'),
  C('papeete', 'Papeete', 'Papeete', -17.53, -149.57, 'oceania'),
  C('honolulu', 'Honolulu', 'Honolulu', 21.31, -157.86, 'oceania'),
  C('recife', 'Recife', 'Recife', -8.05, -34.88, 'americas'),
  C('riodejaneiro', 'Rio de Janeiro', 'Rio de Janeiro', -22.91, -43.17, 'americas'),
  C('buenosaires', 'Buenos Aires', 'Buenos Aires', -34.6, -58.38, 'americas'),
  C('puntaarenas', 'Punta Arenas', 'Punta Arenas', -53.16, -70.91, 'americas'),
  C('santiago', 'Santiago', 'Santiago', -33.45, -70.67, 'americas'),
  C('lima', 'Lima', 'Lima', -12.05, -77.04, 'americas'),
  C('quito', 'Quito', 'Quito', -0.18, -78.47, 'americas'),
  C('bogota', 'Bogotá', 'Bogota', 4.71, -74.07, 'americas'),
  C('caracas', 'Caracas', 'Caracas', 10.48, -66.9, 'americas'),
  C('panama', 'Panama City', 'Panama City', 8.98, -79.52, 'americas'),
  C('mexicocity', 'Mexico City', 'Mexico City', 19.43, -99.13, 'americas'),
  C('lapaz', 'La Paz (Mexico)', 'La Paz (Meksiko)', 24.14, -110.31, 'americas'),
  C('newyork', 'New York', 'New York', 40.71, -74.01, 'americas'),
  C('chicago', 'Chicago', 'Chicago', 41.88, -87.63, 'americas'),
  C('losangeles', 'Los Angeles', 'Los Angeles', 34.05, -118.24, 'americas'),
  C('vancouver', 'Vancouver', 'Vancouver', 49.28, -123.12, 'americas'),
  C('anchorage', 'Anchorage', 'Anchorage', 61.22, -149.9, 'americas'),
  C('bethel', 'Bethel (Alaska)', 'Bethel (Alaska)', 60.79, -161.76, 'americas'),
  C('nome', 'Nome (Alaska)', 'Nome (Alaska)', 64.5, -165.41, 'americas'),
  C('hooperbay', 'Hooper Bay (Alaska)', 'Hooper Bay (Alaska)', 61.53, -166.1, 'americas'),
  C('coldbay', 'Cold Bay (Alaska)', 'Cold Bay (Alaska)', 55.2, -162.72, 'americas'),
]
export const city = (key: string) => CITIES.find((c) => c.key === key) as City

/* ------------------------------------------------------------------------------------------ the criteria */

/** MABIMS since 2022 (Indonesia, Malaysia, Brunei, Singapore; also NU): at sunset the hilal at least 3° high and at
 *  least 6.4° from the Sun. The altitude is the observed one (topocentric, with refraction) and the elongation is
 *  geocentric, as BMKG and Kemenag report them. */
export const mabims = (h: Hilal) => h.altObserved >= 3 && h.elongGeo >= 6.4
/** The MABIMS criterion used until 2021: at least 2° high, and at least 3° from the Sun or 8 hours old. */
export const mabimsOld = (h: Hilal) => h.altObserved >= 2 && (h.elongGeo >= 3 || h.age >= 8)
/** Wujudul hilal (Muhammadiyah until 1446 H) and the Umm al-Qura rule at Mecca: the conjunction before sunset and
 *  the Moon setting after the Sun. */
export const wujud = (h: Hilal) => h.age > 0 && h.lag > 0
/** The local test of KHGT and of the 2016 Istanbul congress: geocentric altitude at least 5° and elongation at least 8°. */
export const khgtLocal = (h: Hilal) => h.altGeo >= 5 && h.elongGeo >= 8

export interface Day {
  y: number
  m: number
  d: number
}
const addDays = (day: Day, n: number): Day => {
  const t = new Date(Date.UTC(day.y, day.m - 1, day.d + n))
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
}
export const dayKey = (day: Day) => `${day.y}-${String(day.m).padStart(2, '0')}-${String(day.d).padStart(2, '0')}`
/** The UT calendar date of a Julian day. */
export const dayOf = (jd: number): Day => {
  const t = new Date(msFromJd(jd))
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
}
/** The local calendar date of a Julian day at a place, using the place's mean solar time. */
const localDay = (jd: number, lon: number) => dayOf(jd + lon / 360)

/** The first day of the new month after a conjunction, by a local rule tested at sunset: the evenings are the
 *  calendar dates of the country from the day before the conjunction on, an evening counts only if its sunset comes
 *  after the conjunction, and the month begins the day after the first evening on which the rule holds at one of
 *  the places. The places share one calendar date (one country). */
export function firstDayLocal(conj: number, places: Place[], rule: (h: Hilal) => boolean): Day {
  const start = addDays(localDay(conj, places[0].lon), -1)
  for (let n = 0; n < 4; n++) {
    const D = addDays(start, n)
    for (const p of places) {
      const h = hilalAt(p, D.y, D.m, D.d)
      if (h.sunset > conj && rule(h)) return addDays(D, 1)
    }
  }
  return addDays(start, 5)
}

export interface KhgtResult {
  /** the first day of the month, the same date everywhere */
  first: Day
  /** which clause decided it, and where */
  clause: 'before-midnight' | 'americas' | 'next-day'
  where: string
}
/** KHGT (Muhammadiyah from 1447 H), following the 2016 Istanbul congress: the month begins on the next day
 *  everywhere if, on some land, the hilal is at least 5° high and 8° from the Sun at sunset before 24:00 UTC;
 *  or, failing that, if the conjunction came before dawn in New Zealand and the same is met at sunset on the
 *  mainland of the Americas. The land is sampled by the places in CITIES. */
export function khgt(conj: number): KhgtResult {
  const D0 = dayOf(conj)
  for (let n = 0; n < 3; n++) {
    const D = addDays(D0, n)
    const midnight = jdOfDate(D.y, D.m, D.d) + 1
    // the first place, in time, where it is met before midnight; and the first in the Americas after it
    let early: { where: string; at: number } | null = null
    let late: { where: string; at: number } | null = null
    for (const c of CITIES) {
      // the evening of UT date D at this place: its sunset on local date D
      const h = hilalAt(c, D.y, D.m, D.d)
      if (h.sunset < conj || !khgtLocal(h)) continue
      if (h.sunset < midnight) {
        if (!early || h.sunset < early.at) early = { where: c.key, at: h.sunset }
      } else if (c.region === 'americas' && (!late || h.sunset < late.at)) late = { where: c.key, at: h.sunset }
    }
    if (early) return { first: addDays(D, 1), clause: 'before-midnight', where: early.where }
    if (late) {
      const w = city('wellington')
      const nz = localDay(midnight, w.lon)
      if (conj < dawn(w, nz.y, nz.m, nz.d)) return { first: addDays(D, 1), clause: 'americas', where: late.where }
    }
  }
  return { first: addDays(D0, 3), clause: 'next-day', where: '' }
}

/** The Indonesian points for the government's MABIMS decision (the hilal must meet the criterion somewhere in the
 *  country; then a sighting there is accepted). */
export const INDONESIA = CITIES.filter((c) => c.region === 'indonesia')
