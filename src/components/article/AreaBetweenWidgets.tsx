import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  ARCH,
  CROSS,
  CROSS_KEYS,
  CROSS_STEPS,
  SLICE,
  SLICE_KEYS,
  SLICE_MAX,
  SYM,
  SYM_KEYS,
  SYM_MAX,
  XY,
  XY_KEYS,
  XY_STEPS,
  crossX,
  leftHalf,
  pieceAt,
  piecesOf,
  predicted,
  range,
  rightHalf,
  signedTo,
  stripLength,
  stripMid,
  stripPos,
  stripSum,
  symA,
  totalTo,
  whole,
  type CrossKey,
  type Dir,
  type SliceKey,
  type SymKey,
  type XYKey,
} from '../../lib/areabetween'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The four widgets of the "Area Between Curves" article. */

/** At most `d` decimals, no trailing zeros, with the reader's decimal mark. */
const num = (x: number, sep: string, d = 4): string => {
  const s = String(Number((Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d)))
  return sep === ',' ? s.replace('.', ',') : s
}
/** The same for running text, with a true minus sign. */
const txt = (x: number, sep: string, d = 4): string => num(x, sep, d).replace(/^-/, '−')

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

function Slider({ label, value, min, max, onChange, shown, at }: { label: Loc; value: number; min: number; max: number; onChange: (v: number) => void; at?: (v: number) => number; shown: string }) {
  const { tc } = useI18n()
  return (
    <label className="lbl slider">
      {tc(label)} <b>{shown}</b>
      <Range at={at} min={min} max={max} step={1} value={value} aria-label={tc(label)} aria-valuetext={shown} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

/** `a - b` as TeX, with b in brackets when it has a sign of its own. */
const minus = (a: string, b: string): string => `${a}-${/[+-]/.test(b) ? `\\left(${b}\\right)` : b}`

const SVG_STYLE = { width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' } as const

/** n + 1 evenly spaced places from a to b. */
const grid = (a: number, b: number, n: number): number[] => range(0, n).map((i) => (i === n ? b : a + ((b - a) * i) / n))
const line = (xs: number[], f: (x: number) => number, X: (x: number) => number, Y: (y: number) => number): string => xs.map((x) => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(' ')
/** The outline of the region between two graphs over [a, b]. */
const between = (a: number, b: number, top: (x: number) => number, bottom: (x: number) => number, X: (x: number) => number, Y: (y: number) => number): string => {
  const xs = grid(a, b, 120)
  return `${line(xs, top, X, Y)} ${line([...xs].reverse(), bottom, X, Y)}`
}

/** A label that stays readable on top of lines. */
function Mark({ x, y, children, anchor = 'middle' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fontSize={10} textAnchor={anchor} fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">
      {children}
    </text>
  )
}

/** A range with some air around it. */
function span(lo: number, hi: number): [number, number] {
  const pad = Math.max(hi - lo, 1e-6) * 0.14
  return [lo - pad, hi + pad]
}

/** Whole-number ticks along an axis, drawn under the plot. */
function Ticks({ lo, hi, X, y }: { lo: number; hi: number; X: (t: number) => number; y: number }) {
  const ts = range(Math.ceil(lo - 1e-9), Math.floor(hi + 1e-9))
  return (
    <>
      {ts.map((t) => (
        <g key={t}>
          <line x1={X(t)} y1={y - 3} x2={X(t)} y2={y + 3} stroke="var(--fig-muted)" />
          <text x={X(t)} y={y + 13} fontSize={10} textAnchor="middle" fill="var(--text)">
            {t}
          </text>
        </g>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------------ 1. a region cut into strips */

const SLICE_NAMES: Record<SliceKey, string> = { lens: 'y=x,\\ y=x^2', root: 'y=\\sqrt x,\\ y=x^2', archimedes: 'y=x+2,\\ y=x^2', exp: 'y=e^x,\\ y=1+x' }

export function AbSlice() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<SliceKey>('lens')
  const [n, setN] = useState(4)
  const c = SLICE[key]
  const sum = stripSum(c, n)
  const err = sum - c.value
  const xs = grid(c.a, c.b, 160)
  const [lo, hi] = span(Math.min(...xs.map(c.bottom)), Math.max(...xs.map(c.top)))
  const X = (q: number) => 30 + ((q - c.a) / (c.b - c.a)) * 320
  const Y = (y: number) => 128 - ((y - lo) / (hi - lo)) * 112
  const w = (c.b - c.a) / n
  const strips = range(1, n).map((i) => {
    const m = stripMid(c, n, i)
    const x0 = c.a + w * (i - 1)
    return { i, x0, m, t: c.top(m), b: c.bottom(m) }
  })
  return (
    <Frame name="abslice">
      <Chips label={L('region', 'daerah')} value={key} onChange={setKey} options={SLICE_KEYS.map((q) => ({ key: q, label: <Tex src={SLICE_NAMES[q]} /> }))} />
      <div className="amctl">
        <Slider label={L('number of strips', 'banyak irisan')} value={n} min={1} max={SLICE_MAX} onChange={setN} shown={String(n)} />
      </div>
      <svg
        viewBox="0 0 360 146"
        role="img"
        aria-label={tc(L(`The region between the two graphs from ${c.a} to ${c.b} cut into ${n} strips; their areas add up to ${txt(sum, '.', 4)}.`, `Daerah di antara kedua grafik dari ${c.a} sampai ${c.b} dipotong menjadi ${n} irisan; luasnya berjumlah ${txt(sum, ',', 4)}.`))}
        style={SVG_STYLE}
      >
        <polygon points={between(c.a, c.b, c.top, c.bottom, X, Y)} fill="var(--fig-a)" fillOpacity={0.14} />
        {strips.map((s) => (
          <rect key={s.i} x={X(s.x0)} y={Y(s.t)} width={Math.max(X(s.x0 + w) - X(s.x0), 0.5)} height={Math.max(Y(s.b) - Y(s.t), 0)} fill="var(--fig-a)" fillOpacity={0.4} stroke="var(--surface)" strokeWidth={n > 20 ? 0.3 : 0.8} />
        ))}
        <polyline points={line(xs, c.top, X, Y)} fill="none" stroke="var(--fig-a)" strokeWidth={2.4} />
        <polyline points={line(xs, c.bottom, X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} />
        <Ticks lo={c.a} hi={c.b} X={X} y={130} />
        <Mark x={36} y={14} anchor="start">
          <tspan fill="var(--fig-a)">{tc(L('top', 'atas'))}</tspan>
          {' · '}
          <tspan fill="var(--fig-c)">{tc(L('bottom', 'bawah'))}</tspan>
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\sum_{i=1}^{${n}}\\bigl(${minus(c.topTex, c.bottomTex)}\\bigr)\\,\\Delta x=${num(sum, sep, 5)}`} />
        </p>
        <p>
          {tc(L('Exact area:', 'Luas eksak:'))} <Tex src={`\\int_{${c.aTex}}^{${c.bTex}}\\bigl(${minus(c.topTex, c.bottomTex)}\\bigr)\\,dx=${c.valueTex}=${num(c.value, sep, 5)}`} />
          {' · '}
          {tc(L('off by', 'selisih'))} <b>{txt(Math.abs(err), sep, 5)}</b>
        </p>
        {key === 'archimedes' && (
          <p>
            {tc(L('Archimedes: the inscribed triangle has area', 'Archimedes: segitiga di dalamnya berluas'))} <Tex src="\tfrac{27}{8}" />, {tc(L('and the segment is', 'dan segmennya'))} <Tex src="\tfrac43" /> {tc(L('of it:', 'darinya:'))} <Tex src={`\\tfrac43\\cdot\\tfrac{27}{8}=${num((4 / 3) * ARCH.triangle, sep, 4)}`} />
          </p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. curves that cross */

const CROSS_NAMES: Record<CrossKey, string> = { cubic: 'y=x^3,\\ y=x', sincos: 'y=\\sin x,\\ y=\\cos x', quad: 'y=x^2,\\ y=x+2' }

export function AbCross() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<CrossKey>('cubic')
  const [k, setK] = useState(CROSS_STEPS)
  const c = CROSS[key]
  const x = crossX(c, k)
  const sg = signedTo(c, x)
  const tt = totalTo(c, x)
  const xs = grid(c.a, c.b, 240)
  const [lo, hi] = span(Math.min(...xs.map((q) => Math.min(c.f(q), c.g(q)))), Math.max(...xs.map((q) => Math.max(c.f(q), c.g(q)))))
  const X = (q: number) => 30 + ((q - c.a) / (c.b - c.a)) * 320
  const Y = (y: number) => 128 - ((y - lo) / (hi - lo)) * 112
  const ends = [c.a, ...c.roots.filter((r) => r > c.a && r < x), x]
  const stretches = range(0, ends.length - 2)
    .map((i) => ({ from: ends[i], to: ends[i + 1] }))
    .filter((s) => s.to - s.from > 1e-9)
    .map((s) => ({ ...s, fAbove: c.f((s.from + s.to) / 2) >= c.g((s.from + s.to) / 2) }))
  const yAxis = Math.min(Math.max(0, lo), hi)
  return (
    <Frame name="abcross">
      <Chips
        label={L('curves', 'kurva')}
        value={key}
        onChange={(q) => {
          setKey(q)
          setK(CROSS_STEPS)
        }}
        options={CROSS_KEYS.map((q) => ({ key: q, label: <Tex src={CROSS_NAMES[q]} /> }))}
      />
      <div className="amctl">
        <Slider label={L('right end x', 'ujung kanan x')} at={(q) => crossX(c, q)} value={k} min={0} max={CROSS_STEPS} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 146"
        role="img"
        aria-label={tc(L(`The two graphs from ${txt(c.a, '.', 2)} to ${txt(x, '.', 2)}; the signed integral is ${txt(sg, '.')} and the area between the curves is ${txt(tt, '.')}.`, `Kedua grafik dari ${txt(c.a, ',', 2)} sampai ${txt(x, ',', 2)}; integral bertandanya ${txt(sg, ',')} dan luas di antara kurva ${txt(tt, ',')}.`))}
        style={SVG_STYLE}
      >
        {stretches.map((s, i) => (
          <polygon key={i} points={between(s.from, s.to, s.fAbove ? c.f : c.g, s.fAbove ? c.g : c.f, X, Y)} fill={s.fAbove ? 'var(--fig-a)' : 'var(--fig-c)'} fillOpacity={0.45} />
        ))}
        <line x1={30} y1={Y(yAxis)} x2={350} y2={Y(yAxis)} stroke="var(--fig-muted)" />
        <polyline points={line(xs, c.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <polyline points={line(xs, c.g, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} strokeDasharray="5 3" />
        <line x1={X(x)} y1={12} x2={X(x)} y2={134} stroke="var(--fig-result)" strokeWidth={1.4} />
        {c.roots.map((r, i) => (
          <circle key={i} cx={X(r)} cy={Y(c.f(r))} r={3.2} fill="var(--fig-result)" />
        ))}
        <Mark x={36} y={14} anchor="start">
          {tc(L('f solid · g dashed', 'f garis penuh · g putus-putus'))}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\int_{${c.aTex}}^{x}\\bigl(f-g\\bigr)\\,dx=${num(sg, sep, 5)}`} />
        </p>
        <p>
          {tc(L('Area between the curves:', 'Luas di antara kurva:'))} <Tex src={`\\int_{${c.aTex}}^{x}\\vert f-g\\vert\\,dx=${num(tt, sep, 5)}`} />
        </p>
        <p>
          {tc(L('The curves cross at', 'Kedua kurva berpotongan di'))} <Tex src={`x=${c.rootsTex.join(',\\ ')}`} />
          {'. '}
          {Math.abs(sg - tt) < 1e-6 ? tc(L('So far the two numbers agree, because f stays above g.', 'Sejauh ini kedua bilangan sama, karena f tetap di atas g.')) : tc(L('The two numbers differ: stretches where g is above f count negative in the first one.', 'Kedua bilangan berbeda: bagian tempat g di atas f dihitung negatif pada yang pertama.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. strips across or along */

const XY_NAMES: Record<XYKey, string> = { parline: 'x=y^2,\\ y=x-2', twoparab: 'x=y^2,\\ x=2-y^2', logs: 'y=\\ln x,\\ y=1,\\ x=0' }

export function AbXY() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<XYKey>('parline')
  const [dir, setDir] = useState<Dir>('dx')
  const [k, setK] = useState(30)
  const c = XY[key]
  const ps = piecesOf(c, dir)
  const t = stripPos(c, dir, k)
  const pi = pieceAt(c, dir, t)
  const p = ps[pi]
  const len = stripLength(c, dir, t)
  // the outline of the region, always from the pieces of dx
  const x0 = c.dx[0].lo
  const x1 = c.dx[c.dx.length - 1].hi
  const topPts: [number, number][] = []
  const botPts: [number, number][] = []
  for (const q of c.dx) {
    for (const x of grid(q.lo, q.hi, 80)) {
      topPts.push([x, q.high(x)])
      botPts.push([x, q.low(x)])
    }
  }
  const yMin = Math.min(...botPts.map((q) => q[1]))
  const yMax = Math.max(...topPts.map((q) => q[1]))
  const [yLo, yHi] = span(yMin, yMax)
  const [xLo, xHi] = span(x0, x1)
  const X = (q: number) => 30 + ((q - xLo) / (xHi - xLo)) * 320
  const Y = (y: number) => 126 - ((y - yLo) / (yHi - yLo)) * 112
  const outline = [...topPts, ...[...botPts].reverse()].map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')
  const hiV = p.high(t)
  const loV = p.low(t)
  const variable = dir === 'dx' ? 'x' : 'y'
  const total = ps.map((q) => `\\int_{${q.loTex}}^{${q.hiTex}}\\bigl(${minus(q.highTex, q.lowTex)}\\bigr)\\,d${variable}`).join('+')
  return (
    <Frame name="abxy">
      <Chips
        label={L('region', 'daerah')}
        value={key}
        onChange={(q) => {
          setKey(q)
          setK(30)
        }}
        options={XY_KEYS.map((q) => ({ key: q, label: <Tex src={XY_NAMES[q]} /> }))}
      />
      <Chips
        label={L('direction of the strips', 'arah irisan')}
        value={dir}
        onChange={setDir}
        options={[
          { key: 'dx', label: <>{tc(L('upright strips (dx)', 'irisan tegak (dx)'))}</> },
          { key: 'dy', label: <>{tc(L('flat strips (dy)', 'irisan datar (dy)'))}</> },
        ]}
      />
      <div className="amctl">
        <Slider label={dir === 'dx' ? L('place x', 'tempat x') : L('place y', 'tempat y')} at={(q) => stripPos(c, dir, q)} value={k} min={0} max={XY_STEPS} onChange={setK} shown={num(t, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 146"
        role="img"
        aria-label={tc(L(`The region cut into ${dir === 'dx' ? 'upright' : 'flat'} strips; the strip at ${variable} = ${txt(t, '.', 2)} has length ${txt(len, '.')}.`, `Daerah dipotong menjadi irisan ${dir === 'dx' ? 'tegak' : 'datar'}; irisan di ${variable} = ${txt(t, ',', 2)} berpanjang ${txt(len, ',')}.`))}
        style={SVG_STYLE}
      >
        <polygon points={outline} fill="var(--fig-a)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={1.6} />
        <line x1={X(xLo)} y1={Y(0)} x2={X(xHi)} y2={Y(0)} stroke="var(--fig-muted)" />
        <line x1={X(0)} y1={Y(yLo)} x2={X(0)} y2={Y(yHi)} stroke="var(--fig-muted)" />
        {dir === 'dx' ? <line x1={X(t)} y1={Y(hiV)} x2={X(t)} y2={Y(loV)} stroke="var(--fig-c)" strokeWidth={3.4} /> : <line x1={X(loV)} y1={Y(t)} x2={X(hiV)} y2={Y(t)} stroke="var(--fig-c)" strokeWidth={3.4} />}
        <Mark x={350} y={12} anchor="end">
          {tc(L(`${ps.length} integral${ps.length > 1 ? 's' : ''} needed`, `${ps.length} integral dibutuhkan`))}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Strip length:', 'Panjang irisan:'))} <Tex src={`${minus(p.highTex, p.lowTex)}=${num(len, sep, 4)}`} />
          {ps.length > 1 && (
            <>
              {' · '}
              {tc(L(`piece ${pi + 1} of ${ps.length}`, `bagian ${pi + 1} dari ${ps.length}`))}
            </>
          )}
        </p>
        <p>
          <Tex src={`${total}=${c.valueTex}=${num(c.value, sep, 5)}`} />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. symmetry */

const SYM_NAMES: Record<SymKey, string> = { sq: 'x^2', cos: '\\cos x', cube: 'x^3', sin: '\\sin x', gauss: 'x\\,e^{-x^2}', mix: 'x^2+x', exp: 'e^x' }
const KIND_NAMES: Record<'even' | 'odd' | 'neither', Loc> = { even: L('even', 'genap'), odd: L('odd', 'ganjil'), neither: L('neither', 'bukan keduanya') }

export function AbSym() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<SymKey>('sq')
  const [k, setK] = useState(14)
  const c = SYM[key]
  const a = symA(Math.min(k, SYM_MAX))
  const left = leftHalf(c, a)
  const right = rightHalf(c, a)
  const all = whole(c, a)
  const pred = predicted(c, a)
  const lim = symA(SYM_MAX)
  const xs = grid(-lim, lim, 240)
  const [lo, hi] = span(Math.min(0, ...xs.map(c.f)), Math.max(0, ...xs.map(c.f)))
  const X = (q: number) => 30 + ((q + lim) / (2 * lim)) * 320
  const Y = (y: number) => 128 - ((y - lo) / (hi - lo)) * 112
  const half = (from: number, to: number) => `${line(grid(from, to, 80), c.f, X, Y)} ${X(to).toFixed(1)},${Y(0).toFixed(1)} ${X(from).toFixed(1)},${Y(0).toFixed(1)}`
  return (
    <Frame name="absym">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={SYM_KEYS.map((q) => ({ key: q, label: <Tex src={SYM_NAMES[q]} /> }))} />
      <div className="amctl">
        <Slider label={L('half-width a', 'setengah lebar a')} at={symA} value={Math.min(k, SYM_MAX)} min={1} max={SYM_MAX} onChange={setK} shown={num(a, sep, 1)} />
      </div>
      <svg
        viewBox="0 0 360 146"
        role="img"
        aria-label={tc(L(`The graph of f from −${txt(lim, '.', 1)} to ${txt(lim, '.', 1)} with the parts from −a to 0 and from 0 to a = ${txt(a, '.', 1)} shaded; they give ${txt(left, '.')} and ${txt(right, '.')}.`, `Grafik f dari −${txt(lim, ',', 1)} sampai ${txt(lim, ',', 1)} dengan bagian dari −a sampai 0 dan dari 0 sampai a = ${txt(a, ',', 1)} diarsir; nilainya ${txt(left, ',')} dan ${txt(right, ',')}.`))}
        style={SVG_STYLE}
      >
        <polygon points={half(-a, 0)} fill="var(--fig-c)" fillOpacity={0.45} />
        <polygon points={half(0, a)} fill="var(--fig-a)" fillOpacity={0.45} />
        <line x1={30} y1={Y(0)} x2={350} y2={Y(0)} stroke="var(--fig-muted)" />
        <line x1={X(0)} y1={12} x2={X(0)} y2={134} stroke="var(--fig-muted)" />
        <polyline points={line(xs, c.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <Ticks lo={-lim} hi={lim} X={X} y={Y(0)} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('f is', 'f adalah'))} <b>{tc(KIND_NAMES[c.kind])}</b>
          {': '}
          <Tex src={`\\int_{-a}^{0}f=${num(left, sep, 5)}\\qquad\\int_0^{a}f=${num(right, sep, 5)}`} />
        </p>
        <p>
          <Tex src={`\\int_{-a}^{a}f=${num(all, sep, 5)}`} />
          {' · '}
          {c.kind === 'even' && <Tex src={`2\\int_0^af=${num(2 * right, sep, 5)}`} />}
          {c.kind === 'odd' && <>{tc(L('the two halves cancel', 'kedua setengah saling meniadakan'))}</>}
          {c.kind === 'neither' && <Tex src={`2\\int_0^a\\bigl(${c.evenTex}\\bigr)dx=${num(pred, sep, 5)}`} />}
        </p>
      </div>
    </Frame>
  )
}
