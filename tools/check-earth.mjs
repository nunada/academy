/** Checks src/lib/earth.ts (the engine of the "Rotation and Revolution of the Earth" article's widgets) and the numbers
 *  of the article against references that do not use it.
 *
 *   - the equinoxes, solstices, perihelion and aphelion of 2026 to 2028 as published by the US Naval Observatory;
 *   - Meeus's worked example 28.a for the equation of time, and Smart's closed formula for every day of 2027;
 *   - the subsolar point against the equation of time and the clock;
 *   - the length of the day and the noon altitude against a vector computation sampled round the clock;
 *   - sunset on 19 March 2026 at 383 Indonesian places against BMKG's table (tools/data);
 *   - the speed of a point on the ellipsoid through the reduced latitude, the solar days of the planets, Foucault's
 *     pendulum, the leap-year rule against the calendar of JavaScript, and the circle of the night;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them (the C++ sample runs in check:articlecpp; here its numbers are compared with the engine);
 *   - the numbers and tables typed in the article, in both languages, and the practice answers.
 *
 *  Run: npm run check:earth   Exit 1 on any failure. EA_FAST=1 skips the slowest parts, EA_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.EA_FAST === '1'
const LIB = process.env.EA_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'earth-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/earth.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'e.mjs'), logLevel: 'error' })
const E = await import(pathToFileURL(path.join(tmp, 'e.mjs')).href)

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
const wrap180 = (d) => ((((d + 180) % 360) + 360) % 360) - 180
const jdOf = (iso) => Date.parse(iso) / 86400000 + 2440587.5
const iso = (jd) => new Date((jd - 2440587.5) * 86400000).toISOString()
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)]

/* ------------------------------------------------------------------ the US Naval Observatory's seasons and apsides */

// https://aa.usno.navy.mil/api/seasons?year=2026, 2027 and 2028, universal time
const USNO = {
  2026: { perihelion: '2026-01-03T17:15Z', march: '2026-03-20T14:46Z', june: '2026-06-21T08:24Z', aphelion: '2026-07-06T17:30Z', september: '2026-09-23T00:05Z', december: '2026-12-21T20:50Z' },
  2027: { perihelion: '2027-01-03T02:33Z', march: '2027-03-20T20:25Z', june: '2027-06-21T14:11Z', aphelion: '2027-07-05T05:06Z', september: '2027-09-23T06:02Z', december: '2027-12-22T02:42Z' },
  2028: { perihelion: '2028-01-05T12:28Z', march: '2028-03-20T02:17Z', june: '2028-06-20T20:02Z', aphelion: '2028-07-03T22:18Z', september: '2028-09-22T11:45Z', december: '2028-12-21T08:19Z' },
}
for (const y of [2026, 2027, 2028]) {
  const s = E.seasons(y)
  for (const k of ['march', 'june', 'september', 'december']) ok(Math.abs(s[k] - jdOf(USNO[y][k])) * 1440 < 4, `${k} ${y}: ${iso(s[k])}, USNO ${USNO[y][k]}`)
  for (const [k, sign, month] of [['perihelion', 1, 1], ['aphelion', -1, 7]]) {
    const t = E.apsis(sign, jdOf(`${y}-0${month}-04T00:00Z`))
    ok(Math.abs(t - jdOf(USNO[y][k])) * 24 < 3, `${k} ${y}: ${iso(t)}, USNO ${USNO[y][k]}`)
  }
}
ok(near(E.sunAt(jdOf(USNO[2027].perihelion)).dist / 1e6, 147.1, 0.05), 'perihelion distance 147.1 million km')
ok(near(E.sunAt(jdOf(USNO[2027].aphelion)).dist / 1e6, 152.1, 0.05), 'aphelion distance 152.1 million km')
for (const k of ['march', 'september']) ok(Math.abs(E.sunAt(jdOf(USNO[2027][k])).dec) < 0.002, `declination 0 at the ${k} equinox`)
for (const [k, d] of [['june', 23.437], ['december', -23.437]]) ok(near(E.sunAt(jdOf(USNO[2027][k])).dec, d, 0.003), `declination at the ${k} solstice: ${E.sunAt(jdOf(USNO[2027][k])).dec}`)
ok(near(E.tilt(jdOf('2027-06-21T00:00Z')), 23.438, 0.002), 'the tilt of 2027')
const len = [
  (jdOf(USNO[2027].june) - jdOf(USNO[2027].march)),
  (jdOf(USNO[2027].september) - jdOf(USNO[2027].june)),
  (jdOf(USNO[2027].december) - jdOf(USNO[2027].september)),
  (jdOf(USNO[2028].march) - jdOf(USNO[2027].december)),
]
ok(len.map((d) => d.toFixed(1)).join() === '92.7,93.7,89.9,89.0', `season lengths ${len.map((d) => d.toFixed(2))}`)

/* ------------------------------------------------------------------ the equation of time */

// Meeus 28.a: 1992 October 13, 0h TD: E = +13m 42.6s
ok(near(E.sunAt(2448908.5 - 59 / 86400).eot * 60, 13 * 60 + 42.6, 1), `Meeus 28.a: ${E.sunAt(2448908.5 - 59 / 86400).eot * 60} s`)
const smart = (jd) => {
  const T = (jd - 2451545) / 36525
  const L0 = (280.46646 + 36000.76983 * T) * RAD
  const M = (357.52911 + 35999.05029 * T) * RAD
  const e = 0.016708634 - 0.000042037 * T
  const y = Math.tan(((23.439291 - 0.013004 * T) * RAD) / 2) ** 2
  const v = y * Math.sin(2 * L0) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(2 * L0) - 0.5 * y * y * Math.sin(4 * L0) - 1.25 * e * e * Math.sin(2 * M)
  return (v / RAD) * 4
}
const year = []
for (let jd = jdOf('2027-01-01T12:00Z'); jd < jdOf('2028-01-01T00:00Z'); jd += 1) year.push({ jd, e: smart(jd) })
const ana = E.analemma(2027)
ok(ana.length === 365, `analemma has ${ana.length} days`)
for (let i = 0; i < year.length; i += FAST ? 7 : 1) {
  const a = ana[i]
  ok(a && near(a.jd, year[i].jd, 1e-6) && near(a.eot, year[i].e, 0.12), `equation of time on ${iso(year[i].jd).slice(0, 10)}: ${a?.eot} against ${year[i].e}`)
  ok(a && near(a.dec, E.sunAt(a.jd).dec, 1e-9), 'analemma declination')
}
const top = year.reduce((a, b) => (b.e > a.e ? b : a))
const low = year.reduce((a, b) => (b.e < a.e ? b : a))
ok(iso(top.jd).slice(0, 10).match(/2027-11-0[234]/) && near(top.e, 16.45, 0.1), `largest equation of time ${top.e} on ${iso(top.jd)}`)
ok(iso(low.jd).slice(0, 10).match(/2027-02-1[012]/) && near(low.e, -14.2, 0.1), `smallest equation of time ${low.e} on ${iso(low.jd)}`)
const zeros = year.filter((p, i) => i > 0 && Math.sign(p.e) !== Math.sign(year[i - 1].e)).map((p) => p.jd)
for (const d of ['2027-04-16', '2027-06-13', '2027-09-02', '2027-12-25']) ok(zeros.some((z) => Math.abs(z - jdOf(`${d}T12:00Z`)) <= 1.01), `the equation of time is zero about ${d}`)
ok(zeros.length === 4, `four zeros in a year: ${zeros.length}`)

/* ------------------------------------------------------------------ the point under the Sun */

for (let i = 0; i < 400; i += FAST ? 20 : 1) {
  const jd = jdOf('2027-01-01T00:00Z') + i * 0.917
  const sub = E.subsolar(jd)
  const hours = ((((jd + 0.5) % 1) + 1) % 1) * 24
  const lon = wrap180(-15 * (hours - 12) - E.sunAt(jd).eot / 4)
  ok(Math.abs(wrap180(sub.lon - lon)) < 0.03, `subsolar longitude at ${iso(jd)}: ${sub.lon} against ${lon}`)
  ok(near(sub.lat, E.sunAt(jd).dec, 1e-9), 'subsolar latitude is the declination')
}

/* ------------------------------------------------------------------ day length and noon altitude, sampled */

const altitude = (lat, dec, hours) => Math.asin(dot(unit(lat, 0), unit(dec, 15 * hours))) / RAD
const sampled = (lat, dec, h0 = -0.8333) => {
  const n = 24000
  let up = 0
  for (let i = 0; i < n; i++) if (altitude(lat, dec, -12 + (24 * (i + 0.5)) / n) > h0) up++
  return (24 * up) / n
}
for (const lat of [-80, -69.7, -51.5, -33.9, -6.2, 0, 6.2, 35.7, 51.5, 66.6, 69.7, 80])
  for (const dec of [-23.44, -10, 0, 12.5, 23.44]) {
    ok(near(E.dayLength(lat, dec), sampled(lat, dec), 0.005), `day length at ${lat}, ${dec}: ${E.dayLength(lat, dec)} against ${sampled(lat, dec)}`)
    ok(near(E.sunAltitude(lat, dec, 3.7), altitude(lat, dec, 3.7), 1e-9), 'altitude 3.7 h after noon')
    const noon = E.noonAltitude(lat, dec)
    const top2 = altitude(lat, dec, 0)
    // measured from the nearer horizon
    ok(near(noon.alt, top2, 1e-6), `noon altitude at ${lat}, ${dec}: ${noon.alt} against ${top2}`)
    ok(noon.side === (Math.abs(dec - lat) < 0.05 ? 'overhead' : dec > lat ? 'north' : 'south'), 'the side of the noon Sun')
  }
ok(E.dayLength(0, 0, -6) > E.dayLength(0, 0), 'a lower horizon makes a longer day')
ok(E.noonAltitude(-6.2, -6.2).side === 'overhead', 'overhead')

const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/data/bmkg-hilal-2026-03-19.json'), 'utf8'))
const TZ = { WIB: 7, WITA: 8, WIT: 9 }
let worst = 0
for (const r of fixture.rows) {
  const [h, m, s] = r.sunset.split('.').map(Number)
  const bmkg = h + m / 60 + s / 3600
  const jd = jdOf('2026-03-19T00:00Z') + (bmkg - TZ[r.tz]) / 24
  const sun = E.sunAt(jd)
  const set = E.solarNoonClock(r.lon, TZ[r.tz], sun.eot) + E.dayLength(r.lat, sun.dec) / 2
  worst = Math.max(worst, Math.abs(set - bmkg) * 60)
}
ok(fixture.rows.length === 383 && worst < 1.5, `sunset against BMKG at ${fixture.rows.length} places, worst ${worst.toFixed(2)} min`)

/* ------------------------------------------------------------------ rotation */

for (const lat of [0, 6.2, 30, 45, 48.85, 60, 89, -45]) {
  const beta = Math.atan((6356.752314 / 6378.137) * Math.tan(lat * RAD))
  const r = 6378.137 * Math.cos(beta)
  ok(near(E.parallelRadius(lat), r, 1e-6), `radius of the parallel ${lat}: ${E.parallelRadius(lat)} against ${r}`)
  ok(near(E.rotationSpeed(lat), 7.292115e-5 * r * 1000, 1e-6), `speed at ${lat}`)
}
const kmh = (lat) => Math.round(E.rotationSpeed(lat) * 3.6)
ok([kmh(0), kmh(-6.2), kmh(45), kmh(60)].join() === '1674,1665,1186,839', `speeds ${[kmh(0), kmh(-6.2), kmh(45), kmh(60)]}`)
ok(near(E.R_EQ - E.R_POL, 21.4, 0.05), 'the radii differ by 21.4 km')
ok(near(E.STELLAR_DAY, 86164.0989, 0.003), `the stellar day ${E.STELLAR_DAY}`)
ok(near(E.SIDEREAL_DAY, 86400 / (1 + 1 / 365.2422), 0.001), 'the sidereal day from the tropical year')
ok(near(E.orbitSpeed(), 29.785, 0.002) && E.orbitSpeed().toFixed(2) === '29.78', `orbit speed ${E.orbitSpeed()}`)
ok(near(E.aberration(), 20.49, 0.005), `aberration ${E.aberration()}`)
const P = Object.fromEntries(E.PLANETS.map((p) => [p.key, p]))
const solar = (k) => E.solarDay(P[k].rotation, P[k].year * 24)
ok(near(solar('earth'), 24, 0.0003), `Earth's solar day ${solar('earth')}`)
ok(near(solar('mars'), 24 + 39.6 / 60, 0.01), `Mars ${solar('mars')}`)
ok(near(solar('mercury') / 24, 175.97, 0.05) && near(P.mercury.rotation / 24, 58.65, 0.05), `Mercury ${solar('mercury') / 24} d`)
ok(near(solar('venus') / 24, -116.75, 0.05), `Venus ${solar('venus') / 24} d`)
ok(near(solar('jupiter'), 9.926, 0.002), `Jupiter ${solar('jupiter')}`)

/* ------------------------------------------------------------------ Foucault, the calendar, the night */

ok(near(E.foucaultRate(90), 15.041, 0.001), `rate at the pole ${E.foucaultRate(90)}`)
ok(E.foucaultRate(-30) < 0 && near(E.foucaultRate(30), -E.foucaultRate(-30), 1e-12), 'the southern pendulum turns the other way')
ok(E.foucaultPeriod(0) === Infinity, 'no turning on the equator')
for (const [lat, h] of [[90, 23.934], [48.85, 31.78], [30, 47.87], [-6.2, 221.6]]) ok(near(E.foucaultPeriod(lat), h, 0.05), `period at ${lat}: ${E.foucaultPeriod(lat)}`)
const feb29 = (y) => {
  const d = new Date(Date.UTC(2000, 0, 1))
  d.setUTCFullYear(y, 1, 29)
  return d.getUTCMonth() === 1
}
let leaps = 0
for (let y = 1583; y <= 3000; y++) {
  ok(E.isLeapGregorian(y) === feb29(y), `leap year ${y}`)
  ok(E.isLeapJulian(y) === (y % 4 === 0), `Julian leap year ${y}`)
}
for (let y = 2001; y <= 2400; y++) if (feb29(y)) leaps++
ok(leaps === 97 && near(E.GREGORIAN_MEAN, 365 + leaps / 400, 1e-12), `leap days in 400 years: ${leaps}`)
ok(near(1 / E.drift(E.JULIAN_MEAN, 1), 128, 0.5), `a Julian day in ${1 / E.drift(E.JULIAN_MEAN, 1)} years`)
ok(near(1 / E.drift(E.GREGORIAN_MEAN, 1), 3226, 5), `a Gregorian day in ${1 / E.drift(E.GREGORIAN_MEAN, 1)} years`)
ok(near(E.drift(E.JULIAN_MEAN, 1000), 7.8, 0.05), 'the Julian drift in a millennium')
ok(near(E.precessionYears(), 25770, 5), `precession ${E.precessionYears()}`)
ok(E.clock(6.0833) === '06:05' && E.clock(-0.5) === '23:30' && E.clock(23.9999) === '00:00', 'clock')
for (const sub of [{ lat: 23.4, lon: 10 }, { lat: -12, lon: -170 }, { lat: 0, lon: 91 }])
  for (const r of [89.17, 84, 72]) {
    const ring = E.nightCircle(sub, r, 36)
    const anti = unit(-sub.lat, sub.lon + 180)
    ok(ring.length === 36 && ring.every((p) => near(Math.acos(Math.max(-1, Math.min(1, dot(unit(p.lat, p.lon), anti)))) / RAD, r, 1e-6)), `the night circle ${r} round ${sub.lat}, ${sub.lon}`)
    ok(ring.every((p) => p.lon >= -180 && p.lon <= 180), 'longitudes wrapped')
    ok(new Set(ring.map((p) => `${p.lat.toFixed(3)},${p.lon.toFixed(3)}`)).size === 36, 'the circle goes round')
  }

/* ------------------------------------------------------------------ the article: samples run, facts stated */

const text = fs.readFileSync(path.join(ROOT, 'src/content/articles/earth-rotation-and-revolution.ts'), 'utf8').replace(/\r\n/g, '\n')
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i + start.length)
  if (i < 0 || j < 0) return ''
  return text.slice(i, j)
}
const runSample = (lang, code, want) => {
  const f = path.join(tmp, lang === 'py' ? 's.py' : 's.mjs')
  fs.writeFileSync(f, code)
  const r = spawnSync(lang === 'py' ? 'python' : 'node', [f], { encoding: 'utf8' })
  const got = (r.stdout ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
  ok(r.status === 0 && want.length > 0 && got.length === want.length && got.every((l, i) => l === want[i]), `the ${lang} sample prints\n${got.join('\n')}\n${r.stderr ?? ''}instead of\n${want.join('\n')}`)
}
const comments = (start, mark) => sample(start, '`,').split('\n').map((l) => l.replace(mark, '').trim()).filter(Boolean)
runSample('py', sample('import math\n\nTILT', '\n# Jakarta  June'), comments('# Jakarta  June', /^# /))
runSample('js', sample('// the turning Earth: how fast', '\n// latitude 0:'), comments('// latitude 0:', /^\/\/ /))
// the Python sample's day lengths are the engine's, with the tilt and horizon it types
for (const [lat, june, dec] of [[-6.2, '11.76', '12.48'], [35.7, '14.58', '9.74'], [51.5, '16.64', '7.83'], [69.7, '24.00', '0.00']])
  ok(E.dayLength(lat, 23.44, -0.833).toFixed(2) === june && E.dayLength(lat, -23.44, -0.833).toFixed(2) === dec, `the sample's day lengths at ${lat}`)
for (const lat of [90, 48.85, 30, 6.2]) ok(text.includes(`latitude ${lat.toFixed(2)}: one turn in ${E.foucaultPeriod(lat).toFixed(1)} h`), `the C++ sample's period at ${lat}`)
ok(text.includes(`aberration: ${E.aberration().toFixed(2)} arc seconds`), 'the C++ sample\'s aberration')
ok(text.includes(`precession: ${E.precessionYears().toFixed(0)} years`), 'the C++ sample\'s precession')

const states = (en, id) => {
  ok(text.includes(en), `the article states ${en}`)
  ok(text.includes(id), `the article states ${id}`)
}
const c = (v) => String(v).replace('.', '{,}')

// the table of equinoxes and solstices is the Naval Observatory's
const EN_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ID_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const wib = (s) => new Date(Date.parse(s) + 7 * 3600000).toISOString()
const when = (s, mon) => {
  const d = new Date(Date.parse(s))
  return `${d.getUTCDate()} ${mon[d.getUTCMonth()]} ${s.slice(11, 16)}`
}
for (const [k, en, id] of [['march', 'March equinox', 'Ekuinoks Maret'], ['june', 'June solstice', 'Solstis Juni'], ['september', 'September equinox', 'Ekuinoks September'], ['december', 'December solstice', 'Solstis Desember']])
  states(`| ${en} | ${when(USNO[2027][k], EN_MON)} | ${when(wib(USNO[2027][k]), EN_MON)} |`, `| ${id} | ${when(USNO[2027][k], ID_MON)} | ${when(wib(USNO[2027][k]), ID_MON)} |`)
ok(wib(USNO[2027].march).startsWith('2027-03-21'), 'the March equinox of 2027 falls on 21 March in WIB')
states('in Jakarta the March equinox of 2027 falls on 21 March', 'di Jakarta ekuinoks Maret 2027 jatuh pada 21 Maret')
ok(['march', 'june', 'september', 'december'].map((k) => USNO[2028][k].slice(5, 10)).join() === '03-20,06-20,09-22,12-21', 'the dates of 2028')
ok(['march', 'june', 'september', 'december'].every((k) => Date.parse(USNO[2028][k]) < Date.parse(USNO[2027][k].replace('2027', '2028'))), '2028: the four moments come earlier in the calendar')
states('20 March, 20 June, 22 September and 21 December in UTC', '20 Maret, 20 Juni, 22 September, dan 21 Desember dalam UTC')

// the table of day lengths
for (const [en, id, lat] of [
  ['Equator', 'Khatulistiwa', 0],
  ['Jakarta, $6.2^\\circ$ S', 'Jakarta, $6{,}2^\\circ$ LS', -6.2],
  ['Tokyo, $35.7^\\circ$ N', 'Tokyo, $35{,}7^\\circ$ LU', 35.7],
  ['London, $51.5^\\circ$ N', 'London, $51{,}5^\\circ$ LU', 51.5],
  ['Tromsø, $69.7^\\circ$ N', 'Tromsø, $69{,}7^\\circ$ LU', 69.7],
]) {
  const f = (v) => (v === 0 || v === 24 ? String(v) : v.toFixed(1))
  const a = f(E.dayLength(lat, 23.437))
  const b = f(E.dayLength(lat, -23.437))
  states(`| ${en} | $${a}$ h | $${b}$ h |`, `| ${id} | $${c(a)}$ jam | $${c(b)}$ jam |`)
}

// noon altitudes, the distance and the tilt
const alt = (lat, dec) => E.noonAltitude(lat, dec).alt.toFixed(1)
ok(alt(-6.2, 23.44) === '60.4' && alt(-6.2, -23.44) === '72.8' && alt(40, 23.44) === '73.4' && alt(40, -23.44) === '26.6', 'noon altitudes')
ok((Math.sin(73.4 * RAD) / Math.sin(26.6 * RAD)).toFixed(1) === '2.1', 'twice the light')
ok(Math.round(((152.1 / 147.1) ** 2 - 1) * 100) === 7, '7% more sunlight in January')
states('$60.4^\\circ$, seen in the north', '$60{,}4^\\circ$, tampak di utara')
states('$72.8^\\circ$ high in the south', '$72{,}8^\\circ$ di selatan')
states('$73.4^\\circ$ high in June and $26.6^\\circ$ in December', '$73{,}4^\\circ$ pada Juni dan $26{,}6^\\circ$ pada Desember')
states('\\approx2.1$ times', '\\approx2{,}1$ kali')
states('$7\\%$ stronger', '$7\\%$ lebih kuat')
ok(USNO[2027].perihelion.startsWith('2027-01-03') && USNO[2027].aphelion.startsWith('2027-07-05'), 'the apsides of 2027')
states('$147.1$ million km, on 3 January 2027, and farthest, $152.1$ million km, on 5 July', '$147{,}1$ juta km, pada 3 Januari 2027, dan paling jauh, $152{,}1$ juta km, pada 5 Juli')
states('$92.7$ and $93.7$ days, against $89.9$ for autumn and $89.0$ for winter', '$92{,}7$ dan $93{,}7$ hari, sedangkan musim gugur $89{,}9$ dan musim dingin $89{,}0$ hari')
for (const d of ['2027-03-05', '2027-10-09']) {
  const dec = E.sunAt(jdOf(`${d}T05:00Z`)).dec
  ok(near(dec, -6.2, 0.2), `the Sun over Jakarta on ${d}: ${dec}`)
}
states('in Jakarta, in 2027, around 5 March and 9 October', 'di Jakarta, pada 2027, sekitar 5 Maret dan 9 Oktober')

// the rotation
states('$1\\,665$ km/h at Jakarta ($6.2^\\circ$ S), $1\\,186$ km/h at $45^\\circ$ and $839$ km/h at $60^\\circ$', '$1\\,665$ km/jam di Jakarta ($6{,}2^\\circ$ LS), $1\\,186$ km/jam di lintang $45^\\circ$, $839$ km/jam di lintang $60^\\circ$')
states('$6\\,378.1$ km, is $21.4$ km longer', '$6\\,378{,}1$ km, lebih panjang $21{,}4$ km')
states('$23$ h $56$ min $4.09$ s', '$23$ jam $56$ menit $4{,}09$ detik')
states('A day on Mars lasts $24$ h $40$ min', 'Satu hari di Mars lamanya $24$ jam $40$ menit')
states('its solar day is $176$ days', 'hari mataharinya $176$ hari')
states('about $117$ days', 'sekitar $117$ hari')

// the clock and the Sun
const noon = (d, lon, tz) => E.clock(E.solarNoonClock(lon, tz, E.sunAt(jdOf(`${d}T05:00Z`)).eot))
const noons = [noon('2027-02-11', 106.83, 7), noon('2027-11-03', 106.83, 7), noon('2027-11-03', 112.75, 7), noon('2027-02-11', 95.32, 7)]
ok(noons.join() === '12:07,11:36,11:13,12:53', `solar noons ${noons}`)
states('$12{:}07$ on 11 February to $11{:}36$ on 3 November, a swing of $31$ minutes', 'pukul $12{:}07$ pada 11 Februari ke pukul $11{:}36$ pada 3 November, ayunan $31$ menit')
states('$11{:}13$ on 3 November, and in Banda Aceh not until $12{:}53$ on 11 February', '$11{:}13$ pada 3 November, dan di Banda Aceh baru pukul $12{:}53$ pada 11 Februari')
ok(Math.max(...ana.map((a) => a.eot)).toFixed(1) === '16.4' && Math.min(...ana.map((a) => a.eot)).toFixed(1) === '-14.2', 'the extremes as typed')
states('$+16.4$ minutes in early November and $-14.2$ minutes in mid-February', '$+16{,}4$ menit pada awal November dan $-14{,}2$ menit pada pertengahan Februari')
states('In 2027 the two added together', 'Pada 2027 jumlah keduanya')
states('WIB) in 2027, solar noon', 'WIB) pada 2027, tengah hari matahari')
states('zero about 16 April, 13 June, 2 September and 25 December', 'nol sekitar 16 April, 13 Juni, 2 September, dan 25 Desember')
ok((112.75 - 95.32).toFixed(1) === '17.4' && Math.round((112.75 - 95.32) * 4) === 70, 'Aceh and Surabaya')
states('$17.4^\\circ$ west of Surabaya', '$17{,}4^\\circ$ di barat Surabaya')

// proofs, calendar, precession
states('$15.041^\\circ\\sin\\varphi$', '$15{,}041^\\circ\\sin\\varphi$')
states('about $31.8$ hours', 'sekitar $31{,}8$ jam')
ok(Math.round(E.foucaultPeriod(-6.2)) === 222, 'Jakarta 222 hours')
states('about $222$ hours, more than nine days', 'sekitar $222$ jam, lebih dari sembilan hari')
states('$20.49\'\'$', '$20{,}49\'\'$')
ok(((2 * Math.PI * 149.598e6) / (365.256 * 86400)).toFixed(2) === '29.78', 'the typed orbit sum')
ok(Math.round((E.orbitSpeed() * 3600) / 100) * 100 === 107200, 'km/h')
states('\\approx29.78$ km/s, about $107\\,200$ km/h', '\\approx29{,}78$ km/detik, sekitar $107\\,200$ km/jam')
states('one day every $128$ years', 'satu hari setiap $128$ tahun')
states('after about $3\\,200$ years', 'setelah sekitar $3\\,200$ tahun')
states('The year 2027 has $365$ days; the next leap year is 2028', 'Tahun 2027 berisi $365$ hari; tahun kabisat berikutnya adalah 2028')
ok(!E.isLeapGregorian(2027) && E.isLeapGregorian(2028), '2027 and 2028')
// the examples are of 2027: no other year of this decade is left behind
ok(!/\b2026\b/.test(text.replace(/year: 2026/g, '')), 'no example of 2026 is left in the article')
ok(Math.round(365.24219 / (365.256363 - 365.24219)) === 25770, 'the typed precession sum')
states('\\approx25\\,770$ years', '\\approx25\\,770$ tahun')
states('$25\\,770$ years', '$25\\,770$ tahun')
{
  const s = (E.SIDEREAL_YEAR - E.TROPICAL_YEAR) * 86400
  ok(Math.floor(s / 60) === 20 && Math.floor(s % 60) === 24, `the two years differ by ${s} s`)
}
states('about $20$ minutes $24$ seconds longer', 'lebih lama sekitar $20$ menit $24$ detik')

// practice
ok(text.includes('answer: [true, false, true, false, true, true]'), 'p1 answers')
ok(text.includes('answer: 90 - (23.44 + 6.2), tol: 0.01') && near(E.noonAltitude(-6.2, 23.44).alt, 90 - (23.44 + 6.2), 1e-9), 'p2')
ok(text.includes('answer: 40075 / 23.934, tol: 1') && near(40075 / 23.934, E.rotationSpeed(0) * 3.6, 1), 'p3')
ok(text.includes('answer: (112.75 - 95.32) * 4, tol: 0.1'), 'p4')
ok(/id: 'p5',[\s\S]*?L\('The Northern Hemisphere is tilted toward the Sun'[\s\S]*?answer: 1,/.test(text), 'p5: option 1')
ok(text.includes('answer: 23.934 / 0.5, tol: 0.1') && near(23.934 / 0.5, E.foucaultPeriod(30), 0.1), 'p6')
ok(/id: 'p7',[\s\S]*?options: \[L\('2000', '2000'\), L\('2028', '2028'\), L\('2096', '2096'\), L\('2100', '2100'\)\],\s*answer: 3,/.test(text), 'p7: 2100')
ok(text.includes('answer: 1 / (1 / 24.6229 - 1 / (686.98 * 24)), tol: 0.01'), 'p8')

// the widgets' places
{
  const w = fs.readFileSync(path.join(ROOT, 'src/components/article/EarthWidgets.tsx'), 'utf8').replace(/\r\n/g, '\n')
  for (const s of ['const YEAR = 2027', 'dayNumber(12, 22)', "label: L('Jakarta', 'Jakarta'), lon: 106.83, tz: 7", "label: L('Surabaya', 'Surabaya'), lon: 112.75, tz: 7", "label: L('Banda Aceh', 'Banda Aceh'), lon: 95.32, tz: 7", "label: L('Makassar', 'Makassar'), lon: 119.43, tz: 8", "label: L('Jayapura', 'Jayapura'), lon: 140.7, tz: 9", "label: L('Tromsø', 'Tromsø'), lat: 69.7", "label: L('Paris', 'Paris'), lat: 48.85"]) ok(w.includes(s), `the widgets list ${s}`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `earth check: ${checks} checks, 0 failure(s)` : `earth check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
