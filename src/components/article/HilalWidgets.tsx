import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  INDONESIA,
  city,
  conjunctionNear,
  dayKey,
  firstDayLocal,
  hilalAt,
  jdOfDate,
  khgt,
  khgtLocal,
  mabims,
  mabimsOld,
  msFromJd,
  refraction,
  skyAt,
  sunset,
  wujud,
  type Day,
  type Hilal,
  type Place,
} from '../../lib/hilal'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/* ------------------------------------------------------------------------ shared */

/** A number with `digits` decimals, the reader's decimal mark and a true minus sign. */
function fx(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  const s = (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  return (sep === ',' ? s.replace('.', ',') : s).replace(/^-/, '−')
}
const RAD = Math.PI / 180

/** The evenings the widgets offer: the 29th of the month before, as the Indonesian calendar counts it. */
interface Evening {
  key: string
  y: number
  m: number
  d: number
  month: Loc
}
const EVENINGS: Evening[] = [
  { key: 'e0', y: 2025, m: 2, d: 28, month: L('Ramadan 1446', 'Ramadan 1446') },
  { key: 'e1', y: 2026, m: 2, d: 17, month: L('Ramadan 1447', 'Ramadan 1447') },
  { key: 'e2', y: 2026, m: 2, d: 18, month: L('Ramadan 1447', 'Ramadan 1447') },
  { key: 'e3', y: 2026, m: 3, d: 19, month: L('Shawwal 1447', 'Syawal 1447') },
  { key: 'e4', y: 2027, m: 2, d: 7, month: L('Ramadan 1448', 'Ramadan 1448') },
  { key: 'e5', y: 2027, m: 3, d: 8, month: L('Shawwal 1448', 'Syawal 1448') },
]
const MONTHS: Loc[] = [
  L('Jan', 'Jan'), L('Feb', 'Feb'), L('Mar', 'Mar'), L('Apr', 'Apr'), L('May', 'Mei'), L('Jun', 'Jun'),
  L('Jul', 'Jul'), L('Aug', 'Agu'), L('Sep', 'Sep'), L('Oct', 'Okt'), L('Nov', 'Nov'), L('Dec', 'Des'),
]
const WEEKDAYS: Loc[] = [L('Sun', 'Min'), L('Mon', 'Sen'), L('Tue', 'Sel'), L('Wed', 'Rab'), L('Thu', 'Kam'), L('Fri', 'Jum'), L('Sat', 'Sab')]

function useDates() {
  const { tc } = useI18n()
  const short = (d: Day) => `${d.d} ${tc(MONTHS[d.m - 1])} ${d.y}`
  const long = (d: Day) => `${tc(WEEKDAYS[new Date(Date.UTC(d.y, d.m - 1, d.d)).getUTCDay()])}, ${short(d)}`
  return { short, long }
}

/** Places the sky and the plane offer, with their standard time zones for the clock. */
const SKY_PLACES: { key: string; tz: number; zone: string }[] = [
  { key: 'lhoknga', tz: 7, zone: 'WIB' },
  { key: 'jakarta', tz: 7, zone: 'WIB' },
  { key: 'merauke', tz: 9, zone: 'WIT' },
  { key: 'kualalumpur', tz: 8, zone: 'MYT' },
  { key: 'mecca', tz: 3, zone: 'AST' },
  { key: 'istanbul', tz: 3, zone: 'TRT' },
  { key: 'darwin', tz: 9.5, zone: 'ACST' },
  { key: 'hooperbay', tz: -9, zone: 'AKST' },
]
const clockAt = (jd: number, tz: number) => {
  const t = new Date(msFromJd(jd) + tz * 3600000)
  return `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`
}

function EveningChips({ value, onChange }: { value: string; onChange: (k: string) => void }) {
  const { tc } = useI18n()
  const { short } = useDates()
  return (
    <div className="chips" role="group" aria-label={tc(L('evening', 'sore'))}>
      {EVENINGS.map((e) => (
        <button key={e.key} type="button" className={`chip${value === e.key ? ' on' : ''}`} aria-pressed={value === e.key} onClick={() => onChange(e.key)}>
          {short({ y: e.y, m: e.m, d: e.d })} <span className="small">· {tc(e.month)}</span>
        </button>
      ))}
    </div>
  )
}

/** The lit part of a disk of radius r at (cx, cy) with the bright limb toward +x; c = cos(elongation). */
function litPath(cx: number, cy: number, r: number, c: number): string {
  const rx = Math.max(0.001, Math.abs(c) * r)
  return `M${cx.toFixed(2)},${(cy - r).toFixed(2)} A${r},${r} 0 0 1 ${cx.toFixed(2)},${(cy + r).toFixed(2)} A${rx.toFixed(2)},${r} 0 0 ${c > 0 ? 0 : 1} ${cx.toFixed(2)},${(cy - r).toFixed(2)} Z`
}

const Mark = ({ ok }: { ok: boolean }) => <b className={ok ? 'okline' : undefined}>{ok ? '✓' : '✗'}</b>

/* ------------------------------------------------------------------------ 1. the sky at sunset */

export function HilalSky() {
  const { tc } = useI18n()
  const sep = useSep()
  const [ev, setEv] = useState('e3')
  const [pk, setPk] = useState('lhoknga')
  const [after, setAfter] = useState(0)
  const e = EVENINGS.find((x) => x.key === ev) as Evening
  const sp = SKY_PLACES.find((x) => x.key === pk) as (typeof SKY_PLACES)[number]
  const place = city(pk)
  const h = useMemo(() => hilalAt(place, e.y, e.m, e.d), [place, e])
  const sky = useMemo(() => skyAt(h.sunset + after / 1440, place), [h, after, place])
  // the western horizon, 40° wide around due west, 18° high; one degree is 8.5 units
  const W = 340
  const s = 8.5
  const yH = 150
  const X = (az: number) => W / 2 + (az - 270) * s
  const Y = (alt: number) => yH - alt * s
  const sunAlt = sky.sun.alt + refraction(sky.sun.alt)
  const moonAlt = sky.moon.alt + refraction(sky.moon.alt)
  const [sx, sy] = [X(sky.sun.az), Y(sunAlt)]
  const [mx, my] = [X(sky.moon.az), Y(moonAlt)]
  const toward = (Math.atan2(sy - my, sx - mx) * 180) / Math.PI
  const r = 9
  // the real crescent is far too thin to draw; thicken it, keeping thicker for a larger elongation
  const shown = Math.min(90, 25 + 3 * sky.elongTopo)
  const moonUp = moonAlt > -0.3
  const rows: [Loc, string][] = [
    [L('conjunction', 'konjungsi (ijtimak)'), `${new Date(msFromJd(h.conjunction)).toISOString().slice(0, 16).replace('T', ' ')} UT`],
    [L('sunset', 'Matahari terbenam'), `${clockAt(h.sunset, sp.tz)} ${sp.zone}`],
    [L('moonset', 'Bulan terbenam'), `${clockAt(h.moonset, sp.tz)} ${sp.zone}`],
    [L('age of the Moon', 'umur Bulan'), `${fx(h.age, sep, 1)} ${tc(L('h', 'jam'))}`],
    [L('lag (moonset − sunset)', 'lag (Bulan terbenam − Matahari terbenam)'), `${fx(h.lag, sep, 0)} ${tc(L('min', 'menit'))}`],
    [L('altitude, observed (MABIMS)', 'tinggi teramati (MABIMS)'), `${fx(h.altObserved, sep, 2)}°`],
    [L('altitude, geocentric (KHGT)', 'tinggi geosentrik (KHGT)'), `${fx(h.altGeo, sep, 2)}°`],
    [L('elongation, geocentric', 'elongasi geosentrik'), `${fx(h.elongGeo, sep, 2)}°`],
    [L('elongation, topocentric', 'elongasi toposentrik'), `${fx(h.elongTopo, sep, 2)}°`],
    [L('lit part of the disk', 'bagian piringan yang terang'), `${fx(h.illum * 100, sep, 2)}%`],
  ]
  const zone: Record<Hilal['odehZone'], Loc> = {
    A: L('A: easy to see with the naked eye', 'A: mudah dilihat dengan mata telanjang'),
    B: L('B: visible to the eye in clear air', 'B: terlihat dengan mata bila udara jernih'),
    C: L('C: needs binoculars or a telescope', 'C: perlu binokular atau teleskop'),
    D: L('D: not visible even with a telescope', 'D: tidak terlihat walau dengan teleskop'),
  }
  return (
    <Frame name="hlsky">
      <EveningChips value={ev} onChange={setEv} />
      <div className="chips" role="group" aria-label={tc(L('place', 'tempat'))}>
        {SKY_PLACES.map((p) => (
          <button key={p.key} type="button" className={`chip${pk === p.key ? ' on' : ''}`} aria-pressed={pk === p.key} onClick={() => setPk(p.key)}>
            {tc(L(city(p.key).en, city(p.key).id))}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('minutes after sunset', 'menit setelah Matahari terbenam'))} <b>{after}</b>
          <Range min={0} max={60} step={1} value={after} aria-label={tc(L('minutes after sunset', 'menit setelah Matahari terbenam'))} onChange={(x) => setAfter(Number(x.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} 190`}
        role="img"
        aria-label={tc(
          L(
            `The western sky ${after} minutes after sunset. The Moon is ${fx(moonAlt, '.', 1)} degrees above the horizon and ${fx(sky.moon.az - sky.sun.az, '.', 1)} degrees of azimuth from the Sun, which is ${fx(-sunAlt, '.', 1)} degrees below the horizon.`,
            `Langit barat ${after} menit setelah Matahari terbenam. Bulan berada ${fx(moonAlt, ',', 1)} derajat di atas ufuk dan berselisih azimut ${fx(sky.moon.az - sky.sun.az, ',', 1)} derajat dari Matahari, yang berada ${fx(-sunAlt, ',', 1)} derajat di bawah ufuk.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 420, display: 'block', margin: '6px auto' }}
      >
        {[0, 3, 5, 10, 15].map((a) => (
          <g key={a}>
            <line x1={0} x2={W} y1={Y(a)} y2={Y(a)} stroke="var(--fig-muted)" strokeDasharray={a === 0 ? undefined : '2 4'} strokeWidth={a === 0 ? 1.6 : 0.8} />
            {a > 0 && (
              <text x={4} y={Y(a) - 3} fontSize={10} fill="var(--fig-muted)">
                {a}°
              </text>
            )}
          </g>
        ))}
        <rect x={0} y={yH} width={W} height={190 - yH} fill="var(--fig-muted)" fillOpacity={0.25} />
        {[260, 270, 280].map((az) => (
          <text key={az} x={X(az)} y={yH + 14} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {az === 270 ? tc(L('W', 'B')) : `${az}°`}
          </text>
        ))}
        <text x={X(252)} y={yH + 30} fontSize={10} fill="var(--fig-muted)">
          ← {tc(L('south', 'selatan'))}
        </text>
        <text x={X(288)} y={yH + 30} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
          {tc(L('north', 'utara'))} →
        </text>
        <circle cx={sx} cy={sy} r={r} fill="var(--fig-c)" opacity={sunAlt > -0.3 ? 1 : 0.35} />
        {moonUp && (
          <g>
            <circle cx={mx} cy={my} r={r} fill="var(--fig-muted)" fillOpacity={0.25} stroke="var(--fig-muted)" strokeWidth={0.6} />
            <path d={litPath(mx, my, r, Math.cos(shown * RAD))} transform={`rotate(${toward.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})`} fill="var(--text)" />
          </g>
        )}
        {!moonUp && (
          <text x={W / 2} y={30} fontSize={12} textAnchor="middle" fill="var(--fig-muted)">
            {tc(L('the Moon is below the horizon', 'Bulan sudah di bawah ufuk'))}
          </text>
        )}
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('The Sun and the Moon are drawn 4 times larger than they look and the crescent much thicker; it is turned toward the Sun.', 'Matahari dan Bulan digambar 4 kali lebih besar daripada yang tampak dan sabitnya jauh lebih tebal; sabit itu menghadap Matahari.'))}
      </p>
      <div className="gridwrap">
        <table className="rtable">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k.en}>
                <td>{tc(k)}</td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          <Mark ok={mabims(h)} /> MABIMS: <Tex src={`h \\ge 3^\\circ,\\ \\varepsilon \\ge 6${sep === ',' ? '{,}' : '.'}4^\\circ`} />
        </p>
        <p>
          <Mark ok={khgtLocal(h)} /> KHGT: <Tex src={`h_{\\text{geo}} \\ge 5^\\circ,\\ \\varepsilon \\ge 8^\\circ`} /> {tc(L('(at this place)', '(di tempat ini)'))}
        </p>
        <p>
          <Mark ok={wujud(h)} /> {tc(L('wujudul hilal: conjunction before sunset and the Moon setting after the Sun', 'wujudul hilal: konjungsi sebelum Matahari terbenam dan Bulan terbenam setelah Matahari'))}
        </p>
        <p>
          {tc(L('Odeh visibility zone', 'Zona visibilitas Odeh'))} {tc(zone[h.odehZone])}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the criteria in one picture */

export function HilalPlane() {
  const { tc } = useI18n()
  const sep = useSep()
  const [ev, setEv] = useState('e3')
  const [geo, setGeo] = useState(false)
  const e = EVENINGS.find((x) => x.key === ev) as Evening
  const pts = useMemo(
    () =>
      [...INDONESIA, city('kualalumpur'), city('mecca'), city('istanbul'), city('darwin'), city('hooperbay')].map((c) => ({ c, h: hilalAt(c, e.y, e.m, e.d) })),
    [e],
  )
  // elongation 0 to 14 across, altitude −3 to 14 up
  const W = 340
  const H = 250
  const x0 = 34
  const y0 = 220
  const sx = (W - x0 - 10) / 14
  const sy = (y0 - 12) / 17
  const X = (el: number) => x0 + Math.max(0, Math.min(14, el)) * sx
  const Y = (alt: number) => y0 - (Math.max(-3, Math.min(14, alt)) + 3) * sy
  const alt = (h: Hilal) => (geo ? h.altGeo : h.altObserved)
  const isIndo = (k: string) => INDONESIA.some((c) => c.key === k)
  const nMabims = pts.filter((p) => isIndo(p.c.key) && mabims(p.h)).length
  const best = pts.filter((p) => isIndo(p.c.key)).reduce((a, b) => (b.h.elongGeo > a.h.elongGeo ? b : a))
  return (
    <Frame name="hlplane">
      <EveningChips value={ev} onChange={setEv} />
      <div className="chips" role="group" aria-label={tc(L('altitude', 'tinggi'))}>
        <button type="button" className={`chip${!geo ? ' on' : ''}`} aria-pressed={!geo} onClick={() => setGeo(false)}>
          {tc(L('observed altitude (MABIMS)', 'tinggi teramati (MABIMS)'))}
        </button>
        <button type="button" className={`chip${geo ? ' on' : ''}`} aria-pressed={geo} onClick={() => setGeo(true)}>
          {tc(L('geocentric altitude (KHGT)', 'tinggi geosentrik (KHGT)'))}
        </button>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={tc(
          L(
            `Altitude against elongation at sunset for ${pts.length} places. ${nMabims} of the ${INDONESIA.length} Indonesian places meet MABIMS.`,
            `Tinggi terhadap elongasi saat Matahari terbenam untuk ${pts.length} tempat. ${nMabims} dari ${INDONESIA.length} tempat di Indonesia memenuhi MABIMS.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 420, display: 'block', margin: '6px auto' }}
      >
        {!geo && <rect x={X(6.4)} y={Y(14)} width={X(14) - X(6.4)} height={Y(3) - Y(14)} fill="var(--fig-a)" fillOpacity={0.18} stroke="var(--fig-a)" />}
        {geo && <rect x={X(8)} y={Y(14)} width={X(14) - X(8)} height={Y(5) - Y(14)} fill="var(--fig-c)" fillOpacity={0.18} stroke="var(--fig-c)" />}
        {!geo && <rect x={X(3)} y={Y(14)} width={X(14) - X(3)} height={Y(2) - Y(14)} fill="none" stroke="var(--fig-muted)" strokeDasharray="4 3" />}
        <line x1={x0} x2={W - 10} y1={Y(0)} y2={Y(0)} stroke="var(--fig-muted)" strokeWidth={1.4} />
        <line x1={x0} x2={x0} y1={Y(-3)} y2={Y(14)} stroke="var(--fig-muted)" />
        {[0, 2, 4, 6, 8, 10, 12, 14].map((v) => (
          <text key={`x${v}`} x={X(v)} y={y0 + 14} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {v}°
          </text>
        ))}
        {[-2, 0, 2, 4, 6, 8, 10, 12, 14].map((v) => (
          <text key={`y${v}`} x={x0 - 4} y={Y(v) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {fx(v, sep, 0)}°
          </text>
        ))}
        <text x={W - 12} y={y0 + 28} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
          {tc(L('geocentric elongation', 'elongasi geosentrik'))}
        </text>
        <text x={x0 + 4} y={Y(14) + 10} fontSize={10} fill="var(--fig-muted)">
          {tc(geo ? L('geocentric altitude', 'tinggi geosentrik') : L('observed altitude', 'tinggi teramati'))}
        </text>
        <text x={X(13.8)} y={Y(geo ? 5 : 3) - 4} fontSize={11} textAnchor="end" fill={geo ? 'var(--fig-c)' : 'var(--fig-a)'}>
          {geo ? 'KHGT 5°, 8°' : `MABIMS 3°, ${fx(6.4, sep, 1)}°`}
        </text>
        {!geo && (
          <text x={X(13.8)} y={Y(2) + 12} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {tc(L('old MABIMS 2°, 3°', 'MABIMS lama 2°, 3°'))}
          </text>
        )}
        {pts.map(({ c, h }) => (
          <circle key={c.key} cx={X(h.elongGeo)} cy={Y(alt(h))} r={isIndo(c.key) ? 4 : 5} fill={isIndo(c.key) ? 'var(--fig-a)' : 'var(--fig-b)'} stroke="var(--text)" strokeWidth={0.6} opacity={0.9} />
        ))}
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('Green dots: Indonesian places from Aceh to Papua. Orange: Kuala Lumpur, Mecca, Istanbul, Darwin and Hooper Bay (Alaska).', 'Titik hijau: tempat di Indonesia dari Aceh sampai Papua. Oranye: Kuala Lumpur, Makkah, Istanbul, Darwin, dan Hooper Bay (Alaska).'))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p className={nMabims > 0 ? 'okline' : undefined}>
          {nMabims > 0
            ? tc(L(`MABIMS is met at ${nMabims} of the ${INDONESIA.length} Indonesian places: the government can accept a sighting, and the month begins the next day.`, `MABIMS terpenuhi di ${nMabims} dari ${INDONESIA.length} tempat di Indonesia: pemerintah dapat menerima kesaksian rukyat, dan bulan baru dimulai besok.`))
            : tc(L(`MABIMS is met nowhere in Indonesia; the best place, ${best.c.en}, has ${fx(best.h.altObserved, sep, 2)}° and ${fx(best.h.elongGeo, sep, 2)}°. The month is completed to 30 days.`, `MABIMS tidak terpenuhi di mana pun di Indonesia; tempat terbaik, ${best.c.id}, memiliki ${fx(best.h.altObserved, sep, 2)}° dan ${fx(best.h.elongGeo, sep, 2)}°. Bulan berjalan digenapkan menjadi 30 hari.`))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. the world map */

/** Rough outlines of the land, [longitude, latitude], only to find one's way on the map. */
const LAND: [number, number][][] = [
  [[-168, 66], [-162, 70], [-156, 71.3], [-141, 69.6], [-128, 70], [-115, 68.5], [-95, 72], [-82, 73], [-80, 63], [-94, 59], [-90, 57], [-82, 52], [-79, 55], [-77, 62], [-70, 61], [-64, 60], [-61, 56], [-56, 52], [-60, 47], [-66, 45], [-70, 41.5], [-74, 40.5], [-76, 37], [-75.5, 35], [-81, 31.5], [-80, 27], [-80.4, 25.2], [-82, 26.5], [-83, 29.5], [-85, 30], [-90, 29.5], [-94, 29.5], [-97, 27.5], [-97.5, 22], [-96, 19], [-94.5, 18.3], [-91, 18.7], [-90, 21], [-87, 21.5], [-88, 16], [-84, 15.5], [-83.5, 11], [-81.5, 8.8], [-79.5, 9.5], [-77.5, 8.5], [-78, 7], [-80, 7.5], [-81.5, 8], [-85, 10], [-87.5, 13], [-92, 14.5], [-96, 15.7], [-101, 17.5], [-105.5, 20], [-105.5, 23], [-109, 25.5], [-112.5, 29], [-114.8, 31.5], [-114, 30], [-112, 27.5], [-110, 23], [-112, 24.5], [-114, 28], [-116, 30.5], [-117, 32.5], [-120.6, 34.5], [-122.5, 37.5], [-124, 40.5], [-124, 46], [-124.7, 48.4], [-123, 49], [-127.5, 50.5], [-130, 54], [-134, 57.5], [-140, 59.8], [-146, 60.5], [-152, 59], [-154, 57.5], [-158, 56.5], [-163, 54.8], [-162, 56], [-158, 58.5], [-162, 59], [-165, 61], [-164.5, 63], [-161, 64], [-165, 64.5], [-168, 65.6]],
  [[-73, 78], [-60, 82], [-30, 83.5], [-20, 80], [-18, 76], [-22, 70], [-30, 68], [-40, 65], [-44, 60], [-50, 63], [-54, 67], [-55, 71], [-58, 75], [-68, 76.5]],
  [[-80, 0], [-81, -5], [-79, -8], [-76.5, -14], [-71, -18.5], [-70.3, -23], [-71.5, -30], [-73.5, -37], [-74, -43], [-75.5, -48], [-74, -52.5], [-70, -55], [-66, -55], [-68.5, -52], [-69, -50], [-65.5, -47], [-67, -45.5], [-65, -42], [-62.5, -40.5], [-62, -38.8], [-57.5, -38], [-56.7, -36.3], [-58.5, -34.5], [-53.5, -34], [-48.5, -28], [-48.5, -26], [-44.5, -23.5], [-41, -22], [-39, -17.5], [-39, -13], [-35, -9], [-35, -5.5], [-38.5, -3.7], [-44, -2.5], [-50, 0], [-51, 4], [-54, 5.8], [-57, 6], [-61, 8.5], [-64, 10.5], [-68, 10.5], [-71.5, 12.4], [-73.5, 11.3], [-75.5, 10.5], [-77.3, 8.6], [-77.4, 7], [-77.8, 4], [-79, 1.5]],
  [[-17, 21], [-16.5, 24.5], [-13, 27.6], [-9.8, 30], [-9.5, 32.5], [-6, 35.8], [-2, 35.1], [3, 36.8], [10, 37.2], [11, 35], [10.5, 34], [15, 32.2], [19.5, 30.5], [20, 32.2], [23, 32.6], [29, 30.9], [32.3, 31.3], [34.2, 31.2], [34.5, 28], [33, 28], [32.5, 29.9], [35.5, 24], [37.2, 21], [38.5, 18], [39.5, 15.5], [43.3, 12.6], [44, 11], [51.2, 11.8], [51, 10], [48, 4.5], [44, 0], [41.5, -1.7], [39.2, -4.7], [39.5, -8], [40.5, -11], [40.5, -15], [37, -17.5], [35, -20], [35.5, -24], [32.8, -26], [32.5, -28.8], [30, -31.3], [27.5, -33.3], [22, -34], [18.5, -34.3], [18, -31.5], [16.5, -28.6], [15, -26.5], [14.4, -22.5], [11.8, -17.5], [13.8, -11], [13, -8.5], [12.2, -6], [9, -1], [9.7, 3.5], [8.5, 4.5], [5, 6], [1, 6], [-2, 4.8], [-7.5, 4.4], [-12.5, 7.5], [-13.5, 9.5], [-16.7, 12.5], [-17.4, 14.7], [-16.5, 16.5], [-16.2, 19]],
  [[-9.5, 43], [-9, 37], [-6, 36.2], [-1, 37], [3, 42], [8, 43.8], [12, 44], [15, 41], [18.5, 40], [17, 38], [16, 40], [13, 41.5], [12.5, 44.5], [14, 45.5], [19.5, 42], [20, 39.5], [23, 36.5], [24, 38], [23, 40.5], [26.5, 40.8], [29, 41], [26.5, 39.5], [27, 37], [30, 36.3], [36, 36.5], [35.8, 34], [34.3, 31.3], [34.6, 29.5], [35, 28], [37, 25], [39, 21.5], [42.5, 16.5], [43.4, 12.7], [45, 12.8], [52, 15.5], [55.5, 17.5], [57.8, 19.5], [59.8, 22.5], [56.3, 26.2], [56, 24.5], [52, 24], [51.5, 25.9], [50, 26.3], [48.5, 28.5], [48, 30], [50, 30], [51, 28], [54, 26.7], [57, 25.7], [61.5, 25.2], [66.5, 25.4], [67.5, 24], [70, 22.5], [72.7, 21], [73, 17], [74.6, 13], [76.3, 9.5], [77.5, 8], [78.2, 8.9], [79.8, 10.3], [80.2, 13.5], [82, 16.5], [86, 19.8], [87, 21.5], [89, 22], [91.5, 22.5], [92.3, 20.7], [94.3, 18], [94.2, 16], [97.6, 16.5], [98.6, 12], [98.3, 8.5], [100.3, 6.3], [101.2, 2.8], [103.5, 1.3], [104.2, 1.6], [103.4, 4.5], [102.2, 6.2], [100.5, 7.5], [99.2, 9.3], [100, 13.4], [102.5, 12.2], [104.8, 10.4], [106, 9], [109, 11.5], [109.3, 13.5], [108.2, 16.2], [106.5, 19], [108, 21.5], [110.5, 20.5], [113, 22.2], [117, 23.5], [120, 26.5], [122, 30], [121, 32], [120.5, 34], [119.2, 35], [122.5, 37], [121, 37.8], [118, 38.2], [118, 39.2], [121, 40.8], [122, 40.5], [121.3, 39], [125, 39.6], [126, 37.5], [126.5, 34.5], [129.3, 35.2], [129.5, 37], [128, 38.5], [129.7, 41], [132, 43], [135.5, 43.5], [140.5, 48.5], [141.4, 52.5], [137, 54], [135, 54.7], [140.5, 57.7], [149, 59.3], [155, 59.3], [156.5, 61.6], [160, 61], [163.5, 62.5], [163, 60], [160, 58], [156, 57], [156.5, 51], [160, 53], [163, 56], [163.4, 58], [170, 60], [179, 62.3], [179.9, 65], [179.9, 69], [176, 69.8], [170.6, 70], [160, 70.9], [152, 70.8], [140, 72.5], [129, 72.5], [122, 73], [113, 73.7], [110, 76.7], [104, 77.7], [98, 76.2], [89, 75.5], [80, 73.5], [71, 72.9], [66, 69], [60, 68.8], [55, 68.4], [45, 68.5], [43, 66.4], [38, 66], [33, 66.5], [34.5, 69.3], [28, 71], [20, 70], [15, 68.4], [12, 65], [5, 62], [5.5, 58.5], [8, 58], [10.5, 59.5], [12, 56], [10, 57.5], [8.3, 55.5], [8.6, 53.6], [5, 53.3], [3.5, 51.4], [1.6, 50.8], [-1.5, 49.6], [-4.7, 48.5], [-1.3, 46], [-1.5, 43.5], [-8, 43.7]],
  [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0.3, 53.5], [-1.6, 55.6], [-2, 57.6], [-3.3, 58.6], [-5, 58.6], [-6.2, 56.3], [-5, 55], [-3, 53.5], [-4.5, 53.3], [-5.2, 51.7]],
  [[-6, 52.2], [-6.2, 54], [-8.2, 55.2], [-10, 54.2], [-10.3, 51.8], [-8, 51.5]],
  [[-24, 65.5], [-22, 66.4], [-16, 66.5], [-13.6, 65.2], [-15, 64.3], [-18, 63.4], [-22.5, 63.8]],
  [[130.8, 31.2], [131.9, 33.2], [133.5, 33.5], [135, 33.8], [136.8, 34.3], [139, 34.8], [140.8, 35.7], [141, 38], [142, 39.5], [141.4, 41.4], [141.2, 43], [141.8, 45.4], [145.4, 43.3], [143.3, 42], [140.2, 41.4], [139.9, 40], [139, 38], [137, 37], [136, 36], [133, 35.5], [131, 34.3], [130, 33.2], [129.7, 31.8]],
  [[95.3, 5.6], [97.5, 5.2], [100.3, 2.5], [103.5, -1], [106, -3], [105.8, -5.8], [104.5, -5.8], [102, -4], [100.5, -1.5], [99, 0.5], [98, 2.2], [96.5, 3.7]],
  [[105.2, -6.8], [106.5, -6], [108.3, -6.3], [110.5, -6.7], [112.6, -6.9], [114.5, -7.7], [114.4, -8.7], [111, -8.2], [108, -7.8], [106, -7.4]],
  [[109, 1.5], [110, -1.2], [110.2, -2.9], [114.5, -3.6], [116.2, -3.7], [116.5, -1], [118, 0.8], [119, 2.4], [118, 4.5], [119.2, 5.4], [117.2, 6.9], [116, 6], [114, 4.5], [111.5, 2.6], [109.6, 2]],
  [[119.4, -5.5], [120.4, -5.6], [120.5, -2.5], [121.5, -1], [123.3, -1], [121.5, 0.5], [124.9, 1.5], [120.5, 1], [119.8, -0.3], [118.8, -2.8]],
  [[131, -1.2], [134, -0.8], [138, -1.6], [141, -2.6], [144.5, -3.8], [147.5, -6], [150, -10.5], [147, -10], [144, -8], [141, -9.1], [138, -8.3], [137.8, -5.3], [134.5, -4], [132.8, -4], [132, -2.8]],
  [[113.5, -22], [114, -26.5], [115, -34], [118, -35], [123, -33.9], [126, -32.3], [131, -31.5], [135.5, -34.8], [138, -34], [138.5, -35.5], [140, -37.5], [143.5, -38.8], [146.3, -39], [150, -37.5], [151.2, -33.9], [153.2, -30], [153, -25], [150.8, -22.5], [146.3, -19], [145.4, -15], [143.5, -14], [142.5, -10.7], [141.5, -13], [141.6, -16.6], [139.5, -17.4], [136.8, -15.9], [135.8, -13.5], [136.8, -12.2], [132.5, -11.5], [130, -13.2], [129.4, -15], [126, -14], [123.5, -16.8], [121, -19.5], [117, -20.6]],
  [[172.7, -34.4], [174.6, -36], [175.9, -37.3], [178.5, -37.7], [176.9, -39.6], [174.8, -41.3], [174.4, -39.4], [173.8, -39.2], [174.6, -37.2]],
  [[172.7, -40.5], [174.2, -41.7], [173, -43.8], [171.2, -44.5], [170.6, -45.9], [168.4, -46.6], [166.5, -46], [168, -44], [171.5, -41.8]],
  [[49.3, -12], [50.5, -15.5], [49.5, -17.5], [47.2, -25], [45, -25.5], [43.6, -23], [44.3, -20], [44, -17], [46.3, -15.7], [48, -13.5]],
  [[120.6, 18.5], [122.2, 18.5], [122.4, 16.5], [121.5, 15], [124, 13], [125.5, 12.5], [125.4, 9.8], [126.6, 7.2], [125.4, 5.6], [123.6, 7.8], [122, 7], [122.8, 9.4], [121.8, 11.8], [120.1, 14.5], [119.8, 16.4]],
  [[-84.9, 21.9], [-80.4, 23.1], [-74.2, 20.2], [-77.7, 19.9], [-81.5, 22.1]],
]

/** What the map shows in a cell: 0 the Moon below the horizon at sunset, 1 above it, 2 MABIMS met, 3 KHGT met. */
interface Cell {
  lon: number
  lat: number
  kind: 0 | 1 | 2 | 3
  /** sunset after 24:00 UTC of the evening's date */
  late: boolean
}
const STEP = 5
function mapCells(e: Evening): Cell[] {
  const out: Cell[] = []
  const midnight = jdOfDate(e.y, e.m, e.d) + 1
  const conj = conjunctionNear(jdOfDate(e.y, e.m, e.d) + 0.5)
  for (let lat = 62.5; lat > -60; lat -= STEP) {
    for (let lon = -177.5; lon < 180; lon += STEP) {
      const p: Place = { lat, lon }
      const ss = sunset(p, e.y, e.m, e.d)
      const s = skyAt(ss, p)
      const obs = s.moon.alt + refraction(s.moon.alt)
      // the geocentric altitude: the topocentric one plus the parallax lift, near enough for a map cell
      const geoAlt = s.moon.alt + (6378.14 / s.moon.dist) * (180 / Math.PI) * Math.cos(s.moon.alt * RAD)
      let kind: Cell['kind'] = obs > 0 && ss > conj ? 1 : 0
      if (kind && geoAlt >= 5 && s.elongGeo >= 8) kind = 3
      else if (kind && obs >= 3 && s.elongGeo >= 6.4) kind = 2
      out.push({ lon, lat, kind, late: ss > midnight })
    }
  }
  return out
}

export function HilalMap() {
  const { tc } = useI18n()
  const { long } = useDates()
  const [ev, setEv] = useState('e1')
  const e = EVENINGS.find((x) => x.key === ev) as Evening
  const cells = useMemo(() => mapCells(e), [e])
  const result = useMemo(() => khgt(conjunctionNear(jdOfDate(e.y, e.m, e.d) + 0.5)), [e])
  const W = 360
  const H = 125
  const X = (lon: number) => ((lon + 180) / 360) * W
  const Y = (lat: number) => ((65 - lat) / 125) * H
  const FILL = ['none', 'var(--fig-muted)', 'var(--fig-a)', 'var(--fig-c)']
  const ALPHA = [0, 0.3, 0.6, 0.75]
  const marks = ['jakarta', 'mecca', 'istanbul', 'london', 'newyork', 'hooperbay', 'darwin', 'wellington', 'santiago']
  const where = result.where ? city(result.where) : null
  const counts = [0, 1, 2, 3].map((k) => cells.filter((c) => c.kind === k).length)
  return (
    <Frame name="hlmap">
      <EveningChips value={ev} onChange={setEv} />
      <svg
        viewBox={`0 0 ${W} ${H + 4}`}
        role="img"
        aria-label={tc(
          L(
            `World map at sunset on the evening of ${long(e)}: the Moon is above the horizon in ${counts[1] + counts[2] + counts[3]} of ${cells.length} cells, MABIMS is met in ${counts[2] + counts[3]} and KHGT in ${counts[3]}.`,
            `Peta dunia saat Matahari terbenam pada sore ${long(e)}: Bulan di atas ufuk di ${counts[1] + counts[2] + counts[3]} dari ${cells.length} sel, MABIMS terpenuhi di ${counts[2] + counts[3]} dan KHGT di ${counts[3]}.`,
          ),
        )}
        style={{ width: '100%', display: 'block', margin: '6px auto' }}
      >
        {cells.map((c, i) => (
          <rect key={i} x={X(c.lon - STEP / 2)} y={Y(c.lat + STEP / 2)} width={(STEP / 360) * W + 0.2} height={(STEP / 125) * H + 0.2} fill={FILL[c.kind]} fillOpacity={ALPHA[c.kind] * (c.late ? 0.45 : 1)} />
        ))}
        {LAND.map((poly, i) => (
          <polygon key={i} points={poly.map(([lo, la]) => `${X(lo).toFixed(1)},${Y(la).toFixed(1)}`).join(' ')} fill="none" stroke="var(--text)" strokeWidth={0.5} strokeOpacity={0.7} />
        ))}
        <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke="var(--fig-muted)" strokeWidth={0.4} strokeDasharray="2 2" />
        {marks.map((k) => {
          const c = city(k)
          return <circle key={k} cx={X(c.lon)} cy={Y(c.lat)} r={1.6} fill="var(--fig-b)" />
        })}
        {where && <circle cx={X(where.lon)} cy={Y(where.lat)} r={3.5} fill="none" stroke="var(--fig-b)" strokeWidth={1.2} />}
      </svg>
      <p className="small">
        <span style={{ color: 'var(--fig-c)' }}>■</span> {tc(L('KHGT met (5°, 8°, geocentric)', 'KHGT terpenuhi (5°, 8°, geosentrik)'))} · <span style={{ color: 'var(--fig-a)' }}>■</span> {tc(L('MABIMS met', 'MABIMS terpenuhi'))} · <span style={{ color: 'var(--fig-muted)' }}>■</span> {tc(L('Moon above the horizon only', 'Bulan hanya di atas ufuk'))} · {tc(L('pale: sunset after 24:00 UTC. Coastlines are rough.', 'pucat: Matahari terbenam setelah 24:00 UTC. Garis pantai hanya kasar.'))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p className="okline">
          {tc(L('KHGT: the month begins on', 'KHGT: bulan baru dimulai'))} {long(result.first)}
          {result.clause === 'before-midnight' && where && tc(L(`, because the hilal reaches 5° and 8° at ${where.en} before 24:00 UTC.`, `, karena hilal mencapai 5° dan 8° di ${where.id} sebelum pukul 24:00 UTC.`))}
          {result.clause === 'americas' && where && tc(L(`, by the rule for the Americas: the conjunction came before dawn in New Zealand, and the hilal reaches 5° and 8° at ${where.en}.`, `, berdasarkan ketentuan untuk benua Amerika: konjungsi terjadi sebelum fajar di Selandia Baru, dan hilal mencapai 5° dan 8° di ${where.id}.`))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. one month, every rule */

interface MonthCase {
  key: string
  name: Loc
  y: number
  m: number
  d: number
  /** announced first days, where known: the Indonesian government, Muhammadiyah, Saudi Arabia */
  gov?: Day
  muh?: Day
  saudi?: Day
}
const D = (y: number, m: number, d: number): Day => ({ y, m, d })
const CASES: MonthCase[] = [
  { key: 'r1446', name: L('Ramadan 1446', 'Ramadan 1446'), y: 2025, m: 2, d: 28, gov: D(2025, 3, 1), muh: D(2025, 3, 1) },
  { key: 's1446', name: L('Shawwal 1446', 'Syawal 1446'), y: 2025, m: 3, d: 29, gov: D(2025, 3, 31), muh: D(2025, 3, 31) },
  { key: 'r1447', name: L('Ramadan 1447', 'Ramadan 1447'), y: 2026, m: 2, d: 17, gov: D(2026, 2, 19), muh: D(2026, 2, 18), saudi: D(2026, 2, 18) },
  { key: 's1447', name: L('Shawwal 1447', 'Syawal 1447'), y: 2026, m: 3, d: 19, gov: D(2026, 3, 21), muh: D(2026, 3, 20), saudi: D(2026, 3, 20) },
  { key: 'r1448', name: L('Ramadan 1448', 'Ramadan 1448'), y: 2027, m: 2, d: 6, muh: D(2027, 2, 8) },
  { key: 's1448', name: L('Shawwal 1448', 'Syawal 1448'), y: 2027, m: 3, d: 8, muh: D(2027, 3, 9) },
]

export function HilalCompare() {
  const { tc } = useI18n()
  const { long } = useDates()
  const [ck, setCk] = useState('r1447')
  const c = CASES.find((x) => x.key === ck) as MonthCase
  const res = useMemo(() => {
    const conj = conjunctionNear(jdOfDate(c.y, c.m, c.d) + 0.5)
    return {
      conj,
      mabims: firstDayLocal(conj, INDONESIA, mabims),
      old: firstDayLocal(conj, INDONESIA, mabimsOld),
      wujud: firstDayLocal(conj, [city('yogyakarta')], wujud),
      khgt: khgt(conj).first,
      uq: firstDayLocal(conj, [city('mecca')], wujud),
    }
  }, [c])
  const muhRule = c.y >= 2026 ? 'khgt' : 'wujud'
  const rows: { key: string; rule: Loc; by: Loc; day: Day; told?: Day }[] = [
    { key: 'mabims', rule: L('MABIMS 3°, 6.4° (somewhere in Indonesia)', 'MABIMS 3°, 6,4° (di suatu tempat di Indonesia)'), by: L('Indonesian government, NU, Malaysia, Brunei, Singapore', 'Pemerintah Indonesia, NU, Malaysia, Brunei, Singapura'), day: res.mabims, told: c.gov },
    { key: 'khgt', rule: L('KHGT 5°, 8° (anywhere on land)', 'KHGT 5°, 8° (di daratan mana pun)'), by: L('Muhammadiyah from 1447', 'Muhammadiyah sejak 1447'), day: res.khgt, told: muhRule === 'khgt' ? c.muh : undefined },
    { key: 'wujud', rule: L('wujudul hilal (Yogyakarta)', 'wujudul hilal (Yogyakarta)'), by: L('Muhammadiyah until 1446', 'Muhammadiyah sampai 1446'), day: res.wujud, told: muhRule === 'wujud' ? c.muh : undefined },
    { key: 'uq', rule: L('Umm al-Qura (Mecca)', 'Umm al-Qura (Makkah)'), by: L('Saudi civil calendar', 'kalender sipil Arab Saudi'), day: res.uq, told: c.saudi },
    { key: 'old', rule: L('old MABIMS 2°, 3° or 8 h', 'MABIMS lama 2°, 3° atau 8 jam'), by: L('Indonesia until 2021', 'Indonesia sampai 2021'), day: res.old },
  ]
  const distinct = new Set(rows.map((r) => dayKey(r.day))).size
  return (
    <Frame name="hlcompare">
      <div className="chips" role="group" aria-label={tc(L('month', 'bulan'))}>
        {CASES.map((x) => (
          <button key={x.key} type="button" className={`chip${ck === x.key ? ' on' : ''}`} aria-pressed={ck === x.key} onClick={() => setCk(x.key)}>
            {tc(x.name)}
          </button>
        ))}
      </div>
      <p className="small">
        {tc(L('conjunction', 'konjungsi'))}: {new Date(msFromJd(res.conj)).toISOString().slice(0, 16).replace('T', ' ')} UT
      </p>
      <div className="gridwrap">
        <table className="rtable">
          <thead>
            <tr>
              <th>{tc(L('rule', 'kriteria'))}</th>
              <th>{tc(L('first day by calculation', 'hari pertama menurut hisab'))}</th>
              <th>{tc(L('announced', 'yang diumumkan'))}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td>
                  {tc(r.rule)}
                  <br />
                  <span className="small">{tc(r.by)}</span>
                </td>
                <td>{long(r.day)}</td>
                <td>
                  {r.told ? (
                    <>
                      {long(r.told)} <Mark ok={dayKey(r.told) === dayKey(r.day)} />
                    </>
                  ) : (
                    '–'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="wgtout" aria-live="polite">
        <p className={distinct === 1 ? 'okline' : undefined}>
          {distinct === 1
            ? tc(L('Every rule gives the same first day this time.', 'Kali ini semua kriteria memberi hari pertama yang sama.'))
            : tc(L(`The rules give ${distinct} different first days.`, `Kriteria-kriteria itu memberi ${distinct} hari pertama yang berbeda.`))}
        </p>
      </div>
    </Frame>
  )
}

