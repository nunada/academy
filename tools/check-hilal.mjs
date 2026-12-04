/** Checks src/lib/hilal.ts (the engine of the "Start of Ramadan" article's widgets) and the numbers of the article
 *  against references that do not use it.
 *
 *   - Meeus's worked examples: the Moon (47.a, the sums of the periodic terms exactly, the position), the Sun (25.b),
 *     the nutation (22.a) and the sidereal time (12.a);
 *   - the topocentric place, the altitude and azimuth and the separation against a vector computation (the observer's
 *     position subtracted from the Moon's, rotated into the horizon frame);
 *   - the conjunctions against the times BMKG published;
 *   - BMKG's table of the hilal at sunset on 19 March 2026 for 383 Indonesian places (tools/data): observed altitude,
 *     elongation, sunset and moonset, azimuths and illumination;
 *   - the first days of Ramadan and Shawwal 1446–1448 by each rule against the dates that were announced;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under
 *     them; the C++ sample's conjunctions and mean new moons;
 *   - the numbers and weekdays typed in the article, in both languages, and the practice answers;
 *   - the dates announced in the comparison widget.
 *
 *  Run: npm run check:hilal   Exit 1 on any failure. HL_FAST=1 skips the slowest parts, HL_LIB=<dir> reads the engine
 *  from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.HL_FAST === '1'
const LIB = process.env.HL_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hilal-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/hilal.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'h.mjs'), logLevel: 'error' })
const H = await import(pathToFileURL(path.join(tmp, 'h.mjs')).href)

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
const iso = (jd) => new Date(H.msFromJd(jd)).toISOString()
const day = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

/* ------------------------------------------------------------------ Meeus's worked examples */

{
  // Example 47.a: 1992 April 12, 0h TD
  const jde = 2448724.5
  const s = H.moonSums(jde)
  ok(Math.round(s.sl) === -1127527 && Math.round(s.sb) === -3229126 && Math.round(s.sr) === -16590875, `Meeus 47.a sums: ${s.sl} ${s.sb} ${s.sr}`)
  const nut = H.nutation(jde)
  const m = H.moonEcliptic(jde, nut)
  // the book: λ 133.167265 with the full nutation (Δψ = 0.004610); the four main terms are within 0.5″
  ok(near(m.lon, 133.167265, 0.00015), `Meeus 47.a longitude ${m.lon}`)
  ok(near(m.lat, -3.229126, 1e-6), `Meeus 47.a latitude ${m.lat}`)
  ok(near(m.dist, 368409.7, 0.1), `Meeus 47.a distance ${m.dist}`)
  const q = H.toEquatorial(m, nut.eps)
  ok(near(q.ra, 134.688470, 0.0002) && near(q.dec, 13.768368, 0.0001), `Meeus 47.a RA/Dec ${q.ra} ${q.dec}`)

  // Example 25.b (VSOP87): 1992 October 13, 0h TD, apparent λ 199°54′21.818″, R 0.99760775 AU
  const sun = H.sunEcliptic(2448908.5)
  ok(near(sun.lon, 199 + 54 / 60 + 21.818 / 3600, 0.001), `Meeus 25.b Sun longitude ${sun.lon}`)
  ok(near(sun.dist / H.AU_KM, 0.99760775, 2e-5), `Meeus 25.b Sun distance ${sun.dist / H.AU_KM} AU`)

  // Example 22.a: 1987 April 10, 0h TD: Δψ −3.788″, ε 23°26′36.850″
  const n = H.nutation(2446895.5)
  ok(near(n.dpsi * 3600, -3.788, 0.5), `Meeus 22.a Δψ ${n.dpsi * 3600}″`)
  ok(near(n.eps, 23 + 26 / 60 + 36.85 / 3600, 0.5 / 3600), `Meeus 22.a ε ${n.eps}`)

  // Example 12.a: 1987 April 10, 0h UT: apparent sidereal time 13h10m46.1351s
  const st = H.siderealTime(2446895.5, n)
  ok(near(st, (13 + 10 / 60 + 46.1351 / 3600) * 15, 0.0002), `Meeus 12.a sidereal time ${st / 15} h`)
}

/* ------------------------------------------------------------------ geometry against vectors */

{
  let seed = 0x1447
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const vec = (ra, dec, r) => [r * Math.cos(dec * RAD) * Math.cos(ra * RAD), r * Math.cos(dec * RAD) * Math.sin(ra * RAD), r * Math.sin(dec * RAD)]
  let topoBad = 0
  let horBad = 0
  let sepBad = 0
  const n = FAST ? 300 : 3000
  for (let i = 0; i < n; i++) {
    const place = { lat: rand() * 140 - 70, lon: rand() * 360 - 180, elev: rand() < 0.5 ? 0 : rand() * 3000 }
    const lst = rand() * 360
    const eq = { ra: rand() * 360, dec: rand() * 56 - 28, dist: 356000 + rand() * 50000 }
    // the observer on the WGS-like ellipsoid of Meeus 11 (ρ sin φ′, ρ cos φ′), in the equatorial frame at sidereal time lst
    const u = Math.atan(0.99664719 * Math.tan(place.lat * RAD))
    const rs = 0.99664719 * Math.sin(u) + (place.elev / 6378140) * Math.sin(place.lat * RAD)
    const rc = Math.cos(u) + (place.elev / 6378140) * Math.cos(place.lat * RAD)
    const obs = [6378.14 * rc * Math.cos(lst * RAD), 6378.14 * rc * Math.sin(lst * RAD), 6378.14 * rs]
    const g = vec(eq.ra, eq.dec, eq.dist)
    const t = [g[0] - obs[0], g[1] - obs[1], g[2] - obs[2]]
    const r = Math.hypot(...t)
    const wantRa = ((Math.atan2(t[1], t[0]) / RAD) % 360 + 360) % 360
    const wantDec = Math.asin(t[2] / r) / RAD
    const got = H.topocentric(eq, place, lst)
    if (!(near(wrap180(got.ra - wantRa), 0, 1e-9) && near(got.dec, wantDec, 1e-9) && near(got.dist, r, 1e-6)) && topoBad++ < 3)
      console.log(`topocentric ${JSON.stringify({ eq, place, lst })}: ${JSON.stringify(got)} vs ${wantRa} ${wantDec} ${r}`)
    // horizon frame: rotate the unit vector by the local sidereal time and the latitude
    const Hh = (lst - eq.ra) * RAD
    const d = eq.dec * RAD
    const p = place.lat * RAD
    // east, north, up
    const e = -Math.cos(d) * Math.sin(Hh)
    const nn = Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(Hh) * Math.sin(p)
    const up = Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(Hh) * Math.cos(p)
    const hz = H.horizontal(eq, place, lst)
    const wantAz = ((Math.atan2(e, nn) / RAD) % 360 + 360) % 360
    if (!(near(hz.alt, Math.asin(up) / RAD, 1e-9) && (Math.abs(up) > 0.9999 || near(wrap180(hz.az - wantAz), 0, 1e-7))) && horBad++ < 3) console.log(`horizontal: ${JSON.stringify(hz)} vs ${Math.asin(up) / RAD} ${wantAz}`)
    const a = { ra: rand() * 360, dec: rand() * 180 - 90 }
    const b = { ra: rand() * 360, dec: rand() * 180 - 90 }
    const va = vec(a.ra, a.dec, 1)
    const vb = vec(b.ra, b.dec, 1)
    const cross = Math.hypot(va[1] * vb[2] - va[2] * vb[1], va[2] * vb[0] - va[0] * vb[2], va[0] * vb[1] - va[1] * vb[0])
    const wantSep = Math.atan2(cross, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / RAD
    if (!near(H.separation(a.ra, a.dec, b.ra, b.dec), wantSep, 1e-6) && sepBad++ < 3) console.log(`separation ${JSON.stringify([a, b])}: ${H.separation(a.ra, a.dec, b.ra, b.dec)} vs ${wantSep}`)
  }
  ok(topoBad === 0, `topocentric: ${topoBad} of ${n} wrong`)
  ok(horBad === 0, `horizontal: ${horBad} of ${n} wrong`)
  ok(sepBad === 0, `separation: ${sepBad} of ${n} wrong`)
  // refraction: Sæmundsson gives about 29′ at the horizon (with its own +0.0019279 term dropped) and 0 high up
  ok(near(H.refraction(0) * 60, 29.0, 0.5) && near(H.refraction(3) * 60, 13.66, 0.05) && H.refraction(-3) === 0, `refraction ${H.refraction(0) * 60}′ ${H.refraction(3) * 60}′`)
  ok(near(H.moonSD(384400) * 60, 15.54, 0.02) && near(H.sunSD(H.AU_KM) * 60, 15.99, 0.01), 'semidiameters')
}

/* ------------------------------------------------------------------ conjunctions */

const CONJ = [
  // BMKG's reports; the second also Muhammadiyah's (19:01 WIB)
  ['Shawwal 1447 (BMKG)', 2026, 3, 19, Date.UTC(2026, 2, 19, 1, 23, 23), 60],
  ['Ramadan 1447 (BMKG)', 2026, 2, 17, Date.UTC(2026, 1, 17, 12, 1, 9), 60],
  ['Ramadan 1448 (Muhammadiyah, 22:56 WIB)', 2027, 2, 6, Date.UTC(2027, 1, 6, 15, 56, 0), 90],
]
for (const [name, y, m, d, ms, tol] of CONJ) {
  const c = H.conjunctionNear(H.jdOfDate(y, m, d) + 0.5)
  ok(Math.abs(H.msFromJd(c) - ms) / 1000 <= tol, `conjunction ${name}: ${iso(c)}`)
  // at the conjunction the longitudes are equal
  const tt = H.ttFromUt(c)
  const nut = H.nutation(tt)
  ok(near(wrap180(H.moonEcliptic(tt, nut).lon - H.sunEcliptic(tt, nut).lon), 0, 1e-6), `conjunction ${name}: longitudes differ`)
  ok(near(H.conjunctionBefore(c + 3) - c, 0, 1e-6) && H.conjunctionBefore(c - 0.01) < c - 29, `conjunctionBefore around ${name}`)
}

/* ------------------------------------------------------------------ BMKG's table, 19 March 2026 */

const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/data/bmkg-hilal-2026-03-19.json'), 'utf8'))
const TZ = { WIB: 7, WITA: 8, WIT: 9 }
const localJd = (hms, tz) => {
  const [h, m, s] = hms.split('.').map(Number)
  return H.jdFromMs(Date.UTC(2026, 2, 19, h, m, s) - TZ[tz] * 3600000)
}
{
  const rows = FAST ? fixture.rows.filter((_, i) => i % 6 === 0) : fixture.rows
  let altBad = 0
  let elOut = []
  let elFar = 0
  let timeBad = 0
  let azBad = 0
  let fibBad = 0
  let altMax = 0
  for (const r of rows) {
    const h = H.hilalAt({ lat: r.lat, lon: r.lon }, 2026, 3, 19)
    altMax = Math.max(altMax, Math.abs(h.altObserved - r.alt))
    if (!near(h.altObserved, r.alt, 0.02) && altBad++ < 3) console.log(`BMKG ${r.name}: altitude ${h.altObserved} vs ${r.alt}`)
    if (!near(h.elongGeo, r.elong, 0.012)) elOut.push(`${r.name} ${(h.elongGeo - r.elong).toFixed(3)}`)
    if (!near(h.elongGeo, r.elong, 0.1)) elFar++
    const ss = (h.sunset - localJd(r.sunset, r.tz)) * 1440
    const ms = (h.moonset - localJd(r.moonset, r.tz)) * 1440
    if (!(near(ss, 0, 0.1) && near(ms, 0, 0.5)) && timeBad++ < 3) console.log(`BMKG ${r.name}: sunset off ${ss} min, moonset off ${ms} min`)
    if (!(near(h.sunAz, r.sunAz, 0.01) && near(h.moonAz, r.moonAz, 0.01)) && azBad++ < 3) console.log(`BMKG ${r.name}: azimuths ${h.sunAz} ${h.moonAz} vs ${r.sunAz} ${r.moonAz}`)
    if (!near(h.illum * 100, r.fib, 0.1) && fibBad++ < 3) console.log(`BMKG ${r.name}: illumination ${h.illum * 100}% vs ${r.fib}%`)
  }
  ok(rows.length >= 60 && fixture.rows.length === 383, `BMKG table: ${fixture.rows.length} rows`)
  ok(altBad === 0, `BMKG observed altitude: ${altBad} of ${rows.length} beyond 0.02° (largest ${altMax.toFixed(4)})`)
  // about twenty Central Java rows of the published table have elongations a few hundredths low against their
  // neighbors (Klaten 5.5582 next to Boyolali 5.5022); allow 6% of rows out, none far out
  ok(elOut.length <= rows.length * 0.06 && elFar === 0, `BMKG elongation: ${elOut.length} of ${rows.length} beyond 0.012° (${elOut.slice(0, 8).join(', ')}), ${elFar} beyond 0.1°`)
  ok(timeBad === 0, `BMKG sunset and moonset: ${timeBad} wrong`)
  ok(azBad === 0, `BMKG azimuths: ${azBad} wrong`)
  ok(fibBad === 0, `BMKG illumination: ${fibBad} wrong`)
  ok(near(H.msFromJd(localJd('18.49.36', 'WIB')), Date.UTC(2026, 2, 19, 11, 49, 36), 1), 'BMKG local time')
  const cj = H.conjunctionNear(H.jdOfDate(2026, 3, 19))
  ok(Math.abs(H.msFromJd(cj) - Date.parse(fixture.conjunctionUT)) < 60000, 'BMKG conjunction in the fixture')
}

/* ------------------------------------------------------------------ the first days against the announcements */

const MONTHS = [
  // name, an evening near the conjunction, government (MABIMS), Muhammadiyah (wujud until 1446, KHGT after), Saudi
  ['Ramadan 1446', [2025, 2, 28], day(2025, 3, 1), day(2025, 3, 1), null],
  ['Shawwal 1446', [2025, 3, 29], day(2025, 3, 31), day(2025, 3, 31), null],
  ['Ramadan 1447', [2026, 2, 17], day(2026, 2, 19), day(2026, 2, 18), day(2026, 2, 18)],
  ['Shawwal 1447', [2026, 3, 19], day(2026, 3, 21), day(2026, 3, 20), day(2026, 3, 20)],
  ['Ramadan 1448', [2027, 2, 6], null, day(2027, 2, 8), null],
  ['Shawwal 1448', [2027, 3, 8], null, day(2027, 3, 9), null],
]
const firsts = {}
for (const [name, [y, m, d], gov, muh, saudi] of MONTHS) {
  const conj = H.conjunctionNear(H.jdOfDate(y, m, d) + 0.5)
  const f = {
    mabims: H.dayKey(H.firstDayLocal(conj, H.INDONESIA, H.mabims)),
    old: H.dayKey(H.firstDayLocal(conj, H.INDONESIA, H.mabimsOld)),
    wujud: H.dayKey(H.firstDayLocal(conj, [H.city('yogyakarta')], H.wujud)),
    uq: H.dayKey(H.firstDayLocal(conj, [H.city('mecca')], H.wujud)),
    khgt: H.khgt(conj),
  }
  firsts[name] = f
  if (gov) ok(f.mabims === gov, `${name}: MABIMS gives ${f.mabims}, the government announced ${gov}`)
  const muhRule = y >= 2026 ? H.dayKey(f.khgt.first) : f.wujud
  ok(muhRule === muh, `${name}: Muhammadiyah's rule gives ${muhRule}, Muhammadiyah announced ${muh}`)
  if (saudi) ok(f.uq === saudi, `${name}: Umm al-Qura gives ${f.uq}, Saudi Arabia announced ${saudi}`)
}
{
  const F = firsts
  ok(F['Ramadan 1448'].mabims === day(2027, 2, 8) && F['Ramadan 1448'].uq === day(2027, 2, 8) && F['Ramadan 1448'].wujud === day(2027, 2, 8), 'Ramadan 1448: every rule gives 8 February 2027')
  ok(F['Ramadan 1448'].khgt.clause === 'before-midnight' && F['Ramadan 1448'].khgt.where === 'darwin', `Ramadan 1448: KHGT first met in northern Australia (${F['Ramadan 1448'].khgt.where})`)
  ok(F['Shawwal 1448'].mabims === day(2027, 3, 10) && F['Shawwal 1448'].uq === day(2027, 3, 9), 'Shawwal 1448: MABIMS 10 March, Umm al-Qura 9 March')
  ok(F['Shawwal 1448'].khgt.clause === 'americas' && H.city(F['Shawwal 1448'].khgt.where).lon < -100, `Shawwal 1448: KHGT by the Americas rule in western Mexico (${F['Shawwal 1448'].khgt.where})`)
  ok(F['Ramadan 1447'].khgt.clause === 'americas' && H.city(F['Ramadan 1447'].khgt.where).lat > 54, `Ramadan 1447: KHGT by the Americas rule in Alaska (${F['Ramadan 1447'].khgt.where})`)
  ok(F['Shawwal 1447'].khgt.clause === 'before-midnight' && F['Shawwal 1447'].khgt.where === 'mecca', `Shawwal 1447: KHGT met at Mecca (${F['Shawwal 1447'].khgt.where})`)
  ok(F['Shawwal 1447'].old === day(2026, 3, 20) && F['Shawwal 1447'].wujud === day(2026, 3, 20), 'Shawwal 1447: the old rule and wujud give Friday 20 March')
  ok(F['Ramadan 1447'].wujud === day(2026, 2, 19), 'Ramadan 1447: wujudul hilal in Indonesia would have given 19 February')
  ok(F['Ramadan 1446'].khgt.first.d === 1 && F['Ramadan 1446'].uq === day(2025, 3, 1), 'Ramadan 1446: KHGT and Umm al-Qura give 1 March')
}

/* ------------------------------------------------------------------ the criteria at their edges, Odeh, many months */

{
  const h = (o) => ({ altObserved: 0, altTopo: 0, altGeo: 0, elongGeo: 0, elongTopo: 0, age: 0, lag: 0, ...o })
  ok(H.mabims(h({ altObserved: 3, altTopo: 2.77, elongGeo: 6.4, elongTopo: 6.2 })) && !H.mabims(h({ altObserved: 2.999, elongGeo: 9 })) && !H.mabims(h({ altObserved: 9, elongGeo: 6.399 })), 'MABIMS at its edges: observed altitude and geocentric elongation')
  ok(H.mabimsOld(h({ altObserved: 2, elongGeo: 3, age: 1 })) && H.mabimsOld(h({ altObserved: 2, elongGeo: 1, age: 8 })) && !H.mabimsOld(h({ altObserved: 2, elongGeo: 2.9, age: 7.9 })) && !H.mabimsOld(h({ altObserved: 1.99, elongGeo: 9, age: 20 })), 'old MABIMS: 2°, and 3° or 8 h')
  ok(H.wujud(h({ age: 0.01, lag: 0.01 })) && !H.wujud(h({ age: -0.01, lag: 5 })) && !H.wujud(h({ age: 5, lag: -0.01 })), 'wujudul hilal')
  ok(H.khgtLocal(h({ altGeo: 5, altObserved: 4.2, elongGeo: 8 })) && !H.khgtLocal(h({ altGeo: 4.999, altObserved: 6, elongGeo: 9 })) && !H.khgtLocal(h({ altGeo: 9, elongGeo: 7.999 })), 'KHGT: geocentric 5° and 8°')
  ok(near(H.deltaT(2025), 69.1, 0.3) && near(H.deltaT(2026.5), 69.2, 0.5) && near(H.deltaT(2027.5), 69.3, 0.6), `ΔT ${H.deltaT(2025)} ${H.deltaT(2026.5)} ${H.deltaT(2027.5)}`)

  // Odeh's V recomputed from the sky at sunset plus 4/9 of the lag, and the zones from the article's thresholds,
  // over the evenings after many conjunctions at places from Aceh to Alaska
  let vBad = 0
  let zBad = 0
  const zones = new Set()
  const places = ['bandaaceh', 'jakarta', 'merauke', 'mecca', 'cairo', 'london', 'dakar', 'recife', 'lima', 'hooperbay', 'darwin', 'wellington'].map(H.city)
  let lunations = 0
  let khgtBad = 0
  for (let jd = H.jdOfDate(2025, 1, 15); jd < H.jdOfDate(FAST ? 2026 : 2028, 1, 1); jd += 29.530589) {
    const conj = H.conjunctionNear(jd)
    lunations++
    const D0 = H.dayOf(conj)
    for (const c of places) {
      for (const n of [0, 1, 2]) {
        const t = new Date(Date.UTC(D0.y, D0.m - 1, D0.d + n))
        const hl = H.hilalAt(c, t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())
        if (hl.lag <= 0) continue
        const b = H.skyAt(hl.sunset + ((4 / 9) * hl.lag) / 1440, c)
        const w = H.moonSD(b.moon.topoDist) * 60 * (1 - Math.cos(b.elongTopo * RAD))
        const v = b.moon.alt - b.sun.alt - (-0.1018 * w ** 3 + 0.7319 * w ** 2 - 6.3226 * w + 7.1651)
        if (!near(hl.odehV, v, 1e-9) && vBad++ < 3) console.log(`Odeh V at ${c.key}: ${hl.odehV} vs ${v}`)
        const z = v >= 5.65 ? 'A' : v >= 2 ? 'B' : v >= -0.96 ? 'C' : 'D'
        zones.add(z)
        if (hl.odehZone !== z && zBad++ < 3) console.log(`Odeh zone at ${c.key}: ${hl.odehZone} for V ${v}`)
      }
    }
    // every rule starts the month one or two days after the conjunction's date; KHGT's late clause is always the Americas
    const k = H.khgt(conj)
    const after = (d) => Math.round((Date.UTC(d.y, d.m - 1, d.d) - Date.UTC(D0.y, D0.m - 1, D0.d)) / 86400000)
    const mab = H.firstDayLocal(conj, H.INDONESIA, H.mabims)
    if (!([1, 2].includes(after(k.first)) && [1, 2, 3].includes(after(mab)) && (k.clause !== 'americas' || H.city(k.where).region === 'americas')) && khgtBad++ < 3)
      console.log(`conjunction ${iso(conj)}: KHGT ${H.dayKey(k.first)} ${k.clause} ${k.where}, MABIMS ${H.dayKey(mab)}`)
  }
  ok(vBad === 0 && zBad === 0 && zones.size === 4, `Odeh: ${vBad} values and ${zBad} zones wrong, zones seen ${[...zones]}`)
  ok(khgtBad === 0 && lunations >= 12, `months after ${lunations} conjunctions: ${khgtBad} wrong`)
}

/* ------------------------------------------------------------------ the evenings the article describes */

const at = (key, y, m, d) => H.hilalAt(H.city(key), y, m, d)
{
  const ind = (y, m, d) => H.INDONESIA.map((c) => H.hilalAt(c, y, m, d))
  const f17 = ind(2026, 2, 17)
  const lo = Math.min(...f17.map((h) => h.altObserved))
  const hi = Math.max(...f17.map((h) => h.altObserved))
  // the article: about 1° below in Aceh, more than 2° below in Papua
  const papua = ['jayapura', 'merauke'].map((k) => at(k, 2026, 2, 17).altObserved)
  ok(lo < -2 && hi < -0.85 && hi > -1.15 && near(at('bandaaceh', 2026, 2, 17).altObserved, -1, 0.15) && papua.every((a) => a < -2), `17 Feb 2026 in Indonesia: ${lo} to ${hi}, Papua ${papua}`)
  ok(f17.every((h) => h.conjunction > h.sunset), '17 Feb 2026: the conjunction after sunset everywhere in Indonesia')
  const m17 = at('mecca', 2026, 2, 17)
  ok(near(m17.altObserved, 0.4, 0.05) && near(m17.elongGeo, 1.8, 0.05), `Mecca 17 Feb 2026: ${m17.altObserved} ${m17.elongGeo}`)
  const bethel = at('bethel', 2026, 2, 17)
  const hooper = at('hooperbay', 2026, 2, 17)
  ok(near(bethel.altGeo, 5, 0.02) && near(bethel.elongGeo, 8, 0.02), `Bethel 17 Feb 2026 on the line: ${bethel.altGeo} ${bethel.elongGeo}`)
  ok(H.khgtLocal(hooper) && hooper.altGeo - 5 < 0.1, `Hooper Bay 17 Feb 2026 a little past: ${hooper.altGeo} ${hooper.elongGeo}`)
  const ba18 = at('bandaaceh', 2026, 2, 18)
  ok(near(ba18.altObserved, 10, 0.05) && near(ba18.elongGeo, 12.2, 0.05) && ba18.odehZone === 'B', `Banda Aceh 18 Feb 2026: ${ba18.altObserved} ${ba18.elongGeo} ${ba18.odehZone}`)
  const ba19 = at('bandaaceh', 2026, 3, 19)
  ok(near(ba19.odehV, -2.9, 0.05) && ba19.odehZone === 'D' && at('mecca', 2026, 3, 19).odehZone === 'C', `19 Mar 2026: Banda Aceh V ${ba19.odehV}, Mecca ${at('mecca', 2026, 3, 19).odehZone}`)
  const mecca19 = at('mecca', 2026, 3, 19)
  ok(H.khgtLocal(mecca19) && H.msFromJd(mecca19.sunset) < Date.UTC(2026, 2, 20), 'Mecca 19 Mar 2026 meets KHGT before 24:00 UTC')
  const f19 = ind(2026, 3, 19)
  ok(f19.every((h) => !H.mabims(h)) && near(Math.max(...f19.map((h) => h.elongGeo)), 6.1, 0.01) && near(Math.max(...f19.map((h) => h.altObserved)), 3.13, 0.01), '19 Mar 2026: MABIMS nowhere in Indonesia, at most 3.13° and 6.10°')
  const lh = at('lhoknga', 2025, 2, 28)
  const bac = at('bandaaceh', 2025, 2, 28)
  ok(H.mabims(lh) && near(lh.elongGeo, 6.4, 0.005) && !H.mabims(bac), `28 Feb 2025: Lhoknga ${lh.elongGeo}, Banda Aceh ${bac.elongGeo}`)
  ok(ind(2025, 2, 28).filter(H.mabims).every((h) => h.elongGeo < 6.42), '28 Feb 2025: only the western tip of Aceh, just over the line')
  const j7 = at('jakarta', 2027, 2, 7)
  ok(near(j7.altObserved, 6.2, 0.05) && near(j7.elongGeo, 8.9, 0.05), `Jakarta 7 Feb 2027: ${j7.altObserved} ${j7.elongGeo}`)
  const j8 = at('jakarta', 2027, 3, 8)
  ok(near(j8.altObserved, -2.3, 0.05) && ind(2027, 3, 8).every((h) => h.lag < 0), `8 Mar 2027: the Moon sets first in Indonesia, Jakarta ${j8.altObserved}`)
  // the JavaScript sample's inputs are the engine's values at the best time
  for (const [key, y, m, d, arcv, w] of [['bandaaceh', 2026, 3, 19, 3.77, 0.072], ['mecca', 2026, 3, 19, 6.73, 0.129], ['darwin', 2027, 2, 7, 5.85, 0.131], ['bandaaceh', 2026, 2, 18, 10.86, 0.314]]) {
    const c = H.city(key)
    const h = H.hilalAt(c, y, m, d)
    const b = H.skyAt(h.sunset + ((4 / 9) * h.lag) / 1440, c)
    const W = H.moonSD(b.moon.topoDist) * 60 * (1 - Math.cos(b.elongTopo * RAD))
    ok(near(b.moon.alt - b.sun.alt, arcv, 0.006) && near(W, w, 0.0006), `the JavaScript sample's ${key} ${day(y, m, d)}: ARCV ${b.moon.alt - b.sun.alt}, W ${W}`)
  }
  // the parallax and the mean rate of the elongation the article uses
  ok(near(Math.asin(6378 / 384400) / RAD, 0.95, 0.005), 'the parallax 0.95°')
  ok(near(360 / 29.530589, 12.19, 0.005), 'the elongation grows 12.19° a day')
}

/* ------------------------------------------------------------------ the article: samples run, facts stated */

const text = fs.readFileSync(path.join(ROOT, 'src/content/articles/start-of-ramadan.ts'), 'utf8').replace(/\r\n/g, '\n')
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i + start.length)
  if (i < 0 || j < 0) return ''
  return text.slice(i, j).replace(/\\\\/g, '\\').replace(/\\`/g, '`')
}
const runSample = (lang, code, want) => {
  const f = path.join(tmp, lang === 'py' ? 's.py' : 's.mjs')
  fs.writeFileSync(f, code)
  const r = spawnSync(lang === 'py' ? 'python' : 'node', [f], { encoding: 'utf8' })
  const got = (r.stdout ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
  ok(r.status === 0 && got.length === want.length && got.every((l, i) => l === want[i]), `the ${lang} sample prints\n${got.join('\n')}\n${r.stderr ?? ''}instead of\n${want.join('\n')}`)
}
runSample('py', sample('from datetime import datetime, timedelta', '\n# Sabang     age'), sample('# Sabang     age', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean))
runSample('js', sample('// Odeh (2006): from the arc', '\n// Banda Aceh, 19 Mar'), sample('// Banda Aceh, 19 Mar 2026: V', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean))

// the Python sample's rows are BMKG's
for (const [name, ss, ms, alt, el] of [['Sabang', '18:49:36', '19:05:16', 3.131, 6.1028], ['Jakarta', '18:03:58', '18:14:22', 1.9525, 5.7055], ['Yogyakarta', '17:49:53', '17:59:21', 1.739, 5.5833], ['Merauke', '17:49:50', '17:55:26', 0.9075, 4.558]]) {
  const r = fixture.rows.find((x) => x.name === name)
  ok(r && r.sunset === ss.replace(/:/g, '.') && r.moonset === ms.replace(/:/g, '.') && r.alt === alt && r.elong === el, `the Python sample's ${name} row is BMKG's`)
  ok(text.includes(`("${name}", ${r?.tz}, "${ss}", "${ms}", ${alt}, ${el})`), `the article's ${name} row`)
}

// the C++ sample: its true conjunctions are the engine's to the minute; the mean new moons of Meeus 49
{
  const truth = [[2026, 2, 17, 12, 1], [2026, 3, 19, 1, 23], [2027, 2, 6, 15, 56]]
  for (const [y, m, d, h, mi] of truth) {
    const c = H.conjunctionNear(H.jdOfDate(y, m, d) + 0.5)
    ok(Math.abs(H.msFromJd(c) - Date.UTC(y, m - 1, d, h, mi)) < 60000, `the C++ sample's conjunction ${y}-${m}-${d} ${h}:${mi}`)
    ok(text.includes(`julianDay(${y}, ${m}, ${d}, ${h}, ${mi})`), `the C++ sample has the conjunction ${y}-${m}-${d}`)
  }
  const mean = (k) => {
    const T = k / 1236.85
    return 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 69.1 / 86400
  }
  const lines = []
  truth.forEach(([y, m, d, h, mi], i) => {
    const k = [323, 324, 335][i]
    const jd = mean(k)
    const ms = Math.round(H.msFromJd(jd) / 60000) * 60000
    const t = new Date(ms).toISOString()
    const later = (H.jdFromMs(Date.UTC(y, m - 1, d, h, mi)) - jd) * 24
    lines.push(`k ${k}: mean ${t.slice(0, 10)} ${t.slice(11, 16)} UT; true one ${later.toFixed(1)} h later`)
    // k is the right lunation: the mean is within a day of the true one
    ok(Math.abs(later) < 24, `k ${k} is the lunation of ${y}-${m}-${d}`)
  })
  ok(text.includes(`/* output:\n${lines.join('\n')}\n*/`), `the C++ output block is\n${lines.join('\n')}`)
}

// numbers typed in the article
const claims = [
  ['$3.13^\\circ$', '$3{,}13^\\circ$', fixture.rows.find((r) => r.name === 'Sabang').alt, 3.13, 2],
  ['$6.10^\\circ$', '$6{,}10^\\circ$', Math.max(...fixture.rows.map((r) => r.elong)), 6.1, 2],
  ['$0.91^\\circ$ and $4.56^\\circ$', '$0{,}91^\\circ$ dan $4{,}56^\\circ$', fixture.rows.find((r) => r.name === 'Merauke').alt, 0.91, 2],
  ['an age of $10.4$ hours and a lag of $15.7$ minutes', 'umur $10{,}4$ jam, dan lag $15{,}7$ menit', (localJd('18.49.36', 'WIB') - H.jdFromMs(Date.parse(fixture.conjunctionUT))) * 24, 10.4, 1],
  ['', '', (localJd('19.05.16', 'WIB') - localJd('18.49.36', 'WIB')) * 1440, 15.7, 1],
  ['', '', fixture.rows.find((r) => r.name === 'Merauke').elong, 4.56, 2],
  ['p2 age', '', 10 + 26 / 60, 10.43, 2],
  ['p4 hours', '', (6.4 / 12.19) * 24, 12.6, 1],
  ['p6 parallax', '', Math.asin(6378 / 384400) / RAD, 0.95, 2],
]
for (const [en, id, v, want, places] of claims) {
  ok(Math.abs(v - want) <= 0.5 * 10 ** -places + 1e-9, `the article says ${en || id || 'a value'} is ${want}, it is ${v}`)
  if (en && en.startsWith('$') || en.startsWith('an age')) ok(text.includes(en), `the article states ${en}`)
  if (id) ok(text.includes(id), `the article states ${id}`)
}
for (const w of [
  'conjunction was at 01:23 UTC, 08:23 WIB', 'konjungsi terjadi pukul 01:23 UTC, 08:23 WIB',
  'came at 12:01 UTC, 19:01 WIB', 'terjadi pukul 12:01 UTC, 19:01 WIB', 'by about $1^\\circ$ in Aceh and by more than $2^\\circ$ in Papua', 'sekitar $1^\\circ$ di bawahnya di Aceh dan lebih dari $2^\\circ$ di Papua',
  'about $0.4^\\circ$ high and $1.8^\\circ$ from the Sun', 'sekitar $0{,}4^\\circ$ tingginya dan $1{,}8^\\circ$ dari Matahari',
  'at 15:56 UTC, 22:56 WIB', 'pukul 15:56 UTC, 22:56 WIB', 'about $6.2^\\circ$ high and $8.9^\\circ$ from the Sun', 'sekitar $6{,}2^\\circ$ tingginya dan $8{,}9^\\circ$ dari Matahari',
  'at 09:29 UTC, 16:29 WIB', 'pukul 09:29 UTC, 16:29 WIB', 'about $2.3^\\circ$ below the horizon in Jakarta', 'sekitar $2{,}3^\\circ$ di bawah ufuk di Jakarta',
  'zone D ($V\\approx-2.9$)', 'zona D ($V\\approx-2{,}9$)', 'the hilal $10^\\circ$ high and $12.2^\\circ$ from the Sun, zone B', 'setinggi $10^\\circ$ dan berjarak $12{,}2^\\circ$ dari Matahari, zona B',
  'puts the elongation at $6.40^\\circ$', 'menurut perhitungan kami $6{,}40^\\circ$',
  '$\\arcsin\\frac{6378}{384400}\\approx0.95^\\circ$', '$\\arcsin\\frac{6378}{384400}\\approx0{,}95^\\circ$', '\\cdot24\\approx12.6$ hours', '\\cdot24\\approx12{,}6$ jam', '\\approx10.43$ hours', '\\approx10{,}43$ jam',
  'answer: [true, false, true, true, false, true]', 'answer: 10 + 26 / 60, tol: 0.02', 'answer: (6.4 / 12.19) * 24, tol: 0.1',
  'V=\\text{ARCV}-\\left(-0.1018W^3+0.7319W^2-6.3226W+7.1651\\right)', 'V=\\text{ARCV}-\\left(-0{,}1018W^3+0{,}7319W^2-6{,}3226W+7{,}1651\\right)',
  'A, $V\\ge5.65$', 'A, $V\\ge5{,}65$', 'C, $V\\ge-0.96$', 'C, $V\\ge-0{,}96$',
]) ok(text.includes(w), `the article states ${w}`)
// the quizzes: the right option is the one the explanation gives
ok(/id: 'p3',[\s\S]*?options: \[\s*L\('MABIMS, old MABIMS[^\n]*\n\s*L\('Old MABIMS and wujudul hilal, but not MABIMS'[\s\S]*?answer: 1,/.test(text), 'p3: option 1')
ok(/id: 'p5',[\s\S]*?options: \[L\('Thursday 19 March'[^\]]*?L\('Saturday 21 March'[\s\S]*?answer: 2,/.test(text), 'p5: Saturday is option 2')
ok(/id: 'p7',[\s\S]*?options: \[[\s\S]*?L\('The criterion was met on the mainland of the Americas[\s\S]*?answer: 2,/.test(text), 'p7: option 2')
ok(/kind: 'judge'[\s\S]*?Wujudul hilal has no minimum altitude/.test(text), 'p1 statements')

// every weekday written with a date is right (a date without a year takes the year last written before it)
{
  const EN = { days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], re: /(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),? (\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)(?: (\d{4}))?/g }
  const ID = { days: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], months: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], re: /(Minggu|Senin|Selasa|Rabu|Kamis|Jumat|Sabtu),? (\d{1,2}) (Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)(?: (\d{4}))?/g }
  let n = 0
  for (const L of [EN, ID]) {
    for (const m of text.matchAll(L.re)) {
      const before = text.slice(0, m.index)
      const years = [...before.matchAll(/\b(202[5-7])\b/g)]
      const y = m[4] ? Number(m[4]) : Number(years[years.length - 1]?.[1])
      const wd = new Date(Date.UTC(y, L.months.indexOf(m[3]), Number(m[2]))).getUTCDay()
      n++
      ok(L.days[wd] === m[1], `"${m[0]}" (${y}) is a ${L.days[wd]}`)
    }
  }
  ok(n >= 40, `weekdays checked: ${n}`)
}

// the comparison widget's announced dates are the ones checked above
{
  const w = fs.readFileSync(path.join(ROOT, 'src/components/article/HilalWidgets.tsx'), 'utf8').replace(/\r\n/g, '\n')
  const want = [
    "{ key: 'r1446', name: L('Ramadan 1446', 'Ramadan 1446'), y: 2025, m: 2, d: 28, gov: D(2025, 3, 1), muh: D(2025, 3, 1) }",
    "{ key: 's1446', name: L('Shawwal 1446', 'Syawal 1446'), y: 2025, m: 3, d: 29, gov: D(2025, 3, 31), muh: D(2025, 3, 31) }",
    "{ key: 'r1447', name: L('Ramadan 1447', 'Ramadan 1447'), y: 2026, m: 2, d: 17, gov: D(2026, 2, 19), muh: D(2026, 2, 18), saudi: D(2026, 2, 18) }",
    "{ key: 's1447', name: L('Shawwal 1447', 'Syawal 1447'), y: 2026, m: 3, d: 19, gov: D(2026, 3, 21), muh: D(2026, 3, 20), saudi: D(2026, 3, 20) }",
    "{ key: 'r1448', name: L('Ramadan 1448', 'Ramadan 1448'), y: 2027, m: 2, d: 6, muh: D(2027, 2, 8) }",
    "{ key: 's1448', name: L('Shawwal 1448', 'Syawal 1448'), y: 2027, m: 3, d: 8, muh: D(2027, 3, 9) }",
  ]
  for (const s of want) ok(w.includes(s), `the comparison widget lists ${s.slice(0, 40)}`)
  for (const k of ['lhoknga', 'jakarta', 'merauke', 'kualalumpur', 'mecca', 'istanbul', 'darwin', 'hooperbay', 'yogyakarta', 'wellington', 'london', 'newyork', 'santiago'])
    ok(H.CITIES.some((c) => c.key === k), `the widgets' place ${k} exists`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `hilal check: ${checks} checks, 0 failure(s)` : `hilal check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
