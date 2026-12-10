import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  AREA,
  AREA_KEYS,
  AREA_STEPS,
  CHECK,
  CHECK_KEYS,
  PICK,
  PICK_KEYS,
  TWO,
  TWO_KEYS,
  areaSoFarU,
  areaSoFarX,
  areaX,
  checkMax,
  checkX,
  range,
  slopeOf,
  subAnswer,
  twoMax,
  twoX,
  type AreaKey,
  type CheckKey,
  type PickKey,
  type TwoKey,
} from '../../lib/subst'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The four widgets of the "Integration by Substitution" article. */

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
/** The outline of the region between a graph and the axis y = 0 over [a, b]. */
const under = (a: number, b: number, f: (x: number) => number, X: (x: number) => number, Y: (y: number) => number): string => {
  const xs = grid(a, b, 120)
  return `${line(xs, f, X, Y)} ${X(b).toFixed(1)},${Y(0).toFixed(1)} ${X(a).toFixed(1)},${Y(0).toFixed(1)}`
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

/* ------------------------------------------------------------------------ 1. choosing u */

export function SbPick() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<PickKey>('cosx2')
  const [si, setSi] = useState(0)
  const c = PICK[key]
  const s = c.subs[Math.min(si, c.subs.length - 1)]
  const ans = (x: number) => subAnswer(s, x)
  const e = 1e-5
  const slope = s.kind === 'works' ? (ans(c.x0 + e) - ans(c.x0 - e)) / (2 * e) : 0
  const why: Record<string, Loc> = {
    leftover: L('x is still in the integral, so u did not replace it: this choice does not work.', 'x masih ada di dalam integral, jadi u tidak menggantikannya: pilihan ini tidak berhasil.'),
    harder: L('Everything is in u, but the new integral is no easier than the old one: this choice does not help.', 'Semuanya sudah dalam u, tetapi integral barunya tidak lebih mudah dari yang lama: pilihan ini tidak membantu.'),
    unchanged: L('Nothing has changed: u = x only renames the variable.', 'Tidak ada yang berubah: u = x hanya mengganti nama peubah.'),
  }
  return (
    <Frame name="sbpick">
      <Chips
        label={L('integral', 'integral')}
        value={key}
        onChange={(k) => {
          setKey(k)
          setSi(0)
        }}
        options={PICK_KEYS.map((q) => ({ key: q, label: <Tex src={`\\int ${PICK[q].fTex}\\,dx`} /> }))}
      />
      <Chips label={L('choice of u', 'pilihan u')} value={Math.min(si, c.subs.length - 1)} onChange={setSi} options={c.subs.map((q, i) => ({ key: i, label: <Tex src={`u=${q.uTex}`} /> }))} />
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`u=${s.uTex}\\qquad du=${s.duTex}`} />
        </p>
        {s.kind === 'works' ? (
          <>
            <p>
              <Tex src={`\\int ${c.fTex}\\,dx=${s.coefTex}\\int ${s.hTex}\\,du=${s.coefTex}\\left(${s.HTex}\\right)+C`} />
            </p>
            <p>
              <Tex src={`=${s.backTex}+C`} />
            </p>
            <p>
              {tc(L('Check at x =', 'Periksa di x ='))} {num(c.x0, sep, 2)}: {tc(L('slope of the answer', 'kemiringan jawaban'))} <b>{txt(slope, sep, 5)}</b>, f(x) = <b>{txt(c.f(c.x0), sep, 5)}</b>.
            </p>
          </>
        ) : (
          <>
            <p>
              <Tex src={`\\int ${c.fTex}\\,dx=${s.newTex}`} />
            </p>
            <p>{tc(why[s.why])}</p>
          </>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. two substitutions, one family of answers */

const TWO_NAMES: Record<TwoKey, string> = { sincos: '\\int\\sin x\\cos x\\,dx', tansec: '\\int\\tan x\\sec^2x\\,dx', root: '\\int\\sqrt{2x+1}\\,dx' }

export function SbTwo() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<TwoKey>('sincos')
  const [k, setK] = useState(20)
  const c = TWO[key]
  const kk = Math.min(k, twoMax(c))
  const x = twoX(c, kk)
  const xs = grid(c.lo, c.hi, 240)
  const ys = xs.flatMap((q) => [c.a.F(q), c.b.F(q)])
  const [yLo, yHi] = span(Math.min(...ys), Math.max(...ys), false)
  const X = (q: number) => 30 + ((q - c.lo) / (c.hi - c.lo)) * 320
  const Y = (y: number) => 122 - ((y - yLo) / (yHi - yLo)) * 108
  const fa = c.a.F(x)
  const fb = c.b.F(x)
  const same = Math.abs(c.diff) < 1e-12
  return (
    <Frame name="sbtwo">
      <Chips label={L('integral', 'integral')} value={key} onChange={setKey} options={TWO_KEYS.map((q) => ({ key: q, label: <Tex src={TWO_NAMES[q]} /> }))} />
      <div className="amctl">
        <Slider label={L('place x', 'tempat x')} at={(q) => twoX(c, q)} value={kk} min={0} max={twoMax(c)} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 140"
        role="img"
        aria-label={tc(L(`The two answers as graphs; at x = ${txt(x, '.', 2)} they are ${txt(fa, '.')} and ${txt(fb, '.')}, and they differ by ${txt(fa - fb, '.')}.`, `Kedua jawaban sebagai grafik; di x = ${txt(x, ',', 2)} nilainya ${txt(fa, ',')} dan ${txt(fb, ',')}, dan selisihnya ${txt(fa - fb, ',')}.`))}
        style={SVG_STYLE}
      >
        <polyline points={line(xs, c.a.F, X, Y)} fill="none" stroke="var(--fig-a)" strokeWidth={2.4} />
        <polyline points={line(xs, c.b.F, X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={2.4} strokeDasharray={same ? '6 4' : undefined} />
        <line x1={X(x)} y1={14} x2={X(x)} y2={122} stroke="var(--fig-result)" strokeWidth={1.4} />
        <circle cx={X(x)} cy={Y(fa)} r={3.4} fill="var(--fig-a)" />
        <circle cx={X(x)} cy={Y(fb)} r={3.4} fill="var(--fig-c)" />
        <Ticks lo={c.lo} hi={c.hi} X={X} y={122} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`u=${c.a.uTex}:\\ ${c.a.FTex}=${num(fa, sep, 5)}`} />
        </p>
        <p>
          <Tex src={`u=${c.b.uTex}:\\ ${c.b.FTex}=${num(fb, sep, 5)}`} />
        </p>
        <p>
          {same ? tc(L('The two answers are the same function.', 'Kedua jawaban adalah fungsi yang sama.')) : tc(L('The graphs are copies of each other, moved up or down. The difference is the same everywhere:', 'Grafiknya salinan satu sama lain, hanya bergeser naik atau turun. Selisihnya sama di mana-mana:'))}{' '}
          <b>{txt(fa - fb, sep, 5)}</b>
          {!same && (
            <>
              {' = '}
              <Tex src={c.diffTex} />
            </>
          )}
          .
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. definite integrals: the limits change too */

const AREA_NAMES: Record<AreaKey, string> = {
  cubic: '\\int_{-1}^{1}3x^2\\sqrt{x^3+1}\\,dx',
  tansec: '\\int_0^{\\pi/4}\\tan x\\sec^2x\\,dx',
  lnx: '\\int_1^{e}\\dfrac{\\ln x}{x}\\,dx',
  xe: '\\int_0^{2}x\\,e^{-x^2}\\,dx',
}

export function SbArea() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<AreaKey>('cubic')
  const [k, setK] = useState(24)
  const [old, setOld] = useState<'new' | 'old'>('new')
  const c = AREA[key]
  const x = areaX(c, k)
  const u = c.g(x)
  const ax = areaSoFarX(c, x)
  const au = areaSoFarU(c, u)
  const hu = (q: number) => c.coef * c.h(q)
  // the x graph
  const xs = grid(c.a, c.b, 240)
  const [fLo, fHi] = span(Math.min(...xs.map(c.f)), Math.max(...xs.map(c.f)), true)
  const X = (q: number) => 30 + ((q - c.a) / (c.b - c.a)) * 320
  const YF = (y: number) => 108 - ((y - fLo) / (fHi - fLo)) * 96
  // the u graph: wide enough for the new limits and for the old ones
  const uLo = Math.max(Math.min(c.ua, c.a), c.uMin)
  const uHi = Math.max(c.ub, c.b)
  const us = grid(uLo, uHi, 240)
  const [hLo, hHi] = span(Math.min(...us.map(hu)), Math.max(...us.map(hu)), true)
  const U = (q: number) => 30 + ((q - uLo) / (uHi - uLo)) * 320
  const YH = (y: number) => 108 - ((y - hLo) / (hHi - hLo)) * 96
  const showOld = old === 'old'
  const shadeFrom = showOld ? c.a : c.ua
  const shadeTo = showOld ? c.b : u
  const showWrong = showOld && c.wrong !== null
  return (
    <Frame name="sbarea">
      <Chips label={L('integral', 'integral')} value={key} onChange={setKey} options={AREA_KEYS.map((q) => ({ key: q, label: <Tex src={AREA_NAMES[q]} /> }))} />
      <Chips
        label={L('limits of the u integral', 'batas integral dalam u')}
        value={old}
        onChange={setOld}
        options={[
          { key: 'new', label: <>{tc(L('new limits g(a) to g(b)', 'batas baru g(a) sampai g(b)'))}</> },
          { key: 'old', label: <>{tc(L('old limits a to b (a mistake)', 'batas lama a sampai b (kesalahan)'))}</> },
        ]}
      />
      <div className="amctl">
        <Slider label={L('place x', 'tempat x')} at={(q) => areaX(c, q)} value={k} min={0} max={AREA_STEPS} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 126"
        role="img"
        aria-label={tc(L(`The graph of f(x) with the area from a to x = ${txt(x, '.', 2)} shaded; the area so far is ${txt(ax, '.')}.`, `Grafik f(x) dengan luas dari a sampai x = ${txt(x, ',', 2)} diarsir; luas sejauh ini ${txt(ax, ',')}.`))}
        style={SVG_STYLE}
      >
        <polygon points={under(c.a, x, c.f, X, YF)} fill="var(--fig-a)" fillOpacity={0.45} />
        <line x1={30} y1={YF(0)} x2={350} y2={YF(0)} stroke="var(--fig-muted)" />
        <polyline points={line(xs, c.f, X, YF)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <line x1={X(x)} y1={12} x2={X(x)} y2={108} stroke="var(--fig-result)" strokeWidth={1.5} />
        <Mark x={X(x)} y={10}>
          x
        </Mark>
        <text x={34} y={22} fontSize={10} fill="var(--text)">
          f(x)
        </text>
      </svg>
      <svg
        viewBox="0 0 360 126"
        role="img"
        aria-label={tc(
          L(
            `The graph of the new integrand in u with the area from ${showOld ? 'the old limit a' : 'g(a)'} to ${showOld ? 'b' : 'g(x) = ' + txt(u, '.', 3)} shaded.`,
            `Grafik integran baru dalam u dengan luas dari ${showOld ? 'batas lama a' : 'g(a)'} sampai ${showOld ? 'b' : 'g(x) = ' + txt(u, ',', 3)} diarsir.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {shadeTo > shadeFrom && <polygon points={under(Math.max(shadeFrom, uLo), Math.min(shadeTo, uHi), hu, U, YH)} fill={showOld ? 'var(--fig-c)' : 'var(--fig-a)'} fillOpacity={0.45} />}
        <line x1={30} y1={YH(0)} x2={350} y2={YH(0)} stroke="var(--fig-muted)" />
        <polyline points={line(us, hu, U, YH)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        {!showOld && (
          <>
            <line x1={U(u)} y1={12} x2={U(u)} y2={108} stroke="var(--fig-result)" strokeWidth={1.5} />
            <Mark x={U(u)} y={10}>
              u
            </Mark>
          </>
        )}
        <line x1={U(c.ua)} y1={96} x2={U(c.ua)} y2={YH(0)} stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <line x1={U(c.ub)} y1={96} x2={U(c.ub)} y2={YH(0)} stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <text x={34} y={22} fontSize={10} fill="var(--text)">
          {c.coefTex ? '½ ' : ''}h(u)
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\int_{${c.aTex}}^{${c.bTex}}${c.fTex}\\,dx=${c.coefTex}\\int_{${c.uaTex}}^{${c.ubTex}}${c.hTex}\\,du`} />
        </p>
        {!showOld ? (
          <>
            <p>
              {tc(L('Area so far in x:', 'Luas sejauh ini dalam x:'))} <b>{txt(ax, sep, 5)}</b>
              {' · '}
              {tc(L('in u, up to u = g(x):', 'dalam u, sampai u = g(x):'))} <b>{txt(au, sep, 5)}</b>
            </p>
            <p>
              {tc(L('The whole area:', 'Seluruh luas:'))} <Tex src={`${c.valueTex}=${num(c.value, sep, 5)}`} />
            </p>
          </>
        ) : (
          <p>
            {showWrong ? (
              <>
                {tc(L('Keeping a and b in the u integral gives', 'Mempertahankan a dan b pada integral dalam u memberi'))} <b>{txt(c.wrong as number, sep, 5)}</b>, {tc(L('not', 'bukan'))} <b>{txt(c.value, sep, 5)}</b>.
              </>
            ) : (
              <>{tc(L('Keeping a and b is not even possible here: the integrand has a square root of a negative number for u below 0.', 'Mempertahankan a dan b bahkan tidak mungkin di sini: integrannya memuat akar bilangan negatif untuk u di bawah 0.'))}</>
            )}
          </p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. checking an answer by differentiating it */

const CHECK_NAMES: Record<CheckKey, string> = { cosx2: '\\int x\\cos\\left(x^2\\right)dx', cos3: '\\int\\cos(3x+1)\\,dx', xover: '\\int\\dfrac{x}{x^2+1}\\,dx', exp: '\\int e^{-2x}\\,dx' }

export function SbCheck() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<CheckKey>('cosx2')
  const [ci, setCi] = useState(1)
  const [k, setK] = useState(3)
  const c = CHECK[key]
  const cand = c.candidates[Math.min(ci, c.candidates.length - 1)]
  const kk = Math.min(k, checkMax(c))
  const x = checkX(c, kk)
  const fx = c.f(x)
  const sx = slopeOf(cand.F, x)
  const ratio = Math.abs(fx) < 1e-3 ? NaN : sx / fx
  const xs = grid(c.lo, c.hi, 200)
  const [yLo, yHi] = span(Math.min(...xs.map((q) => Math.min(c.f(q), slopeOf(cand.F, q)))), Math.max(...xs.map((q) => Math.max(c.f(q), slopeOf(cand.F, q)))), true)
  const X = (q: number) => 30 + ((q - c.lo) / (c.hi - c.lo)) * 320
  const Y = (y: number) => 122 - ((y - yLo) / (yHi - yLo)) * 108
  const verdict =
    cand.kind === 'right'
      ? L('The slope equals f at every x: this is an antiderivative.', 'Kemiringannya sama dengan f di setiap x: ini sebuah antiturunan.')
      : cand.kind === 'factor'
        ? L(`The slope is always ${txt(cand.ratio, '.')} times f: the answer is off by that constant factor.`, `Kemiringannya selalu ${txt(cand.ratio, ',')} kali f: jawabannya meleset dengan faktor konstan itu.`)
        : L('The ratio changes with x: this is not an antiderivative of f at all.', 'Rasionya berubah menurut x: ini sama sekali bukan antiturunan f.')
  return (
    <Frame name="sbcheck">
      <Chips
        label={L('integral', 'integral')}
        value={key}
        onChange={(q) => {
          setKey(q)
          setCi(1)
          setK(3)
        }}
        options={CHECK_KEYS.map((q) => ({ key: q, label: <Tex src={CHECK_NAMES[q]} /> }))}
      />
      <Chips label={L('proposed answer', 'jawaban yang diajukan')} value={Math.min(ci, c.candidates.length - 1)} onChange={setCi} options={c.candidates.map((q, i) => ({ key: i, label: <Tex src={`${q.tex}+C`} /> }))} />
      <div className="amctl">
        <Slider label={L('place x', 'tempat x')} at={(q) => checkX(c, q)} value={kk} min={0} max={checkMax(c)} onChange={setK} shown={num(x, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 140"
        role="img"
        aria-label={tc(L(`The integrand f and the slope of the proposed answer; at x = ${txt(x, '.', 2)} they are ${txt(fx, '.')} and ${txt(sx, '.')}.`, `Integran f dan kemiringan jawaban yang diajukan; di x = ${txt(x, ',', 2)} nilainya ${txt(fx, ',')} dan ${txt(sx, ',')}.`))}
        style={SVG_STYLE}
      >
        <line x1={30} y1={Y(0)} x2={350} y2={Y(0)} stroke="var(--fig-muted)" />
        <polyline points={line(xs, c.f, X, Y)} fill="none" stroke="var(--fig-a)" strokeWidth={2.4} />
        <polyline points={line(xs, (q) => slopeOf(cand.F, q), X, Y)} fill="none" stroke="var(--fig-c)" strokeWidth={2.2} strokeDasharray={cand.kind === 'right' ? '6 4' : undefined} />
        <line x1={X(x)} y1={14} x2={X(x)} y2={122} stroke="var(--fig-result)" strokeWidth={1.4} />
        <circle cx={X(x)} cy={Y(fx)} r={3.4} fill="var(--fig-a)" />
        <circle cx={X(x)} cy={Y(sx)} r={3.4} fill="var(--fig-c)" />
        <Ticks lo={c.lo} hi={c.hi} X={X} y={Y(0)} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\dfrac{d}{dx}\\left(${cand.tex}\\right)=${num(sx, sep, 5)}\\qquad f(x)=${num(fx, sep, 5)}`} />
        </p>
        <p>
          {Number.isNaN(ratio) ? tc(L('f(x) is almost 0 here; move x to compare the two.', 'f(x) hampir 0 di sini; geser x untuk membandingkan keduanya.')) : (
            <>
              {tc(L('slope ÷ f(x) =', 'kemiringan ÷ f(x) ='))} <b>{txt(ratio, sep, 3)}</b>
            </>
          )}
        </p>
        <p>{tc(verdict)}</p>
      </div>
    </Frame>
  )
}
