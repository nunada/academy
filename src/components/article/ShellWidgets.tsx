import { useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import { REGIONS, REGION_KEYS, across, axisChoices, piTex, radii, radiiTex, range, spinOverPi, stripFor, toNumber, type AxisKind, type RegionKey } from '../../lib/volumes'
import {
  METHODS,
  SOLIDS,
  SOLID_KEYS,
  holeRadius,
  ringByShells,
  ringSlice,
  ringVolume,
  ringVolumeTex,
  shellAt,
  shellIntegralTex,
  shellSum,
  shellStrip,
  shellTex,
  shellsOf,
  solidVolume,
  solidVolumeTex,
  type Method,
  type Shell,
  type SolidKey,
} from '../../lib/shells'
import { Chips, Face, Mark, REGION_TEX, SVG_STYLE, Slider, num, path, rel, txt, type P } from './VolumeWidgets'
import { Frame, L, Tex, useSep } from './widgetKit'

/** The three widgets of the "Volumes Using Cylindrical Shells" article. */

/** How much a circle seen at a slant is flattened. */
const SQUASH = 0.26

/* ------------------------------------------------------------------------ 1. a solid built from shells */

const SOLID_NAMES: Record<SolidKey, Loc> = {
  parabola: L('y = 3x − x² about x = −1', 'y = 3x − x² mengelilingi x = −1'),
  root: L('y = √x about the y-axis', 'y = √x mengelilingi sumbu y'),
  lens: L('between x² and x about the y-axis', 'antara x² dan x mengelilingi sumbu y'),
  side: L('y = √x about the x-axis', 'y = √x mengelilingi sumbu x'),
}
export const SHELL_MAX = 30

export function ShBuild() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<SolidKey>('parabola')
  const [n, setN] = useState(6)
  const [pick, setPick] = useState(4)
  const s = SOLIDS[key]
  const shells = shellsOf(s, n)
  const k = Math.min(pick, n)
  const one = shells[k - 1]
  const upright = s.v === 'x'
  const w = (s.b - s.a) / n
  const V = solidVolume(s)
  const sum = shellSum(s, n)

  /** A point at angle th around the axis (0 to π is the far half), radius rho, position u along the axis. */
  const raw = (th: number, rho: number, u: number): P => (upright ? [rho * Math.cos(th), -u - rho * Math.sin(th) * SQUASH] : [u + rho * Math.sin(th) * SQUASH, -rho * Math.cos(th)])
  const angles = range(0, 36).map((i) => (Math.PI * i) / 36)
  const all: P[] = shells.flatMap((q) => angles.flatMap((th) => [raw(th, q.outer, s.lo(q.mid)), raw(th, q.outer, s.hi(q.mid))]))
  const us = shells.flatMap((q) => [s.lo(q.mid), s.hi(q.mid)])
  const [u0, u1] = [Math.min(0, ...us), Math.max(...us)]
  const reach = Math.max(...shells.map((q) => q.outer))
  const axisEnds: P[] = upright ? [raw(0, 0, u0 - (u1 - u0) * 0.12), raw(0, 0, u1 + reach * SQUASH + (u1 - u0) * 0.1)] : [raw(0, 0, u0 - (u1 - u0) * 0.1), raw(0, 0, u1 + reach * SQUASH + (u1 - u0) * 0.24)]
  const bounds = [...all, ...axisEnds]
  const minX = Math.min(...bounds.map((p) => p[0]))
  const maxX = Math.max(...bounds.map((p) => p[0]))
  const minY = Math.min(...bounds.map((p) => p[1]))
  const maxY = Math.max(...bounds.map((p) => p[1]))
  const scale = Math.min(320 / (maxX - minX), 180 / (maxY - minY))
  const fit = (p: P): P => [180 + (p[0] - (minX + maxX) / 2) * scale, 100 + (p[1] - (minY + maxY) / 2) * scale]
  const at = (th: number, rho: number, u: number): P => fit(raw(th, rho, u))
  const color = (q: Shell) => (q === one ? 'var(--fig-c)' : 'var(--fig-a)')
  // farthest first: the far walls of the wide shells lie behind those of the narrow ones
  const order = [...shells].sort((p, q) => q.outer - p.outer)
  const [axisFrom, axisTo] = axisEnds.map(fit)

  // the picked shell, cut open and laid flat
  const long = 2 * Math.PI * one.r
  const flatScale = Math.min(250 / (2 * Math.PI * reach), 56 / Math.max(...shells.map((q) => q.h), 1e-9))
  const [fw, fh] = [long * flatScale, one.h * flatScale]
  const depth = Math.max(4, Math.min(14, w * flatScale))
  const fx = 180 - (fw + depth) / 2
  const fy = 74
  return (
    <Frame name="shbuild">
      <Chips label={L('solid', 'benda')} value={key} onChange={setKey} options={SOLID_KEYS.map((q) => ({ key: q, label: <>{tc(SOLID_NAMES[q])}</> }))} />
      <div className="amctl">
        <Slider label={L('number of shells', 'banyak kulit')} value={n} min={1} max={SHELL_MAX} onChange={setN} shown={String(n)} />
        <Slider label={L('open shell number', 'buka kulit nomor')} value={k} min={1} max={n} onChange={setPick} shown={String(k)} />
      </div>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={tc(
          L(
            `The back half of the solid drawn as ${n} nested shells. Shell ${k} has radius ${txt(one.r, '.', 3)} and height ${txt(one.h, '.', 3)}.`,
            `Separuh belakang benda digambar sebagai ${n} kulit bersarang. Kulit ${k} berjari-jari ${txt(one.r, ',', 3)} dan tingginya ${txt(one.h, ',', 3)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {order.map((q) => {
          const [lo, hi] = [s.lo(q.mid), s.hi(q.mid)]
          const cap = upright ? hi : lo
          return (
            <g key={q.p0}>
              <Face pts={[...angles.map((th) => at(th, q.inner, hi)), ...[...angles].reverse().map((th) => at(th, q.inner, lo))]} tint={q === one ? 0.5 : 0.2} color={color(q)} />
              <Face pts={[...angles.map((th) => at(th, q.outer, cap)), ...[...angles].reverse().map((th) => at(th, q.inner, cap))]} tint={q === one ? 0.65 : 0.38} color={color(q)} />
            </g>
          )
        })}
        {shells.map((q) => {
          const [lo, hi] = [s.lo(q.mid), s.hi(q.mid)]
          return [0, Math.PI].map((th) => <Face key={`${q.p0} ${th}`} pts={[at(th, q.inner, lo), at(th, q.outer, lo), at(th, q.outer, hi), at(th, q.inner, hi)]} tint={q === one ? 0.85 : 0.6} color={color(q)} />)
        })}
        <line x1={axisFrom[0]} y1={axisFrom[1]} x2={axisTo[0]} y2={axisTo[1]} stroke="var(--fig-result)" strokeWidth={1.4} strokeDasharray="7 3" />
        <Mark x={axisTo[0] + (upright ? 5 : 0)} y={axisTo[1] + (upright ? 9 : -5)} anchor={upright ? 'start' : 'end'}>
          {s.v} = {txt(s.axis, sep, 2)}
        </Mark>
      </svg>
      <svg
        viewBox="0 0 360 96"
        role="img"
        aria-label={tc(
          L(
            `Shell ${k} unrolled into a slab ${txt(long, '.', 3)} long, ${txt(one.h, '.', 3)} high and ${txt(w, '.', 3)} thick.`,
            `Kulit ${k} dibuka menjadi lempeng sepanjang ${txt(long, ',', 3)}, setinggi ${txt(one.h, ',', 3)}, dan setebal ${txt(w, ',', 3)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <Face pts={[[fx, fy - fh], [fx + depth, fy - fh - depth * 0.6], [fx + fw + depth, fy - fh - depth * 0.6], [fx + fw, fy - fh]]} tint={0.3} color="var(--fig-c)" />
        <Face pts={[[fx + fw, fy - fh], [fx + fw + depth, fy - fh - depth * 0.6], [fx + fw + depth, fy - depth * 0.6], [fx + fw, fy]]} tint={0.7} color="var(--fig-c)" />
        <Face pts={[[fx, fy], [fx + fw, fy], [fx + fw, fy - fh], [fx, fy - fh]]} tint={0.5} color="var(--fig-c)" />
        <Mark x={fx + fw / 2} y={fy + 13}>
          2πr = {txt(long, sep, 3)}
        </Mark>
        <Mark x={6} y={12} anchor="start">
          h = {txt(one.h, sep, 3)}
        </Mark>
        <Mark x={354} y={12} anchor="end">
          Δ{s.v} = {txt(w, sep, 3)}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L(`Shell ${k}:`, `Kulit ${k}:`))} <Tex src={`2\\pi r h\\,\\Delta ${s.v}=2\\pi\\cdot ${num(one.r, sep, 3)}\\cdot ${num(one.h, sep, 3)}\\cdot ${num(w, sep, 3)}`} />
          {' = '}
          <b>{txt(one.volume, sep, 3)}</b>
        </p>
        <p>
          {tc(L(`Sum of the shells:`, `Jumlah kulit:`))} <b>{txt(sum, sep, 4)}</b>
        </p>
        <p>
          <Tex src={shellIntegralTex(String(s.a), String(s.b), s.radiusTex, s.heightTex, s.v)} />
        </p>
        <p>
          <Tex src={`V=${solidVolumeTex(s)}${rel(V)}${num(V, sep, 4)}`} />
          {' · '}
          {tc(L('off by', 'selisih'))} <b>{txt(Math.abs(sum - V), sep, 4)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. shells and washers on one region */

/** A formula and its value, written once when they are the same. */
const equals = (tex: string, value: string): string => (tex === value ? tex : `${tex}=${value}`)

const METHOD_NAMES: Record<Method, Loc> = { shells: L('shells', 'kulit silinder'), washers: L('washers', 'cincin') }
const STRIP_STEPS = 100

export function ShBoth() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<RegionKey>('root')
  const [kind, setKind] = useState<AxisKind>('h')
  const [method, setMethod] = useState<Method>('shells')
  const [c, setC] = useState(0)
  const [k, setK] = useState(55)
  const region = REGIONS[key]
  const choices = axisChoices(region, kind)
  const axis = choices.includes(c) ? c : choices.reduce((best, q) => (Math.abs(q - c) < Math.abs(best - c) ? q : best), choices[0])
  const shells = method === 'shells'
  const strip = shells ? shellStrip(region, kind) : stripFor(region, kind)
  const v = shells ? (kind === 'h' ? 'y' : 'x') : kind === 'h' ? 'x' : 'y'
  const place = (j: number) => strip.a + ((strip.b - strip.a) * j) / STRIP_STEPS
  const t = place(k)
  const q = spinOverPi(region, kind, axis)
  const V = toNumber(q) * Math.PI

  // everything is drawn in the plane of the region: along the axis and across it
  const along = kind === 'h' ? region.x : region.y
  const other = kind === 'h' ? region.y : region.x
  const far = Math.max(Math.abs(other.a - axis), Math.abs(other.b - axis))
  const pad = SQUASH * far
  const [a0, a1, o0, o1] = [along.a - pad, along.b + pad, axis - far, axis + far]
  const [x0, x1, y0, y1] = kind === 'h' ? [a0, a1, o0, o1] : [o0, o1, a0, a1]
  const s = Math.min(270 / (x1 - x0), 164 / (y1 - y0))
  const X = (x: number) => 180 + (x - (x0 + x1) / 2) * s
  const Y = (y: number) => 100 - (y - (y0 + y1) / 2) * s
  /** a point `u` along the axis and `d` away from it */
  const at = (u: number, d: number): P => (kind === 'h' ? [X(u), Y(axis + d)] : [X(axis + d), Y(u)])
  const sign = axis >= across(region, kind)[1] ? -1 : 1
  const us = range(0, 80).map((i) => along.a + ((along.b - along.a) * i) / 80)
  const half = (flip: number): P[] => [
    ...us.map((u) => at(u, flip * sign * radii(region, kind, axis, u).R)),
    ...[...us].reverse().map((u) => at(u, flip * sign * radii(region, kind, axis, u).r)),
  ]
  const ring = (u: number, radius: number): string => {
    const [cx, cy] = at(u, 0)
    const rx = kind === 'h' ? radius * s * SQUASH : radius * s
    const ry = kind === 'h' ? radius * s : radius * s * SQUASH
    return `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`
  }

  let swept
  let first
  let formula
  if (shells) {
    const one = shellAt(region, kind, axis, t)
    const tex = shellTex(region, kind, axis)
    const [e0, e1] = [strip.lo.f(t), strip.hi.f(t)]
    const d = sign * one.radius
    swept = (
      <>
        <polygon points={path([at(e0, d), at(e1, d), at(e1, -d), at(e0, -d)])} fill="var(--fig-c)" fillOpacity={0.18} />
        <path d={`${ring(e0, one.radius)} ${ring(e1, one.radius)}`} fill="none" stroke="var(--fig-c)" strokeWidth={1.4} />
        {[1, -1].map((side) => (
          <line key={side} x1={at(e0, side * d)[0]} y1={at(e0, side * d)[1]} x2={at(e1, side * d)[0]} y2={at(e1, side * d)[1]} stroke="var(--fig-c)" strokeWidth={side === 1 ? 4 : 1.4} />
        ))}
      </>
    )
    first = (
      <>
        {tc(L(`At ${v} = ${txt(t, '.', 2)}:`, `Di ${v} = ${txt(t, ',', 2)}:`))} <Tex src={`r=${tex.radius}=${num(one.radius, sep, 3)},\\quad h=${tex.height}=${num(one.height, sep, 3)}`} />
      </>
    )
    formula = shellIntegralTex(String(strip.a), String(strip.b), tex.radius, tex.height, v)
  } else {
    const { R, r } = radii(region, kind, axis, t)
    const tex = radiiTex(region, kind, axis)
    const square = (e: string) => `\\left(${e}\\right)^2`
    swept = (
      <>
        <path d={`${ring(t, R)}${r > 1e-9 ? ' ' + ring(t, r) : ''}`} fillRule="evenodd" fill="var(--fig-c)" fillOpacity={0.35} stroke="var(--fig-c)" strokeWidth={1.4} />
        <line x1={at(t, sign * r)[0]} y1={at(t, sign * r)[1]} x2={at(t, sign * R)[0]} y2={at(t, sign * R)[1]} stroke="var(--fig-c)" strokeWidth={4} />
      </>
    )
    first = (
      <>
        {tc(L(`At ${v} = ${txt(t, '.', 2)}:`, `Di ${v} = ${txt(t, ',', 2)}:`))} <Tex src={`R=${equals(tex.R, num(R, sep, 3))},\\quad r=${equals(tex.r, num(r, sep, 3))}`} />
      </>
    )
    formula = `V=\\pi\\int_{${strip.a}}^{${strip.b}}${tex.r === '0' ? square(tex.R) : `\\left[${square(tex.R)}-${square(tex.r)}\\right]`}d${v}`
  }
  const axisFrom = at(a0 - (a1 - a0) * 0.04, 0)
  const axisTo = at(a1 + (a1 - a0) * 0.08, 0)
  const pickAxis = (next: AxisKind) => {
    setKind(next)
    setC(0)
  }
  return (
    <Frame name="shboth">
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
        onChange={pickAxis}
        options={[
          { key: 'h', label: <>{tc(L('horizontal axis y = c', 'sumbu mendatar y = c'))}</> },
          { key: 'v', label: <>{tc(L('vertical axis x = c', 'sumbu tegak x = c'))}</> },
        ]}
      />
      <Chips label={L('method', 'metode')} value={method} onChange={setMethod} options={METHODS.map((m) => ({ key: m, label: <>{tc(METHOD_NAMES[m])}</> }))} />
      <div className="amctl">
        <Slider label={L('axis position c', 'letak sumbu c')} at={(j) => choices[j]} value={choices.indexOf(axis)} min={0} max={choices.length - 1} onChange={(j) => setC(choices[j])} shown={num(axis, sep, 2)} />
      </div>
      <div className="amctl">
        <Slider label={L(`strip at ${v}`, `pias di ${v}`)} at={place} value={k} min={0} max={STRIP_STEPS} onChange={setK} shown={num(t, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={tc(
          L(
            `The region, its mirror image across the line ${kind === 'h' ? 'y' : 'x'} = ${txt(axis, '.', 2)}, and the ${shells ? 'shell' : 'washer'} swept by one strip.`,
            `Daerahnya, bayangannya terhadap garis ${kind === 'h' ? 'y' : 'x'} = ${txt(axis, ',', 2)}, dan ${shells ? 'kulit silinder' : 'cincin'} yang disapu satu pias.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <polygon points={path(half(-1))} fill="var(--fig-a)" fillOpacity={0.14} stroke="var(--fig-a)" strokeWidth={1} strokeDasharray="4 3" />
        <polygon points={path(half(1))} fill="var(--fig-a)" fillOpacity={0.45} stroke="var(--text)" strokeWidth={1} />
        <line x1={axisFrom[0]} y1={axisFrom[1]} x2={axisTo[0]} y2={axisTo[1]} stroke="var(--fig-result)" strokeWidth={1.4} strokeDasharray="7 3" />
        {swept}
        <Mark x={axisTo[0] + (kind === 'h' ? 0 : 5)} y={axisTo[1] + (kind === 'h' ? -5 : 9)} anchor={kind === 'h' ? 'end' : 'start'}>
          {kind === 'h' ? 'y' : 'x'} = {txt(axis, sep, 2)}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>{first}</p>
        <p>
          <Tex src={formula} />
        </p>
        <p>
          <Tex src={`V=${piTex(q)}\\approx ${num(V, sep, 4)}`} />
          {' · '}
          {tc(L('the same by both methods', 'sama untuk kedua metode'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. the napkin ring */

const CUT_STEPS = 100

export function ShRing() {
  const { tc } = useI18n()
  const sep = useSep()
  const [R, setR] = useState(5)
  const [height, setHeight] = useState(6)
  const [k, setK] = useState(70)
  const h = Math.min(height, 2 * R)
  const a = holeRadius(R, h)
  const place = (j: number) => -h / 2 + (h * j) / CUT_STEPS
  const y = place(k)
  const outer = Math.sqrt(Math.max(0, R * R - y * y))
  const small = Math.sqrt(Math.max(0, (h * h) / 4 - y * y))
  const V = ringVolume(h)

  // one scale for the ring and for the ball, so that their heights can be compared
  const s = Math.min(138 / (2 * R), 130 / h)
  const ys = range(0, 60).map((i) => -h / 2 + (h * i) / 60)
  const wall = (side: number): P[] => [
    ...ys.map((u): P => [105 + side * Math.sqrt(Math.max(0, R * R - u * u)) * s, 82 - u * s]),
    ...[...ys].reverse().map((u): P => [105 + side * a * s, 82 - u * s]),
  ]
  const circle = (cx: number, cy: number, radius: number) => `M ${cx - radius} ${cy} a ${radius} ${radius} 0 1 0 ${2 * radius} 0 a ${radius} ${radius} 0 1 0 ${-2 * radius} 0 Z`
  return (
    <Frame name="shring">
      <div className="amctl">
        <Slider label={L('radius of the sphere R', 'jari-jari bola R')} value={R} min={1} max={10} step={0.5} onChange={setR} shown={num(R, sep)} />
        <Slider label={L('height of the ring h', 'tinggi cincin h')} value={h} min={1} max={Math.min(12, 2 * R)} onChange={setHeight} shown={num(h, sep)} />
        <Slider label={L('height of the cut y', 'tinggi potongan y')} at={place} value={k} min={0} max={CUT_STEPS} onChange={setK} shown={num(y, sep, 2)} />
      </div>
      <svg
        viewBox="0 0 360 340"
        role="img"
        aria-label={tc(
          L(
            `A ring of height ${txt(h, '.')} cut from a sphere of radius ${txt(R, '.')}, next to a ball of diameter ${txt(h, '.')}. At height ${txt(y, '.', 2)} the ring's slice and the ball's slice have the same area, ${txt(ringSlice(h, y), '.', 3)}.`,
            `Cincin setinggi ${txt(h, ',')} dari bola berjari-jari ${txt(R, ',')}, di samping bola berdiameter ${txt(h, ',')}. Di ketinggian ${txt(y, ',', 2)} irisan cincin dan irisan bola luasnya sama, ${txt(ringSlice(h, y), ',', 3)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {[1, -1].map((side) => (
          <polygon key={side} points={path(wall(side))} fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1} />
        ))}
        <circle cx={285} cy={82} r={(h / 2) * s} fill="var(--fig-c)" fillOpacity={0.4} stroke="var(--text)" strokeWidth={1} />
        <line x1={12} y1={82 - y * s} x2={348} y2={82 - y * s} stroke="var(--fig-result)" strokeWidth={1.2} strokeDasharray="6 3" />
        <path d={`${circle(105, 245, outer * s)} ${circle(105, 245, a * s)}`} fillRule="evenodd" fill="var(--fig-a)" fillOpacity={0.5} stroke="var(--text)" strokeWidth={1} />
        <circle cx={285} cy={245} r={small * s} fill="var(--fig-c)" fillOpacity={0.4} stroke="var(--text)" strokeWidth={1} />
        <Mark x={105} y={165}>
          {tc(L('ring', 'cincin'))}
        </Mark>
        <Mark x={285} y={165}>
          {tc(L('ball of diameter h', 'bola berdiameter h'))}
        </Mark>
        <Mark x={180} y={334}>
          {tc(L('the two slices seen from above', 'kedua irisan dilihat dari atas'))}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Hole:', 'Lubang:'))} <Tex src={`a=\\sqrt{R^2-\\frac{h^2}{4}}${rel(a)}${num(a, sep, 4)}`} />
        </p>
        <p>
          <Tex src={`V=\\frac{4\\pi}{3}\\left(R^2-a^2\\right)^{3/2}${rel(ringByShells(R, a))}${num(ringByShells(R, a), sep, 4)}`} />
        </p>
        <p>
          <Tex src={`V=\\frac{\\pi h^3}{6}=${ringVolumeTex(h)}${rel(V)}${num(V, sep, 4)}`} />
          {' · '}
          {tc(L('no R in it', 'tanpa R'))}
        </p>
        <p>
          {tc(L(`Both slices at y = ${txt(y, '.', 2)}:`, `Kedua irisan di y = ${txt(y, ',', 2)}:`))} <Tex src={`\\pi\\left(\\frac{h^2}{4}-y^2\\right)${rel(ringSlice(h, y))}${num(ringSlice(h, y), sep, 4)}`} />
        </p>
      </div>
    </Frame>
  )
}
