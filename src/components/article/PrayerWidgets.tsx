import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  METHODS,
  NAMES,
  PLACES,
  TIME_KEYS,
  altitudeAt,
  asrAltitude,
  dayOfYear,
  exactTimes,
  hhmm,
  hhmmss,
  hourAngle,
  inRamadan1448,
  method,
  place,
  shadowLength,
  spotOf,
  sunAtClock,
  table,
  zoneOffset,
  type Day,
  type HighRule,
  type Spot,
  type TimeKey,
} from '../../lib/prayer'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'
import { timeHours, timeText } from '../../lib/rangevalue'

/** The five widgets of the "Prayer Times" article. */

const RAD = Math.PI / 180
const YEAR = 2027
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
}
/** A number with `digits` decimals and the reader's decimal mark. */
function fx(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  const s = (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  return (sep === ',' ? s.replace('.', ',') : s).replace(/^-/, '−')
}
const tx = (x: number, sep: string, digits = 2): string => fx(x, sep, digits).replace('−', '-')
const clockOf = (h: number | null) => (h === null ? '—' : hhmm(Math.round(h * 60)))
const isoDay = (n: number) => new Date(Date.UTC(YEAR, 0, 1 + n)).toISOString().slice(0, 10)
/** The slider's day number for a date typed as yyyy-mm-dd, or null outside the year. */
const dayIndex = (s: string): number | null => {
  const n = Math.round((Date.parse(`${s}T00:00:00Z`) - Date.UTC(YEAR, 0, 1)) / 86400000)
  return n >= 0 && n <= 364 ? n : null
}
const utcLabel = (tz: number) => `UTC${tz < 0 ? '−' : '+'}${Math.abs(tz)}`

const RULES: { key: HighRule; label: Loc }[] = [
  { key: 'none', label: L('no rule', 'tanpa aturan') },
  { key: 'middle', label: L('middle of the night', 'tengah malam') },
  { key: 'seventh', label: L('one seventh', 'sepertujuh malam') },
  { key: 'angle', label: L('angle based', 'berbasis sudut') },
]

const useDate = () => {
  const { lang } = useI18n()
  return (d: Day) => (lang === 'id' ? `${d.d} ${MONTHS.id[d.m - 1]} ${d.y}` : `${MONTHS.en[d.m - 1]} ${d.d}, ${d.y}`)
}

function PlaceSelect({ value, onChange, mine }: { value: string; onChange: (k: string) => void; mine?: boolean }) {
  const { tc, lang } = useI18n()
  return (
    <label className="lbl">
      {tc(L('city', 'kota'))}{' '}
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={tc(L('city', 'kota'))}>
        {PLACES.map((p) => (
          <option key={p.key} value={p.key}>
            {lang === 'id' ? p.id : p.en}
          </option>
        ))}
        {mine && <option value="me">{tc(L('my location', 'lokasi saya'))}</option>}
      </select>
    </label>
  )
}

function MethodSelect({ value, onChange }: { value: string; onChange: (k: string) => void }) {
  const { tc, lang } = useI18n()
  return (
    <label className="lbl">
      {tc(L('method', 'metode'))}{' '}
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={tc(L('method', 'metode'))} style={{ maxWidth: '100%' }}>
        {METHODS.map((m) => (
          <option key={m.key} value={m.key}>
            {lang === 'id' ? m.id : m.en}
          </option>
        ))}
      </select>
    </label>
  )
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { tc } = useI18n()
  return (
    <label className="lbl">
      {tc(L('date', 'tanggal'))}{' '}
      <input type="date" value={value} min="2000-01-01" max="2100-12-31" onChange={(e) => onChange(e.target.value)} aria-label={tc(L('date', 'tanggal'))} />
    </label>
  )
}
/** "2027-02-11" → a day; null while the field is empty or half typed. */
function parseDay(v: string): Day | null {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v)
  if (!m || Number(m[1]) < 2000 || Number(m[1]) > 2100) return null
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) }
}
const FIRST: Day = { y: 2027, m: 2, d: 11 }

function Chips<T extends string | number>({ label, value, options, onChange }: { label: Loc; value: T; options: { key: T; label: Loc }[]; onChange: (k: T) => void }) {
  const { tc } = useI18n()
  return (
    <div className="chips" role="group" aria-label={tc(label)}>
      {options.map((o) => (
        <button key={o.key} type="button" className={`chip${value === o.key ? ' on' : ''}`} aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {tc(o.label)}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------------ 1. the schedule */

export function PrayerSchedule() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [pk, setPk] = useState('jakarta')
  const [own, setOwn] = useState<{ lat: number; lon: number } | null>(null)
  const [geo, setGeo] = useState('')
  const [text, setText] = useState('2027-02-11')
  const [mk, setMk] = useState('kemenag')
  const [asr, setAsr] = useState<1 | 2>(1)
  const [high, setHigh] = useState<HighRule>('angle')
  const [precaution, setPrecaution] = useState(true)
  const [height, setHeight] = useState(0)

  const locate = () => {
    if (!navigator.geolocation) {
      setGeo(tc(L('This browser cannot give a location.', 'Browser ini tidak dapat memberi lokasi.')))
      return
    }
    setGeo(tc(L('Asking the browser…', 'Meminta ke browser…')))
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOwn({ lat: Number(pos.coords.latitude.toFixed(4)), lon: Number(pos.coords.longitude.toFixed(4)) })
        setGeo(tc(L('Location used only on this page; it is not sent anywhere.', 'Lokasi hanya dipakai di halaman ini; tidak dikirim ke mana pun.')))
      },
      () => setGeo(tc(L('No location: permission was refused or the position is unknown.', 'Tidak ada lokasi: izin ditolak atau posisi tidak diketahui.'))),
    )
  }
  const choose = (k: string) => {
    setPk(k)
    if (k === 'me' && !own) locate()
  }
  const day = parseDay(text) ?? FIRST
  const mine = pk === 'me' && own !== null
  const p = place(pk === 'me' ? 'jakarta' : pk)
  const spot: Spot = mine ? { ...own, tz: -new Date(day.y, day.m - 1, day.d, 12).getTimezoneOffset() / 60 } : spotOf(p, day)
  const name = mine ? tc(L('your location', 'lokasimu')) : lang === 'id' ? p.id : p.en
  const ramadan = inRamadan1448(day)
  const mt = method(mk)
  const t = table(day, spot, { method: mt, asr, high, precaution, height, ramadan })
  const altOf = (k: TimeKey) => (t.time[k] === null ? '—' : `${fx(altitudeAt(day, spot, t.time[k] as number), sep, 2)}°`)

  return (
    <Frame name="slschedule">
      <div className="amctl">
        <PlaceSelect value={pk} onChange={choose} mine />
        <DateInput value={text} onChange={setText} />
        <MethodSelect value={mk} onChange={setMk} />
        <label className="lbl">
          {tc(L('height (m)', 'tinggi tempat (m)'))}{' '}
          <input type="number" min={0} max={5000} step={10} value={height} onChange={(e) => setHeight(Math.min(5000, Math.max(0, Number(e.target.value) || 0)))} aria-label={tc(L('height above the surroundings in meters', 'tinggi di atas sekitarnya dalam meter'))} style={{ width: 90 }} />
        </label>
      </div>
      {pk === 'me' && (
        <p className="small">
          <button type="button" className="chip" onClick={locate}>
            {tc(L('read my location again', 'baca lokasi saya lagi'))}
          </button>{' '}
          <span aria-live="polite">{geo}</span>
        </p>
      )}
      <Chips<1 | 2>
        label={L('Asr rule', 'aturan Asar')}
        value={asr}
        onChange={setAsr}
        options={[
          { key: 1, label: L('Asr: shadow + 1', 'Asar: bayangan + 1') },
          { key: 2, label: L('Asr: shadow + 2 (Hanafi)', 'Asar: bayangan + 2 (Hanafi)') },
        ]}
      />
      <Chips<string>
        label={L('rounding', 'pembulatan')}
        value={precaution ? 'on' : 'off'}
        onChange={(k) => setPrecaution(k === 'on')}
        options={[
          { key: 'on', label: L('with ihtiyat', 'dengan ihtiyat') },
          { key: 'off', label: L('nearest minute, no ihtiyat', 'menit terdekat, tanpa ihtiyat') },
        ]}
      />
      <Chips<HighRule> label={L('rule for high latitudes', 'aturan lintang tinggi')} value={high} onChange={setHigh} options={RULES} />
      <div className="gridwrap" aria-live="polite">
        <table className="rtable">
          <caption>
            {name}, {date(day)} ({utcLabel(spot.tz)})
          </caption>
          <thead>
            <tr>
              <th scope="col">{tc(L('prayer', 'waktu'))}</th>
              <th scope="col">{tc(L('table', 'jadwal'))}</th>
              <th scope="col">{tc(L('computed', 'hasil hitung'))}</th>
              <th scope="col">{tc(L('Sun altitude', 'tinggi Matahari'))}</th>
            </tr>
          </thead>
          <tbody>
            {TIME_KEYS.map((k) => (
              <tr key={k}>
                <th scope="row">{lang === 'id' ? NAMES[k].id : NAMES[k].en}</th>
                <td>
                  <b>{t.text[k]}</b>
                  {t.adjusted.includes(k) && ' †'}
                </td>
                <td>{t.time[k] === null ? '—' : hhmmss(t.time[k] as number)}</td>
                <td>{altOf(k)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t.adjusted.length > 0 && <p className="small">† {tc(L('set by the high-latitude rule, not by the twilight angle.', 'ditetapkan oleh aturan lintang tinggi, bukan oleh sudut senja.'))}</p>}
      {mt.ishaAfter !== undefined && (
        <p className="small">
          {tc(L('Isha here is a fixed wait after Maghrib, in minutes:', 'Isya di sini berjarak tetap setelah Magrib, dalam menit:'))} {ramadan && mt.ishaRamadan ? mt.ishaRamadan : mt.ishaAfter}.
        </p>
      )}
      <p className="small">
        {tc(L('This is a calculation for learning. For worship, follow the table your local authority or mosque publishes.', 'Ini hitungan untuk belajar. Untuk ibadah, ikuti jadwal resmi otoritas atau masjid setempat.'))}
      </p>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the Sun through one day */

/** The month and day of the n-th day of the example year, with a slider. */
function DaySlider({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { tc } = useI18n()
  const date = useDate()
  const d = dayOfYear(YEAR, value)
  return (
    <label className="lbl slider">
      {tc(L('date', 'tanggal'))} <b>{date(d)}</b>
      <Range min={0} max={364} step={1} native={{ type: 'date', get: (q) => isoDay(q), set: (s) => dayIndex(s) }} value={value} aria-label={tc(L('day of the year', 'hari ke berapa dalam setahun'))} aria-valuetext={date(d)} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

export function PrayerAltitude() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [pk, setPk] = useState('jakarta')
  const [mk, setMk] = useState('kemenag')
  const [n, setN] = useState(41)
  const [h, setH] = useState(15.75)
  const day = dayOfYear(YEAR, n)
  const p = place(pk)
  const mt = method(mk)
  const { spot, t, curve } = useMemo(() => {
    const d = dayOfYear(YEAR, n)
    const spot = spotOf(place(pk), d)
    const t = exactTimes(d, spot, { method: method(mk), ramadan: inRamadan1448(d) }).time
    const curve = Array.from({ length: 97 }, (_, i) => altitudeAt(d, spot, i / 4))
    return { spot, t, curve }
  }, [pk, mk, n])
  const alt = altitudeAt(day, spot, h)
  const X = (hours: number) => 30 + (hours / 24) * 320
  const Y = (a: number) => 105 - (a / 90) * 95
  const after = (k: TimeKey) => t[k] !== null && h >= (t[k] as number)
  const lateIsha = t.isha !== null && t.isha > 24 && h < t.isha - 24
  const now: Loc = lateIsha
    ? L('Maghrib of the evening before', 'Magrib dari petang sebelumnya')
    : after('isha')
      ? L('Isha', 'Isya')
      : after('maghrib')
        ? L('Maghrib', 'Magrib')
        : after('asr')
          ? L('Asr', 'Asar')
          : after('dhuhr')
            ? L('Dhuhr', 'Zuhur')
            : after('duha')
              ? L('Duha (voluntary)', 'Duha (sunah)')
              : after('sunrise')
                ? L('after sunrise, before Duha', 'setelah terbit, sebelum Duha')
                : after('fajr')
                  ? L('Fajr', 'Subuh')
                  : L('night: Isha of the evening before', 'malam: Isya dari petang sebelumnya')
  const marks = (['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as TimeKey[]).filter((k) => t[k] !== null && (t[k] as number) <= 24)
  const angle = (a: number) => `−${fx(a, sep, a % 1 ? 1 : 0)}°`
  const levels = [
    { a: -mt.fajr, color: 'var(--fig-a)', text: angle(mt.fajr), dash: '4 3' as string | undefined },
    { a: 0, color: 'var(--text)', text: '0°', dash: undefined },
  ]
  const nameOf = (k: TimeKey) => (lang === 'id' ? NAMES[k].id : NAMES[k].en)
  return (
    <Frame name="slaltitude">
      <div className="amctl">
        <PlaceSelect value={pk} onChange={setPk} />
        <MethodSelect value={mk} onChange={setMk} />
        <DaySlider value={n} onChange={setN} />
        <label className="lbl slider">
          {tc(L('clock', 'jam'))} <b>{clockOf(h)}</b>
          <Range min={0} max={23.75} step={0.25} native={{ type: 'time', get: (q) => timeText(q), set: (s) => timeHours(s) }} value={h} aria-label={tc(L('time of day', 'jam dalam sehari'))} aria-valuetext={clockOf(h)} onChange={(e) => setH(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox="0 0 360 218"
        role="img"
        aria-label={tc(
          L(
            `The altitude of the Sun through ${date(day)} in ${p.en}. At ${clockOf(h)} it is ${fx(alt, '.', 1)} degrees: ${now.en}.`,
            `Tinggi Matahari sepanjang ${date(day)} di ${p.id}. Pukul ${clockOf(h)} tingginya ${fx(alt, ',', 1)} derajat: ${now.id}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' }}
      >
        <rect x={30} y={Y(0)} width={320} height={200 - Y(0)} fill="var(--fig-muted)" fillOpacity={0.12} />
        {[0, 6, 12, 18, 24].map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={10} x2={X(v)} y2={200} stroke="var(--fig-muted)" strokeOpacity={0.35} />
            <text x={X(v)} y={213} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
              {String(v).padStart(2, '0')}
            </text>
          </g>
        ))}
        {levels.map((l) => (
          <g key={l.text}>
            <line x1={30} y1={Y(l.a)} x2={350} y2={Y(l.a)} stroke={l.color} strokeDasharray={l.dash} />
            <text x={27} y={Y(l.a) + 3} fontSize={9} textAnchor="end" fill="var(--text)">
              {l.text}
            </text>
          </g>
        ))}
        {mt.ishaAfter === undefined && mt.isha !== mt.fajr && (
          <g>
            <line x1={30} y1={Y(-mt.isha)} x2={350} y2={Y(-mt.isha)} stroke="var(--fig-b)" strokeDasharray="4 3" />
            <text x={348} y={Y(-mt.isha) + (mt.isha < mt.fajr ? -3 : 10)} fontSize={9} textAnchor="end" fill="var(--text)">
              {angle(mt.isha)}
            </text>
          </g>
        )}
        <polyline points={curve.map((a, i) => `${X(i / 4).toFixed(1)},${Y(a).toFixed(1)}`).join(' ')} fill="none" stroke="var(--fig-c)" strokeWidth={2.2} />
        {marks.map((k, i) => {
          const x = X(t[k] as number)
          const y = Y(altitudeAt(day, spot, t[k] as number))
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={3.2} fill="var(--fig-result)" />
              <text x={Math.min(x, 342)} y={k === 'dhuhr' ? Math.max(9, y - 6) : 22 + (i % 2) * 11} fontSize={9} textAnchor="middle" fill="var(--text)">
                {nameOf(k)}
              </text>
            </g>
          )
        })}
        <circle cx={X(h)} cy={Y(alt)} r={6} fill="#ffd93b" stroke="#7a5a00" strokeWidth={1.4} />
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {tc(L('Curve: the altitude of the Sun. Shaded: below the horizon. Dashed: the twilight angles of the method.', 'Kurva: tinggi Matahari. Daerah berbayang: di bawah ufuk. Garis putus-putus: sudut senja metode itu.'))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p>
          {clockOf(h)} ({utcLabel(spot.tz)}): {tc(L('Sun altitude', 'tinggi Matahari'))} <b>{fx(alt, sep, 1)}°</b> · <b>{tc(now)}</b>
        </p>
        <p>{marks.map((k) => `${nameOf(k)} ${clockOf(t[k])}`).join(' · ')}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. the shadow of Asr */

export function PrayerShadow() {
  const { tc } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [lat, setLat] = useState(-6)
  const [n, setN] = useState(41)
  const [wait, setWait] = useState(3.25)
  const day = dayOfYear(YEAR, n)
  const dec = sunAtClock(day, 0, 12).dec
  const noonAlt = 90 - Math.abs(lat - dec)
  const alt = Math.asin(Math.max(-1, Math.min(1, Math.sin(lat * RAD) * Math.sin(dec * RAD) + Math.cos(lat * RAD) * Math.cos(dec * RAD) * Math.cos(15 * wait * RAD)))) / RAD
  const shadow = shadowLength(alt)
  const noonShadow = shadowLength(noonAlt)
  const grow = shadow - noonShadow
  const first = hourAngle(lat, dec, asrAltitude(lat, dec, 1))
  const second = hourAngle(lat, dec, asrAltitude(lat, dec, 2))
  // the stick is U units long; shadows longer than FAR sticks run off the picture
  const U = 55
  const FAR = 5.4
  const bx = 70
  const by = 130
  const end = (len: number) => bx + Math.min(len, FAR) * U
  const sx = bx - 55 * Math.cos(Math.max(alt, 0) * RAD)
  const sy = by - U - 55 * Math.sin(Math.max(alt, 0) * RAD)
  // where the ray from the top of the stick leaves the picture
  const ry = shadow > FAR ? by - U + (U * FAR) / shadow : by
  const hm = (v: number | null) => (v === null ? '—' : hhmm(Math.round(v * 60)))
  const stage: Loc =
    alt <= 0
      ? L('the Sun has set', 'Matahari sudah terbenam')
      : grow >= 2
        ? L('Asr has begun under both rules', 'Asar sudah masuk menurut kedua aturan')
        : grow >= 1
          ? L('Asr has begun under the +1 rule, not yet under the Hanafi rule', 'Asar sudah masuk menurut aturan +1, belum menurut Hanafi')
          : L('still Dhuhr', 'masih Zuhur')
  const marks = [
    { key: 'noon', len: noonShadow, text: L('noon', 'siang'), color: 'var(--fig-muted)' },
    { key: 'one', len: noonShadow + 1, text: L('+1', '+1'), color: 'var(--fig-a)' },
    { key: 'two', len: noonShadow + 2, text: L('+2', '+2'), color: 'var(--fig-b)' },
  ]
  return (
    <Frame name="slshadow">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('latitude', 'lintang'))} <b>{Math.abs(lat)}° {lat >= 0 ? tc(L('N', 'LU')) : tc(L('S', 'LS'))}</b>
          <Range min={-45} max={45} step={1} value={lat} aria-label={tc(L('latitude', 'lintang'))} onChange={(e) => setLat(Number(e.target.value))} />
        </label>
        <DaySlider value={n} onChange={setN} />
        <label className="lbl slider">
          {tc(L('hours after noon', 'lama setelah kulminasi'))} <b>{hm(wait)}</b>
          <Range min={0} max={6} step={0.05} native={{ type: 'time', get: (q) => timeText(q), set: (s) => timeHours(s, 0, 6) }} value={wait} aria-label={tc(L('hours after noon', 'lama setelah kulminasi'))} aria-valuetext={hm(wait)} onChange={(e) => setWait(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox="0 0 380 165"
        role="img"
        aria-label={tc(
          L(
            `A stick of length 1 on ${date(day)}. ${hm(wait)} after noon the Sun is ${fx(alt, '.', 1)} degrees high and the shadow is ${alt > 0 ? fx(shadow, '.', 2) : 'gone'}; at noon it was ${fx(noonShadow, '.', 2)}.`,
            `Tongkat sepanjang 1 pada ${date(day)}. ${hm(wait)} setelah kulminasi tinggi Matahari ${fx(alt, ',', 1)} derajat dan panjang bayangan ${alt > 0 ? fx(shadow, ',', 2) : 'tidak ada'}; saat kulminasi ${fx(noonShadow, ',', 2)}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' }}
      >
        <line x1={5} y1={by} x2={375} y2={by} stroke="var(--fig-muted)" strokeWidth={1.5} />
        {alt > 0 && <line x1={bx} y1={by + 4} x2={end(shadow)} y2={by + 4} stroke="var(--text)" strokeWidth={6} strokeOpacity={0.45} />}
        {alt > 0 && <line x1={sx} y1={sy} x2={end(shadow)} y2={ry} stroke="var(--fig-c)" strokeDasharray="4 3" />}
        <line x1={bx} y1={by} x2={bx} y2={by - U} stroke="var(--fig-result)" strokeWidth={5} />
        {alt > 0 && <circle cx={sx} cy={sy} r={9} fill="#ffd93b" stroke="#7a5a00" strokeWidth={1.2} />}
        {marks.map((m) => (
          <g key={m.key}>
            <line x1={end(m.len)} y1={by - 8} x2={end(m.len)} y2={by + 14} stroke={m.color} strokeWidth={2.4} />
            <text x={end(m.len)} y={by + 26} fontSize={11} textAnchor="middle" fill="var(--text)">
              {tc(m.text)}
            </text>
          </g>
        ))}
        <text x={375} y={14} fontSize={11} textAnchor="end" fill="var(--fig-muted)">
          {tc(L('west ← → east', 'barat ← → timur'))}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('shadow', 'bayangan'))}: <b>{alt > 0 ? fx(shadow, sep) : '—'}</b> · {tc(L('at noon', 'saat kulminasi'))}: <b>{fx(noonShadow, sep)}</b> · {tc(L('Sun altitude', 'tinggi Matahari'))}: <b>{fx(alt, sep, 1)}°</b>
        </p>
        <p>
          <b>{tc(stage)}</b>
        </p>
        <p>
          <Tex src={`\\cot h_1 = 1 + \\tan ${tx(Math.abs(lat - dec), sep)}^\\circ \\Rightarrow h_1 = ${tx(asrAltitude(lat, dec, 1), sep)}^\\circ`} />
        </p>
        <p>
          {tc(L('Asr after noon', 'Asar setelah kulminasi'))}: <b>{hm(first)}</b> (+1) · <b>{hm(second)}</b> (+2)
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. the methods side by side */

export function PrayerCompare() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const date = useDate()
  const [pk, setPk] = useState('jakarta')
  const [text, setText] = useState('2027-03-15')
  const day = parseDay(text) ?? FIRST
  const p = place(pk)
  const spot = spotOf(p, day)
  const ramadan = inRamadan1448(day)
  const rows = METHODS.map((m) => ({ m, t: table(day, spot, { method: m, precaution: false, ramadan }) }))
  const base = rows[0].t
  const diff = (a: number | null, b: number | null) => (a === null || b === null ? '' : a === b ? ' (0)' : ` (${a > b ? '+' : '−'}${Math.abs(a - b)})`)
  const num = (x: number) => String(x).replace('.', sep)
  return (
    <Frame name="slcompare">
      <div className="amctl">
        <PlaceSelect value={pk} onChange={setPk} />
        <DateInput value={text} onChange={setText} />
      </div>
      <div className="gridwrap" aria-live="polite">
        <table className="rtable">
          <caption>
            {lang === 'id' ? p.id : p.en}, {date(day)} ({utcLabel(spot.tz)})
          </caption>
          <thead>
            <tr>
              <th scope="col">{tc(L('method', 'metode'))}</th>
              <th scope="col">{tc(L('Fajr / Isha', 'Subuh / Isya'))}</th>
              <th scope="col">{tc(L('Fajr', 'Subuh'))}</th>
              <th scope="col">{tc(L('Isha', 'Isya'))}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ m, t }, i) => (
              <tr key={m.key}>
                <th scope="row">{lang === 'id' ? m.id : m.en}</th>
                <td>
                  {num(m.fajr)}° / {m.ishaAfter !== undefined ? `${ramadan && m.ishaRamadan ? m.ishaRamadan : m.ishaAfter} ${tc(L('min', 'mnt'))}` : `${num(m.isha)}°`}
                </td>
                <td>
                  {t.text.fajr}
                  {i > 0 && diff(t.minute.fajr, base.minute.fajr)}
                </td>
                <td>
                  {t.text.isha}
                  {i > 0 && diff(t.minute.isha, base.minute.isha)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small">
        {tc(L('Computed times to the nearest minute, without any precaution. In brackets: minutes from the Kemenag row. A dash means the Sun never gets that far below the horizon.', 'Hasil hitung dibulatkan ke menit terdekat, tanpa ihtiyat. Dalam kurung: selisih menit dari baris Kemenag. Garis datar berarti Matahari tidak pernah turun sedalam itu di bawah ufuk.'))}
      </p>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. the year */

const LINES: { key: TimeKey; color: string; dash?: string }[] = [
  { key: 'fajr', color: 'var(--fig-a)' },
  { key: 'sunrise', color: 'var(--fig-muted)', dash: '4 3' },
  { key: 'dhuhr', color: 'var(--fig-c)' },
  { key: 'asr', color: 'var(--fig-b)' },
  { key: 'maghrib', color: 'var(--fig-result)' },
  { key: 'isha', color: 'var(--text)' },
]

export function PrayerYear() {
  const { tc, lang } = useI18n()
  const date = useDate()
  const [pk, setPk] = useState('jakarta')
  const [mk, setMk] = useState('kemenag')
  const [high, setHigh] = useState<HighRule>('none')
  const [n, setN] = useState(171)
  const days = useMemo(() => {
    const p = place(pk)
    return Array.from({ length: 365 }, (_, i) => {
      const d = dayOfYear(YEAR, i)
      const tz = zoneOffset(p.zone, d)
      return exactTimes(d, { lat: p.lat, lon: p.lon, tz }, { method: method(mk), high, ramadan: inRamadan1448(d) })
    })
  }, [pk, mk, high])
  const X = (i: number) => 28 + (i / 364) * 324
  const Y = (h: number) => 10 + (h / 24) * 220
  // a line is broken where a time is missing, passes midnight or the clocks are changed
  const runs = (k: TimeKey) => {
    const out: string[][] = [[]]
    let last: number | null = null
    days.forEach((e, i) => {
      const t = e.time[k]
      const v: number | null = t === null ? null : ((t % 24) + 24) % 24
      if (v === null || (last !== null && Math.abs(v - last) > 0.5)) out.push([])
      if (v !== null) out[out.length - 1].push(`${X(i).toFixed(1)},${Y(v).toFixed(1)}`)
      last = v
    })
    return out.filter((r) => r.length > 1)
  }
  const missing = days.filter((e) => e.time.fajr === null).length
  const moved = days.filter((e) => e.adjusted.includes('fajr')).length
  const p = place(pk)
  const day = dayOfYear(YEAR, n)
  const sel = days[n].time
  const nameOf = (k: TimeKey) => (lang === 'id' ? NAMES[k].id : NAMES[k].en)
  return (
    <Frame name="slyear">
      <div className="amctl">
        <PlaceSelect value={pk} onChange={setPk} />
        <MethodSelect value={mk} onChange={setMk} />
        <DaySlider value={n} onChange={setN} />
      </div>
      <Chips<HighRule> label={L('rule for high latitudes', 'aturan lintang tinggi')} value={high} onChange={setHigh} options={RULES} />
      <svg
        viewBox="0 0 360 248"
        role="img"
        aria-label={tc(
          L(
            `The prayer times of ${p.en} through ${YEAR}. On ${date(day)}: ${LINES.map((l) => `${NAMES[l.key].en} ${clockOf(sel[l.key])}`).join(', ')}.`,
            `Waktu salat di ${p.id} sepanjang ${YEAR}. Pada ${date(day)}: ${LINES.map((l) => `${NAMES[l.key].id} ${clockOf(sel[l.key])}`).join(', ')}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' }}
      >
        {[0, 4, 8, 12, 16, 20, 24].map((h) => (
          <g key={h}>
            <line x1={28} y1={Y(h)} x2={352} y2={Y(h)} stroke="var(--fig-muted)" strokeOpacity={0.3} />
            <text x={25} y={Y(h) + 3} fontSize={9} textAnchor="end" fill="var(--fig-muted)">
              {String(h).padStart(2, '0')}
            </text>
          </g>
        ))}
        {MONTHS[lang === 'id' ? 'id' : 'en'].map((m, k) => (
          <text key={m} x={X(15 + k * 30.4)} y={243} fontSize={8.5} textAnchor="middle" fill="var(--fig-muted)">
            {m}
          </text>
        ))}
        {LINES.map((l) => runs(l.key).map((r, i) => <polyline key={`${l.key}-${i}`} points={r.join(' ')} fill="none" stroke={l.color} strokeWidth={1.8} strokeDasharray={l.dash} />))}
        <line x1={X(n)} y1={10} x2={X(n)} y2={230} stroke="var(--text)" strokeDasharray="2 3" />
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>
        {LINES.map((l) => (
          <span key={l.key} style={{ marginRight: 10, whiteSpace: 'nowrap' }}>
            <svg width="18" height="6" aria-hidden="true" style={{ marginRight: 4 }}>
              <line x1="0" y1="3" x2="18" y2="3" stroke={l.color} strokeWidth="3" strokeDasharray={l.dash} />
            </svg>
            {nameOf(l.key)}
          </span>
        ))}
      </p>
      <div className="wgtout" aria-live="polite">
        <p>
          <b>{date(day)}</b>: {LINES.map((l) => `${nameOf(l.key)} ${clockOf(sel[l.key])}`).join(' · ')}
        </p>
        <p>
          {tc(L(`Days of ${YEAR} without a Fajr time`, `Hari pada ${YEAR} tanpa waktu Subuh`))}: <b>{missing}</b>
          {high !== 'none' && (
            <>
              {' · '}
              {tc(L('days set by the rule', 'hari yang ditetapkan aturan'))}: <b>{moved}</b>
            </>
          )}
        </p>
      </div>
    </Frame>
  )
}
