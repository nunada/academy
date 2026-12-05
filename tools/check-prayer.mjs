/** Checks src/lib/prayer.ts (the engine of the "Prayer Times" article's widgets) and the numbers of the article against
 *  references that do not use it.
 *
 *   - twelve daily schedules of Jakarta, Surabaya and Banda Aceh from myQuran, which publishes tables based on Kemenag
 *     (tools/data/myquran-prayer.json), and six answers of the Aladhan service for other methods and places;
 *   - a second Sun (the low-precision formulas of the US Naval Observatory) and a second way of finding the times:
 *     bisection on the altitude computed from vectors, and on the length of a shadow, instead of the hour angle;
 *   - the high-latitude rules, the precaution and rounding, the method table, time zones and summer time;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are compared with the engine);
 *   - the numbers and tables typed in the article, in both languages, and the practice answers.
 *
 *  Run: npm run check:prayer   Exit 1 on any failure. PR_FAST=1 skips the slowest parts, PR_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.PR_FAST === '1'
const LIB = process.env.PR_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prayer-'))
const load = async (entry, out) => {
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, out), logLevel: 'error' })
  return import(pathToFileURL(path.join(tmp, out)).href)
}
const P = await load(path.join(LIB, 'src/lib/prayer.ts'), 'p.mjs')
const A = await load(path.join(ROOT, 'src/content/articles/prayer-times.ts'), 'a.mjs')

let bad = 0
let checks = 0
const ok = (cond, msg) => {
  checks++
  if (!cond) {
    bad++
    if (bad <= 40) console.log(msg)
  }
  return cond
}
const near = (x, y, tol) => Math.abs(x - y) <= tol
const RAD = Math.PI / 180
const minutes = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5))
const seconds = (s) => minutes(s) * 60 + Number(s.slice(6, 8) || 0)
const two = (n) => String(n).padStart(2, '0')
const hm = (h) => {
  const m = ((Math.round(h * 60) % 1440) + 1440) % 1440
  return `${two(Math.floor(m / 60))}:${two(m % 60)}`
}
const hms = (h) => {
  const s = ((Math.round(h * 3600) % 86400) + 86400) % 86400
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`
}
const day = (iso) => ({ y: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)), d: Number(iso.slice(8, 10)) })
const KEYS = ['imsak', 'fajr', 'sunrise', 'duha', 'dhuhr', 'asr', 'maghrib', 'isha']
ok(JSON.stringify(P.TIME_KEYS) === JSON.stringify(KEYS), 'the order of the lines')

/* ------------------------------------------------------------------ the published Indonesian tables */

const MQ = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/data/myquran-prayer.json'), 'utf8'))
// reference points near the middle of each city: myQuran does not publish the ones it uses
const REF = {
  jakarta: { lat: -6.1805, lon: 106.8283, height: 30, tol: 0 },
  bandaaceh: { lat: 5.5536, lon: 95.3177, height: 30, tol: 0 },
  surabaya: { lat: -7.2575, lon: 112.7521, height: 10, tol: 1 },
}
let exactLines = 0
let lines = 0
for (const [city, c] of Object.entries(MQ.cities)) {
  const r = REF[city]
  for (const [iso, row] of Object.entries(c.days)) {
    const want = row.split(' ')
    const t = P.table(day(iso), { lat: r.lat, lon: r.lon, tz: 7 }, { method: P.method('kemenag'), height: r.height })
    KEYS.forEach((k, i) => {
      lines++
      if (t.text[k] === want[i]) exactLines++
      ok(near(minutes(t.text[k]), minutes(want[i]), r.tol), `myQuran ${city} ${iso} ${k}: ${t.text[k]} / ${want[i]}`)
    })
    // the widget's own coordinates, without a height, stay within a minute
    const w = P.table(day(iso), P.spotOf(P.place(city), day(iso)), { method: P.method('kemenag') })
    KEYS.forEach((k, i) => ok(near(minutes(w.text[k]), minutes(want[i]), 1), `myQuran, the widget's point ${city} ${iso} ${k}: ${w.text[k]} / ${want[i]}`))
  }
}
ok(lines === 96 && exactLines >= 90, `of ${lines} published lines ${exactLines} are reproduced to the minute`)

/* ------------------------------------------------------------------ the Aladhan service */

// api.aladhan.com/v1/timings, read on 2026-12-05: Fajr Sunrise Dhuhr Asr Maghrib Isha
const ALADHAN = [
  { iso: '2027-03-15', lat: -6.1754, lon: 106.8272, tz: 7, method: 'kemenag', row: '04:40 05:57 12:02 15:10 18:06 19:15' },
  { iso: '2027-06-21', lat: -6.1754, lon: 106.8272, tz: 7, method: 'mwl', row: '04:46 06:01 11:54 15:16 17:47 18:58' },
  { iso: '2027-06-21', lat: 51.5074, lon: -0.1278, tz: 1, method: 'isna', asr: 2, high: 'angle', row: '02:53 04:43 13:02 18:40 21:21 23:12' },
  { iso: '2027-03-15', lat: 21.4225, lon: 39.8262, tz: 3, method: 'ummalqura', row: '05:14 06:30 12:30 15:53 18:30 20:00' },
  { iso: '2027-12-22', lat: 30.0444, lon: 31.2357, tz: 2, method: 'egypt', row: '05:14 06:47 11:53 14:41 17:00 18:23' },
  { iso: '2027-06-21', lat: 59.9139, lon: 10.7522, tz: 2, method: 'mwl', high: 'seventh', row: '03:09 03:54 13:19 18:00 22:44 23:28' },
]
for (const a of ALADHAN) {
  const t = P.table(day(a.iso), { lat: a.lat, lon: a.lon, tz: a.tz }, { method: P.method(a.method), asr: a.asr, high: a.high, precaution: false })
  const want = a.row.split(' ')
  ;['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach((k, i) => ok(near(minutes(t.text[k]), minutes(want[i]), 1), `Aladhan ${a.method} ${a.iso} ${a.lat} ${k}: ${t.text[k]} / ${want[i]}`))
}

/* ------------------------------------------------------------------ the method table */

// Fajr angle, Isha angle or "90m": api.aladhan.com/v1/methods, praytimes.org, and CNN Indonesia for Muhammadiyah
const METHODS = {
  kemenag: [20, 18], muhammadiyah: [18, 18], muis: [20, 18], jakim: [18, 18], mwl: [18, 17], isna: [15, 15], egypt: [19.5, 17.5],
  karachi: [18, 18], ummalqura: [18.5, '90m'], kuwait: [18, 17.5], qatar: [18, '90m'], diyanet: [18, 17], france: [12, 12],
}
ok(P.METHODS.length === 13 && P.METHODS.length === Object.keys(METHODS).length, 'thirteen methods')
for (const [k, [f, i]] of Object.entries(METHODS)) {
  const m = P.method(k)
  ok(m && m.fajr === f, `${k}: Fajr angle`)
  if (typeof i === 'number') ok(m.isha === i && m.ishaAfter === undefined, `${k}: Isha angle`)
  else ok(m.ishaAfter === 90, `${k}: Isha interval`)
}
ok(P.method('ummalqura').ishaRamadan === 120 && P.method('qatar').ishaRamadan === undefined, 'only Umm al-Qura lengthens Ramadan Isha')
for (const k of ['ummalqura', 'qatar']) {
  for (const ramadan of [false, true]) {
    const d = day('2027-02-15')
    const e = P.exactTimes(d, { lat: 21.4225, lon: 39.8262, tz: 3 }, { method: P.method(k), ramadan })
    ok(near((e.time.isha - e.time.maghrib) * 60, k === 'ummalqura' && ramadan ? 120 : 90, 1e-9), `${k} wait, Ramadan ${ramadan}`)
  }
}
ok(P.inRamadan1448(day('2027-02-08')) && P.inRamadan1448(day('2027-03-08')) && !P.inRamadan1448(day('2027-02-07')) && !P.inRamadan1448(day('2027-03-09')) && !P.inRamadan1448(day('2026-02-20')), 'Ramadan 1448')

/* ------------------------------------------------------------------ a second Sun and a second solver */

/** declination (degrees) and right ascension from the US Naval Observatory's low-precision formulas */
function usno(jd) {
  const d = jd - 2451545
  const g = (357.529 + 0.98560028 * d) * RAD
  const q = 280.459 + 0.98564736 * d
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const e = (23.439 - 0.00000036 * d) * RAD
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD / 15
  const eot = ((((q / 15 - ra + 12) % 24) + 24) % 24) - 12
  return { dec: Math.asin(Math.sin(e) * Math.sin(L)) / RAD, eot }
}
const jd0 = (d) => Date.UTC(d.y, d.m - 1, d.d) / 86400000 + 2440587.5
/** altitude from the dot product of the zenith and the direction of the Sun */
function altitude(d, s, hours) {
  const sun = usno(jd0(d) + (hours - s.tz) / 24)
  const subLon = (12 + s.tz - sun.eot - hours) * 15
  const v = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)]
  const z = v(s.lat, s.lon)
  const u = v(sun.dec, subLon)
  return { alt: Math.asin(Math.max(-1, Math.min(1, z[0] * u[0] + z[1] * u[1] + z[2] * u[2]))) / RAD, dec: sun.dec }
}
const noonOf = (d, s) => {
  let t = 12
  for (let i = 0; i < 4; i++) t = 12 + s.tz - s.lon / 15 - usno(jd0(d) + (t - s.tz) / 24).eot
  return t
}
/** the moment between a and b where f changes sign; null if it does not */
function bisect(f, a, b) {
  let fa = f(a)
  if (fa > 0 === f(b) > 0) return null
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2
    if (f(m) > 0 === fa > 0) a = m
    else b = m
  }
  return (a + b) / 2
}
const PLACES = [[-6.2, 106.8, 7], [5.55, 95.32, 7], [21.42, 39.83, 3], [30.04, 31.24, 2], [41.01, 28.98, 3], [51.5, -0.13, 0], [-33.87, 151.21, 10], [59.9, 10.75, 1], [-2.5, 140.7, 9], [64.1, -21.9, 0], [0, 0, 0], [-45, 170.5, 12], [40.7, -74, -5], [21.3, -157.9, -10], [78.2, 15.6, 1], [-75, 0, 0]]
let compared = 0
for (const [lat, lon, tz] of PLACES) {
  for (let n = 0; n < 365; n += FAST ? 37 : 6) {
    const d = P.dayOfYear(2027, n)
    ok(jd0(d) === jd0({ y: 2027, m: 1, d: 1 }) + n, `dayOfYear ${n}`)
    const s = { lat, lon, tz }
    const noon = noonOf(d, s)
    ok(near(P.solarNoon(d, s), noon, 15 / 3600), `noon ${lat} ${n}: ${hms(P.solarNoon(d, s))} / ${hms(noon)}`)
    for (const k of ['kemenag', 'isna', 'egypt']) {
      const m = P.method(k)
      const asr = n % 2 ? 2 : 1
      const height = (n % 5) * 120
      const e = P.exactTimes(d, s, { method: m, asr, height })
      ok(e.adjusted.length === 0, 'nothing adjusted without a rule')
      const edge = -(0.8333 + 0.0293 * Math.sqrt(height))
      const targets = [['fajr', -1, -m.fajr], ['sunrise', -1, edge], ['duha', -1, 4.5], ['maghrib', 1, edge], ['isha', 1, -m.isha]]
      for (const [key, side, h] of targets) {
        const f = (t) => altitude(d, s, t).alt - h
        const t = bisect(f, noon, noon + 12 * side)
        const got = e.time[key]
        if (t === null) {
          // the two Suns may disagree only when the altitude is barely grazed
          const extreme = Math.min(altitude(d, s, noon - 12).alt, altitude(d, s, noon + 12).alt)
          const top = altitude(d, s, noon).alt
          ok(got === null || Math.abs(extreme - h) < 0.4 || Math.abs(top - h) < 0.4, `${key} should not exist: ${lat} ${n} ${k} got ${got}`)
          continue
        }
        const slope = Math.abs(f(t + 1 / 60) - f(t - 1 / 60)) * 30 // degrees per hour
        if (slope < 4) continue
        compared++
        ok(got !== null && near(got, t, (25 + 150 / slope) / 3600), `${key} ${lat} ${n} ${k}: ${got === null ? 'none' : hms(got)} / ${hms(t)}`)
      }
      // Asr: the shadow of a stick of length 1 has grown by `asr` since noon
      const shadow = (t) => {
        const a = altitude(d, s, t)
        const noonShadow = Math.tan(Math.abs(lat - a.dec) * RAD)
        return a.alt <= 0.01 ? 1e9 : 1 / Math.tan(a.alt * RAD) - noonShadow - asr
      }
      const top = altitude(d, s, noon).alt
      if (top > 5) {
        const t = bisect(shadow, noon, noon + 11)
        if (t !== null) ok(e.time.asr !== null && near(e.time.asr, t, 90 / 3600), `asr ${lat} ${n} ${asr}: ${e.time.asr === null ? 'none' : hms(e.time.asr)} / ${hms(t)}`)
      }
      if (top < -0.5) ok(e.time.dhuhr === null && e.time.asr === null, `no Dhuhr in the polar night ${lat} ${n}`)
      else if (top > 0.5) ok(e.time.dhuhr !== null && near(e.time.dhuhr, noon, 15 / 3600), `Dhuhr is noon ${lat} ${n}`)
      ok(e.time.imsak === null ? e.time.fajr === null : near((e.time.fajr - e.time.imsak) * 60, 10, 1e-9), 'Imsak is ten minutes before Fajr')
      // the engine's own altitude function agrees with the second one
      for (const t of [3, 9.5, 15, 22.25]) ok(near(P.altitudeAt(d, s, t), altitude(d, s, t).alt, 0.05), `altitude ${lat} ${n} ${t}`)

      /* the high-latitude rules */
      for (const rule of ['middle', 'seventh', 'angle']) {
        const r = P.exactTimes(d, s, { method: m, asr, height, high: rule })
        const { sunrise, maghrib } = e.time
        if (sunrise === null || maghrib === null) {
          ok(r.night === null && r.time.fajr === e.time.fajr && r.time.isha === e.time.isha && r.adjusted.length === 0, 'no night, no rule')
          continue
        }
        const night = 24 - (maghrib - sunrise)
        const part = (angle) => (rule === 'middle' ? 0.5 : rule === 'seventh' ? 1 / 7 : angle / 60)
        const lo = sunrise - part(m.fajr) * night
        const hi = maghrib + part(m.isha) * night
        const wantF = e.time.fajr === null || e.time.fajr < lo ? lo : e.time.fajr
        const wantI = e.time.isha === null || e.time.isha > hi ? hi : e.time.isha
        ok(near(r.time.fajr, wantF, 1e-9) && near(r.time.isha, wantI, 1e-9), `${rule} ${lat} ${n} ${k}`)
        ok(r.adjusted.includes('fajr') === (wantF === lo) && r.adjusted.includes('imsak') === (wantF === lo) && r.adjusted.includes('isha') === (wantI === hi), `${rule}: the marks ${lat} ${n}`)
      }
    }
  }
}
ok(compared > (FAST ? 1000 : 8000), `only ${compared} moments compared`)

/* ------------------------------------------------------------------ geometry, precaution and rounding */

for (let lat = -60; lat <= 60; lat += 7) {
  for (let dec = -23; dec <= 23; dec += 5.75) {
    for (const k of [1, 2]) {
      const h = P.asrAltitude(lat, dec, k)
      ok(near(1 / Math.tan(h * RAD), k + Math.tan(Math.abs(lat - dec) * RAD), 1e-9), `Asr altitude ${lat} ${dec} ${k}`)
      ok(near(P.shadowLength(h), 1 / Math.tan(h * RAD), 1e-9), 'shadow length')
    }
  }
}
ok(P.shadowLength(0) === Infinity && P.shadowLength(-3) === Infinity && near(P.shadowLength(45), 1, 1e-12), 'shadow at the horizon')
ok(near(P.horizonAltitude(), -0.8333, 1e-12) && near(P.horizonAltitude(100), -1.1263, 1e-9) && near(P.horizonAltitude(-5), -0.8333, 1e-12) && P.DUHA_ALTITUDE === 4.5, 'horizon')
const SAFETY = { imsak: 2, fajr: 2, sunrise: -2, duha: 2, dhuhr: 3, asr: 2, maghrib: 2, isha: 2 }
for (const k of KEYS) {
  for (const h of [0.001, 4.6163, 5.9414, 12.1147, 18.2866, 19.5]) {
    const v = h * 60 + SAFETY[k]
    ok(P.toMinute(k, h, true) === (k === 'sunrise' ? Math.floor(v) : Math.ceil(v)), `rounding ${k} ${h}`)
    ok(P.toMinute(k, h, false) === Math.round(h * 60), `nearest ${k} ${h}`)
  }
}
ok(P.hhmm(0) === '00:00' && P.hhmm(1501) === '01:01' && P.hhmm(-1) === '23:59' && P.hhmm(754) === '12:34', 'hhmm')
ok(P.hhmmss(25.5) === '01:30:00' && P.hhmmss(4 + 36 / 60 + 59.4 / 3600) === '04:36:59', 'hhmmss')
{
  const t = P.table(day('2027-02-11'), { lat: -6.1805, lon: 106.8283, tz: 7 }, { method: P.method('kemenag'), height: 30 })
  ok(t.minute.imsak === t.minute.fajr - 10, 'the printed Imsak')
  const polar = P.table(day('2027-06-21'), { lat: 75, lon: 20, tz: 2 }, { method: P.method('mwl') })
  ok(polar.text.sunrise === '—' && polar.text.maghrib === '—' && polar.text.fajr === '—' && polar.text.imsak === '—' && polar.text.dhuhr !== '—', 'midnight sun')
}
/* time zones */
const zones = [['Asia/Jakarta', '2027-06-01', 7], ['Asia/Jayapura', '2027-01-01', 9], ['Europe/London', '2027-03-27', 0], ['Europe/London', '2027-03-28', 1], ['Europe/London', '2027-10-31', 0], ['America/New_York', '2027-01-10', -5], ['America/New_York', '2027-07-10', -4], ['Australia/Sydney', '2027-01-10', 11], ['Australia/Sydney', '2027-07-10', 10], ['Europe/Oslo', '2027-06-21', 2]]
for (const [z, iso, tz] of zones) ok(P.zoneOffset(z, day(iso)) === tz, `${z} ${iso}: ${P.zoneOffset(z, day(iso))}`)
ok(P.PLACES.length === 15 && new Set(P.PLACES.map((p) => p.key)).size === 15, 'places')
for (const p of P.PLACES) {
  const off = P.zoneOffset(p.zone, day('2027-01-15'))
  ok(Math.abs(off - p.lon / 15) < 2.2, `${p.key}: the zone suits the longitude`)
}

/* ------------------------------------------------------------------ the numbers typed in the article */

const art = A.body
const sec = (id) => art.sections.find((s) => s.id === id)
const textOf = (id, lang) => sec(id).blocks.filter((b) => b.kind === 'text').map((b) => b.text[lang]).join('\n').replace(/\r\n/g, '\n')
const decimals = (s, lang) => (lang === 'id' ? s.replace(/\{,\}/g, '.') : s)
const has = (id, lang, needle, what) => ok(decimals(textOf(id, lang), lang).includes(needle), `${id} ${lang}: ${what ?? needle}`)
/** the table rows of a section as arrays of cells, with $, TeX degrees and decimal braces removed */
const rows = (id, lang) =>
  decimals(textOf(id, lang), lang)
    .split('\n')
    .filter((l) => l.startsWith('|') && !l.startsWith('|---'))
    .map((l) => l.slice(1, -1).split('|').map((c) => c.trim().replace(/\$/g, '').replace(/\^\\circ/g, '°')))
const MONTH = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] }
const J = { y: 2027, m: 2, d: 11 }
const JREF = { lat: -6.1805, lon: 106.8283, tz: 7 }
const KEM = P.method('kemenag')
const ex = P.exactTimes(J, JREF, { method: KEM, height: 30 })
const printed = P.table(J, JREF, { method: KEM, height: 30 })

for (const lang of ['en', 'id']) {
  // Dhuhr: the noon formula and the cities
  const eot = P.sunAtClock(J, 7, P.solarNoon(J, JREF)).eot
  has('dhuhr', lang, `${eot.toFixed(2)}`, 'equation of time')
  has('dhuhr', lang, P.solarNoon(J, JREF).toFixed(4), 'noon in hours')
  has('dhuhr', lang, hms(P.solarNoon(J, JREF)), 'noon')
  has('dhuhr', lang, printed.text.dhuhr)
  const cities = { Jayapura: 'jayapura', Surabaya: 'surabaya', Jakarta: 'jakarta', Makassar: 'makassar', 'Banda Aceh': 'bandaaceh' }
  const cr = rows('dhuhr', lang).filter((r) => cities[r[0]])
  ok(cr.length === 5, `five cities (${lang})`)
  for (const r of cr) {
    const spot = P.spotOf(P.place(cities[r[0]]), J)
    const t = P.table(J, spot, { method: KEM }).text
    ok(r[1].endsWith(`UTC+${spot.tz}`) && r[2] === t.fajr && r[3] === t.dhuhr && r[4] === t.maghrib, `city ${r[0]} ${lang}: ${r.join(' ')} / ${t.fajr} ${t.dhuhr} ${t.maghrib}`)
  }
  const gap = P.table(J, P.spotOf(P.place('bandaaceh'), J), { method: KEM }).minute.dhuhr - P.table(J, P.spotOf(P.place('surabaya'), J), { method: KEM }).minute.dhuhr
  has('dhuhr', lang, `$${gap}$`, 'the gap between Surabaya and Banda Aceh')

  // the hour angle for Fajr
  const decF = P.sunAtClock(J, 7, ex.time.fajr).dec
  const noon = P.solarNoon(J, JREF)
  const cosH = (Math.sin(-20 * RAD) - Math.sin(JREF.lat * RAD) * Math.sin(decF * RAD)) / (Math.cos(JREF.lat * RAD) * Math.cos(decF * RAD))
  const H = Math.acos(cosH) / RAD
  for (const needle of [decF.toFixed(2), Math.sin(JREF.lat * RAD).toFixed(5), Math.sin(decF * RAD).toFixed(5), Math.cos(JREF.lat * RAD).toFixed(5), Math.cos(decF * RAD).toFixed(5), cosH.toFixed(4), H.toFixed(2), (H / 15).toFixed(3), (noon - H / 15).toFixed(3), hms(ex.time.fajr)]) has('hour-angle', lang, needle)

  // the height table
  const hr = rows('sunrise-and-maghrib', lang).filter((r) => /^\d+ m$/.test(r[0]))
  ok(hr.length === 4, `four heights (${lang})`)
  for (const r of hr) {
    const h = Number(r[0].replace(' m', ''))
    const e = P.exactTimes(J, JREF, { method: KEM, height: h })
    ok(r[1] === `-${Math.abs(P.horizonAltitude(h)).toFixed(3)}°` && r[2] === hms(e.time.sunrise) && r[3] === hms(e.time.maghrib), `height ${h} ${lang}: ${r.join(' ')}`)
  }
  // the angle table
  const ar = rows('fajr-and-isha', lang).filter((r) => /°$/.test(r[0]))
  ok(ar.length === 4, `four angles (${lang})`)
  for (const r of ar) {
    const a = Number(r[0].replace('°', ''))
    const t = P.exactTimes(J, JREF, { method: { ...KEM, fajr: a }, height: 30 }).time.fajr
    ok(r[1] === hms(t), `angle ${a} ${lang}: ${r[1]} / ${hms(t)}`)
  }
  const M15 = { y: 2027, m: 3, d: 15 }
  for (const a of [12, 15, 18]) has('fajr-and-isha', lang, hms(P.exactTimes(M15, P.spotOf(P.place('london'), M15), { method: { ...KEM, fajr: a } }).time.fajr), `London ${a}`)

  // Asr
  const decA = P.sunAtClock(J, 7, ex.time.asr).dec
  const han = P.exactTimes(J, JREF, { method: KEM, height: 30, asr: 2 })
  for (const needle of [decA.toFixed(2), Math.abs(JREF.lat - decA).toFixed(2), Math.tan(Math.abs(JREF.lat - decA) * RAD).toFixed(3), P.asrAltitude(JREF.lat, decA, 1).toFixed(2), hms(ex.time.asr), hms(han.time.asr), P.asrAltitude(JREF.lat, P.sunAtClock(J, 7, han.time.asr).dec, 2).toFixed(2), `$${Math.round((han.time.asr - ex.time.asr) * 60)}$`]) has('asr', lang, needle)

  // Duha after sunrise
  has('imsak-and-duha', lang, `$${Math.round((ex.time.duha - ex.time.sunrise) * 60)}$`, 'Duha after sunrise')
  has('imsak-and-duha', lang, hms(ex.time.sunrise))
  has('imsak-and-duha', lang, hms(ex.time.duha))

  // the precaution table and the test line
  const test = KEYS.map((k) => printed.text[k])
  for (const needle of test) has('ihtiyat', lang, needle)
  ok(JSON.stringify(test) === JSON.stringify(MQ.cities.jakarta.days['2027-02-11'].split(' ')), 'the test line is the published one')

  // the worked example
  const names = lang === 'en' ? ['Fajr', 'Sunrise', 'Duha', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] : ['Subuh', 'Terbit', 'Duha', 'Zuhur', 'Asar', 'Magrib', 'Isya']
  const keys = ['fajr', 'sunrise', 'duha', 'dhuhr', 'asr', 'maghrib', 'isha']
  const wr = rows('worked-example', lang).filter((r) => names.includes(r[0]))
  ok(wr.length === 7, `worked example rows (${lang})`)
  for (const r of wr) {
    const k = keys[names.indexOf(r[0])]
    const t = ex.time[k]
    const s = P.sunAtClock(J, 7, t)
    const H15 = t - (12 + 7 - JREF.lon / 15 - s.eot / 60)
    const num = (x) => Number(x.replace('°', '').replace('+', ''))
    if (k === 'dhuhr') ok(r[3] === '0', 'noon has no hour angle')
    else {
      const alt = k === 'fajr' ? -20 : k === 'isha' ? -18 : k === 'duha' ? 4.5 : k === 'asr' ? P.asrAltitude(JREF.lat, s.dec, 1) : P.horizonAltitude(30)
      ok(near(num(r[1]), alt, 0.0051), `worked h ${k} ${lang}: ${r[1]} / ${alt}`)
      ok(near(num(r[3]), H15, 0.00051), `worked H ${k} ${lang}: ${r[3]} / ${H15}`)
    }
    ok(near(num(r[2]), s.dec, 0.0051), `worked dec ${k} ${lang}: ${r[2]} / ${s.dec}`)
    ok(r[4] === hms(t) && r[5] === printed.text[k], `worked times ${k} ${lang}: ${r[4]} ${r[5]}`)
  }
  has('worked-example', lang, printed.text.imsak)

  // Kemenag against Muhammadiyah
  const jk = P.spotOf(P.place('jakarta'), M15)
  const kk = P.table(M15, jk, { method: KEM, precaution: false }).text
  const mm = P.table(M15, jk, { method: P.method('muhammadiyah'), precaution: false }).text
  const kr = rows('kemenag-and-muhammadiyah', lang).slice(1)
  const kkeys = ['fajr', 'dhuhr', 'maghrib', 'isha']
  ok(kr.length === 4, `four lines compared (${lang})`)
  kr.forEach((r, i) => ok(r[1] === kk[kkeys[i]] && r[2] === mm[kkeys[i]], `Kemenag/Muhammadiyah ${kkeys[i]} ${lang}: ${r.join(' ')} / ${kk[kkeys[i]]} ${mm[kkeys[i]]}`))
  ok(minutes(mm.fajr) - minutes(kk.fajr) === 8, 'eight minutes')

  // the methods table, in the engine's order
  const mr = rows('calculation-methods', lang).slice(1)
  ok(mr.length === P.METHODS.length, `method rows (${lang})`)
  const order = ['kemenag', 'muhammadiyah', 'muis', 'jakim', 'mwl', 'isna', 'egypt', 'karachi', 'ummalqura', 'kuwait', 'qatar', 'diyanet', 'france']
  mr.forEach((r, i) => {
    const [f, isha] = METHODS[order[i]]
    ok(r[1] === `${f}°` && (typeof isha === 'number' ? r[2] === `${isha}°` : r[2].startsWith('90 ')), `method row ${order[i]} ${lang}: ${r.join(' ')}`)
  })

  // the Jakarta year
  const jp = P.place('jakarta')
  const year = Array.from({ length: 365 }, (_, n) => {
    const d = P.dayOfYear(2027, n)
    return { d, t: P.table(d, P.spotOf(jp, d), { method: KEM }) }
  })
  const lineNames = lang === 'en' ? ['Fajr', 'Sunrise', 'Dhuhr', 'Maghrib', 'Isha'] : ['Subuh', 'Terbit', 'Zuhur', 'Magrib', 'Isya']
  const lineKeys = ['fajr', 'sunrise', 'dhuhr', 'maghrib', 'isha']
  const yr = rows('through-the-year', lang).filter((r) => lineNames.includes(r[0]) && r.length === 4)
  ok(yr.length === 5, `Jakarta year rows (${lang})`)
  for (const r of yr) {
    const k = lineKeys[lineNames.indexOf(r[0])]
    const v = year.map((x) => x.t.minute[k])
    const lo = Math.min(...v)
    const hi = Math.max(...v)
    const cell = (m) => {
      const x = year[v.indexOf(m)].d
      ok(v.filter((y) => y === m).length >= 2, `${k}: the extreme lasts several days`)
      return `${P.hhmm(m)} (${x.d} ${MONTH[lang][x.m - 1]})`
    }
    ok(r[1] === cell(lo) && r[2] === cell(hi) && r[3].startsWith(`${hi - lo} `), `Jakarta ${k} ${lang}: ${r.join(' | ')} / ${cell(lo)} ${cell(hi)} ${hi - lo}`)
  }
  // the London year
  const lp = P.place('london')
  const lr = rows('through-the-year', lang).filter((r) => r.length === 6 && /^21 /.test(r[0]))
  ok(lr.length === 4, `London rows (${lang})`)
  lr.forEach((r, i) => {
    const d = { y: 2027, m: 3 + 3 * i, d: 21 }
    const t = P.table(d, P.spotOf(lp, d), { method: P.method('mwl'), high: 'angle', precaution: false }).text
    const want = [t.fajr, t.dhuhr, t.asr, t.maghrib, t.isha]
    ok(r[0] === `21 ${MONTH[lang][d.m - 1]}` && want.every((w, j) => r[j + 1] === w), `London ${r[0]} ${lang}: ${r.slice(1).join(' ')} / ${want.join(' ')}`)
  })

  // high latitudes
  const S = { y: 2027, m: 6, d: 21 }
  const ls = P.spotOf(lp, S)
  const hl = rows('high-latitudes', lang).slice(1)
  ok(hl.length === 4, `four rules (${lang})`)
  const none = lang === 'en' ? 'none' : 'tidak ada'
  ;['none', 'middle', 'seventh', 'angle'].forEach((rule, i) => {
    const t = P.table(S, ls, { method: P.method('mwl'), high: rule, precaution: false }).text
    const w = (x) => (x === '—' ? none : x)
    ok(hl[i][1] === w(t.fajr) && hl[i][2] === w(t.isha), `London ${rule} ${lang}: ${hl[i].join(' ')} / ${t.fajr} ${t.isha}`)
  })
  const lt = P.table(S, ls, { method: P.method('mwl'), precaution: false })
  has('high-latitudes', lang, lt.text.sunrise)
  has('high-latitudes', lang, lt.text.maghrib)
  has('high-latitudes', lang, lt.night.toFixed(2))
  for (const [pk, from, to] of [['london', [5, 23], [7, 21]], ['oslo', [4, 22], [8, 21]]]) {
    const miss = []
    for (let n = 0; n < 365; n++) {
      const d = P.dayOfYear(2027, n)
      if (P.exactTimes(d, P.spotOf(P.place(pk), d), { method: P.method('mwl') }).time.fajr === null) miss.push(d)
    }
    const a = miss[0]
    const b = miss[miss.length - 1]
    ok(a.m === from[0] && a.d === from[1] && b.m === to[0] && b.d === to[1], `${pk}: no 18 degrees from ${a.d}/${a.m} to ${b.d}/${b.m}`)
    has('high-latitudes', lang, `${a.d} ${MONTH[lang][a.m - 1]}`)
    has('high-latitudes', lang, `${b.d} ${MONTH[lang][b.m - 1]}`)
  }
}

/* ------------------------------------------------------------------ the practice answers */

const steps = Object.fromEntries(sec('practice').blocks.filter((b) => b.kind === 'activity').map((b) => [b.step.id, b.step]))
ok(Object.keys(steps).length === 6, 'six practice items')
ok(JSON.stringify(steps.p1.answer) === JSON.stringify([true, false, true, false, true, false]), 'true or false')
{
  const d = { y: 2027, m: 6, d: 15 }
  const a = P.solarNoon(d, { lat: -7, lon: 100, tz: 7 })
  const b = P.solarNoon(d, { lat: 40, lon: 100, tz: 7 })
  ok(near(a, b, 1e-9), 'the same meridian, the same Dhuhr')
}
const noonGap = (P.solarNoon(J, { lat: 5.554, lon: 95.32, tz: 7 }) - P.solarNoon(J, { lat: -7.258, lon: 112.75, tz: 7 })) * 60
ok(near(steps.p2.blanks[0].answer, noonGap, 0.1), `p2: ${steps.p2.blanks[0].answer} / ${noonGap}`)
ok(near(steps.p3.blanks[0].answer, (12 + 7 - 105 / 15 - -14 / 60 - 12) * 60, 0.01), 'p3')
ok(near(steps.p4.blanks[0].answer, P.asrAltitude(10, 10, 1), 0.01), 'p4')
ok(steps.p5.answer === 1, 'p5')
{
  const base = P.table(J, JREF, { method: KEM, height: 30 }).text
  const other = P.table(J, JREF, { method: { ...KEM, fajr: 18 }, height: 30 }).text
  ok(KEYS.filter((k) => base[k] !== other[k]).join() === 'imsak,fajr', 'p5: only Imsak and Fajr move')
}
ok(near(steps.p6.blanks[0].answer, ((5 + 24 - 22) / 7) * 60, 0.01), 'p6')

/* ------------------------------------------------------------------ the code samples */

const code = Object.fromEntries(sec('prayer-times-in-code').blocks.filter((b) => b.kind === 'code').map((b) => [b.lang, b.code.replace(/\r\n/g, '\n')]))
const comments = (src, mark) => {
  const all = src.split('\n')
  let i = all.length
  while (i > 0 && all[i - 1].startsWith(mark)) i--
  return all.slice(i).map((l) => l.slice(mark.length + 1).trimEnd())
}
const run = (cmd, ext, src) => {
  const file = path.join(tmp, `sample.${ext}`)
  fs.writeFileSync(file, src)
  const r = spawnSync(cmd, [file], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } })
  return r.status === 0 ? r.stdout.replace(/\r\n/g, '\n').trimEnd().split('\n').map((l) => l.trimEnd()) : [`failed: ${r.stderr || r.error}`]
}
const python = process.platform === 'win32' ? 'python' : 'python3'
for (const [lang, cmd, ext, mark] of [['python', python, 'py', '#'], ['javascript', process.execPath, 'mjs', '//']]) {
  const out = run(cmd, ext, code[lang])
  const want = comments(code[lang], mark)
  ok(want.length >= 4 && JSON.stringify(out) === JSON.stringify(want), `${lang} sample:\n${out.join('\n')}`)
}
{
  // the Python sample reproduces the published table; the C++ one the Asr of the engine
  const py = code.python
  for (const k of ['fajr', 'sunrise', 'duha', 'dhuhr', 'asr', 'maghrib', 'isha']) ok(py.includes(`computed ${hms(ex.time[k])}  table ${printed.text[k]}`), `Python line ${k}`)
  const dec = -14.054
  const noon = P.solarNoon(J, JREF)
  for (const k of [1, 2]) {
    const h = P.asrAltitude(JREF.lat, dec, k)
    ok(code.cpp.includes(`shadow + ${k}: Sun ${h.toFixed(2)} degrees high; ${P.hourAngle(JREF.lat, dec, h).toFixed(3)} h after noon`), `C++ line ${k}`)
  }
  ok(near(P.hourAngle(JREF.lat, dec, P.asrAltitude(JREF.lat, dec, 1)) + noon, ex.time.asr, 20 / 3600), 'C++ and the engine')
  const S = { y: 2027, m: 6, d: 21 }
  const l = P.exactTimes(S, P.spotOf(P.place('london'), S), { method: P.method('mwl') }).time
  const js = code.javascript
  ok(js.includes('4 + 43 / 60 + 3 / 3600') && hms(l.sunrise) === '04:43:03' && js.includes('21 + 21 / 60 + 31 / 3600') && hms(l.maghrib) === '21:21:31', `the JavaScript inputs: ${hms(l.sunrise)} ${hms(l.maghrib)}`)
  for (const [rule, name] of [['middle', 'middle of the night'], ['seventh', 'one seventh'], ['angle', 'angle based']]) {
    const t = P.exactTimes(S, P.spotOf(P.place('london'), S), { method: P.method('mwl'), high: rule }).time
    ok(js.includes(`// ${name}: Fajr ${hm(t.fajr)}, Isha ${hm(t.isha)}`), `JavaScript ${rule}`)
  }
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`prayer check: ${checks} checks, ${bad} failure(s)${FAST ? ' (fast)' : ''}; ${exactLines}/${lines} published lines to the minute`)
process.exit(bad ? 1 : 0)
