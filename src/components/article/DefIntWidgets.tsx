import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  ADD,
  BOUND,
  BOUND_KEYS,
  EPS,
  EPSILONS,
  EPS_KEYS,
  GEO,
  GEO_KEYS,
  JUMP_KEYS,
  JUMP_SPAN,
  JUMP_VALUE,
  SIGNED,
  SIGNED_KEYS,
  addParts,
  bounds,
  cells,
  darboux,
  deltaFor,
  frac24,
  signedArea,
  trialPieces,
  trials,
  type BoundKey,
  type BoundMode,
  type EpsKey,
  type GeoKey,
  type JumpKey,
  type Shape,
  type SignedKey,
} from '../../lib/defint'
import { range, type SampleRule } from '../../lib/sigma'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The six widgets of the "The Definite Integral" article. */

/** At most `d` decimals, no trailing zeros, with the reader's decimal mark. */
const num = (x: number, sep: string, d = 4): string => {
  const s = String(Number((Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d)))
  return sep === ',' ? s.replace('.', ',') : s
}
/** The same for running text, with a true minus sign. */
const txt = (x: number, sep: string, d = 4): string => num(x, sep, d).replace(/^-/, '−')
/** ∫_a^b body dx */
const integral = (a: string, b: string, body: string) => `\\int_{${a}}^{${b}} ${body}\\,dx`

function Chips<T extends string | number>({ label, value, options, onChange }: { label: Loc; value: T; options: { key: T; label: ReactNode }[]; onChange: (k: T) => void }) {
  const { tc } = useI18n()
  return (
    <div className="chips" role="group" aria-label={tc(label)}>
      {options.map((o) => (
        <button key={o.key} type="button" className={`chip${value === o.key ? ' on' : ''}`} aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Slider({ label, value, min, max, onChange, shown, at }: { label: Loc; value: number; min: number; max: number; onChange: (v: number) => void; at?: (v: number) => number; shown?: string }) {
  const { tc } = useI18n()
  return (
    <label className="lbl slider">
      {tc(label)} <b>{shown ?? value}</b>
      <Range at={at} min={min} max={max} step={1} value={value} aria-label={tc(label)} aria-valuetext={shown ?? String(value)} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

const SVG_STYLE = { width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' } as const

/** n + 1 evenly spaced places from a to b. */
const grid = (a: number, b: number, n: number): number[] => range(0, n).map((i) => (i === n ? b : a + ((b - a) * i) / n))
const line = (xs: number[], f: (x: number) => number, X: (x: number) => number, Y: (y: number) => number): string => xs.map((x) => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(' ')
/** The outline of the region between two graphs over [a, b]. */
const between = (a: number, b: number, top: (x: number) => number, bottom: (x: number) => number, X: (x: number) => number, Y: (y: number) => number): string => {
  const xs = grid(a, b, 60)
  return `${line(xs, top, X, Y)} ${line([...xs].reverse(), bottom, X, Y)}`
}

/** An x label under the axis that stays readable on top of lines. */
function Mark({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={10} textAnchor="middle" fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">
      {children}
    </text>
  )
}

/* ------------------------------------------------------------------------ 1. the tolerance and the norm */

const POINTS: { key: SampleRule; label: Loc }[] = [
  { key: 'random', label: L('random points', 'titik acak') },
  { key: 'left', label: L('left ends', 'ujung kiri') },
  { key: 'right', label: L('right ends', 'ujung kanan') },
]
const TRIALS = 30

export function DiEps() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<EpsKey>('square')
  const [eps, setEps] = useState(0.1)
  const [factor, setFactor] = useState(1)
  const [rule, setRule] = useState<SampleRule>('random')
  const [seed, setSeed] = useState(1)
  const c = EPS[key]
  const delta = deltaFor(c, eps)
  const pieces = trialPieces(c, eps, factor)
  const list = trials(c, eps, factor, rule, TRIALS, seed)
  const inside = list.filter((t) => Math.abs(t.sum - c.J) < eps).length
  const worst = Math.max(...list.map((t) => Math.abs(t.sum - c.J)))
  const half = Math.max(1.6 * eps, 1.15 * worst)
  const X = (i: number) => 52 + (i / (TRIALS - 1)) * 292
  const Y = (v: number) => 80 - ((v - c.J) / half) * 70
  return (
    <Frame name="dieps">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={EPS_KEYS.map((k) => ({ key: k, label: <Tex src={integral(String(EPS[k].a), String(EPS[k].b), EPS[k].tex)} /> }))} />
      <Chips label={L('tolerance', 'toleransi')} value={eps} onChange={setEps} options={EPSILONS.map((e) => ({ key: e, label: <Tex src={`\\varepsilon=${num(e, sep)}`} /> }))} />
      <Chips label={L('how fine the partitions are', 'seberapa halus partisinya')} value={factor} onChange={setFactor} options={[1, 10].map((k) => ({ key: k, label: <Tex src={k === 1 ? `\\Vert P\\Vert<\\delta` : `\\Vert P\\Vert<10\\delta`} /> }))} />
      <Chips label={L('sample points', 'titik sampel')} value={rule} onChange={setRule} options={POINTS.map((o) => ({ key: o.key, label: <>{tc(o.label)}</> }))} />
      <div className="amctl">
        <button type="button" className="chip" onClick={() => setSeed((s) => s + 1)}>
          {tc(L('try 30 new partitions', 'coba 30 partisi baru'))}
        </button>
      </div>
      <svg
        viewBox="0 0 360 160"
        role="img"
        aria-label={tc(L(`${TRIALS} Riemann sums on random partitions; ${inside} of them are within the tolerance of the integral.`, `${TRIALS} jumlah Riemann pada partisi acak; ${inside} di antaranya berada dalam toleransi dari integral.`))}
        style={SVG_STYLE}
      >
        <rect x={46} y={Y(c.J + eps)} width={304} height={Y(c.J - eps) - Y(c.J + eps)} fill="var(--fig-a)" fillOpacity={0.18} />
        <line x1={46} y1={Y(c.J)} x2={350} y2={Y(c.J)} stroke="var(--text)" strokeDasharray="5 4" />
        {[c.J + eps, c.J, c.J - eps].map((v, i) => (
          <text key={i} x={43} y={Y(v) + 3} fontSize={10} textAnchor="end" fill="var(--text)">
            {['J+ε', 'J', 'J−ε'][i]}
          </text>
        ))}
        {list.map((t, i) => (
          <circle key={i} cx={X(i)} cy={Y(t.sum)} r={3} fill={Math.abs(t.sum - c.J) < eps ? 'var(--fig-result)' : 'var(--fig-b)'} />
        ))}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`J=${c.JTex},\\qquad \\delta=${c.rise === 1 ? '\\varepsilon' : `\\dfrac{\\varepsilon}{${c.rise}}`}=${num(delta, sep, 5)}`} />
        </p>
        <p>
          {tc(L('pieces in each partition', 'banyak bagian tiap partisi'))}: <b>{pieces}</b>
        </p>
        <p>
          {tc(L('sums within ε of J', 'jumlah yang berjarak kurang dari ε dari J'))}: <b>{`${inside} / ${TRIALS}`}</b>
        </p>
        <p>
          {tc(L('largest distance seen', 'jarak terbesar yang muncul'))}: <b>{txt(worst, sep, 5)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. integrable or not */

const JUMP_NAMES: Record<JumpKey, Loc> = {
  square: L('continuous: x²', 'kontinu: x²'),
  step: L('one jump', 'satu lompatan'),
  dirichlet: L('1 at rationals, 0 at irrationals', '1 di rasional, 0 di irasional'),
}

export function DiJump() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<JumpKey>('step')
  const [n, setN] = useState(5)
  const [a, b] = JUMP_SPAN[key]
  const list = cells(key, n)
  const { lower, upper, gap } = darboux(key, n)
  const top = key === 'square' ? 4.2 : key === 'step' ? 3.4 : 1.3
  const X = (x: number) => 32 + ((x - a) / (b - a)) * 312
  const Y = (y: number) => 150 - (y / top) * 138
  const value = JUMP_VALUE[key]
  return (
    <Frame name="dijump">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={JUMP_KEYS.map((k) => ({ key: k, label: <>{tc(JUMP_NAMES[k])}</> }))} />
      <div className="amctl">
        <Slider label={L('number of equal pieces n', 'banyak bagian sama n')} value={n} min={1} max={60} onChange={setN} />
      </div>
      <svg
        viewBox="0 0 360 168"
        role="img"
        aria-label={tc(L(`Lower sum ${txt(lower, '.')} and upper sum ${txt(upper, '.')} with ${n} pieces.`, `Jumlah bawah ${txt(lower, ',')} dan jumlah atas ${txt(upper, ',')} dengan ${n} bagian.`))}
        style={SVG_STYLE}
      >
        {list.map((q, i) => (
          <g key={i}>
            <rect x={X(q.x0)} y={Y(q.min)} width={X(q.x1) - X(q.x0)} height={Y(0) - Y(q.min)} fill="var(--fig-a)" fillOpacity={0.35} stroke="var(--fig-a)" strokeWidth={0.6} />
            <rect x={X(q.x0)} y={Y(q.max)} width={X(q.x1) - X(q.x0)} height={Math.max(0, Y(q.min) - Y(q.max))} fill="var(--fig-c)" fillOpacity={0.35} stroke="var(--fig-c)" strokeWidth={0.6} />
          </g>
        ))}
        {key === 'square' && <polyline points={line(grid(0, 2, 100), (x) => x * x, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />}
        {key === 'step' && (
          <g stroke="var(--text)" strokeWidth={2.2}>
            <line x1={X(0)} y1={Y(1)} x2={X(1)} y2={Y(1)} />
            <line x1={X(1)} y1={Y(3)} x2={X(2)} y2={Y(3)} />
            <circle cx={X(1)} cy={Y(1)} r={3} fill="var(--surface)" />
            <circle cx={X(1)} cy={Y(3)} r={3} fill="var(--text)" />
          </g>
        )}
        {key === 'dirichlet' && (
          <g stroke="var(--text)" strokeWidth={3} strokeLinecap="round">
            <line x1={X(0)} y1={Y(1)} x2={X(1)} y2={Y(1)} strokeDasharray="0.1 6" />
            <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(0)} strokeDasharray="0.1 5" />
          </g>
        )}
        <line x1={32} y1={150} x2={352} y2={150} stroke="var(--text)" />
        <line x1={32} y1={6} x2={32} y2={150} stroke="var(--text)" />
        {(key === 'square' ? [1, 2, 3, 4] : key === 'step' ? [1, 2, 3] : [1]).map((v) => (
          <text key={v} x={27} y={Y(v) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {v}
          </text>
        ))}
        {[a, (a + b) / 2, b].map((v) => (
          <Mark key={v} x={X(v)} y={163}>
            {txt(v, sep)}
          </Mark>
        ))}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('lower sum', 'jumlah bawah'))}: <b>{txt(lower, sep)}</b>, {tc(L('upper sum', 'jumlah atas'))}: <b>{txt(upper, sep)}</b>
        </p>
        <p>
          {tc(L('gap between them', 'selisih keduanya'))}: <b>{txt(gap, sep)}</b> <Tex src={key === 'square' ? `=\\dfrac{8}{n}` : key === 'step' ? `=\\dfrac{4}{n}` : `=1`} />
        </p>
        <p>
          {value === null ? (
            tc(L('The gap never closes, so there is no definite integral.', 'Selisihnya tidak pernah menutup, jadi integral tentunya tidak ada.'))
          ) : (
            <>
              {tc(L('The gap closes, so the function is integrable, with integral', 'Selisihnya menutup, jadi fungsinya terintegralkan, dengan integral'))} <Tex src={key === 'square' ? '\\tfrac83' : '4'} />
            </>
          )}
        </p>
      </div>
      <p>
        <Tex src={key === 'square' ? `f(x)=x^2,\\ 0\\le x\\le 2` : key === 'step' ? `f(x)=1\\ (x<1),\\quad f(x)=3\\ (x\\ge 1)` : `f(x)=1\\ (x\\in\\mathbb{Q}),\\quad f(x)=0\\ (x\\notin\\mathbb{Q})`} />
      </p>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. signed area */

/** A mark as plain text for a slider label. */
const plain = (tex: string, sep: string): string =>
  tex
    .replace(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/, '$1/$2')
    .replace(/\\pi/g, 'π')
    .replace('.', sep)
    .replace(/^-/, '−')
const mark = (tex: string, sep: string): string => (sep === ',' ? tex.replace('.', ',') : tex)

export function DiSigned() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<SignedKey>('line')
  const [ends, setEnds] = useState<[number, number]>(SIGNED.line.start)
  const c = SIGNED[key]
  const [i, j] = ends
  const a = c.marks[i]
  const b = c.marks[j]
  const s = signedArea(c, a, b)
  const x0 = c.marks[0]
  const x1 = c.marks[c.marks.length - 1]
  const X = (x: number) => 32 + ((x - x0) / (x1 - x0)) * 312
  const Y = (y: number) => 164 - ((y - c.lo) / (c.hi - c.lo)) * 154
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const choose = (k: SignedKey) => {
    setKey(k)
    setEnds(SIGNED[k].start)
  }
  const ticks = key === 'sine' ? [3, 6, 9, 12] : range(0, c.marks.length - 1).filter((m) => m % 2 === 0 && c.marks[m] !== 0)
  return (
    <Frame name="disigned">
      <Chips label={L('function', 'fungsi')} value={key} onChange={choose} options={SIGNED_KEYS.map((k) => ({ key: k, label: <Tex src={SIGNED[k].tex} /> }))} />
      <div className="amctl">
        <Slider label={L('lower limit a', 'batas bawah a')} at={(q) => c.marks[q]} value={i} min={0} max={c.marks.length - 1} onChange={(v) => setEnds([v, j])} shown={plain(c.markTex[i], sep)} />
        <Slider label={L('upper limit b', 'batas atas b')} at={(q) => c.marks[q]} value={j} min={0} max={c.marks.length - 1} onChange={(v) => setEnds([i, v])} shown={plain(c.markTex[j], sep)} />
      </div>
      <svg
        viewBox="0 0 360 174"
        role="img"
        aria-label={tc(L(`Area above the axis ${txt(s.above, '.')}, area below ${txt(s.below, '.')}, integral ${txt(s.integral, '.')}.`, `Luas di atas sumbu ${txt(s.above, ',')}, luas di bawah ${txt(s.below, ',')}, integral ${txt(s.integral, ',')}.`))}
        style={SVG_STYLE}
      >
        {hi > lo && <polygon points={between(lo, hi, (x) => Math.max(0, c.f(x)), () => 0, X, Y)} fill="var(--fig-a)" fillOpacity={0.5} />}
        {hi > lo && <polygon points={between(lo, hi, () => 0, (x) => Math.min(0, c.f(x)), X, Y)} fill="var(--fig-c)" fillOpacity={0.5} />}
        <line x1={32} y1={Y(0)} x2={352} y2={Y(0)} stroke="var(--text)" />
        <line x1={X(x0)} y1={8} x2={X(x0)} y2={166} stroke="var(--fig-muted)" />
        {[a, b].map((v, k) => (
          <line key={k} x1={X(v)} y1={10} x2={X(v)} y2={164} stroke="var(--fig-result)" strokeDasharray={k === 0 ? '4 4' : undefined} strokeWidth={1.4} />
        ))}
        <polyline points={line(grid(x0, x1, 160), c.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        {ticks.map((m) => (
          <Mark key={m} x={X(c.marks[m]) - 6} y={Y(0) + 13}>
            {plain(c.markTex[m], sep)}
          </Mark>
        ))}
        <Mark x={X(a)} y={9}>
          a
        </Mark>
        <Mark x={X(b)} y={172}>
          b
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex display src={`${integral(mark(c.markTex[i], sep), mark(c.markTex[j], sep), key === 'sine' ? c.tex : `(${c.tex})`)}${Math.abs(s.integral * 24 - Math.round(s.integral * 24)) < 1e-9 ? '=' : '\\approx '}${num(s.integral, sep)}`} />
        </p>
        <p>
          {tc(L('area above the axis', 'luas di atas sumbu'))}: <b>{txt(s.above, sep)}</b>, {tc(L('area below', 'luas di bawah'))}: <b>{txt(s.below, sep)}</b>
        </p>
        <p>
          {tc(L('total area (both counted as positive)', 'luas total (keduanya dihitung positif)'))}: <b>{txt(s.total, sep)}</b>
        </p>
        <p>
          {i === j
            ? tc(L('Both limits are the same: the interval has no width and the integral is 0.', 'Kedua batas sama: selangnya tanpa lebar dan integralnya 0.'))
            : a > b
              ? tc(L('The upper limit is on the left: the integral is the one from b to a with its sign changed.', 'Batas atas ada di kiri: integralnya sama dengan integral dari b ke a yang dibalik tandanya.'))
              : tc(L('Integral = area above minus area below.', 'Integral = luas di atas dikurangi luas di bawah.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. integrals from geometry */

const SHAPES: Record<Shape, Loc> = {
  rectangle: L('rectangle', 'persegi panjang'),
  triangle: L('triangle', 'segitiga'),
  halfdisk: L('half disk of radius 2', 'setengah cakram berjari-jari 2'),
  quarterdisk: L('quarter disk of radius 1', 'seperempat cakram berjari-jari 1'),
  curved: L('curved region of area 4', 'daerah lengkung seluas 4'),
}

export function DiGeo() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<GeoKey>('trapezoid')
  const c = GEO[key]
  const x0 = c.a - 0.35
  const x1 = c.b + 0.35
  const sample = grid(c.a, c.b, 80).map(c.f)
  const low = Math.min(0, ...sample)
  const high = Math.max(0, ...sample)
  const pad = (high - low) * 0.1
  const round = c.regions.some((r) => r.shape === 'halfdisk' || r.shape === 'quarterdisk')
  // circles must look like circles, so those pictures use one scale for both directions
  let sx = 300 / (x1 - x0)
  let sy = 150 / (high - low + 2 * pad)
  if (round) sx = sy = Math.min(sx, sy)
  const left = 180 - (sx * (x1 - x0)) / 2
  const X = (x: number) => left + (x - x0) * sx
  const Y = (y: number) => 10 + (high + pad - y) * sy
  const sum = c.regions.map((r, k) => `${r.sign < 0 ? '-' : k ? '+' : ''}${r.areaTex}`).join('')
  const base = Y(0)
  return (
    <Frame name="digeom">
      <Chips label={L('integral', 'integral')} value={key} onChange={setKey} options={GEO_KEYS.map((k) => ({ key: k, label: <Tex src={integral(String(GEO[k].a), String(GEO[k].b), GEO[k].tex)} /> }))} />
      <svg viewBox="0 0 360 178" role="img" aria-label={tc(L(`The region cut into ${c.regions.length} simple pieces.`, `Daerah yang dipotong menjadi ${c.regions.length} bagian sederhana.`))} style={SVG_STYLE}>
        {c.regions.map((r, k) => (
          <polygon key={k} points={between(r.x0, r.x1, r.top, r.bottom, X, Y)} fill={r.sign < 0 ? 'var(--fig-c)' : 'var(--fig-a)'} fillOpacity={k % 2 && r.sign > 0 ? 0.3 : 0.55} stroke="var(--text)" strokeWidth={0.8} />
        ))}
        <line x1={X(x0)} y1={base} x2={X(x1)} y2={base} stroke="var(--text)" />
        <polyline points={line(grid(c.a, c.b, 160), c.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={2} />
        {range(c.a, c.b).map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={base - 3} x2={X(v)} y2={base + 3} stroke="var(--text)" />
            <Mark x={X(v)} y={base + 14}>
              {txt(v, sep)}
            </Mark>
          </g>
        ))}
      </svg>
      <div className="wgtout" aria-live="polite">
        {c.regions.map((r, k) => (
          <p key={k}>
            {tc(SHAPES[r.shape])}, {tc(r.sign < 0 ? L('below the axis', 'di bawah sumbu') : L('above the axis', 'di atas sumbu'))}: <Tex src={r.areaTex} />
          </p>
        ))}
        <p>
          <Tex display src={`${integral(String(c.a), String(c.b), c.tex)}=${sum}${c.regions.length > 1 ? `=${c.valueTex}` : ''}${/pi/.test(c.valueTex) ? `\\approx ${num(c.value, sep)}` : ''}`} />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. splitting the interval */

export function DiAdd() {
  const { tc } = useI18n()
  const sep = useSep()
  const [i, setI] = useState(2)
  const [k, setK] = useState(5)
  const [j, setJ] = useState(10)
  const [a, c, b] = [ADD.marks[i], ADD.marks[k], ADD.marks[j]]
  const p = addParts(a, c, b)
  const X = (x: number) => 32 + ((x + 1) / 5) * 312
  const Y = (y: number) => 164 - ((y + 1.6) / 10.2) * 154
  const shade = (u: number, v: number, fill: string) => u !== v && <polygon points={between(Math.min(u, v), Math.max(u, v), (x) => ADD.f(x), () => 0, X, Y)} fill={fill} fillOpacity={0.4} />
  const show = (v: number) => mark(String(v), sep)
  const slider = (label: Loc, v: number, set: (x: number) => void) => <Slider at={(q) => ADD.marks[q]} label={label} value={v} min={0} max={ADD.marks.length - 1} onChange={set} shown={txt(ADD.marks[v], sep)} />
  return (
    <Frame name="diadd">
      <div className="amctl">
        {slider(L('start a', 'awal a'), i, setI)}
        {slider(L('split point c', 'titik pisah c'), k, setK)}
        {slider(L('end b', 'akhir b'), j, setJ)}
      </div>
      <svg viewBox="0 0 360 174" role="img" aria-label={tc(L(`The integral from a to c is ${txt(p.first, '.')}, from c to b ${txt(p.second, '.')}, together ${txt(p.whole, '.')}.`, `Integral dari a ke c adalah ${txt(p.first, ',')}, dari c ke b ${txt(p.second, ',')}, jumlahnya ${txt(p.whole, ',')}.`))} style={SVG_STYLE}>
        {shade(a, c, 'var(--fig-a)')}
        {shade(c, b, 'var(--fig-c)')}
        <line x1={32} y1={Y(0)} x2={352} y2={Y(0)} stroke="var(--text)" />
        <line x1={X(0)} y1={8} x2={X(0)} y2={166} stroke="var(--fig-muted)" />
        <polyline points={line(grid(-1, 4, 120), ADD.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        {[a, c, b].map((v, m) => (
          <g key={m}>
            <line x1={X(v)} y1={14} x2={X(v)} y2={164} stroke="var(--fig-result)" strokeDasharray="4 4" />
            <Mark x={X(v)} y={11 + (m === 1 ? 162 : 0)}>
              {'acb'[m]}
            </Mark>
          </g>
        ))}
        {[1, 2, 3, 4].map((v) => (
          <Mark key={v} x={X(v) - 6} y={Y(0) + 13}>
            {v}
          </Mark>
        ))}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`f(x)=${ADD.tex}`} />
        </p>
        <p>
          <Tex display src={`${integral(show(a), show(c), 'f')}+${integral(show(c), show(b), 'f')}=${frac24(p.first)}${p.second < 0 ? '' : '+'}${frac24(p.second)}=${frac24(p.whole)}`} />
        </p>
        <p>
          <Tex display src={`${integral(show(a), show(b), 'f')}=${frac24(p.whole)}`} />
        </p>
        <p>
          {c < Math.min(a, b) || c > Math.max(a, b)
            ? tc(L('c lies outside the interval, and the two pieces still add to the same value.', 'c berada di luar selang, dan kedua bagian tetap berjumlah sama.'))
            : tc(L('c lies in the interval: the two pieces fill it.', 'c berada di dalam selang: kedua bagian mengisinya.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 6. bounds without computing */

const MODES: { key: BoundMode; label: Loc }[] = [
  { key: 'constant', label: L('smallest and largest value', 'nilai terkecil dan terbesar') },
  { key: 'better', label: L('two closer functions', 'dua fungsi yang lebih dekat') },
]

export function DiBounds() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<BoundKey>('bell')
  const [mode, setMode] = useState<BoundMode>('constant')
  const c = BOUND[key]
  const w = bounds(c, mode)
  const top = key === 'root' ? 1.65 : key === 'bell' ? 1.15 : 1.65
  const X = (x: number) => 32 + ((x - c.a) / (c.b - c.a)) * 312
  const Y = (y: number) => 150 - (y / top) * 138
  const xs = grid(c.a, c.b, 100)
  const lowTex = mode === 'constant' ? c.minTex : c.lowTex
  const highTex = mode === 'constant' ? c.maxTex : c.highTex
  const length = key === 'sine' ? '\\cdot\\tfrac{\\pi}{2}' : '\\cdot 1'
  return (
    <Frame name="dibounds">
      <Chips label={L('integral', 'integral')} value={key} onChange={setKey} options={BOUND_KEYS.map((k) => ({ key: k, label: <Tex src={BOUND[k].tex} /> }))} />
      <Chips label={L('what the function is held between', 'pengapit fungsinya')} value={mode} onChange={setMode} options={MODES.map((o) => ({ key: o.key, label: <>{tc(o.label)}</> }))} />
      <svg viewBox="0 0 360 168" role="img" aria-label={tc(L(`The integral lies between ${txt(w.below, '.')} and ${txt(w.above, '.')}.`, `Integralnya berada di antara ${txt(w.below, ',')} dan ${txt(w.above, ',')}.`))} style={SVG_STYLE}>
        <polygon points={between(c.a, c.b, w.low, () => 0, X, Y)} fill="var(--fig-a)" fillOpacity={0.4} />
        <polygon points={between(c.a, c.b, w.high, w.low, X, Y)} fill="var(--fig-c)" fillOpacity={0.28} />
        <polyline points={line(xs, w.low, X, Y)} fill="none" stroke="var(--fig-a)" strokeWidth={1.8} />
        <polyline points={line(xs, w.high, X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={1.8} />
        <polyline points={line(xs, c.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={2} />
        <line x1={32} y1={150} x2={352} y2={150} stroke="var(--text)" />
        <line x1={32} y1={6} x2={32} y2={150} stroke="var(--text)" />
        {[0.5, 1, 1.5].filter((v) => v < top).map((v) => (
          <text key={v} x={27} y={Y(v) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {txt(v, sep)}
          </text>
        ))}
        <Mark x={X(c.a)} y={163}>
          0
        </Mark>
        <Mark x={X(c.b) - 4} y={163}>
          {key === 'sine' ? 'π/2' : '1'}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`${lowTex}\\le ${c.tex}\\le ${highTex}\\quad\\text{${tc(L('on', 'pada'))}}\\ ${c.span}`} />
        </p>
        <p>
          <Tex display src={mode === 'constant' ? `${c.minTex}${length}\\le J\\le ${c.maxTex}${length}` : `${c.lowIntTex}\\le J\\le ${c.highIntTex}`} />
        </p>
        <p>
          <Tex src={`${num(w.below, sep)}\\le J\\le ${num(w.above, sep)}`} />, {tc(L('width of the window', 'lebar jendela'))}: <b>{txt(w.above - w.below, sep)}</b>
        </p>
        <p>
          {tc(L('value found with very fine sums', 'nilai dari jumlah yang sangat halus'))}: <Tex src={`J\\approx ${num(c.J, sep, 6)}`} />
        </p>
      </div>
    </Frame>
  )
}
