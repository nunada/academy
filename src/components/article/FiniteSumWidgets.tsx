import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  BIKE,
  CURVES,
  CURVE_KEYS,
  POND,
  THROW,
  bounds,
  exactAverage,
  exactTrip,
  readingMidSum,
  readingSum,
  rectanglesForGap,
  rectanglesForMidpoint,
  rects,
  sampleAverage,
  sum,
  total,
  tripSteps,
  tripSum,
  velocity,
  type Curve,
  type CurveKey,
  type Rule,
} from '../../lib/finitesums'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The five widgets of the "Area and Estimating with Finite Sums" article. */

/** At most `d` decimals, no trailing zeros, with the reader's decimal mark. */
const num = (x: number, sep: string, d = 4): string => {
  const s = String(Number((Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d)))
  return sep === ',' ? s.replace('.', ',') : s
}
/** The same for running text, with a true minus sign. */
const txt = (x: number, sep: string, d = 4): string => num(x, sep, d).replace(/^-/, '−')

const RULE_NAMES: Record<Rule, Loc> = {
  left: L('left ends', 'ujung kiri'),
  mid: L('midpoints', 'titik tengah'),
  right: L('right ends', 'ujung kanan'),
  upper: L('upper sum', 'jumlah atas'),
  lower: L('lower sum', 'jumlah bawah'),
}
const SUM_NAMES: Record<Rule, Loc> = {
  left: L('left sum', 'jumlah kiri'),
  mid: L('midpoint sum', 'jumlah titik tengah'),
  right: L('right sum', 'jumlah kanan'),
  upper: L('upper sum', 'jumlah atas'),
  lower: L('lower sum', 'jumlah bawah'),
}

const isLoc = (x: Loc | ReactNode): x is Loc => typeof x === 'object' && x !== null && 'en' in x

function Chips<T extends string | number>({ label, value, options, onChange }: { label: Loc; value: T; options: { key: T; label: Loc | ReactNode }[]; onChange: (k: T) => void }) {
  const { tc } = useI18n()
  return (
    <div className="chips" role="group" aria-label={tc(label)}>
      {options.map((o) => (
        <button key={o.key} type="button" className={`chip${value === o.key ? ' on' : ''}`} aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {isLoc(o.label) ? tc(o.label) : o.label}
        </button>
      ))}
    </div>
  )
}

function CurveChips({ value, onChange }: { value: CurveKey; onChange: (k: CurveKey) => void }) {
  return <Chips label={L('function', 'fungsi')} value={value} onChange={onChange} options={CURVE_KEYS.map((k) => ({ key: k, label: <Tex src={CURVES[k].tex} /> }))} />
}

function Slider({ label, value, min, max, step = 1, onChange, shown, at }: { label: Loc; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; at?: (v: number) => number; shown?: string }) {
  const { tc } = useI18n()
  return (
    <label className="lbl slider">
      {tc(label)} <b>{shown ?? value}</b>
      <Range at={at} min={min} max={max} step={step} value={value} aria-label={tc(label)} aria-valuetext={shown ?? String(value)} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

const SVG_STYLE = { width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' } as const

/** The coordinates of a picture with x in [a, b] and y in [lo, hi]. */
function frameOf(a: number, b: number, lo: number, hi: number) {
  const X = (x: number) => 30 + ((x - a) / (b - a)) * 316
  const Y = (y: number) => 192 - ((y - lo) / (hi - lo)) * 178
  return { X, Y }
}

function Axes({ X, Y, a, xTicks, yTicks, xName, yName }: { X: (x: number) => number; Y: (y: number) => number; a: number; xTicks: { at: number; text: string }[]; yTicks: { at: number; text: string }[]; xName?: string; yName?: string }) {
  return (
    <g>
      {yTicks.map((t) => (
        <g key={`y${t.at}`}>
          <line x1={30} y1={Y(t.at)} x2={346} y2={Y(t.at)} stroke="var(--fig-muted)" strokeOpacity={0.3} />
          <text x={26} y={Y(t.at) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {t.text}
          </text>
        </g>
      ))}
      <line x1={X(a)} y1={Y(0)} x2={352} y2={Y(0)} stroke="var(--text)" />
      <line x1={30} y1={10} x2={30} y2={192} stroke="var(--text)" />
      {xTicks.map((t) => (
        <g key={`x${t.at}`}>
          <line x1={X(t.at)} y1={Y(0) - 3} x2={X(t.at)} y2={Y(0) + 3} stroke="var(--text)" />
          <text x={Math.min(X(t.at), 344)} y={205} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {t.text}
          </text>
        </g>
      ))}
      {xName && (
        <text x={356} y={216} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
          {xName}
        </text>
      )}
      {yName && (
        <text x={34} y={11} fontSize={10} fill="var(--fig-muted)">
          {yName}
        </text>
      )}
    </g>
  )
}

const curveTicks = (c: Curve, sep: string) =>
  [c.a, (c.a + c.b) / 2, c.b].map((v) => ({
    at: v,
    text: c.key === 'sine' ? (v === 0 ? '0' : v === c.b ? 'π' : 'π/2') : num(v, sep, 2),
  }))
const curveYTicks = (c: Curve, sep: string) => {
  const step = c.top > 8 ? 3 : c.top > 3 ? 1 : 0.5
  return Array.from({ length: Math.floor(c.top / step) }, (_, i) => ({ at: (i + 1) * step, text: num((i + 1) * step, sep, 1) }))
}
const curvePoints = (c: Curve, X: (x: number) => number, Y: (y: number) => number) =>
  Array.from({ length: 121 }, (_, i) => {
    const x = i === 120 ? c.b : c.a + ((c.b - c.a) * i) / 120
    return `${X(x).toFixed(1)},${Y(c.f(x)).toFixed(1)}`
  }).join(' ')

/* ------------------------------------------------------------------------ 1. rectangles */

export function FsRectangles() {
  const { tc } = useI18n()
  const sep = useSep()
  const [ck, setCk] = useState<CurveKey>('parabola')
  const [rule, setRule] = useState<Rule>('left')
  const [n, setN] = useState(3)
  const c = CURVES[ck]
  const list = rects(c, n, rule)
  const s = total(list)
  const dx = (c.b - c.a) / n
  const err = s - c.area
  const { X, Y } = frameOf(c.a, c.b, 0, c.top)
  const terms = list.map((r) => num(r.h, sep)).join('+')
  return (
    <Frame name="fsrects">
      <CurveChips value={ck} onChange={setCk} />
      <Chips label={L('where the height is taken', 'tempat tinggi diambil')} value={rule} onChange={setRule} options={(['left', 'mid', 'right', 'upper', 'lower'] as Rule[]).map((k) => ({ key: k, label: RULE_NAMES[k] }))} />
      <div className="amctl">
        <Slider label={L('number of rectangles', 'banyak persegi panjang')} value={n} min={1} max={60} onChange={setN} />
      </div>
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={tc(
          L(
            `The graph of ${c.text} with ${n} rectangles. The ${SUM_NAMES[rule].en} is ${txt(s, '.')} and the exact area is ${txt(c.area, '.')}.`,
            `Grafik ${c.text} dengan ${n} persegi panjang. ${SUM_NAMES[rule].id} bernilai ${txt(s, ',')} dan luas eksaknya ${txt(c.area, ',')}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {list.map((r, i) => (
          <rect key={i} x={X(r.x0)} y={Y(r.h)} width={X(r.x1) - X(r.x0)} height={Y(0) - Y(r.h)} fill="var(--fig-a)" fillOpacity={0.28} stroke="var(--fig-a)" strokeWidth={n > 30 ? 0.6 : 1.2} />
        ))}
        <Axes X={X} Y={Y} a={c.a} xTicks={curveTicks(c, sep)} yTicks={curveYTicks(c, sep)} />
        <polyline points={curvePoints(c, X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} />
        {n <= 30 && list.map((r, i) => <circle key={i} cx={X(r.c)} cy={Y(r.h)} r={3} fill="var(--fig-result)" />)}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\Delta x=\\dfrac{b-a}{n}=${num(dx, sep)}`} />
        </p>
        {n <= 6 && (
          <p>
            <Tex src={`S=${num(dx, sep)}\\,(${terms})`} />
          </p>
        )}
        <p>
          {tc(SUM_NAMES[rule])}: <b>{txt(s, sep, 6)}</b>
        </p>
        <p>
          {tc(L('exact area', 'luas eksak'))} <Tex src={`A=${c.areaTex}${c.areaTex === String(c.area) ? '' : `\\approx ${num(c.area, sep, 6)}`}`} />
        </p>
        <p>
          {Math.abs(err) < 5e-7
            ? tc(L('The estimate matches the area to six decimals.', 'Taksiran cocok dengan luas sampai enam angka di belakang koma.'))
            : err > 0
              ? tc(L(`Too big by ${txt(err, sep, 6)}.`, `Terlalu besar ${txt(err, sep, 6)}.`))
              : tc(L(`Too small by ${txt(-err, sep, 6)}.`, `Terlalu kecil ${txt(-err, sep, 6)}.`))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. squeezing the area */

const DOUBLES = [3, 6, 12, 24, 48, 96]
const TOLS = [1, 0.1, 0.01, 0.001]

export function FsBounds() {
  const { tc } = useI18n()
  const sep = useSep()
  const [ck, setCk] = useState<CurveKey>('parabola')
  const [n, setN] = useState(6)
  const [tol, setTol] = useState(0.01)
  const c = CURVES[ck]
  const lo = rects(c, n, 'lower')
  const hi = rects(c, n, 'upper')
  const b = bounds(c, n)
  const { X, Y } = frameOf(c.a, c.b, 0, c.top)
  const needGap = rectanglesForGap(c, tol)
  const needMid = rectanglesForMidpoint(c, tol)
  return (
    <Frame name="fsbounds">
      <CurveChips value={ck} onChange={setCk} />
      <div className="amctl">
        <Slider label={L('number of rectangles', 'banyak persegi panjang')} value={n} min={1} max={80} onChange={setN} />
      </div>
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={tc(
          L(
            `Lower and upper rectangles for ${c.text} with n equal to ${n}. The area lies between ${txt(b.lower, '.')} and ${txt(b.upper, '.')}.`,
            `Persegi panjang bawah dan atas untuk ${c.text} dengan n sama dengan ${n}. Luasnya di antara ${txt(b.lower, ',')} dan ${txt(b.upper, ',')}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {hi.map((r, i) => (
          <g key={i}>
            <rect x={X(r.x0)} y={Y(lo[i].h)} width={X(r.x1) - X(r.x0)} height={Math.max(0, Y(0) - Y(lo[i].h))} fill="var(--fig-a)" fillOpacity={0.32} stroke="var(--fig-a)" strokeWidth={n > 30 ? 0.4 : 1} />
            <rect x={X(r.x0)} y={Y(r.h)} width={X(r.x1) - X(r.x0)} height={Math.max(0, Y(lo[i].h) - Y(r.h))} fill="var(--fig-b)" fillOpacity={0.45} stroke="var(--fig-b)" strokeWidth={n > 30 ? 0.4 : 1} />
          </g>
        ))}
        <Axes X={X} Y={Y} a={c.a} xTicks={curveTicks(c, sep)} yTicks={curveYTicks(c, sep)} />
        <polyline points={curvePoints(c, X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`${num(b.lower, sep, 5)}\\le A\\le ${num(b.upper, sep, 5)}`} />
        </p>
        <p>
          {tc(L('gap between the two', 'selisih keduanya'))}: <b>{txt(b.gap, sep, 5)}</b>
        </p>
      </div>
      <div className="gridwrap">
        <table className="rtable">
          <thead>
            <tr>
              <th>n</th>
              <th>{tc(SUM_NAMES.lower)}</th>
              <th>{tc(SUM_NAMES.mid)}</th>
              <th>{tc(SUM_NAMES.upper)}</th>
              <th>{tc(L('gap', 'selisih'))}</th>
            </tr>
          </thead>
          <tbody>
            {DOUBLES.map((m) => {
              const row = bounds(c, m)
              return (
                <tr key={m}>
                  <th>{m}</th>
                  <td>{txt(row.lower, sep, 5)}</td>
                  <td>{txt(sum(c, m, 'mid'), sep, 5)}</td>
                  <td>{txt(row.upper, sep, 5)}</td>
                  <td>{txt(row.gap, sep, 5)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="small">
        {tc(L('exact area', 'luas eksak'))} <Tex src={c.areaTex === String(c.area) ? `A=${c.areaTex}` : `A\\approx ${num(c.area, sep, 6)}`} />
      </p>
      <Chips label={L('accuracy wanted', 'ketelitian yang diinginkan')} value={tol} onChange={setTol} options={TOLS.map((t) => ({ key: t, label: <>{num(t, sep)}</> }))} />
      <div className="wgtout" aria-live="polite">
        {c.turns.length ? (
          <p>{tc(L('This graph rises and then falls, so the shortcut for the number of rectangles does not apply. Pick a graph that only rises or only falls.', 'Grafik ini naik lalu turun, sehingga jalan pintas untuk banyak persegi panjang tidak berlaku. Pilih grafik yang hanya naik atau hanya turun.'))}</p>
        ) : (
          <>
            <p>
              {tc(L('To make the gap that small', 'Agar selisihnya sekecil itu'))}: <b>n = {needGap ?? '—'}</b>
            </p>
            <p>
              {tc(L('To bring the midpoint sum that close to the area', 'Agar jumlah titik tengah sedekat itu dengan luas'))}: <b>n = {needMid ?? '—'}</b>
            </p>
          </>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. only readings */

type DataKey = 'bike' | 'pond'
type DataRule = 'left' | 'right' | 'mid'

export function FsReadings() {
  const { tc } = useI18n()
  const sep = useSep()
  const [dk, setDk] = useState<DataKey>('bike')
  const [rule, setRule] = useState<DataRule>('left')
  const r = dk === 'bike' ? BIKE : POND
  const end = r.at[r.at.length - 1]
  const top = dk === 'bike' ? 18 : 14
  const { X, Y } = frameOf(0, end, 0, top)
  const bars: { x0: number; x1: number; h: number; c: number }[] = []
  if (rule === 'mid') for (let k = 1; k + 1 < r.at.length; k += 2) bars.push({ x0: r.at[k - 1], x1: r.at[k + 1], h: r.value[k], c: r.at[k] })
  else
    for (let k = 0; k + 1 < r.at.length; k++) {
      const j = rule === 'left' ? k : k + 1
      bars.push({ x0: r.at[k], x1: r.at[k + 1], h: r.value[j], c: r.at[j] })
    }
  const s = rule === 'mid' ? readingMidSum(r) : readingSum(r, rule)
  const unit = dk === 'bike' ? 'm' : 'm²'
  const terms = bars.map((q) => `${q.h}\\times ${q.x1 - q.x0}`).join('+')
  return (
    <Frame name="fsreadings">
      <Chips label={L('measurements', 'data ukur')} value={dk} onChange={setDk} options={[{ key: 'bike' as DataKey, label: L('motorbike speed', 'kecepatan motor') }, { key: 'pond' as DataKey, label: L('pond width', 'lebar kolam') }]} />
      <Chips label={L('which readings', 'data yang dipakai')} value={rule} onChange={setRule} options={(['left', 'right', 'mid'] as DataRule[]).map((k) => ({ key: k, label: RULE_NAMES[k] }))} />
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={tc(
          L(
            `${dk === 'bike' ? 'Speed readings of a motorbike every 2 seconds' : 'Widths of a pond every 4 meters'}, with ${bars.length} rectangles. Their total is ${s} ${unit}.`,
            `${dk === 'bike' ? 'Data kecepatan motor tiap 2 detik' : 'Lebar kolam tiap 4 meter'}, dengan ${bars.length} persegi panjang. Jumlahnya ${s} ${unit}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {bars.map((q, i) => (
          <rect key={i} x={X(q.x0)} y={Y(q.h)} width={X(q.x1) - X(q.x0)} height={Y(0) - Y(q.h)} fill="var(--fig-a)" fillOpacity={0.28} stroke="var(--fig-a)" strokeWidth={1.2} />
        ))}
        <Axes
          X={X}
          Y={Y}
          a={0}
          xTicks={r.at.map((v) => ({ at: v, text: String(v) }))}
          yTicks={(dk === 'bike' ? [4, 8, 12, 16] : [3, 6, 9, 12]).map((v) => ({ at: v, text: String(v) }))}
          xName={dk === 'bike' ? 's' : 'm'}
          yName={dk === 'bike' ? 'm/s' : 'm'}
        />
        <polyline points={r.at.map((v, i) => `${X(v)},${Y(r.value[i])}`).join(' ')} fill="none" stroke="var(--fig-c)" strokeWidth={1.6} strokeDasharray="5 4" />
        {r.at.map((v, i) => (
          <circle key={v} cx={X(v)} cy={Y(r.value[i])} r={3.4} fill={bars.some((q) => q.c === v) ? 'var(--fig-result)' : 'var(--fig-muted)'} />
        ))}
      </svg>
      <div className="gridwrap">
        <table className="rtable">
          <tbody>
            <tr>
              <th>{dk === 'bike' ? tc(L('time (s)', 'waktu (s)')) : tc(L('place (m)', 'letak (m)'))}</th>
              {r.at.map((v) => (
                <td key={v}>{v}</td>
              ))}
            </tr>
            <tr>
              <th>{dk === 'bike' ? tc(L('speed (m/s)', 'kecepatan (m/s)')) : tc(L('width (m)', 'lebar (m)'))}</th>
              {r.value.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={terms} />
        </p>
        <p>
          {dk === 'bike' ? tc(L('estimated distance', 'taksiran jarak')) : tc(L('estimated area', 'taksiran luas'))}:{' '}
          <b>
            {txt(s, sep)} {unit}
          </b>
        </p>
        <p>
          {dk === 'bike'
            ? tc(L('The speed never drops here, so if it also never dropped between two readings, the left sum is a lower sum and the right sum an upper sum.', 'Kecepatan di sini tidak pernah turun, jadi jika di antara dua pembacaan juga tidak pernah turun, jumlah kiri adalah jumlah bawah dan jumlah kanan adalah jumlah atas.'))
            : tc(L('Nobody measured between the readings, and the width rises and falls, so none of these totals is a guaranteed bound.', 'Tidak ada yang mengukur di antara data, dan lebarnya naik lalu turun, sehingga tidak satu pun jumlah ini merupakan batas yang pasti.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. there and back */

type Quantity = 'velocity' | 'speed'

export function FsTrip() {
  const { tc } = useI18n()
  const sep = useSep()
  const [T, setT] = useState(5)
  const [n, setN] = useState(5)
  const [rule, setRule] = useState<'left' | 'mid' | 'right'>('mid')
  const [q, setQ] = useState<Quantity>('velocity')
  const steps = tripSteps(T, n, rule)
  const est = tripSum(steps)
  const exact = exactTrip(T)
  const { X, Y } = frameOf(0, THROW.end, -24, 33)
  const shown = (v: number) => (q === 'speed' ? Math.abs(v) : v)
  const line = Array.from({ length: 101 }, (_, i) => (T * i) / 100)
    .map((t) => `${X(t).toFixed(1)},${Y(shown(velocity(t))).toFixed(1)}`)
    .join(' ')
  return (
    <Frame name="fstrip">
      <Chips label={L('what is added up', 'yang dijumlahkan')} value={q} onChange={setQ} options={[{ key: 'velocity' as Quantity, label: L('velocity', 'kecepatan bertanda') }, { key: 'speed' as Quantity, label: L('speed', 'kelajuan') }]} />
      <Chips label={L('where the height is taken', 'tempat tinggi diambil')} value={rule} onChange={setRule} options={(['left', 'mid', 'right'] as const).map((k) => ({ key: k, label: RULE_NAMES[k] }))} />
      <div className="amctl">
        <Slider label={L('end time', 'waktu akhir')} value={T} min={0.5} max={5} step={0.5} onChange={setT} shown={`${num(T, sep)} s`} />
        <Slider label={L('number of steps', 'banyak selang')} value={n} min={1} max={40} onChange={setN} />
      </div>
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={tc(
          L(
            `A ball thrown upward, up to ${num(T, '.')} seconds in ${n} steps. Estimated displacement ${txt(est.displacement, '.', 2)} meters, estimated distance ${txt(est.distance, '.', 2)} meters.`,
            `Bola dilempar ke atas, sampai ${num(T, ',')} detik dalam ${n} selang. Taksiran perpindahan ${txt(est.displacement, ',', 2)} meter, taksiran jarak tempuh ${txt(est.distance, ',', 2)} meter.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {steps.map((p, i) => {
          const v = shown(p.v)
          return <rect key={i} x={X(p.x0)} y={Y(Math.max(v, 0))} width={X(p.x1) - X(p.x0)} height={Math.abs(Y(v) - Y(0))} fill={p.v < 0 ? 'var(--fig-b)' : 'var(--fig-a)'} fillOpacity={0.35} stroke={p.v < 0 ? 'var(--fig-b)' : 'var(--fig-a)'} strokeWidth={n > 25 ? 0.6 : 1.2} />
        })}
        <Axes X={X} Y={Y} a={0} xTicks={[1, 2, 3, 4, 5].map((v) => ({ at: v, text: String(v) }))} yTicks={[-20, -10, 10, 20, 30].map((v) => ({ at: v, text: txt(v, sep) }))} xName="s" yName="m/s" />
        <polyline points={line} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`v(t)=30-10t,\\quad \\Delta t=${num(T / n, sep)}`} />
        </p>
        <div className="gridwrap">
          <table className="rtable">
            <thead>
              <tr>
                <th />
                <th>{tc(L('estimate', 'taksiran'))}</th>
                <th>{tc(L('exact', 'eksak'))}</th>
              </tr>
            </thead>
            <tbody>
              <tr className={q === 'velocity' ? 'grp0' : undefined}>
                <th>
                  {tc(L('displacement', 'perpindahan'))} <Tex src={'\\sum v\\,\\Delta t'} />
                </th>
                <td>{txt(est.displacement, sep, 3)} m</td>
                <td>{txt(exact.displacement, sep, 3)} m</td>
              </tr>
              <tr className={q === 'speed' ? 'grp0' : undefined}>
                <th>
                  {tc(L('distance traveled', 'jarak tempuh'))} <Tex src={'\\sum |v|\\,\\Delta t'} />
                </th>
                <td>{txt(est.distance, sep, 3)} m</td>
                <td>{txt(exact.distance, sep, 3)} m</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. the average value */

export function FsAverage() {
  const { tc } = useI18n()
  const sep = useSep()
  const [ck, setCk] = useState<CurveKey>('parabola')
  const [n, setN] = useState(6)
  const c = CURVES[ck]
  const list = rects(c, n, 'mid')
  const avg = sampleAverage(c, n)
  const exact = exactAverage(c)
  const one = bounds(c, 1)
  const middle = one.middle / (c.b - c.a)
  const { X, Y } = frameOf(c.a, c.b, 0, c.top)
  return (
    <Frame name="fsaverage">
      <CurveChips value={ck} onChange={setCk} />
      <div className="amctl">
        <Slider label={L('number of samples', 'banyak sampel')} value={n} min={1} max={60} onChange={setN} />
      </div>
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={tc(
          L(
            `The graph of ${c.text} with ${n} samples. Their average is ${txt(avg, '.')}; the average value of the function is ${txt(exact, '.')}.`,
            `Grafik ${c.text} dengan ${n} sampel. Rata-ratanya ${txt(avg, ',')}; nilai rata-rata fungsinya ${txt(exact, ',')}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <rect x={X(c.a)} y={Y(avg)} width={X(c.b) - X(c.a)} height={Y(0) - Y(avg)} fill="var(--fig-b)" fillOpacity={0.22} />
        <Axes X={X} Y={Y} a={c.a} xTicks={curveTicks(c, sep)} yTicks={curveYTicks(c, sep)} />
        <polyline points={curvePoints(c, X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} />
        {list.map((r, i) => (
          <g key={i}>
            <line x1={X(r.c)} y1={Y(0)} x2={X(r.c)} y2={Y(r.h)} stroke="var(--fig-a)" strokeWidth={1} />
            <circle cx={X(r.c)} cy={Y(r.h)} r={n > 30 ? 2 : 3.2} fill="var(--fig-result)" />
          </g>
        ))}
        <line x1={X(c.a)} y1={Y(avg)} x2={X(c.b)} y2={Y(avg)} stroke="var(--fig-b)" strokeWidth={2.4} />
      </svg>
      <div className="wgtout" aria-live="polite">
        {n <= 6 && (
          <p>
            <Tex src={`\\dfrac{${list.map((r) => num(r.h, sep)).join('+')}}{${n}}\\approx ${num(avg, sep)}`} />
          </p>
        )}
        <p>
          {tc(L('average of the samples', 'rata-rata sampel'))}: <b>{txt(avg, sep, 5)}</b>
        </p>
        <p>
          {tc(L('average value of the function', 'nilai rata-rata fungsi'))} <Tex src={`\\dfrac{A}{b-a}\\approx ${num(exact, sep, 5)}`} />
        </p>
        <p>
          {tc(L('halfway between the largest and smallest value', 'tengah-tengah nilai terbesar dan terkecil'))}: <b>{txt(middle, sep, 5)}</b>
        </p>
      </div>
    </Frame>
  )
}
