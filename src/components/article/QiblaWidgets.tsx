import { useId, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import {
  KAABA,
  PLACES,
  compassPoint,
  destination,
  fromCardinal,
  greatCirclePath,
  groundOffset,
  missDistance,
  norm180,
  qibla,
  rhumb,
  rhumbPath,
  shadowTimes,
  sunAt,
  sunOverKaaba,
  type Place,
} from '../../lib/qibla'
import { arc, clipLine, clipRing, densify, fullCircle, project, toLatLon, vec, view, type Pt, type Vec3 } from '../../lib/globe'
import { LAND } from '../../lib/worldOutline'
import { Frame, L, Tex, useSep } from './widgetKit'

/** A number with `digits` decimals and the reader's decimal mark (trailing zeros kept, so columns line up). */
function fx(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  const s = (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  return (sep === ',' ? s.replace('.', ',') : s).replace(/^-/, '−')
}
/** The same for TeX, with an ASCII minus (the renderer draws it as a minus sign). */
const tx = (x: number, sep: string, digits = 2): string => fx(x, sep, digits).replace('−', '-')
/** A whole number with thousands separators in the reader's style (1,234 or 1.234). */
const whole = (x: number, sep: string): string => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep === ',' ? '.' : ',')

const CARD = { en: ['N', 'E', 'S', 'W'], id: ['U', 'T', 'S', 'B'] }
const CARD_WORD = {
  en: ['north', 'east', 'south', 'west'],
  id: ['utara', 'timur', 'selatan', 'barat'],
}
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
}

/** A point at azimuth `az` (clockwise from north) and distance r from (cx, cy), in screen coordinates (y down). */
const polar = (cx: number, cy: number, r: number, az: number): [number, number] => [cx + r * Math.sin((az * Math.PI) / 180), cy - r * Math.cos((az * Math.PI) / 180)]

/** Clock time hh:mm at UTC offset tz, rounded to the minute, and the calendar date there. */
function clock(ms: number, tz: number, lang: 'en' | 'id'): { time: string; date: string } {
  const d = new Date(ms + tz * 3600000 + 30000)
  const p = (n: number) => String(n).padStart(2, '0')
  const time = `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`
  const date = lang === 'id' ? `${d.getUTCDate()} ${MONTHS.id[d.getUTCMonth()]} ${d.getUTCFullYear()}` : `${MONTHS.en[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
  return { time, date }
}
const zoneOf = (p: Place) => p.zone ?? (p.tz === 0 ? 'UTC' : `UTC${p.tz > 0 ? '+' : '−'}${Math.abs(p.tz)}`)

function PlaceSelect({ value, onChange, places = PLACES, extra }: { value: number; onChange: (i: number) => void; places?: Place[]; extra?: string }) {
  const { tc, lang } = useI18n()
  return (
    <label className="lbl">
      {tc(L('place', 'tempat'))}{' '}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={tc(L('place', 'tempat'))}>
        {places.map((p, i) => (
          <option key={p.name.en} value={i}>
            {p.name[lang === 'id' ? 'id' : 'en']}
          </option>
        ))}
        {extra && <option value={-1}>{extra}</option>}
      </select>
    </label>
  )
}

/** A compass card: ticks, the four letters, the qibla arrow and the turn from the nearest cardinal direction. */
function CompassCard({ az, label, extra }: { az: number | null; label: string; extra?: { az: number; color: string; dash?: boolean }[] }) {
  const { lang } = useI18n()
  const sep = useSep()
  const W = 240
  const cx = 120
  const cy = 120
  const R = 92
  const c = az === null ? null : fromCardinal(az)
  const tip = az === null ? null : polar(cx, cy, R - 6, az)
  const arc = (a0: number, a1: number, r: number) => {
    const [x0, y0] = polar(cx, cy, r, a0)
    const [x1, y1] = polar(cx, cy, r, a1)
    const sweep = norm180(a1 - a0) > 0 ? 1 : 0
    return `M${x0},${y0} A${r},${r} 0 0 ${sweep} ${x1},${y1}`
  }
  return (
    <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 260, display: 'block', margin: '6px auto' }}>
      <circle cx={cx} cy={cy} r={R} fill="var(--brand)" fillOpacity={0.08} stroke="var(--text)" strokeWidth={1.4} />
      {Array.from({ length: 24 }, (_, i) => {
        const a = i * 15
        const [x0, y0] = polar(cx, cy, R, a)
        const [x1, y1] = polar(cx, cy, R - (a % 90 === 0 ? 10 : a % 45 === 0 ? 7 : 4), a)
        return <line key={a} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--text)" strokeWidth={a % 90 === 0 ? 1.6 : 1} />
      })}
      {CARD[lang === 'id' ? 'id' : 'en'].map((t, i) => {
        const [x, y] = polar(cx, cy, R + 13, i * 90)
        return (
          <text key={t + i} x={x} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--text)">
            {t}
          </text>
        )
      })}
      {c && c.turn > 0.05 && (
        <>
          <line x1={cx} y1={cy} x2={polar(cx, cy, R - 10, c.from * 90)[0]} y2={polar(cx, cy, R - 10, c.from * 90)[1]} stroke="var(--fig-muted)" strokeWidth={1.4} strokeDasharray="4 3" />
          <path d={arc(c.from * 90, az as number, 38)} fill="none" stroke="var(--fig-c)" strokeWidth={2} />
          {(() => {
            const mid = c.from * 90 + norm180((az as number) - c.from * 90) / 2
            const [x, y] = polar(cx, cy, 54, mid)
            return (
              <text x={x} y={y + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--fig-c)">
                {fx(c.turn, sep, 1)}°
              </text>
            )
          })()}
        </>
      )}
      {extra?.map((e, i) => {
        const [x, y] = polar(cx, cy, R - 6, e.az)
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={e.color} strokeWidth={2.2} strokeDasharray={e.dash ? '6 4' : undefined} />
      })}
      {tip && (
        <>
          <line x1={cx} y1={cy} x2={tip[0]} y2={tip[1]} stroke="var(--fig-a)" strokeWidth={3.5} strokeLinecap="round" />
          {(() => {
            const [l1, l2] = [polar(tip[0], tip[1], 11, (az as number) + 155), polar(tip[0], tip[1], 11, (az as number) - 155)]
            return <path d={`M${tip[0]},${tip[1]} L${l1[0]},${l1[1]} L${l2[0]},${l2[1]} Z`} fill="var(--fig-a)" />
          })()}
        </>
      )}
      <circle cx={cx} cy={cy} r={4} fill="var(--text)" />
    </svg>
  )
}

/* ------------------------------------------------------------------------ 1. find the qibla */

export function QiblaFind() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [i, setI] = useState(3)
  const [lat, setLat] = useState(-7.2575)
  const [lon, setLon] = useState(112.7521)
  const [geo, setGeo] = useState('')
  const custom = i < 0
  const P = custom ? { lat, lon } : PLACES[i]
  const q = qibla(P.lat, P.lon)
  const name = custom ? tc(L('your point', 'titik pilihanmu')) : PLACES[i].name[lang === 'id' ? 'id' : 'en']
  const locate = () => {
    if (!navigator.geolocation) {
      setGeo(tc(L('This browser cannot give a location.', 'Browser ini tidak dapat memberi lokasi.')))
      return
    }
    setGeo(tc(L('Asking the browser…', 'Meminta ke browser…')))
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(4)))
        setLon(Number(pos.coords.longitude.toFixed(4)))
        setI(-1)
        setGeo(tc(L('Location used only on this page; it is not sent anywhere.', 'Lokasi hanya dipakai di halaman ini; tidak dikirim ke mana pun.')))
      },
      () => setGeo(tc(L('No location: permission was refused or the position is unknown.', 'Tidak ada lokasi: izin ditolak atau posisi tidak diketahui.'))),
    )
  }
  const az = q.azimuth
  const c = az === null ? null : fromCardinal(az)
  const base = Math.atan(Math.abs(q.numerator / q.denominator)) * (180 / Math.PI)
  // the quadrant rule: which way the numerator (east or west) and the denominator (north or south) point
  const quad =
    q.denominator === 0
      ? `Q=${q.numerator > 0 ? 90 : 270}^\\circ`
      : q.numerator >= 0 && q.denominator > 0
        ? `Q=\\arctan${tx(Math.abs(q.numerator / q.denominator), sep, 4)}=${tx(az ?? 0, sep)}^\\circ`
        : q.numerator >= 0
          ? `Q=180^\\circ-${tx(base, sep)}^\\circ=${tx(az ?? 0, sep)}^\\circ`
          : q.denominator < 0
            ? `Q=180^\\circ+${tx(base, sep)}^\\circ=${tx(az ?? 0, sep)}^\\circ`
            : `Q=360^\\circ-${tx(base, sep)}^\\circ=${tx(az ?? 0, sep)}^\\circ`
  const raw = KAABA.lon - P.lon
  const wrapped = Math.abs(raw - q.dLon) > 1e-9
  return (
    <Frame name="qbfind">
      <div className="amctl">
        <PlaceSelect value={i} onChange={setI} extra={tc(L('Own coordinates', 'Koordinat sendiri'))} />
      </div>
      <div className="chips">
        <button type="button" className="chip" onClick={locate}>
          {tc(L('Use my location', 'Pakai lokasiku'))}
        </button>
      </div>
      {custom && (
        <div className="amctl">
          <label className="lbl">
            {tc(L('latitude', 'lintang'))} φ{' '}
            <input type="number" min={-90} max={90} step={0.0001} value={lat} aria-label={tc(L('latitude in degrees, north positive', 'lintang dalam derajat, utara positif'))} onChange={(e) => setLat(Math.max(-90, Math.min(90, Number(e.target.value) || 0)))} style={{ width: '7.5em' }} />
          </label>
          <label className="lbl">
            {tc(L('longitude', 'bujur'))} λ{' '}
            <input type="number" min={-180} max={180} step={0.0001} value={lon} aria-label={tc(L('longitude in degrees, east positive', 'bujur dalam derajat, timur positif'))} onChange={(e) => setLon(Math.max(-180, Math.min(180, Number(e.target.value) || 0)))} style={{ width: '7.5em' }} />
          </label>
        </div>
      )}
      {geo && <p className="small">{geo}</p>}
      <CompassCard
        az={az}
        label={
          az === null
            ? tc(L('A compass card with no qibla arrow: every direction or none.', 'Kartu kompas tanpa panah kiblat: semua arah atau tidak ada.'))
            : tc(L(`A compass card: the qibla from ${name} points at ${fx(az, '.')} degrees, ${c?.en}.`, `Kartu kompas: kiblat dari ${name} menunjuk ${fx(az, ',')} derajat, ${c?.id}.`))
        }
      />
      <div className="wgtout" aria-live="polite">
        {q.special === 'kaaba' && <p>{tc(L('This is the Kaaba itself: there is no direction to give.', 'Ini Ka’bah itu sendiri: tidak ada arah yang perlu diberikan.'))}</p>}
        {q.special === 'antipode' && <p>{tc(L('This is the antipode of the Kaaba: every great circle from here reaches it, so every direction is the qibla.', 'Ini titik antipoda Ka’bah: setiap lingkaran besar dari sini sampai ke sana, jadi semua arah adalah kiblat.'))}</p>}
        {q.special === 'pole' && <p>{tc(L('At a pole, north has no meaning; the qibla is along the meridian of longitude 39.83° E.', 'Di kutub, arah utara tidak bermakna; kiblat menyusuri meridian bujur 39,83° BT.'))}</p>}
        {az !== null && c && (
          <>
            <p className="okline">
              {tc(L(`Qibla from ${name}: azimuth ${fx(az, '.')}° from true north, that is ${CARD_WORD.en[c.from]} turned ${fx(c.turn, '.')}° toward ${CARD_WORD.en[c.toward]} (${compassPoint(az).en} is the nearest of the eight compass points).`, `Kiblat dari ${name}: azimut ${fx(az, ',')}° dari utara sejati, yaitu ${CARD_WORD.id[c.from]} diputar ${fx(c.turn, ',')}° ke arah ${CARD_WORD.id[c.toward]} (${compassPoint(az).id} adalah yang terdekat dari delapan arah mata angin).`))}
            </p>
            <p>
              {tc(L('Distance to the Kaaba along the great circle', 'Jarak ke Ka’bah sepanjang lingkaran besar'))}: <b>{whole(q.distance, sep)} km</b>.
            </p>
            <p>
              <Tex src={`\\varphi=${tx(P.lat, sep, 4)}^\\circ\\quad\\quad\\lambda=${tx(P.lon, sep, 4)}^\\circ`} />
            </p>
            <p>
              <Tex src={`\\Delta\\lambda=\\lambda_K-\\lambda=${tx(q.dLon, sep, 4)}^\\circ`} />
              {wrapped && <span className="small"> {tc(L('(brought between −180° and 180°)', '(dibawa ke antara −180° dan 180°)'))}</span>}
            </p>
            <p>
              <Tex src={`\\tan Q=\\frac{\\sin\\Delta\\lambda}{\\cos\\varphi\\tan\\varphi_K-\\sin\\varphi\\cos\\Delta\\lambda}`} />
            </p>
            <p>
              <Tex src={`\\tan Q=\\frac{${tx(q.numerator, sep, 4)}}{${tx(q.denominator, sep, 4)}}${q.denominator === 0 ? '' : `=${tx(q.numerator / q.denominator, sep, 4)}`}`} />
            </p>
            <p>
              <Tex src={quad} />
            </p>
            <p className="small">
              {tc(
                L(
                  `The numerator is ${q.numerator >= 0 ? 'positive: the Kaaba is east' : 'negative: the Kaaba is west'}; the denominator is ${q.denominator >= 0 ? 'positive: the direction leans north' : 'negative: the direction leans south'}. That picks the quarter of the compass.`,
                  `Pembilangnya ${q.numerator >= 0 ? 'positif: Ka’bah di timur' : 'negatif: Ka’bah di barat'}; penyebutnya ${q.denominator >= 0 ? 'positif: arahnya condong ke utara' : 'negatif: arahnya condong ke selatan'}. Itu menentukan kuadran kompasnya.`,
                ),
              )}
            </p>
          </>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 1b. the spherical triangle on a 3D globe */

const GLOBE_LAND = LAND.map((r) => densify(r, 2))
const GRATICULE = [
  ...Array.from({ length: 12 }, (_, k) => ({ eq: false, vs: Array.from({ length: 61 }, (_, i) => vec(-90 + 3 * i, k * 30)) })),
  ...[-60, -30, 0, 30, 60].map((lat) => ({ eq: lat === 0, vs: Array.from({ length: 121 }, (_, i) => vec(lat, -180 + 3 * i)) })),
]
const POLE: Vec3 = [0, 0, 1]

/** The view that shows the triangle best: the place and the Kaaba always on the near side, and the pole too when the
 *  triangle fits in one half of the globe (a wide one, like Sydney's, does not). */
function triangleView(p: { lat: number; lon: number }): { lat: number; lon: number } {
  const a = vec(p.lat, p.lon)
  const k = vec(KAABA.lat, KAABA.lon)
  const d = (u: Vec3, v: Vec3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  let best = { lat: 0, lon: 0 }
  let score = -Infinity
  for (const w of [0, 0.25, 0.5, 0.75, 1, 1.5, 2]) {
    const m: Vec3 = [a[0] + k[0], a[1] + k[1], a[2] + k[2] + w]
    const n = Math.hypot(...m)
    const u: Vec3 = [m[0] / n, m[1] / n, m[2] / n]
    const both = Math.min(d(u, a), d(u, k))
    const s = both <= 0.05 ? -10 + both : Math.min(both, d(u, POLE))
    if (s > score) {
      score = s
      best = toLatLon(u)
    }
  }
  return { lat: Math.min(80, best.lat), lon: best.lon }
}

export function QiblaGlobe() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const gid = `qbglobe${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [i, setI] = useState(PLACES.findIndex((p) => p.name.en === 'Jakarta'))
  const P = PLACES[i]
  const name = P.name[lang === 'id' ? 'id' : 'en']
  const [cen, setCen] = useState(() => triangleView(P))
  const [mode, setMode] = useState<'triangle' | 'pole' | 'kaaba' | 'free'>('triangle')
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number; lat: number; lon: number } | null>(null)
  const q = qibla(P.lat, P.lon)
  const W = 320
  const cx = 160
  const cy = 160
  const R = 140
  const w = view(cen.lat, cen.lon)
  const S = ([x, y]: Pt): Pt => [cx + R * x, cy - R * y]
  const line = (runs: Pt[][]) => runs.map((r) => r.map((p, k) => `${k ? 'L' : 'M'}${S(p)[0].toFixed(1)},${S(p)[1].toFixed(1)}`).join('')).join('')
  const loops = (ls: Pt[][]) => ls.map((r) => r.map((p, k) => `${k ? 'L' : 'M'}${S(p)[0].toFixed(1)},${S(p)[1].toFixed(1)}`).join('') + 'Z').join('')
  const land = GLOBE_LAND.map((r) => loops(clipRing(r, w))).join('')
  const A = vec(P.lat, P.lon)
  const K = vec(KAABA.lat, KAABA.lon)
  const ll = (pts: { lat: number; lon: number }[]) => pts.map((p) => vec(p.lat, p.lon))
  // the angle at the place, from north round to the qibla the short way, and the angle at the pole, between the two meridians
  const turn = q.azimuth === null ? 0 : norm180(q.azimuth)
  const angA = Array.from({ length: 25 }, (_, k) => destination(P.lat, P.lon, (turn * k) / 24, 1000))
  const angU = Array.from({ length: 25 }, (_, k) => vec(83, P.lon + (q.dLon * k) / 24))
  const visible = (v: Vec3) => project(v, w).depth >= 0
  const at = (v: Vec3): Pt => {
    const p = project(v, w)
    return S([p.x, p.y])
  }
  /** A label pushed away from the globe's center, so it sits beside its point. */
  const label = (v: Vec3, text: string, color: string, size = 13, push = 0.09) => {
    if (!visible(v)) return null
    const p = project(v, w)
    const r = Math.hypot(p.x, p.y)
    const [ux, uy] = r < 0.05 ? [0.7, 0.7] : [p.x / r, p.y / r]
    const [x0, y] = S([p.x + push * ux, p.y + push * uy])
    const anchor = push === 0 || Math.abs(ux) <= 0.3 ? 'middle' : ux > 0 ? 'start' : 'end'
    // keep the whole word inside the picture: about 0.62 of the font size per letter
    const width = text.length * size * 0.62
    const x = anchor === 'end' ? Math.max(x0, -10 + width) : anchor === 'start' ? Math.min(x0, W + 10 - width) : Math.max(-10 + width / 2, Math.min(x0, W + 10 - width / 2))
    return (
      <text x={x} y={x !== x0 ? y + 20 : y + 4} textAnchor={anchor} fontSize={size} fontWeight={700} fill={color} style={{ paintOrder: 'stroke', stroke: 'var(--surface)', strokeWidth: 3 }}>
        {text}
      </text>
    )
  }
  const choose = (m: 'triangle' | 'pole' | 'kaaba', place = P) => {
    setMode(m)
    setCen(m === 'triangle' ? triangleView(place) : m === 'pole' ? { lat: 90, lon: place.lon } : { lat: KAABA.lat, lon: KAABA.lon })
  }
  const turnBy = (dLat: number, dLon: number) => {
    setMode('free')
    setCen((c) => ({ lat: Math.max(-90, Math.min(90, c.lat + dLat)), lon: norm180(c.lon + dLon) }))
  }
  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, lat: cen.lat, lon: cen.lon }
  }
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d || !svgRef.current) return
    const k = (W / svgRef.current.getBoundingClientRect().width / R) * (180 / Math.PI)
    setMode('free')
    setCen({ lat: Math.max(-90, Math.min(90, d.lat + (e.clientY - d.y) * k)), lon: norm180(d.lon - (e.clientX - d.x) * k) })
  }
  const onKey = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const m: Record<string, [number, number]> = { ArrowLeft: [0, 10], ArrowRight: [0, -10], ArrowUp: [-10, 0], ArrowDown: [10, 0] }
    if (!m[e.key]) return
    e.preventDefault()
    turnBy(...m[e.key])
  }
  const inner = Math.abs(turn)
  const west = turn < 0
  const chip = (m: 'triangle' | 'pole' | 'kaaba', en: string, id: string) => (
    <button type="button" className={`chip${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => choose(m)}>
      {tc(L(en, id))}
    </button>
  )
  return (
    <Frame name="qbglobe">
      <div className="amctl">
        <PlaceSelect
          value={i}
          onChange={(k) => {
            setI(k)
            choose(mode === 'free' ? 'triangle' : mode, PLACES[k])
          }}
        />
      </div>
      <div className="chips">
        {chip('triangle', 'The triangle', 'Segitiganya')}
        {chip('pole', 'From above the North Pole', 'Dari atas Kutub Utara')}
        {chip('kaaba', 'From above the Kaaba', 'Dari atas Ka’bah')}
      </div>
      <svg
        ref={svgRef}
        viewBox={`-12 -12 ${W + 24} ${W + 24}`}
        role="img"
        tabIndex={0}
        aria-label={tc(
          L(
            `A globe you can turn by dragging or with the arrow keys. The spherical triangle joins the North Pole U, ${name} A and the Kaaba K; the qibla is the angle at A, ${fx(inner, '.')} degrees ${west ? 'west' : 'east'} of north.`,
            `Globe yang bisa diputar dengan diseret atau dengan tombol panah. Segitiga bola menghubungkan Kutub Utara U, ${name} A, dan Ka’bah K; kiblat adalah sudut di A, ${fx(inner, ',')} derajat dari utara ke arah ${west ? 'barat' : 'timur'}.`,
          ),
        )}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKey}
        style={{ width: '100%', maxWidth: 420, display: 'block', margin: '6px auto', touchAction: 'none', cursor: 'grab' }}
      >
        <defs>
          <radialGradient id={gid} cx="40%" cy="35%" r="70%">
            <stop offset="0%" style={{ stopColor: 'var(--surface)', stopOpacity: 0 }} />
            <stop offset="75%" style={{ stopColor: 'var(--text)', stopOpacity: 0.06 }} />
            <stop offset="100%" style={{ stopColor: 'var(--text)', stopOpacity: 0.22 }} />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill="var(--brand)" fillOpacity={0.1} />
        <path d={land} fill="var(--fig-muted)" fillOpacity={0.4} stroke="var(--fig-muted)" strokeOpacity={0.7} strokeWidth={0.7} />
        {GRATICULE.map((g, k) => (
          <path key={k} d={line(clipLine(g.vs, w))} fill="none" stroke="var(--fig-muted)" strokeOpacity={0.55} strokeWidth={g.eq ? 1.3 : 0.6} />
        ))}
        <circle cx={cx} cy={cy} r={R} fill={`url(#${gid})`} stroke="var(--text)" strokeWidth={1.3} />
        <path d={line(clipLine(fullCircle(A, K), w))} fill="none" stroke="var(--fig-a)" strokeOpacity={0.6} strokeWidth={1.2} strokeDasharray="5 4" />
        <path d={line(clipLine(arc(POLE, A), w))} fill="none" stroke="var(--fig-c)" strokeWidth={2.6} />
        <path d={line(clipLine(arc(POLE, K), w))} fill="none" stroke="var(--fig-result)" strokeWidth={2.6} />
        <path d={line(clipLine(arc(A, K), w))} fill="none" stroke="var(--fig-a)" strokeWidth={3.6} strokeLinecap="round" />
        {q.azimuth !== null && <path d={line(clipLine(ll(angA), w))} fill="none" stroke="var(--text)" strokeWidth={1.6} />}
        <path d={line(clipLine(angU, w))} fill="none" stroke="var(--text)" strokeWidth={1.6} />
        {visible(POLE) && <circle cx={at(POLE)[0]} cy={at(POLE)[1]} r={4} fill="var(--text)" />}
        {visible(A) && <circle cx={at(A)[0]} cy={at(A)[1]} r={5} fill="var(--text)" />}
        {visible(K) && <rect x={at(K)[0] - 5} y={at(K)[1] - 5} width={10} height={10} fill="var(--text)" />}
        {label(POLE, 'U', 'var(--text)')}
        {label(A, `A ${name}`, 'var(--text)')}
        {label(K, tc(L('K Kaaba', 'K Ka’bah')), 'var(--text)')}
        {q.azimuth !== null && visible(A) && (() => {
          const m = destination(P.lat, P.lon, turn / 2, 1600)
          return label(vec(m.lat, m.lon), 'Q', 'var(--text)', 12, 0)
        })()}
        {visible(POLE) && label(vec(76, P.lon + q.dLon / 2), 'Δλ', 'var(--text)', 12, 0)}
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('Drag the globe (or use the arrow keys) to turn it.', 'Seret globe (atau pakai tombol panah) untuk memutarnya.'))}{' '}
        <span style={{ color: 'var(--fig-c)', fontWeight: 700 }}>UA</span> · <span style={{ color: 'var(--fig-result)', fontWeight: 700 }}>UK</span> · <span style={{ color: 'var(--fig-a)', fontWeight: 700 }}>AK</span>
      </p>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('side', 'sisi'))} <Tex src={`UA=90^\\circ-\\varphi=${tx(q.colatPlace, sep)}^\\circ`} />
        </p>
        <p>
          {tc(L('side', 'sisi'))} <Tex src={`UK=90^\\circ-\\varphi_K=${tx(q.colatKaaba, sep)}^\\circ`} />
        </p>
        <p>
          {tc(L('angle at U', 'sudut di U'))} <Tex src={`\\left|\\Delta\\lambda\\right|=${tx(Math.abs(q.dLon), sep)}^\\circ`} />
        </p>
        <p>
          {tc(L('side', 'sisi'))} <Tex src={`AK=c=${tx(q.angle, sep)}^\\circ`} />, {tc(L('that is', 'yaitu'))} {whole(q.distance, sep)} km
        </p>
        {q.azimuth !== null && (
          <p className="okline">
            {tc(
              L(
                `The angle at A is ${fx(inner, '.')}°, measured from north toward the ${west ? 'west' : 'east'}, so the qibla is ${west ? `360° − ${fx(inner, '.')}° = ` : ''}${fx(q.azimuth, '.')}°.`,
                `Sudut di A adalah ${fx(inner, ',')}°, diukur dari utara ke arah ${west ? 'barat' : 'timur'}, jadi kiblatnya ${west ? `360° − ${fx(inner, ',')}° = ` : ''}${fx(q.azimuth, ',')}°.`,
              ),
            )}
          </p>
        )}
        {mode === 'kaaba' && (
          <p className="small">
            {tc(L('Seen from straight above the Kaaba, every great circle through the Kaaba is a straight line through the middle of the picture: the shortest way from any place runs straight to the center.', 'Dilihat tepat dari atas Ka’bah, setiap lingkaran besar yang melalui Ka’bah tampak sebagai garis lurus lewat tengah gambar: jalan terpendek dari tempat mana pun lurus menuju pusat.'))}
          </p>
        )}
        {mode === 'pole' && (
          <p className="small">
            {tc(L('Seen from above the North Pole, the meridians UA and UK are straight lines from the center, and the angle between them is the difference in longitude.', 'Dilihat dari atas Kutub Utara, meridian UA dan UK adalah garis lurus dari pusat, dan sudut di antara keduanya adalah selisih bujur.'))}
          </p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. a Mercator map: rhumb line against great circle */

const MAP_PLACES = PLACES.filter((p) => ['Jakarta', 'Jayapura', 'London', 'Cape Town', 'Tokyo', 'Sydney', 'New York', 'Los Angeles', 'Anchorage', 'Istanbul'].includes(p.name.en))

export function QiblaMap() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const clip = `qbclip${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [i, setI] = useState(MAP_PLACES.findIndex((p) => p.name.en === 'New York'))
  const P = MAP_PLACES[i]
  const name = P.name[lang === 'id' ? 'id' : 'en']
  const q = qibla(P.lat, P.lon)
  const r = rhumb(P.lat, P.lon, KAABA.lat, KAABA.lon)
  // the map is centered on the Kaaba's longitude, so the way there never crosses its edge
  const C = KAABA.lon
  const lonU = (lon: number) => C + norm180(lon - C)
  const W = 360
  const psi = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))
  const top = psi(80)
  const bottom = psi(-60)
  const H = (W * (top - bottom)) / (2 * Math.PI)
  const X = (lon: number) => ((lon - (C - 180)) / 360) * W
  const Y = (lat: number) => ((top - psi(Math.max(-85, Math.min(85, lat)))) / (top - bottom)) * H
  const gc = greatCirclePath(P.lat, P.lon, KAABA.lat, KAABA.lon, 96).map((p) => [X(lonU(p.lon)), Y(p.lat)])
  const rh = rhumbPath(P.lat, lonU(P.lon), KAABA.lat, KAABA.lon, 96).map((p) => [X(p.lon), Y(p.lat)])
  const path = (pts: number[][]) => pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('')
  const meridians = Array.from({ length: 13 }, (_, k) => C - 180 + 30 * k)
  const parallels = [-60, -30, 0, 30, 60]
  const lonLabel = (lon: number) => {
    const l = Math.round(norm180(lon))
    return l === 0 || l === -180 ? `${Math.abs(l)}°` : `${Math.abs(l)}°${l > 0 ? (lang === 'id' ? 'T' : 'E') : lang === 'id' ? 'B' : 'W'}`
  }
  const diff = Math.abs(norm180(r.bearing - (q.azimuth ?? 0)))
  // the land, each shape unwrapped from its first corner and drawn again one turn left and right, so a shape across the edge shows on both sides
  const land = LAND.map((shape) => {
    let u = lonU(shape[0][0])
    const us = shape.map(([lon], k) => (k === 0 ? u : (u += norm180(lon - shape[k - 1][0]))))
    return [-360, 0, 360].map((s) => shape.map(([, lat], k) => `${k ? 'L' : 'M'}${X(us[k] + s).toFixed(1)},${Y(lat).toFixed(1)}`).join('') + 'Z').join('')
  }).join('')
  return (
    <Frame name="qbmap">
      <div className="amctl">
        <PlaceSelect value={i} onChange={setI} places={MAP_PLACES} />
      </div>
      <svg
        viewBox={`-4 -4 ${W + 8} ${H + 22}`}
        role="img"
        aria-label={tc(L(`A Mercator map from ${name} to Mecca: the shortest way, a great circle, starts at ${fx(q.azimuth ?? 0, '.')} degrees; the straight line on the map keeps ${fx(r.bearing, '.')} degrees.`, `Peta Mercator dari ${name} ke Mekah: jalan terpendek, lingkaran besar, berangkat pada ${fx(q.azimuth ?? 0, ',')} derajat; garis lurus di peta tetap ${fx(r.bearing, ',')} derajat.`))}
        style={{ width: '100%', maxWidth: 560, display: 'block', margin: '6px auto' }}
      >
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={W} height={H} fill="var(--brand)" fillOpacity={0.06} stroke="var(--border)" />
        <path d={land} clipPath={`url(#${clip})`} fill="var(--fig-muted)" fillOpacity={0.28} stroke="var(--fig-muted)" strokeOpacity={0.5} strokeWidth={0.6} />
        {meridians.map((m) => (
          <g key={m}>
            <line x1={X(m)} y1={0} x2={X(m)} y2={H} stroke="var(--border)" strokeWidth={0.8} />
            {m > C - 180 && m < C + 180 && (
              <text x={X(m)} y={H + 13} textAnchor="middle" fontSize={8.5} fill="var(--fig-muted)">
                {lonLabel(m)}
              </text>
            )}
          </g>
        ))}
        {parallels.map((p) => (
          <g key={p}>
            <line x1={0} y1={Y(p)} x2={W} y2={Y(p)} stroke="var(--border)" strokeWidth={p === 0 ? 1.4 : 0.8} />
            <text x={3} y={Y(p) - 2} fontSize={8.5} fill="var(--fig-muted)">
              {p === 0 ? '0°' : `${Math.abs(p)}°${p > 0 ? (lang === 'id' ? 'LU' : 'N') : lang === 'id' ? 'LS' : 'S'}`}
            </text>
          </g>
        ))}
        <g clipPath={`url(#${clip})`}>
          {PLACES.map((p) => (
            <circle key={p.name.en} cx={X(lonU(p.lon))} cy={Y(p.lat)} r={1.8} fill="var(--fig-muted)" />
          ))}
          <path d={path(rh)} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} strokeDasharray="7 5" />
          <path d={path(gc)} fill="none" stroke="var(--fig-a)" strokeWidth={3} />
          <circle cx={X(lonU(P.lon))} cy={Y(P.lat)} r={4.5} fill="var(--text)" />
          <rect x={X(C) - 4.5} y={Y(KAABA.lat) - 4.5} width={9} height={9} fill="var(--text)" />
        </g>
        <text x={X(lonU(P.lon)) + (X(lonU(P.lon)) > W - 70 ? -7 : 7)} y={Y(P.lat) - 6} textAnchor={X(lonU(P.lon)) > W - 70 ? 'end' : 'start'} fontSize={11} fontWeight={700} fill="var(--text)">
          {name}
        </text>
        <text x={X(C) + 7} y={Y(KAABA.lat) + 13} fontSize={11} fontWeight={700} fill="var(--text)">
          {tc(L('Mecca', 'Mekah'))}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <span style={{ color: 'var(--fig-a)', fontWeight: 700 }}>{tc(L('Great circle (the shortest way)', 'Lingkaran besar (jalan terpendek)'))}</span>: {tc(L('it starts at', 'berangkat pada'))} <b>{fx(q.azimuth ?? 0, sep)}°</b> ({compassPoint(q.azimuth ?? 0)[lang === 'id' ? 'id' : 'en']}), {whole(q.distance, sep)} km. {tc(L('This is the qibla.', 'Inilah kiblat.'))}
        </p>
        <p>
          <span style={{ color: 'var(--fig-c)', fontWeight: 700 }}>{tc(L('Rhumb line (straight on this map)', 'Loksodrom (lurus di peta ini)'))}</span>: {tc(L('it keeps', 'tetap pada'))} {fx(r.bearing, sep)}° ({compassPoint(r.bearing)[lang === 'id' ? 'id' : 'en']}), {whole(r.distance, sep)} km.
        </p>
        {(() => {
          const top = Math.max(...greatCirclePath(P.lat, P.lon, KAABA.lat, KAABA.lon, 96).map((p) => p.lat))
          return top > 80 ? (
            <p className="small">
              {tc(L(`The shortest way goes as far north as ${fx(top, '.', 1)}°, near the North Pole, so part of it runs above the top of this map.`, `Jalan terpendek naik sampai ${fx(top, ',', 1)}° LU, dekat Kutub Utara, sehingga sebagian lewat di atas tepi peta ini.`))}
            </p>
          ) : null
        })()}
        <p className="small">
          {tc(L(`The two start ${fx(diff, '.')}° apart, and the straight line on the map is ${whole(r.distance - q.distance, '.')} km longer. A Mercator map keeps angles but not lengths, so the shortest way looks bent toward the pole.`, `Keduanya berangkat dengan selisih ${fx(diff, ',')}°, dan garis lurus di peta ${whole(r.distance - q.distance, ',')} km lebih panjang. Peta Mercator menjaga sudut tetapi tidak menjaga panjang, sehingga jalan terpendek tampak melengkung ke arah kutub.`))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. the sun: over the Kaaba, and on any day */

const SUN_PLACES = PLACES.filter((p) => !['New York', 'Los Angeles', 'Anchorage', 'London', 'Sydney', 'Cairo'].includes(p.name.en))

/** A view from above: a stick, its shadow and the qibla. */
function ShadowView({ q, sunAz, alt }: { q: number; sunAz: number; alt: number }) {
  const { tc, lang } = useI18n()
  const W = 220
  const cx = 110
  const cy = 110
  const len = Math.min(88, 26 / Math.tan((Math.max(alt, 1) * Math.PI) / 180))
  const sh = polar(cx, cy, len, sunAz + 180)
  const qt = polar(cx, cy, 92, q)
  const sun = polar(cx, cy, 96, sunAz)
  return (
    <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label={tc(L('Seen from above: the stick, its shadow pointing away from the sun, and the qibla line.', 'Dilihat dari atas: tongkat, bayangannya yang menjauhi matahari, dan garis kiblat.'))} style={{ width: '100%', maxWidth: 230, display: 'block', margin: '6px auto' }}>
      <circle cx={cx} cy={cy} r={100} fill="none" stroke="var(--border)" />
      <text x={cx} y={16} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--text)">
        {lang === 'id' ? 'U' : 'N'}
      </text>
      <line x1={cx} y1={cy} x2={qt[0]} y2={qt[1]} stroke="var(--fig-a)" strokeWidth={2.4} strokeDasharray="7 4" />
      <line x1={cx} y1={cy} x2={sh[0]} y2={sh[1]} stroke="var(--text)" strokeWidth={6} strokeLinecap="round" opacity={0.55} />
      <circle cx={sun[0]} cy={sun[1]} r={8} fill="var(--fig-c)" />
      <circle cx={cx} cy={cy} r={4.5} fill="var(--text)" />
    </svg>
  )
}

export function QiblaSun() {
  const { tc, lang } = useI18n()
  const lg = lang === 'id' ? 'id' : 'en'
  const [mode, setMode] = useState<'over' | 'day'>('over')
  const [i, setI] = useState(SUN_PLACES.findIndex((p) => p.name.en === 'Jakarta'))
  const [year, setYear] = useState(2027)
  const [month, setMonth] = useState(1)
  const [day, setDay] = useState(15)
  const P = SUN_PLACES[i]
  const name = P.name[lg]
  const q = qibla(P.lat, P.lon).azimuth ?? 0
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const d = Math.min(day, days)
  const over = mode === 'over' ? sunOverKaaba(year) : []
  const times = mode === 'day' ? shadowTimes(P.lat, P.lon, year, month, d, P.tz) : []
  const shown = mode === 'over' ? over.map((o) => ({ ms: o.ms, ...sunAt(o.ms, P.lat, P.lon) })).find((s) => s.alt > 0) : times[0] ? { ms: times[0].ms, ...sunAt(times[0].ms, P.lat, P.lon) } : undefined
  return (
    <Frame name="qbsun">
      <div className="chips">
        <button className={`chip ${mode === 'over' ? 'on' : ''}`} aria-pressed={mode === 'over'} onClick={() => setMode('over')}>
          {tc(L('Sun over the Kaaba', 'Matahari di atas Ka’bah'))}
        </button>
        <button className={`chip ${mode === 'day' ? 'on' : ''}`} aria-pressed={mode === 'day'} onClick={() => setMode('day')}>
          {tc(L('Any day', 'Hari apa saja'))}
        </button>
      </div>
      <div className="amctl">
        <PlaceSelect value={i} onChange={setI} places={SUN_PLACES} />
      </div>
      <div className="amctl">
        <label className="lbl">
          {tc(L('year', 'tahun'))}{' '}
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label={tc(L('year', 'tahun'))}>
            {Array.from({ length: 11 }, (_, k) => 2025 + k).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        {mode === 'day' && (
          <>
            <label className="lbl">
              {tc(L('month', 'bulan'))}{' '}
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label={tc(L('month', 'bulan'))}>
                {MONTHS[lg].map((m, k) => (
                  <option key={m} value={k + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="lbl">
              {tc(L('day', 'tanggal'))}{' '}
              <select value={d} onChange={(e) => setDay(Number(e.target.value))} aria-label={tc(L('day', 'tanggal'))}>
                {Array.from({ length: days }, (_, k) => k + 1).map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      {shown && (
        <>
          <ShadowView q={q} sunAz={shown.az} alt={shown.alt} />
          <p className="small" style={{ textAlign: 'center' }}>
            <span style={{ color: 'var(--fig-c)', fontWeight: 700 }}>●</span> {tc(L('sun', 'matahari'))} · <span style={{ color: 'var(--fig-a)', fontWeight: 700 }}>- - -</span> {tc(L('qibla', 'kiblat'))} · <span style={{ color: 'var(--text)', opacity: 0.55, fontWeight: 700 }}>▬</span> {tc(L('shadow of the stick', 'bayangan tongkat'))} · {clock(shown.ms, P.tz, lg).time} {zoneOf(P)}
          </p>
        </>
      )}
      <div className="wgtout" aria-live="polite">
        <p className="small">
          {tc(L(`Qibla from ${name}: ${fx(q, '.')}°. Times in ${zoneOf(P)}, standard time.`, `Kiblat dari ${name}: ${fx(q, ',')}°. Waktu dalam ${zoneOf(P)}, waktu standar.`))}
        </p>
        {mode === 'over' &&
          over.map((o) => {
            const s = sunAt(o.ms, P.lat, P.lon)
            const m = clock(o.ms, 3, lg)
            const u = clock(o.ms, 0, lg)
            const h = clock(o.ms, P.tz, lg)
            return (
              <p key={o.ms} className={s.alt > 0 ? 'okline' : undefined}>
                <b>{m.date}</b>: {tc(L(`${m.time} Mecca time = ${u.time} UTC = ${h.time} ${zoneOf(P)}.`, `pukul ${m.time} waktu Mekah = ${u.time} UTC = ${h.time} ${zoneOf(P)}.`))}{' '}
                {s.alt > 0
                  ? tc(L(`In ${name} the sun is then ${fx(s.alt, '.', 1)}° high at azimuth ${fx(s.az, '.')}°: face the sun, or set a line along the shadow of an upright stick toward its foot.`, `Di ${name} matahari saat itu setinggi ${fx(s.alt, ',', 1)}° pada azimut ${fx(s.az, ',')}°: menghadaplah ke matahari, atau tarik garis sepanjang bayangan tongkat tegak menuju pangkalnya.`))
                  : tc(L(`In ${name} the sun is below the horizon then, so this moment cannot be used there.`, `Di ${name} matahari saat itu di bawah ufuk, jadi saat ini tidak dapat dipakai di sana.`))}
              </p>
            )
          })}
        {mode === 'over' && over.length === 2 && (
          <p className="small">
            {tc(L(`The sun is then ${fx(over[0].angle, '.', 2)}° and ${fx(over[1].angle, '.', 2)}° from the point straight above the Kaaba, close enough for a shadow.`, `Matahari saat itu berjarak ${fx(over[0].angle, ',', 2)}° dan ${fx(over[1].angle, ',', 2)}° dari titik tepat di atas Ka’bah, cukup dekat untuk bayangan.`))}
          </p>
        )}
        {mode === 'day' && times.length === 0 && <p>{tc(L('On this day the sun never stands in the qibla direction or opposite it while it is up. Try another date.', 'Pada hari ini matahari tidak pernah berada di arah kiblat atau berlawanan dengannya selama terbit. Coba tanggal lain.'))}</p>}
        {mode === 'day' &&
          times.map((t) => {
            const h = clock(t.ms, P.tz, lg)
            return (
              <p key={t.ms} className="okline">
                <b>
                  {h.time} {zoneOf(P)}
                </b>
                {': '}
                {t.kind === 'face'
                  ? tc(L(`the sun stands in the qibla direction (${fx(t.alt, '.', 1)}° high). Face the sun; the shadow points the other way.`, `matahari berada di arah kiblat (setinggi ${fx(t.alt, ',', 1)}°). Menghadaplah ke matahari; bayangannya menunjuk ke arah sebaliknya.`))
                  : tc(L(`the sun stands opposite the qibla (${fx(t.alt, '.', 1)}° high). The shadow of an upright stick points along the qibla, from its foot to its tip.`, `matahari berada berlawanan dengan kiblat (setinggi ${fx(t.alt, ',', 1)}°). Bayangan tongkat tegak menunjuk arah kiblat, dari pangkal ke ujungnya.`))}
                {t.alt < 10 && <span className="small"> {tc(L('The sun is low: the shadow is long and faint.', 'Matahari rendah: bayangannya panjang dan samar.'))}</span>}
                {t.alt > 80 && <span className="small"> {tc(L('The sun is nearly overhead: the shadow is too short to read well.', 'Matahari hampir tepat di atas kepala: bayangannya terlalu pendek untuk dibaca dengan baik.'))}</span>}
              </p>
            )
          })}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. on the ground: a line, a compass, and errors */

export function QiblaGround() {
  const { tc, lang } = useI18n()
  const lg = lang === 'id' ? 'id' : 'en'
  const sep = useSep()
  const [i, setI] = useState(3)
  const [len, setLen] = useState(10)
  const [err, setErr] = useState(1)
  const [decl, setDecl] = useState(1)
  const P = PLACES[i]
  const name = P.name[lg]
  const q = qibla(P.lat, P.lon)
  const az = q.azimuth ?? 0
  const c = fromCardinal(az)
  const g = groundOffset(az, len, err)
  const miss = missDistance(q.distance, err)
  // the drawing: north up; the baseline along the nearest cardinal direction, the step sideways, the qibla as the long side
  const base = polar(0, 0, 1, c.from * 90)
  const side = polar(0, 0, 1, c.toward * 90)
  const S = 150
  const pts = [
    [0, 0],
    [base[0] * S, base[1] * S],
    [base[0] * S + side[0] * S * Math.tan((c.turn * Math.PI) / 180), base[1] * S + side[1] * S * Math.tan((c.turn * Math.PI) / 180)],
  ]
  const wrong = polar(0, 0, S / Math.cos((c.turn * Math.PI) / 180), az + err)
  const xs = [...pts.map((p) => p[0]), wrong[0]]
  const ys = [...pts.map((p) => p[1]), wrong[1]]
  const minX = Math.min(...xs) - 56
  const minY = Math.min(...ys) - 30
  const w = Math.max(...xs) - minX + 56
  const h = Math.max(...ys) - minY + 30
  const compass = ((az - decl) % 360 + 360) % 360
  return (
    <Frame name="qbground">
      <div className="amctl">
        <PlaceSelect value={i} onChange={setI} />
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('baseline', 'garis dasar'))} = <b>{len}</b> m
          <input type="range" min={1} max={20} step={1} value={len} aria-label={tc(L('baseline length in meters', 'panjang garis dasar dalam meter'))} onChange={(e) => setLen(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('error', 'kesalahan'))} = <b>{fx(err, sep, 1)}</b>°
          <input type="range" min={0} max={5} step={0.1} value={err} aria-label={tc(L('error of the angle in degrees', 'kesalahan sudut dalam derajat'))} onChange={(e) => setErr(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('magnetic declination', 'deklinasi magnetik'))} = <b>{fx(decl, sep, 1)}</b>°
          <input type="range" min={-5} max={5} step={0.1} value={decl} aria-label={tc(L('magnetic declination in degrees, east positive', 'deklinasi magnetik dalam derajat, timur positif'))} onChange={(e) => setDecl(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`${minX} ${minY} ${w} ${h}`} role="img" aria-label={tc(L(`On the ground, north up: ${len} m toward ${CARD_WORD.en[c.from]}, then ${fx(g.offset, '.')} m toward ${CARD_WORD.en[c.toward]}; the line from the start to that point is the qibla.`, `Di tanah, utara di atas: ${len} m ke ${CARD_WORD.id[c.from]}, lalu ${fx(g.offset, ',')} m ke ${CARD_WORD.id[c.toward]}; garis dari titik awal ke titik itu adalah kiblat.`))} style={{ width: '100%', maxWidth: 300, display: 'block', margin: '6px auto' }}>
        {err > 0 && <line x1={0} y1={0} x2={wrong[0]} y2={wrong[1]} stroke="var(--fig-muted)" strokeWidth={1.8} strokeDasharray="5 4" />}
        <line x1={0} y1={0} x2={pts[1][0]} y2={pts[1][1]} stroke="var(--text)" strokeWidth={2.2} />
        <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[2][0]} y2={pts[2][1]} stroke="var(--fig-c)" strokeWidth={2.6} />
        <line x1={0} y1={0} x2={pts[2][0]} y2={pts[2][1]} stroke="var(--fig-a)" strokeWidth={3.4} strokeLinecap="round" />
        <circle cx={0} cy={0} r={4} fill="var(--text)" />
        <circle cx={pts[2][0]} cy={pts[2][1]} r={4} fill="var(--fig-a)" />
        <text x={(pts[1][0] + 0) / 2} y={(pts[1][1] + 0) / 2 + (Math.abs(base[1]) > 0.5 ? 0 : 16)} dx={Math.abs(base[1]) > 0.5 ? 8 : 0} textAnchor={Math.abs(base[1]) > 0.5 ? 'start' : 'middle'} fontSize={12} fill="var(--text)">
          {len} m
        </text>
        <text x={(pts[1][0] + pts[2][0]) / 2} y={(pts[1][1] + pts[2][1]) / 2} dx={Math.abs(side[0]) > 0.5 ? 0 : base[0] < 0 ? -6 : 6} dy={Math.abs(side[0]) > 0.5 ? 16 : 4} textAnchor={Math.abs(side[0]) > 0.5 ? 'middle' : base[0] < 0 ? 'end' : 'start'} fontSize={12} fill="var(--fig-c)" fontWeight={700}>
          {fx(g.offset, sep)} m
        </text>
        <text x={minX + 8} y={minY + 18} fontSize={13} fontWeight={700} fill="var(--text)">
          ↑ {lang === 'id' ? 'U' : 'N'}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p className="okline">
          {tc(L(`From the start, walk ${len} m due ${CARD_WORD.en[c.from]}, then ${fx(g.offset, '.')} m due ${CARD_WORD.en[c.toward]}. The line from the start to that point is the qibla of ${name}, ${fx(az, '.')}°.`, `Dari titik awal, berjalanlah ${len} m tepat ke ${CARD_WORD.id[c.from]}, lalu ${fx(g.offset, ',')} m tepat ke ${CARD_WORD.id[c.toward]}. Garis dari titik awal ke titik itu adalah kiblat ${name}, ${fx(az, ',')}°.`))}
        </p>
        <p>
          <Tex src={`${len}\\cdot\\tan${tx(c.turn, sep)}^\\circ=${tx(g.offset, sep)}`} />
        </p>
        <p>
          {tc(L(`An error of ${fx(err, '.', 1)}° moves the end of this ${len} m line by ${fx(g.slip * 100, '.', 1)} cm sideways; followed all the way, the line passes ${whole(miss, '.')} km from the Kaaba.`, `Kesalahan ${fx(err, ',', 1)}° menggeser ujung garis ${len} m ini sejauh ${fx(g.slip * 100, ',', 1)} cm ke samping; bila diikuti sampai jauh, garisnya lewat ${whole(miss, ',')} km dari Ka’bah.`))}
        </p>
        <p>
          {tc(L(`With a magnetic declination of ${fx(decl, '.', 1)}° ${decl >= 0 ? 'east' : 'west'}, the compass needle points that far ${decl >= 0 ? 'east' : 'west'} of true north, so set the compass to ${fx(az, '.')}° − (${fx(decl, '.', 1)}°) = ${fx(compass, '.')}°.`, `Dengan deklinasi magnetik ${fx(decl, ',', 1)}° ${decl >= 0 ? 'timur' : 'barat'}, jarum kompas menunjuk sejauh itu ke ${decl >= 0 ? 'timur' : 'barat'} dari utara sejati, jadi atur kompas pada ${fx(az, ',')}° − (${fx(decl, ',', 1)}°) = ${fx(compass, ',')}°.`))}
        </p>
      </div>
    </Frame>
  )
}
