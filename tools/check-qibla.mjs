/** Checks src/lib/qibla.ts (the engine of the "Qibla direction" article's widgets) and the numbers of the article against
 *  references that do not use it.
 *
 *   - the qibla azimuth and the distance of every listed place and of thousands of random points, against 3D vectors in Python:
 *     the tangent of the great circle toward the Kaaba, split along the local east and north;
 *   - the numerator and denominator shown in the widget, the "W 25.15° N" words and the nearest compass point;
 *   - the rhumb line: a walk at its constant bearing (Runge–Kutta in Python) must end at the Kaaba after its stated length;
 *     the drawn paths must lie on the great-circle plane and on the straight Mercator line;
 *   - the destination point against a rotation of vectors, and the miss distance of a wrong direction against a walk;
 *   - the sun against Meeus's solar coordinates (Astronomical Algorithms, chapters 12, 25 and 28), written here separately:
 *     the direction of the sun, its declination, the equation of time and the subsolar point;
 *   - the two moments a year the sun is over the Kaaba, 2025 to 2035, against a search with the Meeus sun;
 *   - the times the shadow lies along the qibla, on random days at many places, against a minute-by-minute Meeus scan;
 *   - the qibla on the WGS 84 ellipsoid by Vincenty's method, for the numbers the article gives about it;
 *   - the Python and JavaScript samples of the article run, and their printed lines compared with the comments under them;
 *   - the tables and numbers typed in the article, recomputed, in both languages.
 *
 *  Run: npm run check:qibla   Needs Python 3. Exit 1 on any failure. QIBLA_FAST=1 runs a smaller set, QIBLA_LIB=<dir> reads
 *  the engine from <dir>/src/lib. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.QIBLA_FAST === '1'
const LIB = process.env.QIBLA_LIB ?? ROOT
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qibla-'))
await build({
  entryPoints: ['qibla', 'globe', 'worldOutline'].map((f) => path.join(LIB, `src/lib/${f}.ts`)),
  bundle: true,
  format: 'esm',
  platform: 'node',
  outdir: tmp,
  outExtension: { '.js': '.mjs' },
  logLevel: 'error',
})
const Q = await import(pathToFileURL(path.join(tmp, 'qibla.mjs')).href)
const G = await import(pathToFileURL(path.join(tmp, 'globe.mjs')).href)
const { LAND } = await import(pathToFileURL(path.join(tmp, 'worldOutline.mjs')).href)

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
let seed = 0x51b1a
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const between = (lo, hi) => lo + (hi - lo) * rand()
const K = Q.KAABA
const D = Math.PI / 180
const near = (x, y, d) => Math.abs(x - y) <= 0.5 * 10 ** -d + 1e-12

/* ------------------------------------------------------------------ places and random points */

const pts = Q.PLACES.map((p) => [p.lat, p.lon])
const N = FAST ? 400 : 4000
while (pts.length < Q.PLACES.length + N) {
  const lat = Math.asin(between(-1, 1)) / D
  const lon = between(-180, 180)
  const g = Q.qibla(lat, lon)
  if (Math.abs(lat) > 85 || g.angle < 0.5 || g.angle > 179.5) continue
  pts.push([lat, lon])
}
// awkward but legal ones: the same meridian as the Kaaba, the equator, due east and west, close to the Kaaba and to its antipode
pts.push([0, K.lon], [-50, K.lon], [60, K.lon], [K.lat, K.lon + 90], [K.lat, K.lon - 90], [0, 0], [K.lat + 0.3, K.lon], [K.lat, K.lon + 0.3], [-K.lat + 1, K.lon - 180], [-K.lat, K.lon - 179])

const dirs = pts.map(([lat, lon]) => {
  const g = Q.qibla(lat, lon)
  const r = Q.rhumb(lat, lon, K.lat, K.lon)
  return { lat, lon, az: g.azimuth, dist: g.distance, angle: g.angle, rb: r.bearing, rd: r.distance }
})

for (const [i, [lat, lon]] of pts.entries()) {
  const g = Q.qibla(lat, lon)
  const az = g.azimuth
  if (!ok(az !== null && az >= 0 && az < 360, `qibla(${lat}, ${lon}) gave ${az}`)) continue
  // the shown formula: atan2(numerator, denominator) is the same angle (the denominator was divided by cos φK > 0)
  const viaFormula = (Math.atan2(g.numerator, g.denominator) / D + 360) % 360
  ok(Math.abs(Q.norm180(viaFormula - az)) < 1e-7, `the shown fraction of (${lat}, ${lon}) gives ${viaFormula}, the azimuth is ${az}`)
  ok(Math.abs(Q.norm180(K.lon - lon - g.dLon)) < 1e-9 && g.dLon >= -180 && g.dLon <= 180, `Δλ of (${lat}, ${lon}) is ${g.dLon}`)
  ok(Math.abs(g.colatPlace - (90 - lat)) < 1e-12 && Math.abs(g.colatKaaba - (90 - K.lat)) < 1e-12, 'the colatitudes')
  // words: the cardinal turned by at most 45° toward a neighbor gives the azimuth back
  const c = Q.fromCardinal(az)
  const sign = (c.toward - c.from + 4) % 4 === 1 ? 1 : -1
  ok(c.turn >= 0 && c.turn <= 45 + 1e-9 && Math.abs(Q.norm180(c.from * 90 + sign * c.turn - az)) < 1e-9 && Math.abs((c.toward - c.from + 4) % 4 - 2) === 1, `fromCardinal(${az}) = ${JSON.stringify(c)}`)
  if (i < 300) {
    const names = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']
    const best = names.map((_, k) => Math.abs(Q.norm180(az - 45 * k))).reduce((b, x, k, a) => (x < a[b] ? k : b), 0)
    ok(Q.compassPoint(az).en === names[best], `compassPoint(${az}) = ${Q.compassPoint(az).en}, nearest is ${names[best]}`)
  }
}
ok(Q.qibla(K.lat, K.lon).special === 'kaaba' && Q.qibla(K.lat, K.lon).azimuth === null, 'at the Kaaba there is no direction')
ok(Q.qibla(Q.ANTIPODE.lat, Q.ANTIPODE.lon).special === 'antipode' && Q.qibla(Q.ANTIPODE.lat, Q.ANTIPODE.lon).azimuth === null, 'at the antipode every direction')
ok(Q.qibla(90, 10).special === 'pole' && Q.qibla(-90, 10).special === 'pole', 'at a pole north means nothing')
ok(Math.abs(Q.ANTIPODE.lat + 21.4225) < 1e-12 && Math.abs(Q.ANTIPODE.lon + 140.1738) < 1e-9, `the antipode ${JSON.stringify(Q.ANTIPODE)}`)

// paths for the map, a destination and the miss distance, checked in Python
const paths = Q.PLACES.map((p) => ({ lat: p.lat, lon: p.lon, gc: Q.greatCirclePath(p.lat, p.lon, K.lat, K.lon, 24), rh: Q.rhumbPath(p.lat, p.lon, K.lat, K.lon, 24) }))
const dests = []
const misses = []
for (let i = 0; i < (FAST ? 200 : 1500); i++) {
  const [lat, lon] = pts[i % pts.length]
  const az = between(0, 360)
  const d = between(0, 19000)
  dests.push({ lat, lon, az, d, out: Q.destination(lat, lon, az, d) })
  const g = Q.qibla(lat, lon)
  const err = between(-10, 10)
  misses.push({ lat, lon, az: g.azimuth, d: g.distance, err, m: Q.missDistance(g.distance, err) })
}

/* ------------------------------------------------------------------ the sun */

const t0 = Date.UTC(1990, 0, 1)
const t1 = Date.UTC(2045, 0, 1)
const suns = []
for (let i = 0; i < (FAST ? 400 : 4000); i++) {
  const ms = between(t0, t1)
  const lat = Math.asin(between(-1, 1)) / D
  const lon = between(-180, 180)
  const s = Q.sunPosition(ms)
  const h = Q.sunAt(ms, lat, lon)
  suns.push({ ms, lat, lon, alt: h.alt, az: h.az, dec: s.dec, ra: s.ra, eq: s.eqTime, subLat: s.subLat, subLon: s.subLon })
}
const years = FAST ? [2026, 2027, 2028] : Array.from({ length: 11 }, (_, k) => 2025 + k)
const overs = years.map((y) => ({ year: y, events: Q.sunOverKaaba(y) }))
const SHADOW_PLACES = Q.PLACES.filter((p) => !['New York', 'Los Angeles', 'Anchorage'].includes(p.name.en))
const shadows = []
for (let i = 0; i < (FAST ? 40 : 240); i++) {
  const p = SHADOW_PLACES[i % SHADOW_PLACES.length]
  const y = 2025 + Math.floor(rand() * 8)
  const m = 1 + Math.floor(rand() * 12)
  const d = 1 + Math.floor(rand() * 28)
  shadows.push({ lat: p.lat, lon: p.lon, tz: p.tz, start: Date.UTC(y, m - 1, d) - p.tz * 3600000, times: Q.shadowTimes(p.lat, p.lon, y, m, d, p.tz) })
}
// the article's own days, always
for (const [y, m, d] of [[2027, 1, 15], [2027, 8, 15], [2027, 5, 28], [2027, 7, 16]]) {
  const p = Q.placeByName('Jakarta')
  shadows.push({ lat: p.lat, lon: p.lon, tz: p.tz, start: Date.UTC(y, m - 1, d) - p.tz * 3600000, times: Q.shadowTimes(p.lat, p.lon, y, m, d, p.tz) })
}

/* ------------------------------------------------------------------ the 3D globe: projection, cut lines, cut land */

// views include the poles, the Kaaba, and centers whose far side lies inside Africa (the land must not flood the disc)
const viewList = [[21.4225, 39.8262], [90, 106.8456], [-90, 0], [1.4225, -140.1738], [0, -160], [45, -10], [-30, 140], [60, 100]]
while (viewList.length < Number(process.env.QIBLA_VIEWS ?? (FAST ? 12 : 40))) viewList.push([Math.asin(between(-1, 1)) / D, between(-180, 180)])
const randomPoint = () => [Math.asin(between(-1, 1)) / D, between(-180, 180)]
/** A star-shaped ring around a random center, corners 10° to 60° away, turning clockwise seen from outside. */
const star = () => {
  const [lat, lon] = randomPoint()
  const k = 5 + Math.floor(rand() * 8)
  return Array.from({ length: k }, (_, j) => {
    const p = Q.destination(lat, lon, (360 * (j + between(0, 0.6))) / k, between(10, 60) * D * Q.EARTH_RADIUS)
    return [p.lon, p.lat]
  })
}
const globes = viewList.map(([lat, lon]) => {
  const v = G.view(lat, lon)
  const proj = Array.from({ length: 10 }, () => {
    const [a, b] = randomPoint()
    return { lat: a, lon: b, ...G.project(G.vec(a, b), v) }
  })
  const rings = [...LAND, [...LAND[3]].reverse(), ...Array.from({ length: 4 }, star)]
  const lines = Array.from({ length: 3 }, () => {
    const a = randomPoint()
    const b = randomPoint()
    return { a, b, runs: G.clipLine(G.fullCircle(G.vec(...a), G.vec(...b), 180), v) }
  })
  return { lat, lon, proj, lines, rings: rings.map((r) => ({ ring: r, loops: G.clipRing(G.densify(r, 2), v) })) }
})

// the land outlines are simple shapes: no two edges cross and no corner is a needle (a needle's two edges leave in nearly the
// same direction, so near the limb they may cross after projection and the land would be cut the wrong way)
{
  const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  const crosses = (a, b, c, d) => orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0
  LAND.forEach((r, k) => {
    const n = r.length
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue
        ok(!crosses(r[i], r[(i + 1) % n], r[j], r[(j + 1) % n]), `land ring ${k}: edges at ${r[i]} and ${r[j]} cross`)
      }
      const c = Math.cos(r[i][1] * D)
      const rel = (a) => [(a[0] - r[i][0]) * c, a[1] - r[i][1]]
      const p = rel(r[(i + n - 1) % n])
      const s = rel(r[(i + 1) % n])
      const turn = Math.abs(Q.norm180((Math.atan2(p[1], p[0]) - Math.atan2(s[1], s[0])) / D))
      ok(turn >= 12, `land ring ${k}: the corner ${r[i]} is a needle (${turn.toFixed(1)} degrees)`)
    }
  })
}

/* ------------------------------------------------------------------ the Python reference */

const py = String.raw`
import json, math, sys
from math import sin, cos, tan, asin, acos, atan2, radians as rad, degrees as deg, sqrt, log, pi

R = 6371.0
KLAT, KLON = 21.4225, 39.8262
out = []
def fail(msg):
    if len(out) < 60:
        out.append(msg)

def vec(lat, lon):
    f, l = rad(lat), rad(lon)
    return (cos(f) * cos(l), cos(f) * sin(l), sin(f))
def dot(a, b): return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def norm(a): return sqrt(dot(a, a))
def latlon(v): return deg(atan2(v[2], math.hypot(v[0], v[1]))), deg(atan2(v[1], v[0]))
def wrap(x): return (x + 180.0) % 360.0 - 180.0
def enu(lat, lon):
    f, l = rad(lat), rad(lon)
    east = (-sin(l), cos(l), 0.0)
    north = (-sin(f)*cos(l), -sin(f)*sin(l), cos(f))
    return east, north
def angle(a, b): return atan2(norm(cross(a, b)), dot(a, b))

def qibla_ref(lat, lon, klat=KLAT, klon=KLON):
    A, Kv = vec(lat, lon), vec(klat, klon)
    t = tuple(Kv[i] - dot(Kv, A) * A[i] for i in range(3))
    e, n = enu(lat, lon)
    return deg(atan2(dot(t, e), dot(t, n))) % 360.0, R * angle(A, Kv)

def walk(lat, lon, az, dist):
    """the point reached along a great circle: rotate the position about the axis A x t"""
    A = vec(lat, lon)
    e, n = enu(lat, lon)
    t = tuple(sin(rad(az))*e[i] + cos(rad(az))*n[i] for i in range(3))
    s = dist / R
    return tuple(cos(s)*A[i] + sin(s)*t[i] for i in range(3))

def rhumb_walk(lat, lon, beta, length, steps=4000):
    """walk at the constant bearing beta for length km by Runge-Kutta on (latitude, longitude)"""
    b = rad(beta)
    h = length / steps
    def f(y):
        return (cos(b) / R, sin(b) / (R * cos(y[0])))
    y = (rad(lat), rad(lon))
    for _ in range(steps):
        k1 = f(y)
        k2 = f((y[0] + h/2*k1[0], y[1] + h/2*k1[1]))
        k3 = f((y[0] + h/2*k2[0], y[1] + h/2*k2[1]))
        k4 = f((y[0] + h*k3[0], y[1] + h*k3[1]))
        y = (y[0] + h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]), y[1] + h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]))
    return deg(y[0]), deg(y[1])

# --- Meeus: solar coordinates (ch. 25, lower accuracy with the apparent corrections), sidereal time (ch. 12), equation of time (ch. 28)
def sun(ms):
    jd = ms / 86400000.0 + 2440587.5
    T = (jd + 69.0/86400.0 - 2451545.0) / 36525.0
    L0 = (280.46646 + 36000.76983*T + 0.0003032*T*T) % 360.0
    M = 357.52911 + 35999.05029*T - 0.0001537*T*T
    e = 0.016708634 - 0.000042037*T - 0.0000001267*T*T
    Mr = rad(M)
    C = (1.914602 - 0.004817*T - 0.000014*T*T)*sin(Mr) + (0.019993 - 0.000101*T)*sin(2*Mr) + 0.000289*sin(3*Mr)
    om = rad(125.04 - 1934.136*T)
    lam = rad(L0 + C - 0.00569 - 0.00478*sin(om))
    eps0 = 23.0 + (26.0 + (21.448 - 46.8150*T - 0.00059*T*T + 0.001813*T**3)/60.0)/60.0
    eps = rad(eps0 + 0.00256*cos(om))
    ra = deg(atan2(cos(eps)*sin(lam), cos(lam))) % 360.0
    dec = deg(asin(sin(eps)*sin(lam)))
    Tu = (jd - 2451545.0) / 36525.0
    gmst = (280.46061837 + 360.98564736629*(jd - 2451545.0) + 0.000387933*Tu*Tu - Tu**3/38710000.0) % 360.0
    y = tan(eps/2)**2
    L = rad(L0)
    E = y*sin(2*L) - 2*e*sin(Mr) + 4*e*y*sin(Mr)*cos(2*L) - 0.5*y*y*sin(4*L) - 1.25*e*e*sin(2*Mr)
    return dec, ra, gmst, 4*deg(E)

def sun_dir(ms, lat, lon):
    dec, ra, gmst, _ = sun(ms)
    H, d, f = rad(gmst + lon - ra), rad(dec), rad(lat)
    east = -cos(d)*sin(H)
    north = sin(d)*cos(f) - cos(d)*cos(H)*sin(f)
    up = sin(d)*sin(f) + cos(d)*cos(H)*cos(f)
    return (east, north, up)

def alt_az(v):
    return deg(asin(max(-1, min(1, v[2])))), deg(atan2(v[0], v[1])) % 360.0

def from_kaaba(ms):
    dec, ra, gmst, _ = sun(ms)
    return deg(angle(vec(dec, ra - gmst), vec(KLAT, KLON)))

jobs = json.load(open(sys.argv[1], encoding='utf-8'))

# directions, distances, rhumb lines
for k, d in enumerate(jobs['dirs']):
    az, dist = qibla_ref(d['lat'], d['lon'])
    if abs(wrap(az - d['az'])) > 1e-7: fail('azimuth (%r, %r): engine %r, vectors %r' % (d['lat'], d['lon'], d['az'], az))
    if abs(dist - d['dist']) > 1e-6: fail('distance (%r, %r): engine %r, vectors %r' % (d['lat'], d['lon'], d['dist'], dist))
    if (k < 600 or k % 5 == 0) and abs(d['lat']) < 80:
        la, lo = rhumb_walk(d['lat'], d['lon'], d['rb'], d['rd'])
        miss = R * angle(vec(la, lo), vec(KLAT, KLON))
        if miss > 0.05: fail('rhumb from (%r, %r) at %r for %r km ends %r km from the Kaaba' % (d['lat'], d['lon'], d['rb'], d['rd'], miss))

for p in jobs['paths']:
    A, Kv = vec(p['lat'], p['lon']), vec(KLAT, KLON)
    n = cross(A, Kv); n = tuple(x / norm(n) for x in n)
    total = angle(A, Kv)
    prev = -1
    steps = len(p['gc']) - 1
    for k, q in enumerate(p['gc']):
        v = vec(q['lat'], q['lon'])
        if abs(dot(v, n)) > 1e-9: fail('great-circle path point off the plane: %r' % q)
        a = angle(A, v)
        if a < prev - 1e-12 or a > total + 1e-9: fail('great-circle path not in order: %r' % q)
        # the points are equally spaced along the arc
        if abs(a - total * k / steps) > 1e-9: fail('great-circle path point %d is not at %d/%d of the way: %r' % (k, k, steps, q))
        prev = a
    psi = lambda f: log(tan(pi/4 + rad(f)/2))
    p0, p1 = p['rh'][0], p['rh'][-1]
    for q in p['rh']:
        cr = (q['lon'] - p0['lon']) * (psi(p1['lat']) - psi(p0['lat'])) - (psi(q['lat']) - psi(p0['lat'])) * (p1['lon'] - p0['lon'])
        if abs(cr) > 1e-7: fail('rhumb path point off the Mercator line: %r' % q)
    if abs(wrap(p1['lon'] - KLON)) > 1e-9 or abs(p1['lat'] - KLAT) > 1e-9: fail('rhumb path does not end at the Kaaba: %r' % p1)

for d in jobs['dests']:
    la, lo = latlon(walk(d['lat'], d['lon'], d['az'], d['d']))
    if abs(la - d['out']['lat']) > 1e-8 or abs(wrap(lo - d['out']['lon'])) > 1e-8 * max(1, 1/max(cos(rad(la)), 1e-6)): fail('destination %r: rotation gives %r, %r' % (d, la, lo))

for m in jobs['misses']:
    end = walk(m['lat'], m['lon'], m['az'] + m['err'], m['d'])
    ref = R * angle(end, vec(KLAT, KLON))
    if abs(ref - m['m']) > 1e-6: fail('miss distance %r: a walk gives %r' % (m, ref))

# the sun
for s in jobs['suns']:
    v = sun_dir(s['ms'], s['lat'], s['lon'])
    e = (cos(rad(s['alt']))*sin(rad(s['az'])), cos(rad(s['alt']))*cos(rad(s['az'])), sin(rad(s['alt'])))
    sep = deg(angle(v, e))
    if sep > 0.02: fail('sun direction at %r from (%r, %r): %r deg from Meeus' % (s['ms'], s['lat'], s['lon'], sep))
    dec, ra, gmst, eq = sun(s['ms'])
    if abs(dec - s['dec']) > 0.01: fail('declination at %r: engine %r, Meeus %r' % (s['ms'], s['dec'], dec))
    if abs(eq - s['eq']) > 0.15: fail('equation of time at %r: engine %r, Meeus %r' % (s['ms'], s['eq'], eq))
    sub = deg(angle(vec(dec, ra - gmst), vec(s['subLat'], s['subLon'])))
    if sub > 0.02: fail('subsolar point at %r: %r deg from Meeus' % (s['ms'], sub))
    # the engine must also be the Astronomical Almanac's low-precision formula exactly, as the article quotes it
    # (its own error against Meeus is about 0.01 deg, too close to the tolerances above to catch a mistyped coefficient)
    n = s['ms'] / 86400000.0 + 2440587.5 - 2451545.0
    g = rad(357.528 + 0.9856003 * n)
    lam = rad(280.46 + 0.9856474 * n + 1.915 * sin(g) + 0.02 * sin(2 * g))
    eps = rad(23.439 - 0.0000004 * n)
    adec = deg(asin(sin(eps) * sin(lam)))
    ara = deg(atan2(cos(eps) * sin(lam), cos(lam)))
    if abs(adec - s['dec']) > 1e-9 or abs(wrap(ara - s['ra'])) > 1e-9: fail('almanac formula at %r: engine (%r, %r), formula (%r, %r)' % (s['ms'], s['dec'], s['ra'], adec, ara))

import datetime
def utc(y, mo, d, h=0): return (datetime.datetime(y, mo, d, h, tzinfo=datetime.timezone.utc).timestamp()) * 1000.0
for o in jobs['overs']:
    y = o['year']
    daily = []
    day = utc(y, 5, 1)
    while day < utc(y, 9, 1):
        a, b = day + 7.5*3600e3, day + 11*3600e3
        r = (sqrt(5) - 1) / 2
        for _ in range(70):
            x1, x2 = b - r*(b - a), a + r*(b - a)
            if from_kaaba(x1) < from_kaaba(x2): b = x2
            else: a = x1
        t = (a + b) / 2
        daily.append((from_kaaba(t), t))
        day += 86400e3
    sol = utc(y, 6, 21)
    ref = [min(x for x in daily if x[1] < sol), min(x for x in daily if x[1] >= sol)]
    for (ang, t), ev in zip(ref, o['events']):
        if abs(t - ev['ms']) > 60e3 or abs(ang - ev['angle']) > 0.02: fail('sun over the Kaaba %d: engine %r, Meeus %r at %r' % (y, ev, ang, t))

def crossings(lat, lon, start, target):
    f = lambda t: wrap(alt_az(sun_dir(t, lat, lon))[1] - target)
    res, near = [], 999.0
    t0, f0 = start, f(start)
    for i in range(1, 1441):
        t1 = start + i * 60e3
        f1 = f(t1)
        near = min(near, abs(f1))
        if (f0 == 0 or f0 * f1 < 0) and abs(f0 - f1) < 90:
            a, b, fa = t0, t1, f0
            for _ in range(40):
                mid = (a + b) / 2
                fm = f(mid)
                if fa * fm <= 0: b = mid
                else: a, fa = mid, fm
            t = (a + b) / 2
            res.append((t, alt_az(sun_dir(t, lat, lon))[0]))
        t0, f0 = t1, f1
    return res, near

for s in jobs['shadows']:
    q, _ = qibla_ref(s['lat'], s['lon'])
    ref, ambiguous = [], False
    for kind, target in (('face', q), ('shadow', (q + 180) % 360)):
        cs, near = crossings(s['lat'], s['lon'], s['start'], target)
        if not cs and near < 0.05: ambiguous = True
        for t, alt in cs:
            if abs(alt) < 0.3: ambiguous = True
            if alt > 0: ref.append((t, kind))
    if ambiguous: continue
    ref.sort()
    got = [(x['ms'], x['kind']) for x in s['times']]
    if len(ref) != len(got) or any(abs(a[0] - b[0]) > 60e3 or a[1] != b[1] for a, b in zip(ref, got)):
        fail('shadow times at (%r, %r) from %r: engine %r, Meeus %r' % (s['lat'], s['lon'], s['start'], got, ref))
    for x in s['times']:
        if x['alt'] > 85: continue
        target = q if x['kind'] == 'face' else (q + 180) % 360
        # how far the Meeus sun is from the vertical plane of the qibla line (an azimuth gap shrinks by cos(altitude) on the sky)
        h, a = alt_az(sun_dir(x['ms'], s['lat'], s['lon']))
        if abs(wrap(a - target)) * cos(rad(h)) > 0.02: fail('at the engine time %r the Meeus sun is %r deg off the line' % (x, abs(wrap(a - target)) * cos(rad(h))))

# the ellipsoid, by Vincenty's inverse method (WGS 84)
def vincenty(lat1, lon1, lat2, lon2):
    a, f = 6378137.0, 1 / 298.257223563
    b = (1 - f) * a
    L = rad(lon2 - lon1)
    U1, U2 = math.atan((1 - f) * tan(rad(lat1))), math.atan((1 - f) * tan(rad(lat2)))
    sU1, cU1, sU2, cU2 = sin(U1), cos(U1), sin(U2), cos(U2)
    lam = L
    for _ in range(500):
        sl, cl = sin(lam), cos(lam)
        ss = math.hypot(cU2*sl, cU1*sU2 - sU1*cU2*cl)
        cs = sU1*sU2 + cU1*cU2*cl
        sg = atan2(ss, cs)
        sa = cU1*cU2*sl/ss
        c2a = 1 - sa*sa
        c2m = cs - 2*sU1*sU2/c2a
        C = f/16*c2a*(4 + f*(4 - 3*c2a))
        prev = lam
        lam = L + (1 - C)*f*sa*(sg + C*ss*(c2m + C*cs*(-1 + 2*c2m*c2m)))
        if abs(lam - prev) < 1e-14: break
    return deg(atan2(cU2*sin(lam), cU1*sU2 - sU1*cU2*cos(lam))) % 360.0

# the 3D globe
import numpy as np
GRID = 72
def winding_inside(Qs, V):
    """for each sphere point q, True when the ring of corners V goes once round it: the corners' directions seen from q,
    measured in the tangent plane at q, turn by a full circle (a great-circle edge never turns them by more than half)"""
    ref = np.where(np.abs(Qs[:, 2:3]) < 0.9, np.array([[0.0, 0.0, 1.0]]), np.array([[1.0, 0.0, 0.0]]))
    u1 = np.cross(Qs, ref); u1 /= np.linalg.norm(u1, axis=1, keepdims=True)
    u2 = np.cross(Qs, u1)
    ang = np.arctan2(V @ u2.T, V @ u1.T)
    d = np.diff(np.vstack([ang, ang[:1]]), axis=0)
    d = (d + np.pi) % (2 * np.pi) - np.pi
    return np.abs(d.sum(axis=0)) > np.pi

for g in jobs['globes']:
    lat0, lon0 = g['lat'], g['lon']
    l, f = rad(lon0), rad(lat0)
    for p in g['proj']:
        v = vec(p['lat'], p['lon'])
        # turn about the axis by -lon0, then about the new y axis by lat0: the view point lands on (1, 0, 0)
        x1, y1, z1 = cos(l)*v[0] + sin(l)*v[1], -sin(l)*v[0] + cos(l)*v[1], v[2]
        x2, z2 = cos(f)*x1 + sin(f)*z1, -sin(f)*x1 + cos(f)*z1
        if abs(x2 - p['depth']) > 1e-12 or abs(y1 - p['x']) > 1e-12 or abs(z2 - p['y']) > 1e-12:
            fail('globe projection from (%r, %r) of %r: rotation gives (%r, %r, %r)' % (lat0, lon0, p, y1, z2, x2))
    e = np.array(vec(lat0, lon0)); east, north = (np.array(a) for a in enu(lat0, lon0))
    def on_sphere(x, y):
        z = sqrt(max(0.0, 1 - x*x - y*y))
        return tuple(x*east + y*north + z*e)
    for ln in g['lines']:
        nrm = cross(vec(*ln['a']), vec(*ln['b'])); nn = norm(nrm)
        for run in ln['runs']:
            for x, y in run:
                if x*x + y*y > 1 + 1e-9 or abs(dot(on_sphere(x, y), nrm)) / nn > 1e-7:
                    fail('globe line from (%r, %r): point (%r, %r) is off the near half of its great circle' % (lat0, lon0, x, y))
                    break
    xs = (np.arange(GRID) + 0.5) / GRID * 2 - 1
    X, Y = np.meshgrid(xs, xs)
    inside_disc = X**2 + Y**2 < 1
    X, Y = X[inside_disc], Y[inside_disc]
    Qs = X[:, None]*east + Y[:, None]*north + np.sqrt(1 - X**2 - Y**2)[:, None]*e
    cell = (2.0 / GRID) ** 2
    for r in g['rings']:
        V = np.array([vec(lat, lon) for lon, lat in r['ring']])
        m = V.sum(axis=0); m /= np.linalg.norm(m)
        # every shape is smaller than a hemisphere and lies within 90 degrees of its corners' mean, so of a point and its
        # opposite that the ring goes round, the inside one is on the mean's side
        grid_area = (winding_inside(Qs, V) & (Qs @ m > 0)).sum() * cell
        area, per = 0.0, 0.0
        for loop in r['loops']:
            for k in range(len(loop)):
                (x0, y0), (x1, y1) = loop[k], loop[(k + 1) % len(loop)]
                area += (x0*y1 - x1*y0) / 2
                per += math.hypot(x1 - x0, y1 - y0)
                if x0*x0 + y0*y0 > 1 + 1e-9: fail('globe land from (%r, %r): a corner off the disc' % (lat0, lon0))
        if abs(area - grid_area) > 0.004 + per * (2.0 / GRID) * 0.6:
            fail('globe land from (%r, %r), ring starting %r: drawn area %r, counted %r' % (lat0, lon0, r['ring'][0], area, grid_area))

out_extra = {'ellipsoid_jakarta': vincenty(-6.2088, 106.8456, KLAT, KLON), 'sphere_jakarta': qibla_ref(-6.2088, 106.8456)[0]}
json.dump({'fails': out, 'extra': out_extra}, open(sys.argv[2], 'w', encoding='utf-8'))
`

const jin = path.join(tmp, 'jobs.json')
const jout = path.join(tmp, 'out.json')
const pyf = path.join(tmp, 'ref.py')
fs.writeFileSync(jin, JSON.stringify({ dirs, paths, dests, misses, suns, overs, shadows, globes }))
fs.writeFileSync(pyf, py)
const run = spawnSync('python', [pyf, jin, jout], { encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 })
if (!ok(run.status === 0, `Python did not run: ${(run.stderr || '').slice(-1500)}`)) {
  console.log(`qibla check: ${bad} failure(s) in ${checks} checks`)
  process.exit(1)
}
const res = JSON.parse(fs.readFileSync(jout, 'utf8'))
for (const m of res.fails) ok(false, m)
checks += dirs.length + paths.length + dests.length + misses.length + suns.length + overs.length + shadows.length + globes.reduce((n, g) => n + g.proj.length + g.lines.length + g.rings.length, 0)

/* ------------------------------------------------------------------ the article: samples run, numbers stated */

const textFile = path.join(ROOT, 'src/content/articles/qibla-direction.ts')
const text = fs.existsSync(textFile) ? fs.readFileSync(textFile, 'utf8').replace(/\r\n/g, '\n') : ''
const sample = (start, end) => {
  const i = text.indexOf(start)
  const j = text.indexOf(end, i)
  return i < 0 || j < 0 ? '' : text.slice(i, j)
}
const runSample = (lang, code, want) => {
  const f = path.join(tmp, lang === 'python' ? 'sample.py' : 'sample.mjs')
  fs.writeFileSync(f, code)
  const r = spawnSync(lang === 'python' ? 'python' : 'node', [f], { encoding: 'utf8' })
  const got = r.stdout.trim().split(/\r?\n/)
  ok(code && r.status === 0 && JSON.stringify(got) === JSON.stringify(want), `the ${lang} sample prints ${JSON.stringify(got)}, its comments say ${JSON.stringify(want)}`)
}
runSample('python', sample('import math\n\nKAABA', '\n# Jakarta ('), sample('# Jakarta (', '`,').split('\n').map((l) => l.replace(/^# /, '').trim()).filter(Boolean))
runSample('javascript', sample('// the shortest way (great circle)', '\n// New York 58'), sample('// New York 58', '`,').split('\n').map((l) => l.replace(/^\/\/ /, '').trim()).filter(Boolean))

/** Both spellings of a number written in the text: 295.15 and 295{,}15 inside math, 295,15 outside. */
const has = (en, id = en.replace(/(\d)\.(\d)/g, '$1{,}$2')) => ok(text.includes(en) && text.includes(id), `the article should contain "${en}" and "${id}"`)
const fmt = (x, d) => x.toFixed(d)

// the Indonesia table, recomputed row by row in both languages
for (const name of ['Banda Aceh', 'Medan', 'Jakarta', 'Surabaya', 'Pontianak', 'Makassar', 'Ambon', 'Jayapura', 'Merauke']) {
  const p = Q.placeByName(name)
  const g = Q.qibla(p.lat, p.lon)
  const turn = Q.fromCardinal(g.azimuth)
  ok(turn.from === 3 && turn.toward === 0, `${name}: the qibla is west turned toward north`)
  has(`| ${name} | $${fmt(g.azimuth, 2)}^\\circ$ | $${fmt(turn.turn, 2)}^\\circ$ | $${Math.round(g.distance)}$ km |`)
}
const indo = Q.PLACES.filter((p) => p.zone).map((p) => Q.qibla(p.lat, p.lon).azimuth)
ok(Math.min(...indo) >= 290 && Math.max(...indo) <= 295.2, `Indonesian qibla from ${Math.min(...indo)} to ${Math.max(...indo)}: "about 290° to 295°"`)
const lons = Q.PLACES.filter((p) => p.zone).map((p) => p.lon)
ok(Math.max(...lons) - Math.min(...lons) > 45, 'Indonesia spans more than 45° of longitude')

// the map table: great circle and straight line
const rowNums = (name) =>
  text
    .split('\n')
    .filter((l) => l.startsWith(`| ${name} |`) && l.split('|').length === 5)
    .map((l) => [...l.matchAll(/\$(\d+)(?:\.|\{,\})(\d+)\^\\circ\$/g)].map((m) => Number(`${m[1]}.${m[2]}`)))
for (const name of ['Jakarta', 'Tokyo', 'New York', 'Los Angeles', 'Anchorage']) {
  const p = Q.placeByName(name)
  const g = Q.qibla(p.lat, p.lon)
  const r = Q.rhumb(p.lat, p.lon, K.lat, K.lon)
  const rows = rowNums(name)
  ok(rows.length === 2 && rows.every((n) => n.length === 2 && near(n[0], g.azimuth, 2) && near(n[1], r.bearing, 2)), `map row ${name}: ${JSON.stringify(rows)} against ${g.azimuth}, ${r.bearing}`)
}
{
  const p = Q.placeByName('Jakarta')
  ok(near(Q.qibla(p.lat, p.lon).azimuth - Q.rhumb(p.lat, p.lon, K.lat, K.lon).bearing, 2.4, 1), 'Jakarta: the map line is 2.4° off')
  has('$2.4^\\circ$')
  const ny = Q.placeByName('New York')
  ok(near(Q.qibla(ny.lat, ny.lon).azimuth, 58.48, 2) && Math.round(Q.rhumb(ny.lat, ny.lon, K.lat, K.lon).bearing) === 101, 'New York: 58 and 101 in the summary')
}

// the worked example of Jakarta
{
  const p = Q.placeByName('Jakarta')
  const g = Q.qibla(p.lat, p.lon)
  const dl = g.dLon * D
  const ct = Math.cos(p.lat * D) * Math.tan(K.lat * D)
  const sc = Math.sin(p.lat * D) * Math.cos(dl)
  ok(near(g.dLon, -67.0194, 4) && near(Math.sin(dl), -0.9206, 4) && near(ct, 0.39005, 5) && near(sc, -0.04222, 5) && near(g.denominator, 0.4323, 4), 'Jakarta: the parts of the fraction')
  ok(near(Math.abs(g.numerator / g.denominator), 2.13, 3) && near(Math.atan(Math.abs(g.numerator / g.denominator)) / D, 64.85, 2) && near(360 - 64.85, g.azimuth, 2), 'Jakarta: tan Q ≈ -2.130, q = 64.85, Q = 295.15')
  ok(near(g.angle, 71.23, 2) && Math.round(g.distance) === 7920, 'Jakarta: 71.23° and 7920 km')
  for (const s of ['-67.0194^\\circ', '-0.9206', '0.39005', '-0.04222', '\\approx0.4323', '\\approx-2.130', '\\arctan2.130\\approx64.85^\\circ', '360^\\circ-64.85^\\circ=295.15^\\circ', '$c=71.23^\\circ$', '$7920$ km', '=68.5775^\\circ$']) has(s)
  // on the ground and the errors
  const gr = Q.groundOffset(g.azimuth, 10, 1)
  ok(near(gr.offset, 4.7, 2) && near(gr.turn, 25.15, 2) && near(gr.slip * 100, 17.5, 1), `Jakarta ground: ${JSON.stringify(gr)}`)
  has('$4.70$ m')
  has('$10\\tan25.15^\\circ=4.70$')
  has('$17.5$ cm')
  ok(Math.round(Q.missDistance(g.distance, 1)) === 105 && near(Q.missDistance(g.distance, 0.1), 10.5, 1), 'Jakarta: 1° misses by 105 km, 0.1° by 10.5 km')
  has('$105$ km')
  has('$10.5$ km')
  // the closest approach of the great circle that starts due west: sin(cross track) = sin(distance) sin(error)
  const passes = 6371 * Math.asin(Math.sin(g.distance / 6371) * Math.sin((g.azimuth - 270) * D))
  ok(Math.abs(passes - 2640) < 5, `Jakarta: due west passes about 2640 km away, got ${passes}`)
  has('$2640$ km')
  const north = Q.qibla(p.lat + 1 / 111.195, p.lon).azimuth - g.azimuth
  const east = Q.qibla(p.lat, p.lon + 1 / (111.195 * Math.cos(p.lat * D))).azimuth - g.azimuth
  ok(Math.max(Math.abs(north), Math.abs(east)) < 0.0035 && Math.max(Math.abs(north), Math.abs(east)) > 0.0025, `1 km moves the qibla by ${north}, ${east}`)
  has('$0.003^\\circ$')
  ok(near(res.extra.sphere_jakarta, 295.15, 2) && near(res.extra.ellipsoid_jakarta, 295.02, 2) && near(res.extra.sphere_jakarta - res.extra.ellipsoid_jakarta, 0.13, 2), `the ellipsoid: ${JSON.stringify(res.extra)}`)
  ok(Math.round(10 * Math.tan((res.extra.sphere_jakarta - res.extra.ellipsoid_jakarta) * D) * 100) === 2, 'the ellipsoid moves a 10 m line by about 2 cm')
  has('$295.02^\\circ$')
  has('$0.13^\\circ$')
  has('$294.15^\\circ$')
  ok(near(g.azimuth - 1, 294.15, 2), 'the compass example: 295.15 − 1 = 294.15')
  // the faq: one degree from anywhere in Indonesia is about 100 km, a 10 m line moves under 20 cm
  const one = Q.PLACES.filter((x) => x.zone).map((x) => Q.missDistance(Q.qibla(x.lat, x.lon).distance, 1))
  ok(Math.min(...one) > 85 && Math.max(...one) < 115, `one degree from Indonesia misses by ${Math.min(...one)} to ${Math.max(...one)} km`)
}

// special places
{
  const kmLat = 2.5 / 111.195
  const kmLon = 2.5 / (111.195 * Math.cos(Q.ANTIPODE.lat * D))
  const n = Q.qibla(Q.ANTIPODE.lat + kmLat, Q.ANTIPODE.lon).azimuth
  const e = Q.qibla(Q.ANTIPODE.lat, Q.ANTIPODE.lon + kmLon).azimuth
  const s = Q.qibla(Q.ANTIPODE.lat - kmLat, Q.ANTIPODE.lon).azimuth
  ok(Math.abs(Q.norm180(n)) < 1 && Math.abs(e - 90) < 1 && Math.abs(s - 180) < 1, `near the antipode: ${n}, ${e}, ${s}`)
  has('$21.4225^\\circ$ S and $140.1738^\\circ$ W', '$21{,}4225^\\circ$ LS dan $140{,}1738^\\circ$ BB')
  const md = Q.placeByName('Medina')
  const mq = Q.qibla(md.lat, md.lon)
  ok(Math.round(mq.distance) === 339 && near(mq.azimuth, 176.24, 2), 'Medina 339 km, 176.24°')
  has('$176.24^\\circ$')
  has('$339$ km')
  const an = Q.placeByName('Anchorage')
  ok(near(Q.qibla(an.lat, an.lon).azimuth, 350.88, 2), 'Anchorage 350.88°')
  has('$350.88^\\circ$')
}

// the sun over the Kaaba
{
  const clock = (ms, tz) => {
    const d = new Date(ms + tz * 3600000 + 30000)
    return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
  }
  const day = (ms, tz) => {
    const d = new Date(ms + tz * 3600000)
    return [d.getUTCMonth() + 1, d.getUTCDate()]
  }
  for (const y of years) {
    const [a, b] = Q.sunOverKaaba(y)
    const [m1, d1] = day(a.ms, 3)
    const [m2, d2] = day(b.ms, 3)
    ok(m1 === 5 && (d1 === 27 || d1 === 28) && m2 === 7 && (d2 === 15 || d2 === 16), `${y}: the sun is over the Kaaba on ${m1}/${d1} and ${m2}/${d2}`)
    ok(clock(a.ms, 3) === '12:18' && clock(b.ms, 3) === '12:27', `${y}: at ${clock(a.ms, 3)} and ${clock(b.ms, 3)} Mecca time`)
    ok(a.angle < 0.1 && b.angle < 0.1, `${y}: within ${a.angle} and ${b.angle} of the zenith`)
  }
  const [a, b] = Q.sunOverKaaba(2027)
  ok(JSON.stringify(day(a.ms, 0)) === '[5,28]' && JSON.stringify(day(b.ms, 0)) === '[7,16]', '2027: May 28 and July 16')
  ok([clock(a.ms, 0), clock(a.ms, 3), clock(a.ms, 7), clock(a.ms, 8), clock(a.ms, 9)].join() === '09:18,12:18,16:18,17:18,18:18', `2027 May: ${clock(a.ms, 0)}`)
  ok([clock(b.ms, 0), clock(b.ms, 3), clock(b.ms, 7), clock(b.ms, 8)].join() === '09:27,12:27,16:27,17:27', `2027 July: ${clock(b.ms, 0)}`)
  ok(near(a.angle, 0.03, 2) && near(b.angle, 0.06, 2), `2027 angles ${a.angle}, ${b.angle}`)
  ok(Math.round((b.ms - a.ms - 49 * 86400000) / 60000) === 9, 'nine minutes apart on the clock')
  const j = Q.placeByName('Jakarta')
  const sa = Q.sunAt(a.ms, j.lat, j.lon)
  const sb = Q.sunAt(b.ms, j.lat, j.lon)
  ok(near(sa.alt, 18.8, 1) && near(sb.alt, 18.8, 1) && near(sa.az, 295.18, 2) && near(sb.az, 295.09, 2), `Jakarta at the moments: ${JSON.stringify([sa, sb])}`)
  const jy = Q.placeByName('Jayapura')
  const am = Q.placeByName('Ambon')
  ok(Math.round(Q.sunAt(a.ms, jy.lat, jy.lon).alt) === -11 && near(Q.sunAt(a.ms, am.lat, am.lon).alt, 0.2, 1), 'Jayapura 11° below, Ambon 0.2° above')
  for (const s of ['09:18 UTC', '12:18', '16:18 WIB', '17:18 WITA', '09:27 UTC', '12:27', '16:27 WIB', '17:27 WITA', '18:18 WIT']) ok(text.split(s).length >= 3, `the article should contain "${s}" in both languages`)
  for (const s of ['$0.03^\\circ$', '$0.06^\\circ$', '$18.8^\\circ$', '$295.18^\\circ$', '$295.09^\\circ$', '$11^\\circ$', '$0.2^\\circ$']) has(s)
  // a declination of 21.4225° is crossed twice, around the 23.44° of the solstice
  const decAt = (m, d) => Q.sunPosition(Date.UTC(2027, m - 1, d, 9)).dec
  ok(decAt(6, 21) > 23.4 && decAt(6, 21) < 23.45 && decAt(5, 20) < 21.4225 && decAt(7, 25) < 21.4225, 'the declination climbs past 21.4° and back')
  has('$23.44^\\circ$')
  // the daily examples
  const jan = Q.shadowTimes(j.lat, j.lon, 2027, 1, 15, 7)
  const aug = Q.shadowTimes(j.lat, j.lon, 2027, 8, 15, 7)
  ok(jan.length === 1 && jan[0].kind === 'shadow' && clock(jan[0].ms, 7) === '09:21' && near(jan[0].alt, 48.4, 1) && near(Q.sunAt(jan[0].ms, j.lat, j.lon).az, 115.15, 2), `January 15: ${JSON.stringify(jan)}`)
  ok(aug.length === 1 && aug[0].kind === 'face' && clock(aug[0].ms, 7) === '14:54' && near(aug[0].alt, 41.7, 1), `August 15: ${JSON.stringify(aug)}`)
  for (const s of ['09:21 WIB', '14:54 WIB']) ok(text.split(s).length >= 3, `"${s}" in both languages`)
  for (const s of ['$115.15^\\circ$', '$48.4^\\circ$', '$41.7^\\circ$']) has(s)
}

// the practice answers and hints
{
  const sby = Q.placeByName('Surabaya')
  ok(near(Q.qibla(sby.lat, sby.lon).dLon, -72.9259, 4), 'p2: Δλ of Surabaya')
  ok(near(360 - Math.atan(0.9 / 0.4) / D, 293.9625, 4) && near(Math.atan(0.9 / 0.4) / D, 66.04, 2), 'p3: 293.96')
  ok(near(8 * Math.tan(24 * D), 3.5618, 4), 'p5: 8 tan 24°')
  ok(near(Q.missDistance(8000, 2), 211.44, 2) && near(8000 / 6371, 1.2557, 4) && near(Math.sin(8000 / 6371), 0.9508, 4) && near(0.9508 * Math.sin(D), 0.01659, 5), 'p8: 211 km and its hints')
  for (const s of ['answer: -72.9259', 'answer: 293.9625', 'answer: 3.5618', 'answer: 211.44', '=-72.9259^\\circ$', '=293.96^\\circ$', '\\approx3.56$ m', '1.2557', '0.9508', '0.01659']) ok(text.includes(s) || text.includes(s.replace(/(\d)\.(\d)/g, '$1{,}$2')), `"${s}" in the article`)
}

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`qibla check: ${checks} checks, ${bad} failure(s)`)
process.exit(bad ? 1 : 0)
