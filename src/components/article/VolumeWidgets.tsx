import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  BASES,
  BASE_KEYS,
  CLASSIC_KEYS,
  CLASSIC_START,
  REGIONS,
  REGION_KEYS,
  SHAPES,
  SHAPE_KEYS,
  across,
  axisChoices,
  baseVolume,
  baseVolumeTex,
  classicArea,
  classicRange,
  classicTex,
  classicUpTo,
  classicVolume,
  piTex,
  radii,
  radiiTex,
  range,
  sectionPoints,
  slabSum,
  spinOverPi,
  stripFor,
  toNumber,
  twistSquare,
  type AxisKind,
  type BaseKey,
  type ClassicKey,
  type ClassicParams,
  type RegionKey,
  type ShapeKey,
} from '../../lib/volumes'
import { Frame, L, Tex, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The three widgets of the "Volumes Using Cross-Sections" article. */

/** At most `d` decimals, no trailing zeros, with the reader's decimal mark. */
export const num = (x: number, sep: string, d = 4): string => {
  const s = String(Number((Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d)))
  return sep === ',' ? s.replace('.', ',') : s
}
/** The same for running text, with a true minus sign. */
export const txt = (x: number, sep: string, d = 4): string => num(x, sep, d).replace(/^-/, '−')

/** = when four decimals say it all, ≈ otherwise. */
export const rel = (x: number): string => (Math.abs(x - Number(x.toFixed(4))) < 1e-9 ? '=' : '\\approx ')

export function Chips<T extends string | number>({ label, value, options, onChange }: { label: Loc; value: T; options: { key: T; label: ReactNode }[]; onChange: (k: T) => void }) {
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

export function Slider({ label, value, min, max, step = 1, onChange, shown, at }: { label: Loc; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; at?: (v: number) => number; shown: string }) {
  const { tc } = useI18n()
  return (
    <label className="lbl slider">
      {tc(label)} <b>{shown}</b>
      <Range at={at} min={min} max={max} step={step} value={value} aria-label={tc(label)} aria-valuetext={shown} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

export const SVG_STYLE = { width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' } as const

export type P = [number, number]
export const path = (pts: P[]): string => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')

/** A label that stays readable on top of lines. */
export function Mark({ x, y, children, anchor = 'middle' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fontSize={10} textAnchor={anchor} fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">
      {children}
    </text>
  )
}

/** A filled face: solid underneath, tinted on top, so that nearer faces hide farther ones. */
export function Face({ pts, tint, color = 'var(--fig-a)' }: { pts: P[]; tint: number; color?: string }) {
  const d = path(pts)
  return (
    <>
      <polygon points={d} fill="var(--surface)" />
      <polygon points={d} fill={color} fillOpacity={tint} stroke="var(--text)" strokeWidth={0.6} strokeLinejoin="round" />
    </>
  )
}

/* ------------------------------------------------------------------------ 1. a solid on a flat base */

const SHAPE_NAMES: Record<ShapeKey, Loc> = {
  square: L('squares', 'persegi'),
  semicircle: L('semicircles', 'setengah lingkaran'),
  equilateral: L('equilateral triangles', 'segitiga sama sisi'),
  rightleg: L('right triangles, leg on the base', 'segitiga siku-siku, kaki di alas'),
  righthyp: L('right triangles, long side on the base', 'segitiga siku-siku, sisi miring di alas'),
}
const BASE_NAMES: Record<BaseKey, Loc> = {
  disk: L('disk of radius 2', 'cakram berjari-jari 2'),
  parax: L('parabola, slices across x', 'parabola, irisan tegak lurus x'),
  paray: L('parabola, slices across y', 'parabola, irisan tegak lurus y'),
  triangle: L('right triangle', 'segitiga siku-siku'),
}
const BASE_TEX: Record<BaseKey, string> = {
  disk: 'x^2+y^2\\le 4',
  parax: '0\\le y\\le 4-x^2',
  paray: '0\\le y\\le 4-x^2',
  triangle: '0\\le y\\le x\\le 3',
}
export const SLAB_MAX = 40

export function VsSlab() {
  const { tc } = useI18n()
  const sep = useSep()
  const [base, setBase] = useState<BaseKey>('disk')
  const [shape, setShape] = useState<ShapeKey>('square')
  const [n, setN] = useState(8)
  const c = BASES[base]
  const shown = Math.min(n, SLAB_MAX)
  const sum = slabSum(c, shape, shown)
  const exact = baseVolume(c, shape)
  const w = (c.b - c.a) / shown

  // t runs to the right, u (across the base) goes back into the picture, z goes up
  const flat = (t: number, u: number, z: number): P => [t + 0.45 * u, -(z + 0.35 * u)]
  const slabs = range(0, shown - 1).map((i) => {
    const t0 = c.a + w * i
    const m = t0 + w / 2
    return { i, t0, t1: t0 + w, poly: sectionPoints(shape, c.lo(m), c.hi(m)) }
  })
  const ts = range(0, 60).map((i) => c.a + ((c.b - c.a) * i) / 60)
  const bounds: P[] = ts.flatMap((t) => [...sectionPoints(shape, c.lo(t), c.hi(t)).map(([u, z]) => flat(t, u, z)), flat(t, c.lo(t), 0), flat(t, c.hi(t), 0)])
  const minX = Math.min(...bounds.map((p) => p[0]))
  const maxX = Math.max(...bounds.map((p) => p[0]))
  const minY = Math.min(...bounds.map((p) => p[1]))
  const maxY = Math.max(...bounds.map((p) => p[1]))
  const s = Math.min(320 / (maxX - minX), 170 / (maxY - minY))
  const at = (t: number, u: number, z: number): P => {
    const q = flat(t, u, z)
    return [180 + (q[0] - (minX + maxX) / 2) * s, 100 + (q[1] - (minY + maxY) / 2) * s]
  }
  const outline: P[] = [...ts.map((t) => at(t, c.lo(t), 0)), ...[...ts].reverse().map((t) => at(t, c.hi(t), 0))]
  return (
    <Frame name="vsslab">
      <Chips label={L('base', 'alas')} value={base} onChange={setBase} options={BASE_KEYS.map((q) => ({ key: q, label: <>{tc(BASE_NAMES[q])}</> }))} />
      <Chips label={L('shape of each cross-section', 'bentuk tiap penampang')} value={shape} onChange={setShape} options={SHAPE_KEYS.map((q) => ({ key: q, label: <>{tc(SHAPE_NAMES[q])}</> }))} />
      <div className="amctl">
        <Slider label={L('number of slabs', 'banyak lempeng')} value={shown} min={1} max={SLAB_MAX} onChange={setN} shown={String(shown)} />
      </div>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={tc(
          L(
            `A solid drawn as ${shown} slabs standing on its base. The slabs add up to ${txt(sum, '.', 3)}; the exact volume is ${txt(exact, '.', 3)}.`,
            `Sebuah benda digambar sebagai ${shown} lempeng yang berdiri di atas alasnya. Lempengnya berjumlah ${txt(sum, ',', 3)}; volume eksaknya ${txt(exact, ',', 3)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <polygon points={path(outline)} fill="var(--fig-c)" fillOpacity={0.18} stroke="var(--fig-c)" strokeWidth={1.2} />
        {slabs.map((sl) => (
          <g key={sl.i}>
            {sl.poly.map(([u, z], j) => {
              const [u2, z2] = sl.poly[(j + 1) % sl.poly.length]
              const du = u2 - u
              const dz = z2 - z
              if (!(dz + 0.35 * du < -1e-12)) return null
              const top = -du > Math.abs(dz)
              return <Face key={j} pts={[at(sl.t0, u, z), at(sl.t1, u, z), at(sl.t1, u2, z2), at(sl.t0, u2, z2)]} tint={top ? 0.22 : 0.55} />
            })}
            <Face pts={sl.poly.map(([u, z]) => at(sl.t1, u, z))} tint={0.4} />
          </g>
        ))}
        <Mark x={352} y={194} anchor="end">
          {tc(L(`slices move along ${c.v}`, `irisan bergerak sepanjang ${c.v}`))}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Base:', 'Alas:'))} <Tex src={BASE_TEX[base]} />
        </p>
        <p>
          {tc(L('Slabs:', 'Lempeng:'))} <Tex src={`\\sum A(${c.v}_i)\\,\\Delta ${c.v}=${num(sum, sep, 4)}`} />
        </p>
        <p>
          <Tex src={`V=${shape === 'square' ? '' : SHAPES[shape].kTex}\\int_{${c.aTex}}^{${c.bTex}}${c.s2Tex}\\,d${c.v}`} />
        </p>
        <p>
          <Tex src={rel(exact) === '=' && baseVolumeTex(c, shape) === num(exact, sep, 4) ? `V=${baseVolumeTex(c, shape)}` : `V=${baseVolumeTex(c, shape)}${rel(exact)}${num(exact, sep, 4)}`} />
          {' · '}
          {tc(L('off by', 'selisih'))} <b>{txt(Math.abs(sum - exact), sep, 4)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. solids of revolution */

export const REGION_TEX: Record<RegionKey, string> = { lens: 'x^2\\le y\\le x', root: '0\\le y\\le\\sqrt x,\\ x\\le 4', bowl: 'x^2\\le y\\le 4,\\ x\\ge 0' }
const SPIN_STEPS = 100

export function VsSpin() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<RegionKey>('lens')
  const [kind, setKind] = useState<AxisKind>('h')
  const [c, setC] = useState(0)
  const [k, setK] = useState(55)
  const region = REGIONS[key]
  const choices = axisChoices(region, kind)
  const axis = choices.includes(c) ? c : choices.reduce((best, q) => (Math.abs(q - c) < Math.abs(best - c) ? q : best), choices[0])
  const strip = stripFor(region, kind)
  const place = (j: number) => strip.a + ((strip.b - strip.a) * j) / SPIN_STEPS
  const t = place(k)
  const { R, r } = radii(region, kind, axis, t)
  const tex = radiiTex(region, kind, axis)
  const q = spinOverPi(region, kind, axis)
  const V = toNumber(q) * Math.PI
  const sign = axis >= across(region, kind)[1] ? -1 : 1
  const ts = range(0, 80).map((i) => strip.a + ((strip.b - strip.a) * i) / 80)
  const farthest = Math.max(...ts.map((u) => radii(region, kind, axis, u).R))

  // equal scales in x and y, with room for the washer's width
  const SQUASH = 0.25
  const room = SQUASH * farthest
  const along0 = strip.a - room
  const along1 = strip.b + room
  const off0 = axis - farthest
  const off1 = axis + farthest
  const [x0, x1, y0, y1] = kind === 'h' ? [along0, along1, off0, off1] : [off0, off1, along0, along1]
  const s = Math.min(270 / (x1 - x0), 160 / (y1 - y0))
  const X = (x: number) => 180 + (x - (x0 + x1) / 2) * s
  const Y = (y: number) => 100 - (y - (y0 + y1) / 2) * s
  /** a point `u` along the axis and `off` away from it */
  const at = (u: number, off: number): P => (kind === 'h' ? [X(u), Y(axis + off)] : [X(axis + off), Y(u)])
  const rad = (u: number) => radii(region, kind, axis, u)
  const silhouette: P[] = [...ts.map((u) => at(u, rad(u).R)), ...[...ts].reverse().map((u) => at(u, -rad(u).R))]
  const regionPts: P[] = [...ts.map((u) => at(u, sign * rad(u).R)), ...[...ts].reverse().map((u) => at(u, sign * rad(u).r))]
  const ring = (u: number, radius: number): string => {
    const [cx, cy] = at(u, 0)
    const rx = kind === 'h' ? radius * s * SQUASH : radius * s
    const ry = kind === 'h' ? radius * s : radius * s * SQUASH
    return `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`
  }
  const hollow = tex.r !== '0'
  const v = kind === 'h' ? 'x' : 'y'
  const square = (e: string) => `\\left(${e}\\right)^2`
  const integrand = hollow ? `\\left[${square(tex.R)}-${square(tex.r)}\\right]` : square(tex.R)
  // the axis runs on past the solid, which leaves a clear place for its name
  const out = (q: P, d: number): P => (kind === 'h' ? [q[0] + d, q[1]] : [q[0], q[1] - d])
  const [axisFrom, axisTo] = [out(at(along0, 0), -8), out(at(along1, 0), kind === 'h' ? 36 : 16)]
  const mid = at(t, 0)
  const tipR = at(t, sign * R)
  const tipr = at(t, -sign * r)
  const pick = (next: AxisKind) => {
    setKind(next)
    setC(0)
  }
  return (
    <Frame name="vsspin">
      <Chips
        label={L('region', 'daerah')}
        value={key}
        onChange={(next) => {
          setKey(next)
          setC(0)
        }}
        options={REGION_KEYS.map((o) => ({ key: o, label: <Tex src={REGION_TEX[o]} /> }))}
      />
      <Chips
        label={L('direction of the axis', 'arah sumbu putar')}
        value={kind}
        onChange={pick}
        options={[
          { key: 'h', label: <>{tc(L('horizontal axis y = c', 'sumbu mendatar y = c'))}</> },
          { key: 'v', label: <>{tc(L('vertical axis x = c', 'sumbu tegak x = c'))}</> },
        ]}
      />
      <div className="amctl">
        <Slider label={L('axis position c', 'letak sumbu c')} at={(j) => choices[j]} value={choices.indexOf(axis)} min={0} max={choices.length - 1} onChange={(j) => setC(choices[j])} shown={num(axis, sep, 2)} />
      </div>
      <div className="amctl">
        <Slider label={L(`washer at ${v}`, `cincin di ${v}`)} at={place} value={k} min={0} max={SPIN_STEPS} onChange={setK} shown={num(t, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={tc(
          L(
            `The region turned about the line ${kind === 'h' ? 'y' : 'x'} = ${txt(axis, '.', 2)}. The washer at ${v} = ${txt(t, '.', 2)} has outer radius ${txt(R, '.', 3)} and inner radius ${txt(r, '.', 3)}.`,
            `Daerah diputar mengelilingi garis ${kind === 'h' ? 'y' : 'x'} = ${txt(axis, ',', 2)}. Cincin di ${v} = ${txt(t, ',', 2)} berjari-jari luar ${txt(R, ',', 3)} dan jari-jari dalam ${txt(r, ',', 3)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <polygon points={path(silhouette)} fill="var(--fig-a)" fillOpacity={0.1} stroke="var(--fig-a)" strokeWidth={1.4} />
        <path d={`${ring(strip.a, rad(strip.a).R)} ${ring(strip.b, rad(strip.b).R)}`} fill="none" stroke="var(--fig-a)" strokeWidth={1} />
        {hollow &&
          [1, -1].map((side) => <polyline key={side} points={path(ts.map((u) => at(u, side * rad(u).r)))} fill="none" stroke="var(--fig-a)" strokeWidth={1} strokeDasharray="4 3" />)}
        <polygon points={path(regionPts)} fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1} />
        <line x1={axisFrom[0]} y1={axisFrom[1]} x2={axisTo[0]} y2={axisTo[1]} stroke="var(--fig-result)" strokeWidth={1.4} strokeDasharray="7 3" />
        <path d={`${ring(t, R)}${r > 1e-9 ? ' ' + ring(t, r) : ''}`} fillRule="evenodd" fill="var(--fig-c)" fillOpacity={0.5} stroke="var(--fig-c)" strokeWidth={1.4} />
        <line x1={mid[0]} y1={mid[1]} x2={tipR[0]} y2={tipR[1]} stroke="var(--text)" strokeWidth={1.8} />
        <Mark x={(mid[0] + tipR[0]) / 2 + (kind === 'h' ? 8 : 0)} y={(mid[1] + tipR[1]) / 2 + (kind === 'h' ? 3 : -4)}>
          R
        </Mark>
        {r > 1e-9 && (
          <>
            <line x1={mid[0]} y1={mid[1]} x2={tipr[0]} y2={tipr[1]} stroke="var(--text)" strokeWidth={1.8} />
            <Mark x={(mid[0] + tipr[0]) / 2 + (kind === 'h' ? 7 : 0)} y={(mid[1] + tipr[1]) / 2 + (kind === 'h' ? 3 : -4)}>
              r
            </Mark>
          </>
        )}
        <Mark x={axisTo[0] + (kind === 'h' ? 0 : 5)} y={axisTo[1] + (kind === 'h' ? -5 : 9)} anchor={kind === 'h' ? 'end' : 'start'}>
          {kind === 'h' ? 'y' : 'x'} = {txt(axis, sep, 2)}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`R(${v})=${tex.R},\\quad r(${v})=${tex.r}`} />
          {' · '}
          {hollow ? tc(L('washers', 'cincin')) : tc(L('no hole: disks', 'tanpa lubang: cakram'))}
        </p>
        <p>
          {tc(L(`At ${v} = ${txt(t, '.', 2)}:`, `Di ${v} = ${txt(t, ',', 2)}:`))} <Tex src={`A=\\pi\\left(${num(R, sep, 3)}^2-${num(r, sep, 3)}^2\\right)=${num(Math.PI * (R * R - r * r), sep, 3)}`} />
        </p>
        <p>
          <Tex src={`V=\\pi\\int_{${strip.a}}^{${strip.b}}${integrand}d${v}`} />
        </p>
        <p>
          <Tex src={`V=${piTex(q)}\\approx ${num(V, sep, 4)}`} />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. famous solids */

const CLASSIC_NAMES: Record<ClassicKey, Loc> = {
  wedge: L('wedge from a cylinder', 'baji dari tabung'),
  cylinders: L('two crossed cylinders', 'dua tabung bersilang'),
  torus: L('torus (doughnut)', 'torus (donat)'),
  twist: L('twisted square column', 'tiang persegi terpuntir'),
}
const CLASSIC_VAR: Record<ClassicKey, string> = { wedge: 'x', cylinders: 'z', torus: 'y', twist: 'z' }
const CLASSIC_STEPS = 100

export function VsClassic() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<ClassicKey>('wedge')
  const [p, setP] = useState<ClassicParams>(CLASSIC_START)
  const [k, setK] = useState(60)
  const q: ClassicParams = { ...p, b: Math.max(p.a, p.b) }
  const [lo, hi] = classicRange(key, q)
  const place = (j: number) => lo + ((hi - lo) * j) / CLASSIC_STEPS
  const t = place(k)
  const A = classicArea(key, q, t)
  const done = classicUpTo(key, q, t)
  const V = classicVolume(key, q)
  const v = CLASSIC_VAR[key]
  const set = (part: Partial<ClassicParams>) => setP((old) => ({ ...old, ...part }))
  const ts = range(0, 120).map((i) => lo + ((hi - lo) * i) / 120)
  const top = Math.max(...ts.map((u) => classicArea(key, q, u)), 1e-9)
  const GX = (u: number) => 200 + ((u - lo) / (hi - lo)) * 148
  const GY = (y: number) => 132 - (y / top) * 100
  const under: P[] = [[GX(lo), GY(0)], ...ts.filter((u) => u < t).map((u): P => [GX(u), GY(classicArea(key, q, u))]), [GX(t), GY(A)], [GX(t), GY(0)]]

  let section: ReactNode
  if (key === 'wedge') {
    const tan = Math.tan((q.angle * Math.PI) / 180)
    const s = Math.min(150 / (2 * q.r), 108 / (q.r * tan))
    const half = Math.sqrt(Math.max(0, q.r * q.r - t * t))
    section = <rect x={90 - half * s} y={134 - t * tan * s} width={2 * half * s} height={t * tan * s} fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1.2} />
  } else if (key === 'cylinders') {
    const s = 108 / (2 * q.r)
    const half = Math.sqrt(Math.max(0, q.r * q.r - t * t))
    section = <rect x={90 - half * s} y={80 - half * s} width={2 * half * s} height={2 * half * s} fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1.2} />
  } else if (key === 'torus') {
    const s = 60 / (q.b + q.a)
    const half = Math.sqrt(Math.max(0, q.a * q.a - t * t))
    const circle = (radius: number) => `M ${90 - radius * s} 80 a ${radius * s} ${radius * s} 0 1 0 ${2 * radius * s} 0 a ${radius * s} ${radius * s} 0 1 0 ${-2 * radius * s} 0 Z`
    section = <path d={`${circle(q.b + half)} ${circle(Math.max(q.b - half, 0))}`} fillRule="evenodd" fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1.2} />
  } else {
    const s = 56 / (q.s * Math.SQRT2)
    const pts = twistSquare(q, t).map(([x, y]): P => [90 + x * s, 80 - y * s])
    section = (
      <>
        <circle cx={90} cy={80} r={56} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <polygon points={path(pts)} fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1.2} />
        <circle cx={90} cy={80} r={3} fill="var(--fig-result)" />
      </>
    )
  }
  const areaTex =
    key === 'wedge'
      ? `A(x)=2x\\tan ${q.angle}^\\circ\\sqrt{${q.r}^2-x^2}`
      : key === 'cylinders'
        ? `A(z)=4\\left(${q.r}^2-z^2\\right)`
        : key === 'torus'
          ? `A(y)=4\\pi\\cdot ${num(q.b, sep)}\\sqrt{${num(q.a, sep)}^2-y^2}`
          : `A(z)=${q.s}^2=${q.s * q.s}`
  return (
    <Frame name="vsclassic">
      <Chips label={L('solid', 'benda')} value={key} onChange={setKey} options={CLASSIC_KEYS.map((o) => ({ key: o, label: <>{tc(CLASSIC_NAMES[o])}</> }))} />
      <div className="amctl">
        {(key === 'wedge' || key === 'cylinders') && <Slider label={L('radius r', 'jari-jari r')} value={q.r} min={1} max={6} onChange={(r) => set({ r })} shown={String(q.r)} />}
        {key === 'wedge' && <Slider label={L('angle in degrees', 'sudut dalam derajat')} value={q.angle} min={5} max={75} step={5} onChange={(angle) => set({ angle })} shown={`${q.angle}°`} />}
        {key === 'torus' && <Slider label={L('tube radius a', 'jari-jari pipa a')} value={q.a} min={0.5} max={3} step={0.5} onChange={(a) => set({ a })} shown={num(q.a, sep)} />}
        {key === 'torus' && <Slider label={L('distance of the center b', 'jarak pusat b')} value={q.b} min={1} max={8} step={0.5} onChange={(b) => set({ b })} shown={num(q.b, sep)} />}
        {key === 'twist' && <Slider label={L('side s', 'sisi s')} value={q.s} min={1} max={4} onChange={(s) => set({ s })} shown={String(q.s)} />}
        {key === 'twist' && <Slider label={L('height h', 'tinggi h')} value={q.h} min={2} max={10} onChange={(h) => set({ h })} shown={String(q.h)} />}
        {key === 'twist' && <Slider label={L('number of turns', 'banyak putaran')} value={q.turns} min={0} max={2} step={0.25} onChange={(turns) => set({ turns })} shown={num(q.turns, sep, 2)} />}
      </div>
      <div className="amctl">
        <Slider label={L(`cross-section at ${v}`, `penampang di ${v}`)} at={place} value={k} min={0} max={CLASSIC_STEPS} onChange={setK} shown={num(t, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 156"
        role="img"
        aria-label={tc(
          L(
            `The cross-section at ${v} = ${txt(t, '.', 2)} has area ${txt(A, '.', 3)}. The graph of the area is shaded up to there; the shaded part is a volume of ${txt(done, '.', 3)} out of ${txt(V, '.', 3)}.`,
            `Penampang di ${v} = ${txt(t, ',', 2)} berluas ${txt(A, ',', 3)}. Grafik luas diarsir sampai di sana; bagian yang diarsir adalah volume ${txt(done, ',', 3)} dari ${txt(V, ',', 3)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {section}
        <Mark x={90} y={150}>
          {tc(L('cross-section', 'penampang'))}
        </Mark>
        <polygon points={path(under)} fill="var(--fig-c)" fillOpacity={0.45} />
        <line x1={GX(lo)} y1={GY(0)} x2={GX(hi)} y2={GY(0)} stroke="var(--fig-muted)" />
        <polyline points={path(ts.map((u): P => [GX(u), GY(classicArea(key, q, u))]))} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <circle cx={GX(t)} cy={GY(A)} r={3.2} fill="var(--fig-result)" />
        <Mark x={GX(lo)} y={145} anchor="start">
          {txt(lo, sep, 1)}
        </Mark>
        <Mark x={GX(hi)} y={145} anchor="end">
          {txt(hi, sep, 1)}
        </Mark>
        <Mark x={200} y={20} anchor="start">
          {tc(L('area A of the cross-section', 'luas A penampang'))}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={areaTex} />
        </p>
        <p>
          <Tex src={`A(${num(t, sep, 2)})=${num(A, sep, 4)}`} />
          {' · '}
          {tc(L('volume so far:', 'volume sampai di sini:'))} <b>{txt(done, sep, 4)}</b>
        </p>
        <p>
          <Tex src={`V=\\int_{${num(lo, sep, 1)}}^{${num(hi, sep, 1)}}A(${v})\\,d${v}`} />
        </p>
        <p>
          <Tex src={`V=${classicTex(key, q).replace(/(\d)\.(\d)/g, sep === ',' ? '$1{,}$2' : '$1.$2')}${rel(V)}${num(V, sep, 4)}`} />
        </p>
      </div>
    </Frame>
  )
}
