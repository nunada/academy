import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  AU_KM,
  PLANETS,
  analemma,
  clock,
  dayLength,
  foucaultPeriod,
  foucaultRate,
  jdOfDate,
  msFromJd,
  nightCircle,
  noonAltitude,
  solarDay,
  solarNoonClock,
  subsolar,
  sunAltitude,
  sunAt,
} from '../../lib/earth'
import { clipLine, clipRing, densify, project, vec, view, type Pt } from '../../lib/globe'
import { LAND } from '../../lib/worldOutline'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'
import { timeHours, timeText } from '../../lib/rangevalue'

/* ------------------------------------------------------------------------ shared */

function fx(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '∞'
  const s = (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  return (sep === ',' ? s.replace('.', ',') : s).replace(/^-/, '−')
}
const RAD = Math.PI / 180

const MONTHS: Loc[] = [
  L('Jan', 'Jan'), L('Feb', 'Feb'), L('Mar', 'Mar'), L('Apr', 'Apr'), L('May', 'Mei'), L('Jun', 'Jun'),
  L('Jul', 'Jul'), L('Aug', 'Agu'), L('Sep', 'Sep'), L('Oct', 'Okt'), L('Nov', 'Nov'), L('Dec', 'Des'),
]
const YEAR = 2027
/** The Julian day of 00:00 UTC on day `n` (0: 1 January) of 2027. */
const dayStart = (n: number) => jdOfDate(YEAR, 1, 1) + n
const isoDay = (n: number) => new Date(Date.UTC(YEAR, 0, 1 + n)).toISOString().slice(0, 10)
/** The slider's day number for a date typed as yyyy-mm-dd, or null outside the year. */
const dayIndex = (s: string): number | null => {
  const n = Math.round((Date.parse(`${s}T00:00:00Z`) - Date.UTC(YEAR, 0, 1)) / 86400000)
  return n >= 0 && n <= 364 ? n : null
}
const dayNumber = (m: number, d: number) => Math.round(jdOfDate(YEAR, m, d) - dayStart(0))

function useDate() {
  const { tc } = useI18n()
  return (n: number) => {
    const t = new Date(msFromJd(dayStart(n) + 0.5))
    return `${t.getUTCDate()} ${tc(MONTHS[t.getUTCMonth()])} ${YEAR}`
  }
}

/** The equinoxes and solstices of 2027 (their dates in universal time) as chips that set the day. */
const MARKS: { n: number; label: Loc }[] = [
  { n: dayNumber(3, 20), label: L('March equinox', 'ekuinoks Maret') },
  { n: dayNumber(6, 21), label: L('June solstice', 'solstis Juni') },
  { n: dayNumber(9, 23), label: L('September equinox', 'ekuinoks September') },
  { n: dayNumber(12, 22), label: L('December solstice', 'solstis Desember') },
]

function DayControl({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { tc } = useI18n()
  const date = useDate()
  return (
    <>
      <div className="chips" role="group" aria-label={tc(L('date', 'tanggal'))}>
        {MARKS.map((m) => (
          <button key={m.n} type="button" className={`chip${value === m.n ? ' on' : ''}`} aria-pressed={value === m.n} onClick={() => onChange(m.n)}>
            {tc(m.label)}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('date', 'tanggal'))} <b>{date(value)}</b>
          <Range min={0} max={364} step={1} native={{ type: 'date', get: (q) => isoDay(q), set: (s) => dayIndex(s) }} value={value} aria-label={tc(L('day of the year', 'hari ke berapa dalam setahun'))} aria-valuetext={date(value)} onChange={(e) => onChange(Number(e.target.value))} />
        </label>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------------ 1. day and night on a globe */

const LAND_RINGS = LAND.map((r) => densify(r, 3))

type ViewKey = 'indonesia' | 'sun' | 'north' | 'south'
const VIEWS: { key: ViewKey; label: Loc }[] = [
  { key: 'indonesia', label: L('over Indonesia', 'di atas Indonesia') },
  { key: 'sun', label: L('from the Sun', 'dari Matahari') },
  { key: 'north', label: L('North Pole', 'Kutub Utara') },
  { key: 'south', label: L('South Pole', 'Kutub Selatan') },
]
const JAKARTA = { lat: -6.2, lon: 106.83 }

export function EarthGlobe() {
  const { tc } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [n, setN] = useState(MARKS[1].n)
  const [ut, setUt] = useState(5)
  const [vk, setVk] = useState<ViewKey>('indonesia')
  const jd = dayStart(n) + ut / 24
  const sub = useMemo(() => subsolar(jd), [jd])
  const w = vk === 'indonesia' ? view(0, 115) : vk === 'sun' ? view(sub.lat, sub.lon) : vk === 'north' ? view(90, 105) : view(-90, 105)
  const R = 150
  const C = 170
  const XY = ([x, y]: Pt) => `${(C + R * x).toFixed(1)},${(C - R * y).toFixed(1)}`
  const area = (loops: Pt[][]) => loops.map((l) => `M${l.map(XY).join('L')}Z`).join('')
  const night = (r: number) => area(clipRing(nightCircle(sub, r).map((p) => vec(p.lat, p.lon)), w))
  // seen from straight over the night side the cap hides the whole disc and seen from the Sun it hides nothing
  const parallel = (lat: number) => clipLine(Array.from({ length: 121 }, (_, i) => vec(lat, -180 + 3 * i)), w)
  const dot = (lat: number, lon: number) => {
    const p = project(vec(lat, lon), w)
    return p.depth > 0 ? { x: C + R * p.x, y: C - R * p.y } : null
  }
  const sunPt = dot(sub.lat, sub.lon)
  const jkt = dot(JAKARTA.lat, JAKARTA.lon)
  const jktHour = (ut + 7) % 24
  const s = useMemo(() => sunAt(jd), [jd])
  const jktAlt = sunAltitude(JAKARTA.lat, sub.lat, (((JAKARTA.lon - sub.lon + 540) % 360) - 180) / 15)
  const status = jktAlt > -0.83 ? L('day', 'siang') : jktAlt > -6 ? L('civil twilight', 'senja sipil') : jktAlt > -18 ? L('twilight', 'senja') : L('night', 'malam')
  const ns = (x: number) => (x >= 0 ? tc(L('N', 'LU')) : tc(L('S', 'LS')))
  const ew = (x: number) => (x >= 0 ? tc(L('E', 'BT')) : tc(L('W', 'BB')))
  return (
    <Frame name="eaglobe">
      <DayControl value={n} onChange={setN} />
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('time', 'waktu'))} <b>{clock(ut)} UTC · {clock(jktHour)} WIB</b>
          <Range min={0} max={23.75} step={0.25} native={{ type: 'time', get: (q) => timeText(q), set: (s) => timeHours(s) }} value={ut} aria-label={tc(L('time in UTC', 'waktu dalam UTC'))} aria-valuetext={`${clock(ut)} UTC`} onChange={(e) => setUt(Number(e.target.value))} />
        </label>
      </div>
      <div className="chips" role="group" aria-label={tc(L('view', 'sudut pandang'))}>
        {VIEWS.map((v) => (
          <button key={v.key} type="button" className={`chip${vk === v.key ? ' on' : ''}`} aria-pressed={vk === v.key} onClick={() => setVk(v.key)}>
            {tc(v.label)}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 340 340"
        role="img"
        aria-label={tc(
          L(
            `A globe on ${date(n)} at ${clock(ut)} UTC. The Sun is overhead at ${fx(Math.abs(sub.lat), '.', 1)} degrees ${sub.lat >= 0 ? 'north' : 'south'}, ${fx(Math.abs(sub.lon), '.', 1)} degrees ${sub.lon >= 0 ? 'east' : 'west'}. In Jakarta it is ${status.en}.`,
            `Globe pada ${date(n)} pukul ${clock(ut)} UTC. Matahari tepat di atas titik ${fx(Math.abs(sub.lat), ',', 1)} derajat ${sub.lat >= 0 ? 'lintang utara' : 'lintang selatan'}, ${fx(Math.abs(sub.lon), ',', 1)} derajat ${sub.lon >= 0 ? 'bujur timur' : 'bujur barat'}. Di Jakarta sedang ${status.id}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '6px auto' }}
      >
        <circle cx={C} cy={C} r={R} fill="#9fd0ee" />
        <path d={area(LAND_RINGS.flatMap((r) => clipRing(r, w)))} fill="#86b36a" stroke="#47703a" strokeWidth={0.5} />
        {[0, 23.44, -23.44, 66.56, -66.56].map((lat) =>
          parallel(lat).map((run, i) => (
            <polyline key={`${lat}-${i}`} points={run.map(XY).join(' ')} fill="none" stroke="#24506b" strokeWidth={lat === 0 ? 1.2 : 0.8} strokeDasharray={lat === 0 ? undefined : '3 3'} strokeOpacity={0.8} />
          )),
        )}
        <path d={night(90 - 0.83)} fill="#06122b" fillOpacity={0.35} />
        <path d={night(84)} fill="#06122b" fillOpacity={0.22} />
        <path d={night(72)} fill="#06122b" fillOpacity={0.22} />
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--fig-muted)" />
        {jkt && <circle cx={jkt.x} cy={jkt.y} r={4} fill="#ff9f43" stroke="#222" strokeWidth={0.8} />}
        {sunPt && <circle cx={sunPt.x} cy={sunPt.y} r={7} fill="#ffd93b" stroke="#7a5a00" strokeWidth={1.2} />}
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('Yellow: the Sun is straight overhead. Orange: Jakarta. Dashed: the tropics and the polar circles. Darker bands: twilight and night.', 'Kuning: Matahari tepat di atas kepala. Oranye: Jakarta. Garis putus-putus: garis balik dan lingkaran kutub. Pita yang makin gelap: senja dan malam.'))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Sun overhead at', 'Matahari tepat di atas'))} <b>{fx(Math.abs(sub.lat), sep, 1)}° {ns(sub.lat)}, {fx(Math.abs(sub.lon), sep, 1)}° {ew(sub.lon)}</b>
        </p>
        <p>
          {tc(L('Jakarta', 'Jakarta'))}: <b>{tc(status)}</b> ({tc(L('Sun altitude', 'tinggi Matahari'))} {fx(jktAlt, sep, 1)}°), {tc(L('day length', 'panjang siang'))} {fx(dayLength(JAKARTA.lat, s.dec), sep, 2)} {tc(L('h', 'jam'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the sidereal and the solar day */

export function EarthDay() {
  const { tc } = useI18n()
  const sep = useSep()
  const [year, setYear] = useState(8)
  const [turns, setTurns] = useState(1)
  const [pk, setPk] = useState('earth')
  // a toy planet: `year` turns against the stars make one orbit
  const orbit = (360 * turns) / year
  const sunDays = turns - turns / year
  const cx = 170
  const cy = 120
  const Ro = 88
  const place = (deg: number) => ({ x: cx - Ro * Math.cos(deg * RAD), y: cy + Ro * Math.sin(deg * RAD) })
  const at0 = place(0)
  const now = place(orbit)
  // the marked meridian turns against the stars: it started facing the Sun (to the right of the start) and each whole
  // turn it faces right again
  const face = 360 * turns
  const toSun = (Math.atan2(now.y - cy, cx - now.x) / RAD + 360) % 360
  const p = PLANETS.find((x) => x.key === pk) as (typeof PLANETS)[number]
  const sol = solarDay(p.rotation, p.year * 24)
  const hours = (h: number) => (Math.abs(h) > 200 ? `${fx(Math.abs(h) / 24, sep, 2)} ${tc(L('days', 'hari'))}` : `${fx(Math.abs(h), sep, 3)} ${tc(L('h', 'jam'))}`)
  return (
    <Frame name="eaday">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('toy planet: turns against the stars in one orbit', 'planet mainan: putaran terhadap bintang dalam satu orbit'))} <b>{year}</b>
          <Range min={4} max={36} step={1} value={year} aria-label={tc(L('turns in one orbit', 'putaran dalam satu orbit'))} onChange={(e) => { setYear(Number(e.target.value)); setTurns((t) => Math.min(t, Number(e.target.value))) }} />
        </label>
        <label className="lbl slider">
          {tc(L('turns made', 'putaran yang sudah dilakukan'))} <b>{turns}</b>
          <Range min={0} max={year} step={1} value={turns} aria-label={tc(L('turns made', 'putaran yang sudah dilakukan'))} onChange={(e) => setTurns(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox="0 0 340 240"
        role="img"
        aria-label={tc(
          L(
            `After ${turns} ${turns === 1 ? 'turn' : 'turns'} against the stars the planet has gone ${fx(orbit, '.', 0)} degrees round the Sun, and the marked side has seen ${fx(sunDays, '.', 2)} solar days.`,
            `Setelah ${turns} putaran terhadap bintang, planet sudah mengelilingi Matahari ${fx(orbit, ',', 0)} derajat, dan sisi yang ditandai sudah mengalami ${fx(sunDays, ',', 2)} hari matahari.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '6px auto' }}
      >
        <circle cx={cx} cy={cy} r={Ro} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 4" />
        <circle cx={cx} cy={cy} r={15} fill="var(--fig-c)" />
        <circle cx={at0.x} cy={at0.y} r={11} fill="none" stroke="var(--fig-muted)" />
        <line x1={at0.x} y1={at0.y} x2={at0.x + 20} y2={at0.y} stroke="var(--fig-muted)" strokeWidth={2} />
        <circle cx={now.x} cy={now.y} r={13} fill="var(--fig-a)" />
        <line x1={now.x} y1={now.y} x2={now.x + 30 * Math.cos(face * RAD)} y2={now.y - 30 * Math.sin(face * RAD)} stroke="var(--text)" strokeWidth={3} />
        <line x1={now.x} y1={now.y} x2={now.x + 34 * Math.cos(toSun * RAD)} y2={now.y - 34 * Math.sin(toSun * RAD)} stroke="var(--fig-c)" strokeWidth={2} strokeDasharray="4 3" />
        <text x={336} y={14} fontSize={11} textAnchor="end" fill="var(--fig-muted)">
          {tc(L('a distant star →', 'bintang jauh →'))}
        </text>
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('Solid line: the marked side of the planet. Dashed: the direction to the Sun.', 'Garis penuh: sisi planet yang ditandai. Putus-putus: arah ke Matahari.'))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('turns against the stars', 'putaran terhadap bintang'))}: <b>{turns}</b> · {tc(L('solar days', 'hari matahari'))}: <b>{fx(sunDays, sep, 2)}</b>
        </p>
        <p>
          <Tex src={`\\text{${tc(L('one solar day', 'satu hari matahari'))}} = \\frac{${year}}{${year}-1}\\ \\text{${tc(L('turns', 'putaran'))}}`} />
        </p>
      </div>
      <div className="chips" role="group" aria-label={tc(L('real planet', 'planet sebenarnya'))}>
        {PLANETS.map((x) => (
          <button key={x.key} type="button" className={`chip${pk === x.key ? ' on' : ''}`} aria-pressed={pk === x.key} onClick={() => setPk(x.key)}>
            {tc(L(x.en, x.id))}
          </button>
        ))}
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('turn against the stars', 'putaran terhadap bintang'))}: <b>{hours(p.rotation)}</b>
          {p.rotation < 0 && ` (${tc(L('backward', 'berlawanan arah'))})`} · {tc(L('year', 'tahun'))}: <b>{fx(p.year, sep, 1)} {tc(L('days', 'hari'))}</b>
        </p>
        <p className="okline">
          {tc(L('solar day', 'hari matahari'))}: <b>{hours(sol)}</b>
          {sol < 0 && ` (${tc(L('the Sun rises in the west', 'Matahari terbit di barat'))})`}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. the seasons */

const CITIES: { key: string; label: Loc; lat: number }[] = [
  { key: 'jakarta', label: L('Jakarta', 'Jakarta'), lat: -6.2 },
  { key: 'equator', label: L('equator', 'khatulistiwa'), lat: 0 },
  { key: 'tokyo', label: L('Tokyo', 'Tokyo'), lat: 35.7 },
  { key: 'london', label: L('London', 'London'), lat: 51.5 },
  { key: 'tromso', label: L('Tromsø', 'Tromsø'), lat: 69.7 },
  { key: 'sydney', label: L('Sydney', 'Sydney'), lat: -33.9 },
]

export function EarthSeasons() {
  const { tc } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [n, setN] = useState(MARKS[1].n)
  const [lat, setLat] = useState(-6.2)
  const s = useMemo(() => sunAt(dayStart(n) + 0.5), [n])
  const len = dayLength(lat, s.dec)
  const noon = noonAltitude(lat, s.dec)
  const sideName = noon.side === 'north' ? L('in the north', 'di utara') : noon.side === 'south' ? L('in the south', 'di selatan') : L('overhead', 'tepat di atas kepala')
  const ns = (x: number) => (x >= 0 ? tc(L('N', 'LU')) : tc(L('S', 'LS')))
  // the orbit seen from above the North Pole of the ecliptic: Earth at heliocentric longitude λ + 180°, and the
  // North Pole of Earth always leaning toward longitude 90° (up)
  const h = (s.lon + 180) * RAD
  const ex = 170 + 120 * Math.cos(h)
  const ey = 80 - 56 * Math.sin(h)
  // the sun path: altitude against solar time
  const W = 340
  const X = (t: number) => 28 + ((t + 12) / 24) * (W - 38)
  const Y = (a: number) => 112 - a * 1.05
  const path = Array.from({ length: 97 }, (_, i) => {
    const t = -12 + i * 0.25
    return `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(sunAltitude(lat, s.dec, t)).toFixed(1)}`
  }).join('')
  return (
    <Frame name="easeason">
      <DayControl value={n} onChange={setN} />
      <div className="chips" role="group" aria-label={tc(L('place', 'tempat'))}>
        {CITIES.map((c) => (
          <button key={c.key} type="button" className={`chip${lat === c.lat ? ' on' : ''}`} aria-pressed={lat === c.lat} onClick={() => setLat(c.lat)}>
            {tc(c.label)}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('latitude', 'lintang'))} <b>{fx(Math.abs(lat), sep, 1)}° {ns(lat)}</b>
          <Range min={-90} max={90} step={0.1} value={lat} aria-label={tc(L('latitude', 'lintang'))} aria-valuetext={`${Math.abs(lat).toFixed(1)}° ${ns(lat)}`} onChange={(e) => setLat(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox="0 0 340 160"
        role="img"
        aria-label={tc(
          L(
            `The orbit seen from above: on ${date(n)} the North Pole leans ${s.dec > 1 ? 'toward' : s.dec < -1 ? 'away from' : 'neither toward nor away from'} the Sun, and the Sun's declination is ${fx(s.dec, '.', 1)} degrees.`,
            `Orbit dilihat dari atas: pada ${date(n)} Kutub Utara ${s.dec > 1 ? 'condong ke arah' : s.dec < -1 ? 'condong menjauhi' : 'tidak condong ke atau menjauhi'} Matahari, dan deklinasi Matahari ${fx(s.dec, ',', 1)} derajat.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '6px auto' }}
      >
        <ellipse cx={170} cy={80} rx={120} ry={56} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 4" />
        <circle cx={170} cy={80} r={14} fill="var(--fig-c)" />
        {[
          { a: 180, t: L('20 Mar', '20 Mar') },
          { a: 270, t: L('21 Jun', '21 Jun') },
          { a: 0, t: L('23 Sep', '23 Sep') },
          { a: 90, t: L('22 Dec', '22 Des') },
        ].map((m) => (
          <text key={m.a} x={170 + 142 * Math.cos(m.a * RAD)} y={80 - 70 * Math.sin(m.a * RAD) + 4} fontSize={11} textAnchor="middle" fill="var(--fig-muted)">
            {tc(m.t)}
          </text>
        ))}
        <circle cx={ex} cy={ey} r={11} fill="var(--fig-a)" />
        <line x1={ex} y1={ey + 16} x2={ex} y2={ey - 20} stroke="var(--text)" strokeWidth={2} />
        <text x={ex + 4} y={ey - 18} fontSize={11} fill="var(--text)">
          {tc(L('N', 'U'))}
        </text>
      </svg>
      <svg
        viewBox={`0 0 ${W} 215`}
        role="img"
        aria-label={tc(
          L(
            `The altitude of the Sun through the day: highest ${fx(noon.alt, '.', 1)} degrees at noon, above the horizon for ${fx(len, '.', 2)} hours.`,
            `Tinggi Matahari sepanjang hari: paling tinggi ${fx(noon.alt, ',', 1)} derajat saat tengah hari, di atas ufuk selama ${fx(len, ',', 2)} jam.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 420, display: 'block', margin: '6px auto' }}
      >
        <rect x={28} y={Y(0)} width={W - 38} height={Y(-90) - Y(0)} fill="var(--fig-muted)" fillOpacity={0.18} />
        {[90, 45, 0, -45, -90].map((a) => (
          <g key={a}>
            <line x1={28} x2={W - 10} y1={Y(a)} y2={Y(a)} stroke="var(--fig-muted)" strokeWidth={a === 0 ? 1.5 : 0.6} strokeDasharray={a === 0 ? undefined : '2 4'} />
            <text x={24} y={Y(a) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
              {fx(a, sep, 0)}°
            </text>
          </g>
        ))}
        {[-12, -6, 0, 6, 12].map((t) => (
          <text key={t} x={X(t)} y={212} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {clock(t + 12 === 24 ? 23.999 : t + 12)}
          </text>
        ))}
        <path d={path} fill="none" stroke="var(--fig-b)" strokeWidth={3} />
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('Time is solar time: the Sun is highest at 12:00.', 'Waktu yang dipakai waktu matahari: Matahari paling tinggi pukul 12:00.'))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('declination of the Sun', 'deklinasi Matahari'))}: <b>{fx(s.dec, sep, 2)}°</b> · {tc(L('distance', 'jarak'))}: <b>{fx(s.dist / 1e6, sep, 2)} {tc(L('million km', 'juta km'))}</b> ({fx(s.dist / AU_KM, sep, 4)} AU)
        </p>
        <p>
          {tc(L('noon altitude', 'tinggi saat tengah hari'))}: <b>{fx(noon.alt, sep, 1)}°</b> {tc(sideName)}
        </p>
        <p className="okline">
          {len === 0
            ? tc(L('Polar night: the Sun does not rise.', 'Malam kutub: Matahari tidak terbit.'))
            : len === 24
              ? tc(L('Midnight sun: the Sun does not set.', 'Matahari tengah malam: Matahari tidak terbenam.'))
              : tc(L(`Daylight ${fx(len, sep, 2)} h: sunrise ${clock(12 - len / 2)}, sunset ${clock(12 + len / 2)} (solar time).`, `Siang ${fx(len, sep, 2)} jam: terbit ${clock(12 - len / 2)}, terbenam ${clock(12 + len / 2)} (waktu matahari).`))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. the equation of time */

const NOON_PLACES: { key: string; label: Loc; lon: number; tz: number; zone: string }[] = [
  { key: 'jakarta', label: L('Jakarta', 'Jakarta'), lon: 106.83, tz: 7, zone: 'WIB' },
  { key: 'surabaya', label: L('Surabaya', 'Surabaya'), lon: 112.75, tz: 7, zone: 'WIB' },
  { key: 'bandaaceh', label: L('Banda Aceh', 'Banda Aceh'), lon: 95.32, tz: 7, zone: 'WIB' },
  { key: 'makassar', label: L('Makassar', 'Makassar'), lon: 119.43, tz: 8, zone: 'WITA' },
  { key: 'jayapura', label: L('Jayapura', 'Jayapura'), lon: 140.7, tz: 9, zone: 'WIT' },
]

export function EarthAnalemma() {
  const { tc } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [n, setN] = useState(dayNumber(11, 3))
  const [pk, setPk] = useState('jakarta')
  const pts = useMemo(() => analemma(YEAR), [])
  const here = pts[n]
  const p = NOON_PLACES.find((x) => x.key === pk) as (typeof NOON_PLACES)[number]
  const noon = solarNoonClock(p.lon, p.tz, here.eot)
  const X = (e: number) => 170 + e * 8
  const Y = (d: number) => 140 - d * 5.2
  const loop = pts.map((q, i) => `${i ? 'L' : 'M'}${X(q.eot).toFixed(1)},${Y(q.dec).toFixed(1)}`).join('') + 'Z'
  const firsts = Array.from({ length: 12 }, (_, m) => dayNumber(m + 1, 1))
  return (
    <Frame name="eaanalemma">
      <DayControl value={n} onChange={setN} />
      <div className="chips" role="group" aria-label={tc(L('place', 'tempat'))}>
        {NOON_PLACES.map((x) => (
          <button key={x.key} type="button" className={`chip${pk === x.key ? ' on' : ''}`} aria-pressed={pk === x.key} onClick={() => setPk(x.key)}>
            {tc(x.label)}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 340 285"
        role="img"
        aria-label={tc(
          L(
            `The analemma of ${YEAR}. On ${date(n)} the sundial is ${fx(Math.abs(here.eot), '.', 1)} minutes ${here.eot >= 0 ? 'ahead of' : 'behind'} mean time and the Sun's declination is ${fx(here.dec, '.', 1)} degrees.`,
            `Analemma ${YEAR}. Pada ${date(n)} jam matahari ${fx(Math.abs(here.eot), ',', 1)} menit ${here.eot >= 0 ? 'lebih cepat' : 'lebih lambat'} daripada waktu rata-rata dan deklinasi Matahari ${fx(here.dec, ',', 1)} derajat.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 400, display: 'block', margin: '6px auto' }}
      >
        <line x1={X(0)} x2={X(0)} y1={8} y2={272} stroke="var(--fig-muted)" />
        <line x1={14} x2={326} y1={Y(0)} y2={Y(0)} stroke="var(--fig-muted)" />
        {[-15, -10, -5, 5, 10, 15].map((e) => (
          <text key={e} x={X(e)} y={Y(0) + 13} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {fx(e, sep, 0)}
          </text>
        ))}
        {[-20, -10, 10, 20].map((d) => (
          <text key={d} x={X(0) - 4} y={Y(d) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {fx(d, sep, 0)}°
          </text>
        ))}
        <path d={loop} fill="none" stroke="var(--fig-a)" strokeWidth={2.5} />
        {firsts.map((f, m) => (
          <g key={f}>
            <circle cx={X(pts[f].eot)} cy={Y(pts[f].dec)} r={2.5} fill="var(--text)" />
            <text x={X(pts[f].eot) + (pts[f].eot >= 0 ? 6 : -6)} y={Y(pts[f].dec) + 3} fontSize={9} textAnchor={pts[f].eot >= 0 ? 'start' : 'end'} fill="var(--fig-muted)">
              {tc(MONTHS[m])}
            </text>
          </g>
        ))}
        <circle cx={X(here.eot)} cy={Y(here.dec)} r={7} fill="var(--fig-b)" stroke="var(--text)" strokeWidth={1} />
        <text x={326} y={280} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
          {tc(L('sundial minus clock, minutes →', 'jam matahari − jam rata-rata, menit →'))}
        </text>
        <text x={X(0) + 6} y={12} fontSize={10} fill="var(--fig-muted)">
          {tc(L('declination', 'deklinasi'))}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('equation of time', 'perata waktu'))}: <b>{fx(here.eot, sep, 1)} {tc(L('min', 'menit'))}</b> · {tc(L('declination', 'deklinasi'))}: <b>{fx(here.dec, sep, 1)}°</b>
        </p>
        <p className="okline">
          {tc(L(`In ${p.label.en} the Sun crosses the meridian at ${clock(noon)} ${p.zone}.`, `Di ${p.label.id} Matahari melintasi meridian pukul ${clock(noon)} ${p.zone}.`))}
        </p>
        <p>
          <Tex src={`t = 12 + ${p.tz} - \\frac{${fx(p.lon, sep, 2).replace(',', '{,}')}}{15} - \\frac{E}{60}`} />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. Foucault's pendulum */

export function EarthFoucault() {
  const { tc } = useI18n()
  const sep = useSep()
  const [lat, setLat] = useState(48.85)
  const [hours, setHours] = useState(6)
  const rate = foucaultRate(lat)
  const turned = rate * hours
  const period = foucaultPeriod(lat)
  const ns = (x: number) => (x >= 0 ? tc(L('N', 'LU')) : tc(L('S', 'LS')))
  const places: { key: string; label: Loc; lat: number }[] = [
    { key: 'pole', label: L('North Pole', 'Kutub Utara'), lat: 90 },
    { key: 'paris', label: L('Paris', 'Paris'), lat: 48.85 },
    { key: 'cairo', label: L('Cairo', 'Kairo'), lat: 30 },
    { key: 'jakarta', label: L('Jakarta', 'Jakarta'), lat: -6.2 },
    { key: 'equator', label: L('equator', 'khatulistiwa'), lat: 0 },
    { key: 'sydney', label: L('Sydney', 'Sydney'), lat: -33.9 },
  ]
  const C = 130
  const R = 110
  const line = (deg: number, key: number | string, strong = false) => {
    const a = deg * RAD
    return <line key={key} x1={C - R * Math.sin(a)} y1={C + R * Math.cos(a)} x2={C + R * Math.sin(a)} y2={C - R * Math.cos(a)} stroke={strong ? 'var(--fig-b)' : 'var(--fig-muted)'} strokeWidth={strong ? 3.5 : 0.8} />
  }
  const steps = Math.floor(hours)
  return (
    <Frame name="eafoucault">
      <div className="chips" role="group" aria-label={tc(L('place', 'tempat'))}>
        {places.map((p) => (
          <button key={p.key} type="button" className={`chip${lat === p.lat ? ' on' : ''}`} aria-pressed={lat === p.lat} onClick={() => setLat(p.lat)}>
            {tc(p.label)}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('latitude', 'lintang'))} <b>{fx(Math.abs(lat), sep, 2)}° {ns(lat)}</b>
          <Range min={-90} max={90} step={0.05} value={lat} aria-label={tc(L('latitude', 'lintang'))} onChange={(e) => setLat(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('hours', 'jam'))} <b>{fx(hours, sep, 1)}</b>
          <Range min={0} max={36} step={0.5} value={hours} aria-label={tc(L('hours since the start', 'jam sejak mulai'))} onChange={(e) => setHours(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox="0 0 260 275"
        role="img"
        aria-label={tc(
          L(
            `The floor under the pendulum, seen from above: after ${fx(hours, '.', 1)} hours the swing plane has turned ${fx(Math.abs(turned), '.', 1)} degrees${turned === 0 ? '' : turned > 0 ? ' clockwise' : ' counterclockwise'}.`,
            `Lantai di bawah bandul dilihat dari atas: setelah ${fx(hours, ',', 1)} jam bidang ayun sudah berputar ${fx(Math.abs(turned), ',', 1)} derajat${turned === 0 ? '' : turned > 0 ? ' searah jarum jam' : ' berlawanan arah jarum jam'}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 300, display: 'block', margin: '6px auto' }}
      >
        <circle cx={C} cy={C} r={R + 4} fill="var(--surface)" stroke="var(--fig-muted)" />
        {Array.from({ length: steps + 1 }, (_, i) => line(rate * i, i))}
        {line(turned, 'now', true)}
        <circle cx={C} cy={C} r={4} fill="var(--text)" />
        <text x={C} y={C - R - 8} fontSize={11} textAnchor="middle" fill="var(--fig-muted)">
          {tc(L('north', 'utara'))}
        </text>
        <text x={C} y={270} fontSize={11} textAnchor="middle" fill="var(--fig-muted)">
          {tc(L('thin lines: one each hour', 'garis tipis: satu tiap jam'))}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\text{${tc(L('rate', 'laju'))}} = 15{${sep === ',' ? '{,}' : '.'}}041^\\circ\\sin(${fx(lat, sep, 2).replace(',', '{,}').replace('−', '-')}^\\circ) = ${fx(rate, sep, 3).replace(',', '{,}').replace('−', '-')}^\\circ/\\text{${tc(L('h', 'jam'))}}`} />
        </p>
        <p>
          {tc(L('turned', 'sudah berputar'))}: <b>{fx(Math.abs(turned), sep, 1)}°</b>{' '}
          {turned === 0 ? '' : tc(turned > 0 ? L('clockwise', 'searah jarum jam') : L('counterclockwise', 'berlawanan arah jarum jam'))}
        </p>
        <p className="okline">
          {Number.isFinite(period)
            ? tc(L(`One full turn takes ${fx(period, sep, 1)} h (${fx(period / 24, sep, 2)} days).`, `Satu putaran penuh memerlukan ${fx(period, sep, 1)} jam (${fx(period / 24, sep, 2)} hari).`))
            : tc(L('On the equator the swing plane does not turn.', 'Di khatulistiwa bidang ayun tidak berputar.'))}
        </p>
      </div>
    </Frame>
  )
}
