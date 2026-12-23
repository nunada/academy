import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  ACC,
  ACC_KEYS,
  CHAIN,
  CHAIN_KEYS,
  DIFF_HS,
  DIFF_KEYS,
  EVAL,
  EVAL_CONSTANTS,
  EVAL_KEYS,
  EVAL_NS,
  LOWERS,
  NET,
  NET_KEYS,
  accRange,
  accum,
  amount,
  chainDerivative,
  chainMax,
  chainTerms,
  chainValue,
  chainX,
  diffMax,
  evalSum,
  evalValue,
  heights,
  kMax,
  net,
  netAt,
  netMax,
  quotient,
  range,
  total,
  valueRange,
  xAt,
  type AccKey,
  type ChainKey,
  type EvalKey,
  type NetKey,
  type SumRule,
} from '../../lib/ftc'
import { Frame, L, Tex, groupNumber, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The five widgets of the "The Fundamental Theorem of Calculus" article. */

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

/** A vertical range with some air around it, always holding zero when `zero` is set. */
function span(lo: number, hi: number, zero: boolean): [number, number] {
  const a = zero ? Math.min(lo, 0) : lo
  const b = zero ? Math.max(hi, 0) : hi
  const pad = Math.max(b - a, 1e-6) * 0.14
  return [a - pad, b + pad]
}

/** Whole-number ticks along an axis, drawn under the plot. */
function Ticks({ lo, hi, X, y }: { lo: number; hi: number; X: (t: number) => number; y: number }) {
  const ts = range(Math.ceil(lo), Math.floor(hi))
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

/* ------------------------------------------------------------------------ 1. the area-so-far function */

const ACC_NAMES: Record<AccKey, ReactNode> = {
  cosine: <Tex src="\cos t" />,
  parabola: <Tex src="t^2-4t+3" />,
  jump: <>{'jump'}</>,
  gauss: <Tex src="e^{-t^2}" />,
}

export function FtAccum() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<AccKey>('parabola')
  const [a, setA] = useState(0)
  const [k, setK] = useState(30)
  const c = ACC[key]
  const kk = Math.min(k, kMax(c))
  const x = xAt(c, kk)
  const F = accum(c, a, x)
  const slope = c.f(x)
  const corner = c.corner !== null && Math.abs(x - c.corner) < 1e-9
  const vr = valueRange(c)
  const ar = accRange(c, a)
  const [fLo, fHi] = span(vr.min, vr.max, true)
  const [gLo, gHi] = span(ar.min, ar.max, true)
  const X = (t: number) => 30 + ((t - c.lo) / (c.hi - c.lo)) * 320
  const YF = (y: number) => 112 - ((y - fLo) / (fHi - fLo)) * 100
  const YG = (y: number) => 122 - ((y - gLo) / (gHi - gLo)) * 110
  const t0 = Math.min(a, x)
  const t1 = Math.max(a, x)
  const fine = grid(c.lo, c.hi, 400)
  const half = 0.5
  const rising = corner ? '' : slope > 1e-9 ? tc(L('F is rising', 'F naik')) : slope < -1e-9 ? tc(L('F is falling', 'F turun')) : tc(L('F is flat for a moment', 'F sejenak mendatar'))
  return (
    <Frame name="ftaccum">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={ACC_KEYS.map((q) => ({ key: q, label: q === 'jump' ? <>{tc(L('with a jump', 'dengan lompatan'))}</> : ACC_NAMES[q] }))} />
      <Chips label={L('lower limit', 'batas bawah')} value={a} onChange={setA} options={LOWERS.map((v) => ({ key: v, label: <Tex src={`a=${v}`} /> }))} />
      <div className="amctl">
        <Slider label={L('upper limit x', 'batas atas x')} at={(q) => xAt(c, q)} value={kk} min={0} max={kMax(c)} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 130"
        role="img"
        aria-label={tc(L(`The graph of f with the area from a = ${a} to x = ${txt(x, '.', 2)} shaded; the signed area is ${txt(F, '.')}.`, `Grafik f dengan luas dari a = ${a} sampai x = ${txt(x, ',', 2)} diarsir; luas bertandanya ${txt(F, ',')}.`))}
        style={SVG_STYLE}
      >
        {t1 > t0 && <polygon points={between(t0, t1, (t) => Math.max(c.f(t), 0), () => 0, X, YF)} fill="var(--fig-a)" fillOpacity={0.4} />}
        {t1 > t0 && <polygon points={between(t0, t1, () => 0, (t) => Math.min(c.f(t), 0), X, YF)} fill="var(--fig-c)" fillOpacity={0.45} />}
        <line x1={30} y1={YF(0)} x2={350} y2={YF(0)} stroke="var(--fig-muted)" />
        <polyline points={line(fine, c.f, X, YF)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <line x1={X(a)} y1={12} x2={X(a)} y2={112} stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <line x1={X(x)} y1={12} x2={X(x)} y2={112} stroke="var(--fig-result)" strokeWidth={1.6} />
        <circle cx={X(x)} cy={YF(c.f(x))} r={3.2} fill="var(--fig-result)" />
        <Mark x={X(a)} y={10}>
          a
        </Mark>
        <Mark x={X(x)} y={10}>
          x
        </Mark>
        <Ticks lo={c.lo} hi={c.hi} X={X} y={YF(0)} />
      </svg>
      <svg
        viewBox="0 0 360 140"
        role="img"
        aria-label={tc(L(`The graph of F(x); at x = ${txt(x, '.', 2)} its value is ${txt(F, '.')} and its slope is ${corner ? 'not defined' : txt(slope, '.')}.`, `Grafik F(x); di x = ${txt(x, ',', 2)} nilainya ${txt(F, ',')} dan kemiringannya ${corner ? 'tidak ada' : txt(slope, ',')}.`))}
        style={SVG_STYLE}
      >
        <line x1={30} y1={YG(0)} x2={350} y2={YG(0)} stroke="var(--fig-muted)" />
        <polyline points={line(fine, (t) => accum(c, a, t), X, YG)} fill="none" stroke="var(--fig-a)" strokeWidth={2.2} />
        {corner ? (
          <g strokeWidth={2.2} strokeLinecap="round">
            <line x1={X(x - half)} y1={YG(F - half * c.f(x - 1e-6))} x2={X(x)} y2={YG(F)} stroke="var(--fig-result)" strokeDasharray="4 3" />
            <line x1={X(x)} y1={YG(F)} x2={X(x + half)} y2={YG(F + half * c.f(x + 1e-6))} stroke="var(--fig-result)" strokeDasharray="4 3" />
          </g>
        ) : (
          <line x1={X(x - half)} y1={YG(F - half * slope)} x2={X(x + half)} y2={YG(F + half * slope)} stroke="var(--fig-result)" strokeWidth={2.4} strokeLinecap="round" />
        )}
        <circle cx={X(x)} cy={YG(F)} r={3.6} fill="var(--fig-result)" />
        <Mark x={350} y={YG(accum(c, a, c.hi)) - 6} anchor="end">
          F
        </Mark>
        <Ticks lo={c.lo} hi={c.hi} X={X} y={YG(0)} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`F(${num(x, sep, 2)})=\\int_{${a}}^{${num(x, sep, 2)}}f(t)\\,dt=${num(F, sep)}`} />
        </p>
        <p>
          {corner ? (
            <>
              {tc(L('Here f jumps, so F has a corner and no slope: on the left the slope is', 'Di sini f melompat, jadi F punya sudut dan tidak punya kemiringan: di kiri kemiringannya'))} <b>{num(c.f(x - 1e-6), sep, 2)}</b>
              {tc(L(', on the right', ', di kanan'))} <b>{num(c.f(x + 1e-6), sep, 2)}</b>.
            </>
          ) : (
            <>
              {tc(L('slope of F at x', 'kemiringan F di x'))} = f(x) = <b>{txt(slope, sep)}</b>. {rising}.
            </>
          )}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the difference quotient */

const DIFF_NAMES: Partial<Record<AccKey, ReactNode>> = { cosine: <Tex src="\cos t" />, parabola: <Tex src="t^2-4t+3" />, gauss: <Tex src="e^{-t^2}" /> }

export function FtDiff() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<AccKey>('parabola')
  const [k, setK] = useState(34)
  const [hi, setHi] = useState(0)
  const c = ACC[key]
  const kk = Math.min(k, diffMax(c))
  const x = xAt(c, kk)
  const h = DIFF_HS[hi]
  const Q = quotient(c, x, h)
  const fx = c.f(x)
  const w = heights(c, x, h)
  const t0 = Math.max(c.lo, x - 0.6)
  const t1 = Math.min(c.hi, x + 1.2)
  const ys = grid(t0, t1, 60).map(c.f)
  const [yLo, yHi] = span(Math.min(...ys), Math.max(...ys), true)
  const X = (t: number) => 20 + ((t - t0) / (t1 - t0)) * 330
  const Y = (y: number) => 120 - ((y - yLo) / (yHi - yLo)) * 108
  const fine = grid(t0, t1, 300)
  return (
    <Frame name="ftdiff">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={DIFF_KEYS.map((q) => ({ key: q, label: DIFF_NAMES[q] }))} />
      <Chips label={L('width h', 'lebar h')} value={hi} onChange={setHi} options={DIFF_HS.map((v, i) => ({ key: i, label: <Tex src={`h=${num(v, sep)}`} /> }))} />
      <div className="amctl">
        <Slider label={L('place x', 'tempat x')} at={(q) => xAt(c, q)} value={kk} min={0} max={diffMax(c)} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 134"
        role="img"
        aria-label={tc(L(`The strip of area between x = ${txt(x, '.', 2)} and x + h; its average height ${txt(Q, '.')} against f(x) = ${txt(fx, '.')}.`, `Jalur luas antara x = ${txt(x, ',', 2)} dan x + h; tinggi rata-ratanya ${txt(Q, ',')} dibanding f(x) = ${txt(fx, ',')}.`))}
        style={SVG_STYLE}
      >
        <polygon points={between(x, x + h, c.f, () => 0, X, Y)} fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--fig-a)" strokeWidth={0.6} />
        <line x1={20} y1={Y(0)} x2={350} y2={Y(0)} stroke="var(--fig-muted)" />
        <polyline points={line(fine, c.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <rect x={X(x)} y={Math.min(Y(fx), Y(0))} width={Math.max(X(x + h) - X(x), 1)} height={Math.abs(Y(fx) - Y(0))} fill="none" stroke="var(--fig-c)" strokeWidth={1.6} strokeDasharray="4 3" />
        <line x1={X(x)} y1={Y(0) - 14} x2={X(x)} y2={Y(0) + 14} stroke="var(--fig-result)" strokeWidth={1.6} />
        <circle cx={X(x)} cy={Y(fx)} r={3.2} fill="var(--fig-result)" />
        <Mark x={X(x)} y={Y(0) + 26}>
          x
        </Mark>
        {h >= 0.25 && (
          <Mark x={X(x + h)} y={Y(0) + 26}>
            x+h
          </Mark>
        )}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\dfrac{F(x+h)-F(x)}{h}=${num(Q, sep, 5)}\\qquad f(x)=${num(fx, sep, 5)}`} />
        </p>
        <p>
          {tc(L('The quotient is the average of f on [x, x+h]; f runs from', 'Hasil bagi itu rata-rata f pada [x, x+h]; f bergerak dari'))} <b>{txt(w.min, sep)}</b> {tc(L('to', 'sampai'))} <b>{txt(w.max, sep)}</b> {tc(L('there. Gap from f(x):', 'di sana. Selisih dengan f(x):'))} <b>{txt(Q - fx, sep, 5)}</b>.
        </p>
        <p>
          {DIFF_HS.map((v, i) => (
            <span key={v} style={{ display: 'inline-block', marginRight: 10, fontWeight: i === hi ? 700 : 400 }}>
              h={num(v, sep)}: {txt(quotient(c, x, v), sep, 5)}
            </span>
          ))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. limits that depend on x */

const CHAIN_NAMES: Record<ChainKey, string> = {
  sine: '\\int_0^{x^2}\\sin t\\,dt',
  poly: '\\int_x^{5}(t^2+1)\\,dt',
  cosine: '\\int_{-x}^{x}\\cos t\\,dt',
  recip: '\\int_1^{\\sqrt{x}}\\frac{dt}{t}',
  gauss: '\\int_x^{x^2}e^{-t^2}\\,dt',
}

export function FtChain() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<ChainKey>('sine')
  const [k, setK] = useState(30)
  const c = CHAIN[key]
  const kk = Math.min(k, chainMax(c))
  const x = chainX(c, kk)
  const t = chainTerms(c, x)
  const d = chainDerivative(c, x)
  const e = 1e-4
  const slope = (chainValue(c, x + e) - chainValue(c, x - e)) / (2 * e)
  const xs = grid(c.lo, c.hi, 200)
  const vals = xs.map((q) => chainValue(c, q))
  const [yLo, yHi] = span(Math.min(...vals), Math.max(...vals), false)
  const X = (q: number) => 30 + ((q - c.lo) / (c.hi - c.lo)) * 320
  const Y = (y: number) => 122 - ((y - yLo) / (yHi - yLo)) * 108
  const here = chainValue(c, x)
  const arg = (s: string) => c.gTex.replace('#', s)
  return (
    <Frame name="ftchain">
      <Chips label={L('integral', 'integral')} value={key} onChange={setKey} options={CHAIN_KEYS.map((q) => ({ key: q, label: <Tex src={CHAIN_NAMES[q]} /> }))} />
      <div className="amctl">
        <Slider label={L('place x', 'tempat x')} at={(q) => chainX(c, q)} value={kk} min={0} max={chainMax(c)} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 140"
        role="img"
        aria-label={tc(L(`The value of the integral as a function of x; at x = ${txt(x, '.', 2)} its slope is ${txt(d, '.')}.`, `Nilai integral sebagai fungsi x; di x = ${txt(x, ',', 2)} kemiringannya ${txt(d, ',')}.`))}
        style={SVG_STYLE}
      >
        <polyline points={line(xs, (q) => chainValue(c, q), X, Y)} fill="none" stroke="var(--fig-a)" strokeWidth={2.2} />
        <line x1={X(x - 0.25)} y1={Y(here - 0.25 * d)} x2={X(x + 0.25)} y2={Y(here + 0.25 * d)} stroke="var(--fig-result)" strokeWidth={2.4} strokeLinecap="round" />
        <circle cx={X(x)} cy={Y(here)} r={3.6} fill="var(--fig-result)" />
        <Ticks lo={c.lo} hi={c.hi} X={X} y={122} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\dfrac{d}{dx}${CHAIN_NAMES[key]}=g(u)\\,u'-g(v)\\,v'`} />
        </p>
        <p>
          <Tex src={`g(u)\\,u'=${arg(c.uTex)}\\cdot ${c.duTex.includes('\\') ? `\\left(${c.duTex}\\right)` : c.duTex}=${num(t.gu, sep)}\\cdot ${num(t.du, sep)}=${num(t.upper, sep)}`} />
        </p>
        <p>
          <Tex src={`g(v)\\,v'=${arg(c.vTex)}\\cdot ${c.dvTex}=${num(t.gv, sep)}\\cdot ${num(t.dv, sep)}=${num(t.lower, sep)}`} />
        </p>
        <p>
          <Tex src={`\\dfrac{d}{dx}=${num(t.upper, sep)}-(${num(t.lower, sep)})=${num(d, sep, 5)}`} />
          {' · '}
          <Tex src={`${c.answerTex}`} />
        </p>
        <p>
          {tc(L('Slope of the curve measured on [x−0.0001, x+0.0001]:', 'Kemiringan kurva yang diukur pada [x−0,0001, x+0,0001]:'))} <b>{txt(slope, sep, 5)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. evaluating with an antiderivative */

const RULES: { key: SumRule; label: Loc }[] = [
  { key: 'left', label: L('left ends', 'ujung kiri') },
  { key: 'right', label: L('right ends', 'ujung kanan') },
  { key: 'mid', label: L('midpoints', 'titik tengah') },
]

export function FtEval() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<EvalKey>('square')
  const [rule, setRule] = useState<SumRule>('right')
  const [n, setN] = useState(10)
  const [C, setC] = useState(0)
  const e = EVAL[key]
  const value = evalValue(e, C)
  const S = evalSum(e, rule, n)
  const xs = grid(e.a, e.b, 300)
  const ys = xs.map(e.f)
  const [yLo, yHi] = span(Math.min(...ys), Math.max(...ys), true)
  const X = (q: number) => 24 + ((q - e.a) / (e.b - e.a)) * 326
  const Y = (y: number) => 118 - ((y - yLo) / (yHi - yLo)) * 104
  const h = (e.b - e.a) / n
  const shift = rule === 'left' ? 0 : rule === 'right' ? 1 : 0.5
  const Cs = C === 0 ? '' : C > 0 ? `+${C}` : `${C}`
  const Fa = e.F(e.a)
  const Fb = e.F(e.b)
  return (
    <Frame name="fteval">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={EVAL_KEYS.map((q) => ({ key: q, label: <Tex src={`\\int_{${EVAL[q].aTex}}^{${EVAL[q].bTex}}${EVAL[q].fTex}\\,dx`} /> }))} />
      <Chips label={L('constant in the antiderivative', 'konstanta pada antiturunan')} value={C} onChange={setC} options={EVAL_CONSTANTS.map((q) => ({ key: q, label: <Tex src={`C=${q}`} /> }))} />
      <Chips label={L('sample points', 'titik sampel')} value={rule} onChange={setRule} options={RULES.map((o) => ({ key: o.key, label: <>{tc(o.label)}</> }))} />
      <Chips label={L('number of pieces', 'banyak bagian')} value={n} onChange={setN} options={EVAL_NS.map((q) => ({ key: q, label: <Tex src={`n=${q}`} /> }))} />
      <svg
        viewBox="0 0 360 134"
        role="img"
        aria-label={tc(L(`${n} rectangles with total area ${txt(S, '.')} next to the exact area ${txt(value, '.')}.`, `${n} persegi panjang dengan luas total ${txt(S, ',')} di samping luas tepat ${txt(value, ',')}.`))}
        style={SVG_STYLE}
      >
        <polygon points={between(e.a, e.b, (q) => Math.max(e.f(q), 0), () => 0, X, Y)} fill="var(--fig-a)" fillOpacity={0.22} />
        {range(0, n - 1).map((i) => {
          const q = e.f(e.a + (i + shift) * h)
          return <rect key={i} x={X(e.a + i * h)} y={Math.min(Y(q), Y(0))} width={Math.max(X(e.a + (i + 1) * h) - X(e.a + i * h), 0.4)} height={Math.abs(Y(q) - Y(0))} fill="var(--fig-c)" fillOpacity={0.35} stroke="var(--fig-c)" strokeWidth={n > 50 ? 0.2 : 0.7} />
        })}
        <line x1={24} y1={Y(0)} x2={350} y2={Y(0)} stroke="var(--fig-muted)" />
        <polyline points={line(xs, e.f, X, Y)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <Mark x={X(e.a)} y={Y(0) + 13}>
          {num(e.a, sep, 2)}
        </Mark>
        <Mark x={X(e.b)} y={Y(0) + 13}>
          {e.key === 'sine' ? 'π' : num(e.b, sep, 2)}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\int_{${e.aTex}}^{${e.bTex}}${e.fTex}\\,dx=\\left[${e.FTex}${Cs}\\right]_{${e.aTex}}^{${e.bTex}}`} />
        </p>
        <p>
          <Tex src={`=\\left(${num(Fb, sep)}${Cs}\\right)-\\left(${num(Fa, sep)}${Cs}\\right)=${num(value, sep, 5)}`} />
        </p>
        <p>
          {tc(L('Sum with', 'Jumlah dengan'))} <b>{n}</b> {tc(L('pieces', 'bagian'))}: <b>{txt(S, sep, 5)}</b>, {tc(L('off by', 'selisih'))} <b>{txt(S - value, sep, 5)}</b>.
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. net change and total change */

interface NetText {
  name: Loc
  rate: Loc
  amount: Loc
  net: Loc
  total: Loc | null
  unit: Loc
}
const NET_TEXT: Record<NetKey, NetText> = {
  motion: { name: L('moving object', 'benda bergerak'), rate: L('velocity v (m/s)', 'kecepatan v (m/s)'), amount: L('position (m)', 'posisi (m)'), net: L('displacement', 'perpindahan'), total: L('distance traveled', 'jarak tempuh'), unit: L('m', 'm') },
  tank: { name: L('water tank', 'tangki air'), rate: L('flow rate r (m³/h)', 'laju aliran r (m³/jam)'), amount: L('volume (m³)', 'volume (m³)'), net: L('net change in volume', 'perubahan bersih volume'), total: L('water moved in and out', 'air yang masuk dan keluar'), unit: L('m³', 'm³') },
  cost: { name: L('production cost', 'biaya produksi'), rate: L('marginal cost (per unit)', 'biaya marjinal (per unit)'), amount: L('cost', 'biaya'), net: L('extra cost', 'tambahan biaya'), total: null, unit: L('dollars', 'rupiah') },
}
const NET_RATE_TEX: Record<NetKey, { en: string; id: string }> = {
  motion: { en: 'v(t)=3t^2-18t+24', id: 'v(t)=3t^2-18t+24' },
  tank: { en: 'r(t)=6-2t', id: 'r(t)=6-2t' },
  cost: { en: "c'(x)=12+0.02x", id: "c'(x)=12.000+20x" },
}

export function FtNet() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<NetKey>('motion')
  const c = NET[key]
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(netMax(NET.motion))
  const pick = (q: NetKey) => {
    const m = NET[q]
    setKey(q)
    setFrom(Math.round((m.from - m.lo) / m.step))
    setTo(Math.round((m.to - m.lo) / m.step))
  }
  const top = netMax(c)
  const s = netAt(c, Math.min(from, top - 1))
  const T = netAt(c, Math.max(Math.min(to, top), Math.min(from, top - 1) + 1))
  const sc = c.scale[lang]
  const show = (v: number) => (key === 'cost' ? groupNumber(Math.round(v * sc), lang) : num(v, sep, 3))
  const N = net(c, s, T)
  const Tot = total(c, s, T)
  const start = c.init
  const text = NET_TEXT[key]
  const xs = grid(c.lo, c.hi, 300)
  const [rLo, rHi] = span(Math.min(...xs.map(c.rate)), Math.max(...xs.map(c.rate)), true)
  const amts = xs.map((q) => amount(c, s, q))
  const [aLo, aHi] = span(Math.min(...amts), Math.max(...amts), false)
  const X = (q: number) => 30 + ((q - c.lo) / (c.hi - c.lo)) * 320
  const YR = (y: number) => 104 - ((y - rLo) / (rHi - rLo)) * 92
  const YA = (y: number) => 112 - ((y - aLo) / (aHi - aLo)) * 100
  const unit = tc(text.unit)
  return (
    <Frame name="ftnet">
      <Chips label={L('situation', 'situasi')} value={key} onChange={pick} options={NET_KEYS.map((q) => ({ key: q, label: <>{tc(NET_TEXT[q].name)}</> }))} />
      <div className="amctl">
        <Slider label={L('start', 'awal')} at={(q) => netAt(c, q)} value={Math.min(from, top - 1)} min={0} max={top - 1} onChange={setFrom} shown={num(s, sep, 2)} />
        <Slider label={L('end', 'akhir')} at={(q) => netAt(c, q)} value={Math.max(Math.min(to, top), Math.min(from, top - 1) + 1)} min={1} max={top} onChange={setTo} shown={num(T, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 118"
        role="img"
        aria-label={tc(L(`The rate from ${s} to ${T}; the net change is ${show(N)} ${text.unit.en}.`, `Laju dari ${s} sampai ${T}; perubahan bersihnya ${show(N)} ${text.unit.id}.`))}
        style={SVG_STYLE}
      >
        <polygon points={between(s, T, (q) => Math.max(c.rate(q), 0), () => 0, X, YR)} fill="var(--fig-a)" fillOpacity={0.4} />
        <polygon points={between(s, T, () => 0, (q) => Math.min(c.rate(q), 0), X, YR)} fill="var(--fig-c)" fillOpacity={0.45} />
        <line x1={30} y1={YR(0)} x2={350} y2={YR(0)} stroke="var(--fig-muted)" />
        <polyline points={line(xs, c.rate, X, YR)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <Mark x={31} y={12} anchor="start">
          {tc(text.rate)}
        </Mark>
        <line x1={X(s)} y1={12} x2={X(s)} y2={104} stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <line x1={X(T)} y1={12} x2={X(T)} y2={104} stroke="var(--fig-result)" strokeWidth={1.4} />
        <Mark x={X(c.lo)} y={116} anchor="start">
          {c.lo}
        </Mark>
        <Mark x={X(c.hi)} y={116} anchor="end">
          {c.hi}
        </Mark>
      </svg>
      <svg viewBox="0 0 360 124" role="img" aria-label={tc(L(`The ${text.amount.en} ${key === 'cost' ? 'as output grows' : 'as time goes on'}; it ends at ${show(start + N)}.`, `${text.amount.id} ${key === 'cost' ? 'saat produksi bertambah' : 'seiring waktu'}; berakhir di ${show(start + N)}.`))} style={SVG_STYLE}>
        <polyline points={line(xs, (q) => amount(c, s, q), X, YA)} fill="none" stroke="var(--fig-a)" strokeWidth={2.2} />
        <circle cx={X(s)} cy={YA(start)} r={3.4} fill="var(--surface)" stroke="var(--fig-muted)" strokeWidth={1.6} />
        <circle cx={X(T)} cy={YA(amount(c, s, T))} r={3.8} fill="var(--fig-result)" />
        <Mark x={31} y={12} anchor="start">
          {tc(text.amount)}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`${lang === 'id' ? NET_RATE_TEX[key].id : NET_RATE_TEX[key].en}`} />
        </p>
        <p>
          {tc(text.net)}: <Tex src={`\\int_{${num(s, sep, 2)}}^{${num(T, sep, 2)}}\\text{${lang === 'id' ? 'laju' : 'rate'}}=${show(N)}`} /> <b>{unit}</b>
        </p>
        {text.total !== null && (
          <p>
            {tc(text.total)}: <b>{show(Tot)}</b> {unit}
          </p>
        )}
        <p>
          {tc(L('start', 'awal'))} {show(start)} + {tc(L('net change', 'perubahan bersih'))} {show(N)} = <b>{show(start + N)}</b> {unit}
        </p>
      </div>
    </Frame>
  )
}
