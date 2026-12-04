/** Checks src/lib/moon.ts (the engine of the "Rotation and Revolution of the Moon" article's widgets) and the numbers
 *  of the article against references that do not use it.
 *
 *   - the months: the synodic month from the sidereal one and back, against mpmath; the constants agree with each
 *     other; the elongation after t days; a Moon that rotates keeps facing Earth, one that does not shows every side;
 *   - the phases: the lit part against mpmath, the eight names centered on their moments, the terminator test on the
 *     disk against a lit-hemisphere test in 3D (the surface normal against the Sun's direction), the rising times;
 *   - the mean age at six eclipses, which happen only at new and full moon;
 *   - libration in longitude against mpmath's own solution of Kepler's equation, and its largest value against the
 *     closed form cos ν = ((1 − e²)^(3/4) − 1)/e; libration in latitude; the orthographic view against a projection
 *     built from three axis vectors;
 *   - the path around the Sun: the bend against mpmath's numerical derivatives of the position, the bend at new moon
 *     against (RΩ − kdω)(RΩ² − kdω²), and the two limits: just below each the path keeps its shape, just above it bends
 *     away or runs backward;
 *   - the calendar and eclipse cycles;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under them;
 *   - the numbers typed in the article, recomputed, in both languages, and the practice answers.
 *
 *  Run: npm run check:moon   Needs Python with mpmath. Exit 1 on any failure. MOON_FAST=1 runs a smaller set,
 *  MOON_LIB=<dir> reads the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.MOON_FAST === '1'
const LIB = process.env.MOON_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'moon-'))
await build({ entryPoints: [path.join(LIB, 'src/lib/moon.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'm.mjs'), logLevel: 'error' })
const G = await import(pathToFileURL(path.join(tmp, 'm.mjs')).href)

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
let seed = 0x3007
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const near = (x, y, tol) => Math.abs(x - y) <= tol
const wrap180 = (d) => ((((d + 180) % 360) + 360) % 360) - 180
const N = FAST ? 400 : 4000
const S = G.SYNODIC_MONTH
const P = G.SIDEREAL_MONTH
const jobs = []

/* ------------------------------------------------------------------ months and rotation */

{
  const items = []
  for (let i = 0; i < N / 4; i++) {
    const p = 1 + rand() * 60
    const y = p * (1.5 + rand() * 40)
    items.push({ p, y, s: G.synodic(p, y), back: G.siderealFrom(G.synodic(p, y), y) })
  }
  items.push({ p: P, y: G.SIDEREAL_YEAR, s: G.synodic(P, G.SIDEREAL_YEAR), back: G.siderealFrom(G.synodic(P, G.SIDEREAL_YEAR), G.SIDEREAL_YEAR) })
  jobs.push({ kind: 'months', items })
  ok(near(G.synodic(P, G.SIDEREAL_YEAR), S, 2e-5), `the constants: the synodic month from the sidereal one is ${G.synodic(P, G.SIDEREAL_YEAR)}, the constant ${S}`)
  ok(near(G.degPerDayStars(), 360 / P, 1e-12) && near(G.degPerDaySun(), 360 / S, 1e-12), 'degrees per day')
  ok(near(G.dailyDelayMinutes(), (24 * 60 * S) / (S - 1) - 24 * 60, 1e-9), `the daily delay: ${G.dailyDelayMinutes()}`)

  let wrong = 0
  for (let i = 0; i < N; i++) {
    const t = rand() * 400
    const m = G.monthState(t)
    const want = (((((360 * t) / P - (360 * t) / G.SIDEREAL_YEAR) % 360) + 360) % 360)
    if (!(near(m.elong, want, 1e-9) && m.elong >= 0 && m.elong < 360 && near(m.earth, (360 * t) / G.SIDEREAL_YEAR, 1e-9))) if (wrong++ < 3) console.log(`monthState(${t}) = ${JSON.stringify(m)}, elongation ${want}`)
  }
  ok(wrong === 0, `monthState: ${wrong} wrong`)
  // after one synodic month the Moon is back at new moon
  const back = G.monthState(G.synodic(P, G.SIDEREAL_YEAR)).elong
  ok(near(wrap180(back), 0, 1e-9), `after a synodic month the elongation is ${back}`)
  ok(near(G.monthState(S / 2).elong, 180, 0.01), 'half a synodic month: full moon')

  let syncBad = 0
  const seen = new Set()
  for (let i = 0; i < N; i++) {
    const t = rand() * P
    const a = G.syncState(t, true)
    const b = G.syncState(t, false)
    seen.add(Math.floor(b.facing / 45))
    const fine = near(a.facing, 0, 1e-9) || near(a.facing, 360, 1e-9)
    const fineB = near(b.facing, ((360 * t) / P) % 360, 1e-9) && b.spin === 0 && near(a.spin, a.orbit, 1e-12)
    if (!(fine && fineB) && syncBad++ < 3) console.log(`syncState(${t}): ${JSON.stringify(a)} ${JSON.stringify(b)}`)
  }
  ok(syncBad === 0, `syncState: ${syncBad} wrong`)
  ok(seen.size === 8, `a Moon that does not rotate shows every side: ${seen.size} of 8 eighths`)
  ok(near(G.syncState(P / 2, false).facing, 180, 1e-9), 'a Moon that does not rotate shows its far side after half an orbit')
}

/* ------------------------------------------------------------------ phases */

{
  const items = []
  for (let i = 0; i < N / 4; i++) {
    const age = rand() * 2 * S - S / 3
    items.push({ age, lit: G.litFraction(age), el: G.elongation(age) })
  }
  jobs.push({ kind: 'lit', items, S })

  // the eight names: each eighth centered on its moment
  let nameBad = 0
  for (let k = 0; k < 8; k++) {
    for (const d of [-0.0624, 0, 0.0624]) {
      const age = ((k + 0.5 + d * 8 - 0.5) / 8) * S
      const want = k
      if (G.phaseIndex(age) !== want && nameBad++ < 3) console.log(`phaseIndex(${age}) = ${G.phaseIndex(age)}, want ${want}`)
    }
  }
  ok(nameBad === 0, `phase names: ${nameBad} wrong`)
  ok(G.phaseIndex(S - 0.01) === 0 && G.phaseIndex(-0.01) === 0 && G.phaseIndex(S / 2) === 4, 'phase names wrap round')
  ok(G.PHASES.length === 8 && G.PHASES[4].en === 'full moon' && G.PHASES[4].id === 'purnama' && G.PHASES[2].id === 'kuartal pertama', 'the phase names')
  ok(G.waxing(1) && G.waxing(S / 2 - 0.01) && !G.waxing(S / 2 + 0.01) && !G.waxing(S - 0.01), 'waxing up to full moon')

  // the terminator against the 3D test: the point (x, y, z) of the near hemisphere (z toward Earth) is lit when its
  // normal points to the Sun, which is at elongation ψ from the Moon seen from Earth: s = (sin ψ, 0, −cos ψ), with the
  // Sun to the right while waxing
  let termBad = 0
  let litCount = 0
  for (let i = 0; i < N * 4; i++) {
    const age = rand() * S
    const x = rand() * 2 - 1
    const y = rand() * 2 - 1
    if (x * x + y * y >= 1) continue
    const z = Math.sqrt(1 - x * x - y * y)
    const psi = (2 * Math.PI * age) / S
    const dot = x * Math.sin(psi) - z * Math.cos(psi)
    if (Math.abs(dot) < 1e-9) continue
    const { side, c } = G.terminator(age)
    const lib = side * x > c * Math.sqrt(1 - y * y)
    if (lib) litCount++
    if (lib !== dot > 0 && termBad++ < 3) console.log(`terminator(${age}) at (${x}, ${y}): engine ${lib}, 3D ${dot > 0}`)
  }
  ok(termBad === 0, `terminator: ${termBad} wrong`)
  ok(litCount > N && litCount < N * 3, `terminator: ${litCount} lit points of about ${Math.PI * N}`)

  // rising times
  const T = (age) => G.moonTimes(age)
  ok(near(T(0).rise, 6, 1e-9) && near(T(0).transit, 12, 1e-9) && near(T(0).set, 18, 1e-9), 'new moon rises at 6, sets at 18')
  ok(near(T(S / 4).rise, 12, 1e-9) && near(T(S / 2).rise, 18, 1e-9) && near(T((3 * S) / 4).rise % 24, 0, 1e-9), 'quarter, full and last quarter rise at 12, 18 and 0')
  let timesBad = 0
  for (let i = 0; i < N; i++) {
    const age = rand() * S
    const t = T(age)
    const want = (12 + (24 * age) / S) % 24
    const good = near(t.transit, want, 1e-9) && near(((t.transit - t.rise + 24) % 24), 6, 1e-9) && near(((t.set - t.transit + 24) % 24), 6, 1e-9) && [t.rise, t.transit, t.set].every((h) => h >= 0 && h < 24)
    if (!good && timesBad++ < 3) console.log(`moonTimes(${age}) = ${JSON.stringify(t)}`)
  }
  ok(timesBad === 0, `moonTimes: ${timesBad} wrong`)
  // a day later the Moon crosses the meridian later by the daily delay
  ok(near((T(1).transit - T(0).transit) * 60, 1440 / S, 1e-9), 'the meridian a day later, by the Moon\'s own clock')

  // the mean age at known eclipses: solar at new moon, lunar at full moon
  const eclipses = [
    [Date.UTC(2024, 3, 8, 18, 17), 0, 'total solar 2024-04-08'],
    [Date.UTC(2017, 7, 21, 18, 26), 0, 'total solar 2017-08-21'],
    [Date.UTC(2009, 6, 22, 2, 35), 0, 'total solar 2009-07-22'],
    [Date.UTC(2025, 8, 7, 18, 11), S / 2, 'total lunar 2025-09-07'],
    [Date.UTC(2018, 6, 27, 20, 21), S / 2, 'total lunar 2018-07-27'],
    [Date.UTC(2022, 10, 8, 10, 59), S / 2, 'total lunar 2022-11-08'],
  ]
  for (const [ms, want, name] of eclipses) {
    const age = G.moonAge(ms)
    let d = age - want
    if (d > S / 2) d -= S
    if (d < -S / 2) d += S
    ok(age >= 0 && age < S && Math.abs(d) < 0.7, `${name}: mean age ${age.toFixed(2)}, ${d.toFixed(2)} days from the phase`)
  }
}

/* ------------------------------------------------------------------ libration and the view */

{
  const items = []
  for (let i = 0; i < N / 4; i++) {
    const f = rand() * 3 - 1
    const e = i % 3 === 0 ? G.MOON_E : rand() * 0.6
    items.push({ f, e, d: G.librationLon(f, e) })
  }
  // the largest value for the Moon, found by a scan and refined
  let best = 0
  let bestF = 0
  for (let i = 0; i <= 20000; i++) {
    const f = i / 20000
    const d = G.librationLon(f)
    if (d > best) {
      best = d
      bestF = f
    }
  }
  jobs.push({ kind: 'libration', items, best, bestF, e: G.MOON_E })
  ok(near(G.librationLon(0.3, 0), 0, 1e-12) && near(G.librationLon(0.5), 0, 1e-9) && near(G.librationLon(0), 0, 1e-12), 'no libration in longitude at perigee, apogee, or on a circle')
  ok(G.librationLon(0.25) > 0 && G.librationLon(0.75) < 0 && near(G.librationLon(0.25), -G.librationLon(0.75), 1e-9), 'ahead after perigee, behind after apogee, by the same amount')
  ok(near(G.librationLat(0.25), 6.68, 1e-12) && near(G.librationLat(0.75), -6.68, 1e-12) && near(G.librationLat(0.5), 0, 1e-12), 'libration in latitude')

  // the view: x along the east axis, y along the north axis, visible on the side facing us
  let viewBad = 0
  const r = Math.PI / 180
  for (let i = 0; i < N; i++) {
    const lon = rand() * 360 - 180
    const lat = rand() * 180 - 90
    const lon0 = rand() * 20 - 10
    const lat0 = rand() * 20 - 10
    const Pv = [Math.cos(lat * r) * Math.cos(lon * r), Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r)]
    const V = [Math.cos(lat0 * r) * Math.cos(lon0 * r), Math.cos(lat0 * r) * Math.sin(lon0 * r), Math.sin(lat0 * r)]
    const E = [-Math.sin(lon0 * r), Math.cos(lon0 * r), 0]
    const Nn = [V[1] * E[2] - V[2] * E[1], V[2] * E[0] - V[0] * E[2], V[0] * E[1] - V[1] * E[0]]
    const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const p = G.project(lon, lat, lon0, lat0)
    const z = dotp(Pv, V)
    if (Math.abs(z) < 1e-9) continue
    if (!(near(p.x, dotp(Pv, E), 1e-12) && near(p.y, dotp(Pv, Nn), 1e-12) && p.visible === z > 0) && viewBad++ < 3) console.log(`project(${lon}, ${lat}, ${lon0}, ${lat0}) = ${JSON.stringify(p)}`)
  }
  ok(viewBad === 0, `project: ${viewBad} wrong`)
  const c = G.project(0, 0, 0, 0)
  const east = G.project(30, 0, 0, 0)
  const north = G.project(0, 30, 0, 0)
  ok(near(c.x, 0, 1e-15) && near(c.y, 0, 1e-15) && c.visible && east.x > 0 && north.y > 0 && !G.project(180, 0, 0, 0).visible, 'the view: the center in the middle, east to the right, north up, the far side hidden')
  // a point just past the limb comes into view when the libration turns that way
  ok(!G.project(95, 0, 0, 0).visible && G.project(95, 0, 7, 0).visible && G.project(0, 95 - 360, 0, 0).visible === G.project(0, -265, 0, 0).visible, 'libration uncovers a strip past the limb')

  // the share of the surface seen: ½ + (a + b)/π for longitude and latitude swings a and b (radians)
  const seenShare = (a, b) => 0.5 + (a + b) / 180
  ok(near(seenShare(best, 6.68) * 100, 57.2, 0.05), `the model shows ${seenShare(best, 6.68) * 100}% of the surface`)
  ok(near(seenShare(7.9, 6.7) * 100, 58.1, 0.05) && near(seenShare(8.9, 7.7) * 100, 59.2, 0.05), 'the real swings show about 58%, about 59% with a degree from the diurnal libration')
}

/* ------------------------------------------------------------------ the path around the Sun */

{
  const items = []
  for (let i = 0; i < N / 8; i++) {
    const t = rand() * 60
    const k = [1, 1, 2, 10, 35][i % 5] * (0.5 + rand())
    items.push({ t, k, bend: G.pathBend(t, k), p: G.pathPoint(t, k) })
  }
  jobs.push({ kind: 'path', items, R: G.AU_KM, d: G.MOON_A_KM, Y: G.SIDEREAL_YEAR, P })

  const R = G.AU_KM
  const d = G.MOON_A_KM
  const W = (2 * Math.PI) / G.SIDEREAL_YEAR
  const w = (2 * Math.PI) / P
  for (const k of [0.5, 1, 2, 3, 20, 40]) {
    const v = R * W - k * d * w
    const want = ((v * (R * W * W - k * d * w * w)) / Math.abs(v) ** 3) * R
    ok(near(G.pathBend(0, k), want, 1e-9 * Math.max(1, Math.abs(want))), `the bend at new moon for k = ${k}: ${G.pathBend(0, k)}, the formula ${want}`)
  }
  ok(near(G.convexLimit(), (R * W * W) / (d * w * w), 1e-12) && near(G.loopLimit(), (R * W) / (d * w), 1e-12), 'the two limits')
  ok(near(G.convexLimit(), 2.1775, 5e-5) && near(G.loopLimit(), 29.11, 5e-3), `the limits are ${G.convexLimit()} and ${G.loopLimit()}`)
  const minBend = (k) => {
    let m = Infinity
    for (let i = 0; i <= 4000; i++) m = Math.min(m, G.pathBend((i / 4000) * S * 1.02, k))
    return m
  }
  const minVy = (k) => {
    // the speed along Earth's motion at new moon, where it is smallest
    return R * W - k * d * w
  }
  ok(minBend(1) > 0 && minBend(G.convexLimit() * 0.98) > 0 && minBend(G.convexLimit() * 1.02) < 0, `the path is convex below the first limit and not above it: ${minBend(G.convexLimit() * 0.98)}, ${minBend(G.convexLimit() * 1.02)}`)
  ok(minVy(G.loopLimit() * 0.99) > 0 && minVy(G.loopLimit() * 1.01) < 0, 'the Moon runs backward past the second limit')
  ok(G.pathKind(1) === 'convex' && G.pathKind(10) === 'wavy' && G.pathKind(35) === 'loops' && G.pathKind(2.17) === 'convex' && G.pathKind(2.19) === 'wavy', 'the three kinds')
  ok(near(G.sunPullRatio(), 2.198, 5e-4), `the Sun pulls ${G.sunPullRatio()} times as hard`)
  // the first point: Earth at (R, 0) and the Moon between it and the Sun
  const p0 = G.pathPoint(0, 1)
  ok(near(p0[0], R - d, 1e-6) && near(p0[1], 0, 1e-6), 'the path starts at new moon')
}

/* ------------------------------------------------------------------ calendars and eclipses */

{
  ok(near(G.hijriYear(), 12 * S, 1e-12) && near(G.hijriDrift(), G.TROPICAL_YEAR - 12 * S, 1e-12) && near(G.seasonCycle(), G.TROPICAL_YEAR / (G.TROPICAL_YEAR - 12 * S), 1e-12), 'the Hijri year')
  ok(G.TABULAR_30_YEARS === 10631, `the tabular cycle has ${G.TABULAR_30_YEARS} days`)
  ok(near(G.eclipseYear(), 1 / (1 / G.DRACONIC_MONTH - 1 / S), 1e-12) && near(G.eclipseYear(), 346.62, 0.005), `the eclipse year ${G.eclipseYear()}`)
  const s = G.saros()
  ok(near(s.synodic, 223 * S, 1e-9) && near(s.draconic, 242 * G.DRACONIC_MONTH, 1e-9) && near(s.anomalistic, 239 * G.ANOMALISTIC_MONTH, 1e-9), 'the Saros')
  ok(near(G.moonAge(G.NEW_MOON_2000), 0, 1e-12) && near(G.moonAge(G.NEW_MOON_2000 + S * 86400000 * 3.5), S / 2, 1e-6), 'moonAge counts from the new moon of 2000')
}

/* ------------------------------------------------------------------ Python */

const py = String.raw`
import json, sys
import mpmath as mp

jobs = json.load(open(sys.argv[1]))
out = []

def rel(a, b):
    return abs(a - b) / max(1, abs(a), abs(b))

def wrap(d):
    return (d + 180) % 360 - 180

for job in jobs:
    msgs = []
    kind = job['kind']
    if kind == 'months':
        mp.mp.dps = 30
        for it in job['items']:
            p, y = mp.mpf(it['p']), mp.mpf(it['y'])
            s = 1 / (1 / p - 1 / y)
            if rel(s, it['s']) > 1e-13 or rel(p, it['back']) > 1e-13:
                msgs.append(f"synodic({it['p']}, {it['y']}) = {it['s']} and back {it['back']}, mpmath {mp.nstr(s, 17)}")
    elif kind == 'lit':
        mp.mp.dps = 30
        S = mp.mpf(job['S'])
        for it in job['items']:
            age = mp.mpf(it['age'])
            psi = 2 * mp.pi * age / S
            if abs(mp.mpf(it['lit']) - (1 - mp.cos(psi)) / 2) > 1e-14:
                msgs.append(f"litFraction({it['age']}) = {it['lit']}")
            el = mp.fmod(age / S, 1)
            if el < 0: el += 1
            if abs(mp.mpf(it['el']) - 360 * el) > 1e-11:
                msgs.append(f"elongation({it['age']}) = {it['el']}, mpmath {mp.nstr(360 * el, 15)}")
    elif kind == 'libration':
        mp.mp.dps = 40
        def lib(f, e):
            M = 2 * mp.pi * (f - mp.floor(f))
            E = mp.findroot(lambda E: E - e * mp.sin(E) - M, M)
            nu = 2 * mp.atan2(mp.sqrt(1 + e) * mp.sin(E / 2), mp.sqrt(1 - e) * mp.cos(E / 2))
            return wrap(mp.degrees(nu - M))
        for it in job['items']:
            f, e = mp.mpf(it['f']), mp.mpf(it['e'])
            want = lib(f, e)
            if abs(want - it['d']) > 1e-10:
                msgs.append(f"librationLon({it['f']}, {it['e']}) = {it['d']}, mpmath {mp.nstr(want, 15)}")
        # the largest: d(nu - M)/dM = 0 where (1 + e cos nu)^2 = (1 - e^2)^(3/2)
        e = mp.mpf(job['e'])
        nu = mp.acos(((1 - e * e) ** mp.mpf(0.75) - 1) / e)
        E = 2 * mp.atan2(mp.sqrt(1 - e) * mp.sin(nu / 2), mp.sqrt(1 + e) * mp.cos(nu / 2))
        M = E - e * mp.sin(E)
        top = mp.degrees(nu - M)
        if abs(top - job['best']) > 1e-6 or abs(M / (2 * mp.pi) - job['bestF']) > 1e-3:
            msgs.append(f"largest libration {job['best']} at f = {job['bestF']}, closed form {mp.nstr(top, 12)} at {mp.nstr(M / (2 * mp.pi), 6)}")
        if abs(top - mp.mpf('6.293')) > 5e-4:
            msgs.append(f'the largest libration is {mp.nstr(top, 8)}, not 6.293')
    elif kind == 'path':
        mp.mp.dps = 40
        R, d, Y, P = mp.mpf(job['R']), mp.mpf(job['d']), mp.mpf(job['Y']), mp.mpf(job['P'])
        W, w = 2 * mp.pi / Y, 2 * mp.pi / P
        for it in job['items']:
            k = mp.mpf(it['k'])
            X = lambda t: R * mp.cos(W * t) + k * d * mp.cos(mp.pi + w * t)
            Yf = lambda t: R * mp.sin(W * t) + k * d * mp.sin(mp.pi + w * t)
            t = mp.mpf(it['t'])
            vx, vy = mp.diff(X, t), mp.diff(Yf, t)
            ax, ay = mp.diff(X, t, 2), mp.diff(Yf, t, 2)
            bend = (vx * ay - vy * ax) / mp.hypot(vx, vy) ** 3 * R
            if abs(bend - it['bend']) > 1e-8 * max(1, abs(bend)):
                msgs.append(f"pathBend({it['t']}, {it['k']}) = {it['bend']}, mpmath {mp.nstr(bend, 15)}")
            if rel(X(t), it['p'][0]) > 1e-13 or rel(Yf(t), it['p'][1]) > 1e-13:
                msgs.append(f"pathPoint({it['t']}, {it['k']}) = {it['p']}")
    out.append(msgs)
json.dump(out, open(sys.argv[2], 'w'))
`

const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify(jobs))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-1500)}`)) {
  console.log(`moon check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
jobs.forEach((job, i) => {
  for (const m of res[i].slice(0, 6)) ok(false, m)
  ok(res[i].length === 0, `${job.kind} job: ${res[i].length} wrong`)
})

/* ------------------------------------------------------------------ the article: samples run, facts stated */

const textFile = path.join(ROOT, 'src/content/articles/moon-rotation-and-revolution.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8').replace(/\r\n/g, '\n') : ''
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i)
  return i < 0 || j < 0 ? '' : text.slice(i, j)
}
const runSample = (lang, code, want) => {
  const f = path.join(tmp, lang === 'py' ? 'sample.py' : 'sample.mjs')
  fs.writeFileSync(f, code)
  const r = spawnSync(lang === 'py' ? 'python' : 'node', [f], { encoding: 'utf8' })
  const got = r.stdout.trim().split(/\r?\n/)
  ok(code && want.length > 0 && r.status === 0 && JSON.stringify(got) === JSON.stringify(want), `the ${lang} sample prints ${JSON.stringify(got)}, its comments say ${JSON.stringify(want)} ${r.stderr ?? ''}`)
}
runSample('py', sample('import math\nfrom datetime', '\n# synodic month:'), sample('# synodic month:', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean))
runSample('js', sample('const SYNODIC = 29.530589\nconst TROPICAL', '\n// later each day:'), sample('// later each day:', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean))

// the numbers the prose states, recomputed: [name, value, the number shown, decimal places]
const D = (deg) => (deg * Math.PI) / 180
const ang = (r, dist) => (2 * Math.atan(r / dist) * 180) / Math.PI
const bab = 29 + 31 / 60 + 50 / 3600 + 8 / 216000 + 20 / 12960000
const claims = [
  ['speed along the orbit, km/s', (2 * Math.PI * G.MOON_A_KM) / (P * 86400), 1.02, 2],
  ["Earth's speed, km/s", (2 * Math.PI * G.AU_KM) / (G.SIDEREAL_YEAR * 86400), 29.8, 1],
  ['the catch-up in days', S - P, 2.2, 1],
  ['degrees a day against the stars', 360 / 27.32, 13.18, 2],
  ['degrees a day of the Sun', 360 / 365.26, 0.99, 2],
  ['the gain a day', 360 / 27.32 - 360 / 365.26, 12.19, 2],
  ['360 / 12.19', 360 / 12.19, 29.53, 2],
  ['the formula with 27.32 and 365.26', 1 / (1 / 27.32 - 1 / 365.26), 29.53, 2],
  ['Sun distance / Moon distance', G.AU_KM / G.MOON_A_KM, 390, -1],
  ['delay, minutes', G.dailyDelayMinutes(), 50, 0],
  ['perigee, km', G.MOON_A_KM * (1 - G.MOON_E), 363300, -2],
  ['apogee, km', G.MOON_A_KM * (1 + G.MOON_E), 405500, -2],
  ['acceleration toward the Sun, mm/s²', ((2 * Math.PI) / (G.SIDEREAL_YEAR * 86400)) ** 2 * G.AU_KM * 1e6, 5.93, 2],
  ['acceleration toward Earth, mm/s²', ((2 * Math.PI) / (P * 86400)) ** 2 * G.MOON_A_KM * 1e6, 2.72, 2],
  ['the Sun pulls', G.sunPullRatio(), 2.2, 1],
  ['synodic months a year', G.SIDEREAL_YEAR / S, 12.4, 1],
  ['first limit', G.convexLimit(), 2.18, 2],
  ['second limit', G.loopLimit(), 29.1, 1],
  ['eclipse season', G.eclipseYear() / 2, 173.3, 1],
  ['eclipse year', G.eclipseYear(), 346.62, 2],
  ['Sun width / Moon width', 696000 / G.MOON_R_KM, 400, -1],
  ['Moon at perigee, degrees', ang(G.MOON_R_KM, G.MOON_A_KM * (1 - G.MOON_E)), 0.55, 2],
  ['Moon at apogee, degrees', ang(G.MOON_R_KM, G.MOON_A_KM * (1 + G.MOON_E)), 0.49, 2],
  ['the Sun, degrees', ang(696000, G.AU_KM), 0.53, 2],
  ['Saros synodic', G.saros().synodic, 6585.32, 2],
  ['Saros draconic', G.saros().draconic, 6585.36, 2],
  ['Saros anomalistic', G.saros().anomalistic, 6585.54, 2],
  ['Saros years', G.saros().synodic / 365.25, 18.03, 2],
  ['Saros extra days', G.saros().synodic - 18 * 365.25, 11, 0],
  ['Saros turn, degrees', ((G.saros().synodic % 1) * 360), 120, -1],
  ['Hijri year', G.hijriYear(), 354.37, 2],
  ['12 × 29.530589', 12 * S, 354.367, 3],
  ['the year of the seasons', G.TROPICAL_YEAR, 365.242, 3],
  ['the drift', G.hijriDrift(), 10.875, 3],
  ['round the seasons', G.seasonCycle(), 33.6, 1],
  ['tabular month', G.TABULAR_30_YEARS / 360, 29.530556, 6],
  ['tabular error, seconds', (S - G.TABULAR_30_YEARS / 360) * 86400, 2.9, 1],
  ['one day in years', 1 / ((S - G.TABULAR_30_YEARS / 360) * 12), 2500, -2],
  ['hours to 6.4 degrees', (6.4 / (360 / S)) * 24, 12.6, 1],
  ['Babylonian month', bab, 29.530594, 6],
  ['Babylonian error, seconds', Math.abs(bab - S) * 86400, 0.4, 1],
  ['recession, km per million years', (G.RECESSION_CM_PER_YEAR * 1e6) / 1e5, 38, 0],
  ['the largest libration', Math.max(...Array.from({ length: 3601 }, (_, i) => G.librationLon(i / 3600))), 6.29, 2],
  ['lit at age 10, %', G.litFraction(10) * 100, 76, 0],
  ['ψ at age 10', (360 * 10) / 29.53, 121.9, 1],
  ['cos 121.9°', Math.cos(D(121.9)), -0.53, 2],
  ['lit at an octant, %', ((1 - Math.cos(D(45))) / 2) * 100, 15, 0],
  ['lit at three octants, %', ((1 - Math.cos(D(135))) / 2) * 100, 85, 0],
  ['degrees a day at 27.32 in widths', 360 / 27.32 / 0.518, 25, 0],
  ['p2', 100 / 9, 11.11, 2],
  ['p6', 365.24 - 12 * 29.53, 10.88, 2],
  ['p6 twelve months', 12 * 29.53, 354.36, 2],
]
for (let k = 0; k < 8; k++) {
  claims.push([`age of phase ${k}`, (k * S) / 8, [0, 3.7, 7.4, 11.1, 14.8, 18.5, 22.1, 25.8][k], 1])
  claims.push([`lit at phase ${k}, %`, G.litFraction((k * S) / 8) * 100, [0, 15, 50, 85, 100, 85, 50, 15][k], 0])
  claims.push([`rises at phase ${k}`, G.moonTimes((k * S) / 8).rise, [6, 9, 12, 15, 18, 21, 0, 3][k], 6])
}
for (const [name, v, want, places] of claims) ok(Math.abs(v - want) <= 0.5 * 10 ** -places + 1e-9, `the article says ${name} is ${want}, it is ${v}`)

for (const w of [
  '$27.32$ days', '$27{,}32$ hari', '$29.53$ days', '$29{,}53$ hari', '$1.02$ km/s', '$1{,}02$ km/s', '$2.2$ more days', '$2{,}2$ hari lagi',
  '\\approx13.18^\\circ$ a day', '\\approx13{,}18^\\circ$ sehari', '\\approx0.99^\\circ$', '\\approx0{,}99^\\circ$', '$12.19^\\circ$ a day', '$12{,}19^\\circ$ sehari',
  '| Sidereal | $27.32166$', '| Sideris | $27{,}32166$', '| Synodic | $29.53059$', '| Sinodis | $29{,}53059$', '| Draconic | $27.21222$', '| Drakonik | $27{,}21222$', '| Anomalistic | $27.55455$', '| Anomalistik | $27{,}55455$',
  '| First quarter | $7.4$ | $50\\%$ | 12:00', '| Kuartal pertama | $7{,}4$ | $50\\%$ | 12:00', '| Full moon | $14.8$ | $100\\%$ | 18:00', '| Purnama | $14{,}8$ | $100\\%$ | 18:00',
  '| Last quarter | $22.1$ | $50\\%$ | 00:00', '| Kuartal akhir | $22{,}1$ | $50\\%$ | 00:00',
  '$24$ hours $50$ minutes', '$24$ jam $50$ menit', 'about $390$ times', 'sekitar $390$ kali',
  'eccentricity $0.0549$, between $363\\,300$ km at perigee and $405\\,500$ km at apogee', 'eksentrisitas $0{,}0549$, antara $363\\,300$ km di perigee dan $405\\,500$ km di apogee',
  'it reaches $6.29^\\circ$', 'mencapai $6{,}29^\\circ$', 'about $7.9^\\circ$', 'sekitar $7{,}9^\\circ$', 'tilted $6.68^\\circ$', 'miring $6{,}68^\\circ$',
  'about $57\\%$ of the surface', 'sekitar $57\\%$ permukaan', 'about $59\\%$', 'sekitar $59\\%$',
  '$5.93$ mm/s²', '$5{,}93$ mm/s²', '$2.72$ mm/s²', '$2{,}72$ mm/s²', 'about $12.4$ times a year', 'sekitar $12{,}4$ kali setahun', 'about $2.2$ times as hard', 'sekitar $2{,}2$ kali lebih kuat',
  '\\approx2.18$', '\\approx2{,}18$', '\\approx29.1$', '\\approx29{,}1$',
  'every $173.3$ days', 'setiap $173{,}3$ hari', '$346.62$ days', '$346{,}62$ hari', '$0.55^\\circ$ wide and covers the Sun\'s $0.53^\\circ$', 'selebar $0{,}55^\\circ$ dan menutupi Matahari yang $0{,}53^\\circ$', 'only $0.49^\\circ$', 'hanya selebar $0{,}49^\\circ$',
  '$223$ synodic months, $6\\,585.32$ days', '$223$ bulan sinodis, yaitu $6\\,585{,}32$ hari', '($6\\,585.36$ days)', '($6\\,585{,}36$ hari)', '($6\\,585.54$ days)', '($6\\,585{,}54$ hari)', 'about $120^\\circ$', 'sekitar $120^\\circ$',
  '$12\\times29.530589=354.367$', '$12\\times29{,}530589=354{,}367$', '$365.242$ days', '$365{,}242$ hari', '$10.875$ days', '$10{,}875$ hari', '\\approx33.6$ years', '\\approx33{,}6$ tahun',
  '$10\\,631$ days for $360$ months', '$10\\,631$ hari untuk $360$ bulan', '$29.530556$ days, about $2.9$ seconds', '$29{,}530556$ hari, sekitar $2{,}9$ detik', 'about $2\\,500$ years', 'sekitar $2\\,500$ tahun',
  'at least $6.4^\\circ$', 'paling sedikit $6{,}4^\\circ$', 'about $12.6$ hours', 'sekitar $12{,}6$ jam',
  '$29;31,50,8,20$ days in base sixty, $29.530594$ days', '$29;31,50,8,20$ hari dalam basis enam puluh, yaitu $29{,}530594$ hari',
  '$3.8$ cm a year, $38$ km in a million years', '$3{,}8$ cm per tahun, $38$ km dalam sejuta tahun',
  'answer: [false, true, false, false, true, true]', 'answer: 100 / 9, tol: 0.01', 'answer: 360 / 27.32, tol: 0.02', 'answer: 76, tol: 1', 'answer: 10.88, tol: 0.02', 'answer: 38, tol: 0.01', 'answer: (223 * 29.530589) / 365.25, tol: 0.01',
]) ok(text.includes(w), `the article states ${w}`)
// the two quizzes: the right option is the one the explanation gives
ok(/id: 'p4',[\s\S]*?options: \[L\('06:00', '06:00'\), L\('12:00', '12:00'\)[\s\S]*?answer: 1,/.test(text), 'p4: noon is option 1')
ok(/id: 'p8',[\s\S]*?options: \[L\('The Moon does not rotate'[^\]]*?L\('It rotates once in each orbit'[\s\S]*?answer: 1,/.test(text), 'p8: one rotation per orbit is option 1')

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `moon check: ${checks} checks, 0 failure(s)` : `moon check: ${bad} failure(s) in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
