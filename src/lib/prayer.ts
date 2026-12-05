/** The engine of the "Prayer Times" article.
 *
 *  Every time of the table is a question about the Sun: when is it highest (Dhuhr), when is its center a given number of
 *  degrees below or above the horizon (Fajr, sunrise, Duha, Maghrib, Isha), and when is a shadow a given length (Asr).
 *  The Sun's declination and the equation of time come from lib/earth.ts (the Meeus series), and are taken at the very
 *  instant that is being looked for, by repeating the calculation. Angles are in degrees, local times are hours of the
 *  clock in a zone `tz` hours ahead of UTC. */

import { jdOfDate, sunAt } from './earth'

const RAD = Math.PI / 180
const sin = (d: number) => Math.sin(d * RAD)
const cos = (d: number) => Math.cos(d * RAD)
const tan = (d: number) => Math.tan(d * RAD)

export type TimeKey = 'imsak' | 'fajr' | 'sunrise' | 'duha' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
export const TIME_KEYS: TimeKey[] = ['imsak', 'fajr', 'sunrise', 'duha', 'dhuhr', 'asr', 'maghrib', 'isha']
export const NAMES: Record<TimeKey, { en: string; id: string }> = {
  imsak: { en: 'Imsak', id: 'Imsak' },
  fajr: { en: 'Fajr', id: 'Subuh' },
  sunrise: { en: 'Sunrise', id: 'Terbit' },
  duha: { en: 'Duha', id: 'Duha' },
  dhuhr: { en: 'Dhuhr', id: 'Zuhur' },
  asr: { en: 'Asr', id: 'Asar' },
  maghrib: { en: 'Maghrib', id: 'Magrib' },
  isha: { en: 'Isha', id: 'Isya' },
}

/* ------------------------------------------------------------------------------------------ methods */

export interface Method {
  key: string
  en: string
  id: string
  /** the Sun's depression at Fajr and at Isha, degrees */
  fajr: number
  isha: number
  /** Isha a fixed number of minutes after Maghrib instead of an angle, and the number used in Ramadan */
  ishaAfter?: number
  ishaRamadan?: number
}
const M = (key: string, en: string, id: string, fajr: number, isha: number, more: Partial<Method> = {}): Method => ({ key, en, id, fajr, isha, ...more })
export const METHODS: Method[] = [
  M('kemenag', 'Kemenag (Indonesia)', 'Kemenag RI', 20, 18),
  M('muhammadiyah', 'Muhammadiyah', 'Muhammadiyah', 18, 18),
  M('muis', 'MUIS (Singapore)', 'MUIS (Singapura)', 20, 18),
  M('jakim', 'JAKIM (Malaysia)', 'JAKIM (Malaysia)', 18, 18),
  M('mwl', 'Muslim World League', 'Liga Muslim Dunia (MWL)', 18, 17),
  M('isna', 'ISNA (North America)', 'ISNA (Amerika Utara)', 15, 15),
  M('egypt', 'Egyptian General Authority of Survey', 'Otoritas Survei Mesir', 19.5, 17.5),
  M('karachi', 'University of Islamic Sciences, Karachi', 'Universitas Ilmu Islam Karachi', 18, 18),
  M('ummalqura', 'Umm al-Qura (Makkah)', 'Umm al-Qura (Makkah)', 18.5, 0, { ishaAfter: 90, ishaRamadan: 120 }),
  M('kuwait', 'Kuwait', 'Kuwait', 18, 17.5),
  M('qatar', 'Qatar', 'Qatar', 18, 0, { ishaAfter: 90 }),
  M('diyanet', 'Diyanet (Türkiye, approximation)', 'Diyanet (Turki, pendekatan)', 18, 17),
  M('france', 'UOIF (France)', 'UOIF (Prancis)', 12, 12),
]
export const method = (key: string) => METHODS.find((m) => m.key === key) as Method

/* ------------------------------------------------------------------------------------------ the sky */

/** The altitude of the Sun's center when its upper edge touches the horizon, seen from `height` meters above the
 *  surroundings: 34′ of refraction, 16′ of semidiameter and the dip of the horizon, 1.76′ times the root of the height. */
export const horizonAltitude = (height = 0) => -(0.8333 + 0.0293 * Math.sqrt(Math.max(0, height)))
/** The altitude of the Duha limit used by the Indonesian tables. */
export const DUHA_ALTITUDE = 4.5
/** The altitude of the Sun when a stick's shadow is `factor` stick lengths longer than at noon:
 *  cot h = factor + tan |latitude − declination|. */
export const asrAltitude = (lat: number, dec: number, factor: 1 | 2) => Math.atan(1 / (factor + tan(Math.abs(lat - dec)))) / RAD
/** The length of the shadow of a stick of length 1 when the Sun stands `alt` degrees high. */
export const shadowLength = (alt: number) => (alt <= 0 ? Infinity : cos(alt) / sin(alt))

/** Hours from noon until the Sun stands at altitude `alt`; null if it never does on that day. */
export function hourAngle(lat: number, dec: number, alt: number): number | null {
  const c = (sin(alt) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec))
  if (c > 1 || c < -1) return null
  return Math.acos(c) / RAD / 15
}

export interface Day {
  y: number
  m: number
  d: number
}
export interface Spot {
  lat: number
  lon: number
  /** hours ahead of UTC on that day */
  tz: number
}

/** The Sun at a moment of the local clock. */
export const sunAtClock = (day: Day, tz: number, hours: number) => sunAt(jdOfDate(day.y, day.m, day.d) + (hours - tz) / 24)
/** Solar noon at the given instant's equation of time. */
const noonFor = (spot: Spot, eot: number) => 12 + spot.tz - spot.lon / 15 - eot / 60

/** Solar noon, local clock hours. */
export function solarNoon(day: Day, spot: Spot): number {
  let t = 12
  for (let i = 0; i < 4; i++) t = noonFor(spot, sunAtClock(day, spot.tz, t).eot)
  return t
}

/** The time before (side −1) or after (side +1) noon at which the Sun reaches the altitude `alt(dec)`. */
export function sunTime(day: Day, spot: Spot, side: -1 | 1, alt: (dec: number) => number): number | null {
  let t = 12 + 6 * side
  for (let i = 0; i < 6; i++) {
    const s = sunAtClock(day, spot.tz, t)
    const h = hourAngle(spot.lat, s.dec, alt(s.dec))
    if (h === null) return null
    t = noonFor(spot, s.eot) + side * h
  }
  return t
}

/** The altitude of the Sun at a moment of the local clock. */
export function altitudeAt(day: Day, spot: Spot, hours: number): number {
  const s = sunAtClock(day, spot.tz, hours)
  const H = 15 * (hours - noonFor(spot, s.eot))
  const v = sin(spot.lat) * sin(s.dec) + cos(spot.lat) * cos(s.dec) * cos(H)
  return Math.asin(Math.max(-1, Math.min(1, v))) / RAD
}

/* ------------------------------------------------------------------------------------------ the table */

/** What to do where the twilight angle is never reached, or only deep in a short night. */
export type HighRule = 'none' | 'middle' | 'seventh' | 'angle'
export const portion = (rule: HighRule, angle: number) => (rule === 'middle' ? 1 / 2 : rule === 'seventh' ? 1 / 7 : angle / 60)

export interface Options {
  method: Method
  /** 1: the shadow grows by one length (Shafi'i, Maliki, Hanbali); 2: by two (Hanafi) */
  asr?: 1 | 2
  /** meters above the surroundings, for sunrise and Maghrib */
  height?: number
  high?: HighRule
  /** Umm al-Qura lengthens the wait for Isha in Ramadan */
  ramadan?: boolean
}
export interface Exact {
  /** local clock hours; null where the Sun does not do what the definition asks */
  time: Record<TimeKey, number | null>
  /** the times that were set by the high-latitude rule */
  adjusted: TimeKey[]
  night: number | null
}

export function exactTimes(day: Day, spot: Spot, o: Options): Exact {
  const { method: mt, asr = 1, height = 0, high = 'none' } = o
  const edge = horizonAltitude(height)
  const dhuhr = solarNoon(day, spot)
  const sunrise = sunTime(day, spot, -1, () => edge)
  const maghrib = sunTime(day, spot, 1, () => edge)
  const night = sunrise === null || maghrib === null ? null : 24 - (maghrib - sunrise)
  const adjusted: TimeKey[] = []
  let fajr = sunTime(day, spot, -1, () => -mt.fajr)
  if (high !== 'none' && sunrise !== null && night !== null) {
    const limit = sunrise - portion(high, mt.fajr) * night
    if (fajr === null || fajr < limit) {
      fajr = limit
      adjusted.push('imsak', 'fajr')
    }
  }
  let isha: number | null
  if (mt.ishaAfter !== undefined) {
    const wait = o.ramadan && mt.ishaRamadan !== undefined ? mt.ishaRamadan : mt.ishaAfter
    isha = maghrib === null ? null : maghrib + wait / 60
  } else {
    isha = sunTime(day, spot, 1, () => -mt.isha)
    if (high !== 'none' && maghrib !== null && night !== null) {
      const limit = maghrib + portion(high, mt.isha) * night
      if (isha === null || isha > limit) {
        isha = limit
        adjusted.push('isha')
      }
    }
  }
  const duha = sunTime(day, spot, -1, () => DUHA_ALTITUDE)
  // the Sun must be up at noon for a shadow to be measured at all
  const up = altitudeAt(day, spot, dhuhr) > 0
  const asrTime = up ? sunTime(day, spot, 1, (dec) => asrAltitude(spot.lat, dec, asr)) : null
  return {
    time: { imsak: fajr === null ? null : fajr - IMSAK_MINUTES / 60, fajr, sunrise, duha, dhuhr: up ? dhuhr : null, asr: asrTime, maghrib, isha },
    adjusted,
    night,
  }
}

/* ------------------------------------------------------------------------------------------ the printed table */

export const IMSAK_MINUTES = 10
/** The precaution (ihtiyat) of the Indonesian tables, minutes. Sunrise ends Fajr, so it is moved earlier. */
export const IHTIYAT: Record<TimeKey, number> = { imsak: 2, fajr: 2, sunrise: -2, duha: 2, dhuhr: 3, asr: 2, maghrib: 2, isha: 2 }

/** Whole minutes after local midnight. With the precaution, a beginning is moved later and rounded up, sunrise is
 *  moved earlier and rounded down; without it, the exact time is rounded to the nearest minute. */
export function toMinute(key: TimeKey, hours: number, precaution: boolean): number {
  const m = hours * 60
  if (!precaution) return Math.round(m)
  const v = m + IHTIYAT[key]
  return key === 'sunrise' ? Math.floor(v) : Math.ceil(v)
}
/** "04:39" from whole minutes, wrapped into one day. */
export function hhmm(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
/** "04:37:12" from hours. */
export function hhmmss(hours: number): string {
  const s = ((Math.round(hours * 3600) % 86400) + 86400) % 86400
  return `${hhmm(Math.floor(s / 60))}:${String(s % 60).padStart(2, '0')}`
}

export interface Table extends Exact {
  minute: Record<TimeKey, number | null>
  text: Record<TimeKey, string>
}
export function table(day: Day, spot: Spot, o: Options & { precaution?: boolean }): Table {
  const e = exactTimes(day, spot, o)
  const p = o.precaution ?? true
  const minute = {} as Record<TimeKey, number | null>
  const text = {} as Record<TimeKey, string>
  for (const k of TIME_KEYS) {
    const t = e.time[k]
    minute[k] = t === null ? null : toMinute(k, t, p)
  }
  // Imsak is counted back from the printed Fajr
  minute.imsak = minute.fajr === null ? null : minute.fajr - IMSAK_MINUTES
  for (const k of TIME_KEYS) text[k] = minute[k] === null ? '—' : hhmm(minute[k] as number)
  return { ...e, minute, text }
}

/* ------------------------------------------------------------------------------------------ places */

export interface PrayerPlace {
  key: string
  en: string
  id: string
  lat: number
  lon: number
  /** IANA time zone */
  zone: string
}
const P = (key: string, en: string, id: string, lat: number, lon: number, zone: string): PrayerPlace => ({ key, en, id, lat, lon, zone })
export const PLACES: PrayerPlace[] = [
  P('jakarta', 'Jakarta', 'Jakarta', -6.175, 106.827, 'Asia/Jakarta'),
  P('surabaya', 'Surabaya', 'Surabaya', -7.258, 112.752, 'Asia/Jakarta'),
  P('bandaaceh', 'Banda Aceh', 'Banda Aceh', 5.554, 95.317, 'Asia/Jakarta'),
  P('makassar', 'Makassar', 'Makassar', -5.147, 119.432, 'Asia/Makassar'),
  P('jayapura', 'Jayapura', 'Jayapura', -2.533, 140.717, 'Asia/Jayapura'),
  P('singapore', 'Singapore', 'Singapura', 1.29, 103.852, 'Asia/Singapore'),
  P('kualalumpur', 'Kuala Lumpur', 'Kuala Lumpur', 3.139, 101.687, 'Asia/Kuala_Lumpur'),
  P('mecca', 'Mecca', 'Makkah', 21.4225, 39.8262, 'Asia/Riyadh'),
  P('cairo', 'Cairo', 'Kairo', 30.04, 31.24, 'Africa/Cairo'),
  P('istanbul', 'Istanbul', 'Istanbul', 41.01, 28.98, 'Europe/Istanbul'),
  P('london', 'London', 'London', 51.507, -0.128, 'Europe/London'),
  P('oslo', 'Oslo', 'Oslo', 59.914, 10.752, 'Europe/Oslo'),
  P('tromso', 'Tromsø', 'Tromsø', 69.649, 18.956, 'Europe/Oslo'),
  P('newyork', 'New York', 'New York', 40.713, -74.006, 'America/New_York'),
  P('sydney', 'Sydney', 'Sydney', -33.87, 151.21, 'Australia/Sydney'),
]
export const place = (key: string) => PLACES.find((p) => p.key === key) as PrayerPlace

/** Hours ahead of UTC in an IANA zone around noon of that day (summer time included). */
export function zoneOffset(zone: string, day: Day): number {
  const utc = Date.UTC(day.y, day.m - 1, day.d, 12)
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(utc)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return (Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')) - utc) / 3600000
}
export const spotOf = (p: PrayerPlace, day: Day): Spot => ({ lat: p.lat, lon: p.lon, tz: zoneOffset(p.zone, day) })

/** The n-th day (0: 1 January) of a year. */
export function dayOfYear(year: number, n: number): Day {
  const t = new Date(Date.UTC(year, 0, 1 + n))
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
}

/** The days of Ramadan 1448 as Saudi Arabia's calendar expects them (8 February to 8 March 2027). */
export const inRamadan1448 = (d: Day) => d.y === 2027 && ((d.m === 2 && d.d >= 8) || (d.m === 3 && d.d <= 8))
