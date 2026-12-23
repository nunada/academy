import { useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import { CURVES, CURVE_KEYS, chainLength, chainParameter, chainY, chordPoints, distance, parabolaLength, polylineLength, xAt, type Curve, type CurveKey, type Point } from '../../lib/arclength'
import { range } from '../../lib/volumes'
import { Chips, Mark, SVG_STYLE, Slider, num, path, rel, txt, type P } from './VolumeWidgets'
import { Frame, L, Tex, useSep } from './widgetKit'

/** The three widgets of the "Arc Length" article. */

const CURVE_NAMES: Record<CurveKey, Loc> = {
  parabola: L('parabola', 'parabola'),
  semicubical: L('semicubical parabola', 'parabola semikubik'),
  catenary: L('catenary', 'katenari'),
  sine: L('sine arch', 'lengkung sinus'),
  circle: L('quarter circle', 'seperempat lingkaran'),
}

/** A drawing of the plane with the same scale in both directions, so that lengths on screen are true. */
function frame(c: Curve, width: number, height: number) {
  const ys = range(0, 120).map((i) => c.f(c.a + ((c.b - c.a) * i) / 120))
  const y0 = Math.min(0, ...ys)
  const y1 = Math.max(...ys)
  const s = Math.min((width - 40) / (c.b - c.a), (height - 36) / (y1 - y0))
  const X = (x: number) => width / 2 + (x - (c.a + c.b) / 2) * s
  const Y = (y: number) => height / 2 + 2 - (y - (y0 + y1) / 2) * s
  const at = (p: Point): P => [X(p[0]), Y(p[1])]
  const curve: P[] = range(0, 160).map((i) => {
    const x = i === 160 ? c.b : c.a + ((c.b - c.a) * i) / 160
    return at([x, c.f(x)])
  })
  return { s, X, Y, at, curve, y0, y1 }
}

const tick = (x: number, sep: string) => (Math.abs(x - Math.PI) < 1e-9 ? 'π' : txt(x, sep, 2))

/* ------------------------------------------------------------------------ 1. chords */

export const CHORD_MAX = 64

export function ArPoly() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<CurveKey>('parabola')
  const [n, setN] = useState(4)
  const [pick, setPick] = useState(3)
  const c = CURVES[key]
  const pts = chordPoints(c, n)
  const k = Math.min(pick, n)
  const [p, q] = [pts[k - 1], pts[k]]
  const sum = polylineLength(pts)
  const { at, curve, X, Y } = frame(c, 360, 220)
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  const len = distance(p, q)
  return (
    <Frame name="arpoly">
      <Chips label={L('curve', 'kurva')} value={key} onChange={setKey} options={CURVE_KEYS.map((o) => ({ key: o, label: <>{tc(CURVE_NAMES[o])}</> }))} />
      <div className="amctl">
        <Slider label={L('number of segments', 'banyak ruas')} value={n} min={1} max={CHORD_MAX} onChange={setN} shown={String(n)} />
        <Slider label={L('measure segment number', 'ukur ruas nomor')} value={k} min={1} max={n} onChange={setPick} shown={String(k)} />
      </div>
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={tc(
          L(
            `The curve with ${n} straight segments whose ends lie on it. Their total length is ${txt(sum, '.', 4)}; the curve is ${txt(c.length, '.', 4)} long.`,
            `Kurva dengan ${n} ruas garis yang ujung-ujungnya terletak padanya. Panjang totalnya ${txt(sum, ',', 4)}; panjang kurvanya ${txt(c.length, ',', 4)}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <line x1={X(c.a) - 10} y1={Y(0)} x2={X(c.b) + 10} y2={Y(0)} stroke="var(--fig-muted)" />
        <polyline points={path(curve)} fill="none" stroke="var(--fig-a)" strokeWidth={4} strokeOpacity={0.55} strokeLinecap="round" />
        <polyline points={path(pts.map(at))} fill="none" stroke="var(--text)" strokeWidth={1.4} strokeLinejoin="round" />
        {n <= 24 && pts.map((r) => <circle key={r[0]} cx={at(r)[0]} cy={at(r)[1]} r={2.4} fill="var(--text)" />)}
        <polyline points={path([at(p), at([q[0], p[1]]), at(q)])} fill="none" stroke="var(--fig-c)" strokeWidth={1.4} strokeDasharray="4 3" />
        <line x1={at(p)[0]} y1={at(p)[1]} x2={at(q)[0]} y2={at(q)[1]} stroke="var(--fig-c)" strokeWidth={3.4} />
        <Mark x={X(c.a)} y={Y(0) + 13}>
          {tick(c.a, sep)}
        </Mark>
        <Mark x={X(c.b)} y={Y(0) + 13}>
          {tick(c.b, sep)}
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`y=${c.tex}`} />
        </p>
        <p>
          {tc(L(`Segment ${k}:`, `Ruas ${k}:`))} <Tex src={`\\sqrt{${num(Math.abs(dx), sep, 4)}^2+${num(Math.abs(dy), sep, 4)}^2}${rel(len)}${num(len, sep, 4)}`} />
        </p>
        <p>
          {tc(L(`Sum of ${n} segments:`, `Jumlah ${n} ruas:`))} <b>{txt(sum, sep, 5)}</b>
        </p>
        <p>
          <Tex src={`L=\\int_{${c.aTex}}^{${c.bTex}}${c.integrandTex}\\,dx`} />
        </p>
        <p>
          <Tex src={`L${c.lengthTex ? `=${c.lengthTex}` : ''}${rel(c.length)}${num(c.length, sep, 5)}`} />
        </p>
        <p>
          {tc(L('The chords fall short by', 'Ruas-ruas itu kurang'))} <b>{txt(c.length - sum, sep, 5)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. equal distances along a curve */

export const WALK_STEPS = 200
const PARTS = 8

export function ArWalk() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<CurveKey>('semicubical')
  const [j, setJ] = useState(80)
  const c = CURVES[key]
  const place = (i: number) => (c.length * i) / WALK_STEPS
  const s = place(j)
  const x = xAt(c, s)
  const y = c.f(x)
  const { at, curve, X, Y } = frame(c, 230, 220)
  const marks = range(0, PARTS).map((i) => xAt(c, (c.length * i) / PARTS))
  const walked: P[] = [...range(0, 80).map((i) => c.a + ((x - c.a) * i) / 80).map((u): P => at([u, c.f(u)]))]
  // the graph of s(x), beside the curve
  const GX = (u: number) => 262 + ((u - c.a) / (c.b - c.a)) * 108
  const GY = (v: number) => 180 - (v / c.length) * 140
  const graph: P[] = range(0, 80).map((i) => {
    const u = i === 80 ? c.b : c.a + ((c.b - c.a) * i) / 80
    return [GX(u), GY(c.upTo(u))]
  })
  return (
    <Frame name="arwalk">
      <Chips label={L('curve', 'kurva')} value={key} onChange={setKey} options={CURVE_KEYS.map((o) => ({ key: o, label: <>{tc(CURVE_NAMES[o])}</> }))} />
      <div className="amctl">
        <Slider label={L('distance walked s', 'jarak tempuh s')} at={place} value={j} min={0} max={WALK_STEPS} onChange={setJ} shown={num(s, sep, 3)} />
      </div>
      <svg
        viewBox="0 0 380 220"
        role="img"
        aria-label={tc(
          L(
            `A point that has walked ${txt(s, '.', 3)} along the curve stands at x = ${txt(x, '.', 3)}. Eight marks split the curve into equal lengths; their shadows on the x-axis are not equally spaced.`,
            `Titik yang sudah menempuh ${txt(s, ',', 3)} sepanjang kurva berada di x = ${txt(x, ',', 3)}. Delapan tanda membagi kurva menjadi panjang yang sama; bayangannya pada sumbu x tidak berjarak sama.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <line x1={X(c.a) - 8} y1={Y(0)} x2={X(c.b) + 8} y2={Y(0)} stroke="var(--fig-muted)" />
        <polyline points={path(curve)} fill="none" stroke="var(--fig-a)" strokeWidth={2.4} />
        <polyline points={path(walked)} fill="none" stroke="var(--fig-c)" strokeWidth={4} strokeLinecap="round" />
        {marks.map((u, i) => (
          <g key={i}>
            <circle cx={X(u)} cy={Y(c.f(u))} r={3} fill="var(--text)" />
            <line x1={X(u)} y1={Y(0) - 4} x2={X(u)} y2={Y(0) + 4} stroke="var(--text)" strokeWidth={1.2} />
          </g>
        ))}
        <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(0)} stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <circle cx={X(x)} cy={Y(y)} r={5} fill="var(--fig-result)" />
        <line x1={262} y1={180} x2={372} y2={180} stroke="var(--fig-muted)" />
        <line x1={262} y1={180} x2={262} y2={34} stroke="var(--fig-muted)" />
        <polyline points={path(graph)} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <circle cx={GX(x)} cy={GY(s)} r={4} fill="var(--fig-result)" />
        <Mark x={316} y={196}>
          x
        </Mark>
        <Mark x={266} y={26} anchor="start">
          s(x)
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`y=${c.tex}`} />
        </p>
        <p>
          <Tex src={`s=${num(s, sep, 3)}:\\quad x\\approx ${num(x, sep, 4)},\\quad y\\approx ${num(y, sep, 4)}`} />
        </p>
        <p>
          <Tex src={`\\frac{ds}{dx}=${c.integrandTex}`} />
        </p>
        <p>
          {tc(L(`Each of the ${PARTS} pieces is`, `Masing-masing dari ${PARTS} potongan panjangnya`))} <b>{txt(c.length / PARTS, sep, 4)}</b>{tc(L(' long.', '.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. the hanging chain */

export function ArChain() {
  const { tc } = useI18n()
  const sep = useSep()
  const [span, setSpan] = useState(10)
  const [extra, setExtra] = useState(20)
  const [guess, setGuess] = useState(true)
  const length = span * (1 + extra / 100)
  const a = chainParameter(span, length)
  const sag = chainY(a, span / 2)
  const par = parabolaLength(span, sag)

  const s = Math.min(300 / span, 170 / sag)
  const X = (x: number) => 180 + x * s
  const top = (230 - sag * s) / 2 // a shallow chain sits in the middle of the picture
  const Y = (y: number) => top + (sag - y) * s
  const xs = range(0, 100).map((i) => -span / 2 + (span * i) / 100)
  const chain: P[] = xs.map((x) => [X(x), Y(chainY(a, x))])
  const para: P[] = xs.map((x) => [X(x), Y((4 * sag * x * x) / (span * span))])
  return (
    <Frame name="archain">
      <div className="amctl">
        <Slider label={L('distance between the posts in m', 'jarak antartiang dalam m')} value={span} min={2} max={30} onChange={setSpan} shown={String(span)} />
        <Slider label={L('extra length of chain in percent', 'kelebihan panjang rantai dalam persen')} value={extra} min={1} max={150} onChange={setExtra} shown={`${extra}%`} />
      </div>
      <Chips
        label={L('compare', 'bandingkan')}
        value={guess ? 'yes' : 'no'}
        onChange={(v) => setGuess(v === 'yes')}
        options={[
          { key: 'yes', label: <>{tc(L('show the parabola with the same sag', 'tampilkan parabola dengan lendutan sama'))}</> },
          { key: 'no', label: <>{tc(L('chain only', 'rantai saja'))}</> },
        ]}
      />
      <svg
        viewBox="0 0 360 230"
        role="img"
        aria-label={tc(
          L(
            `A chain ${txt(length, '.', 2)} m long hanging between posts ${span} m apart. It sags ${txt(sag, '.', 3)} m.`,
            `Rantai sepanjang ${txt(length, ',', 2)} m tergantung di antara dua tiang berjarak ${span} m. Lendutannya ${txt(sag, ',', 3)} m.`,
          ),
        )}
        style={SVG_STYLE}
      >
        <line x1={X(-span / 2)} y1={Y(sag)} x2={X(span / 2)} y2={Y(sag)} stroke="var(--fig-muted)" strokeDasharray="5 4" />
        {[-1, 1].map((side) => (
          <line key={side} x1={X((side * span) / 2)} y1={Y(sag) - 12} x2={X((side * span) / 2)} y2={Y(0) + 14} stroke="var(--fig-muted)" strokeWidth={3} />
        ))}
        {guess && <polyline points={path(para)} fill="none" stroke="var(--fig-c)" strokeWidth={1.6} strokeDasharray="6 4" />}
        <polyline points={path(chain)} fill="none" stroke="var(--fig-a)" strokeWidth={3} strokeLinecap="round" />
        <line x1={X(0)} y1={Y(sag)} x2={X(0)} y2={Y(0)} stroke="var(--fig-result)" strokeWidth={1.4} />
        <Mark x={X(0) + 6} y={(Y(sag) + Y(0)) / 2} anchor="start">
          {txt(sag, sep, 2)} m
        </Mark>
        <Mark x={180} y={Y(sag) - 7}>
          {span} m
        </Mark>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Length of the chain:', 'Panjang rantai:'))} <b>{txt(length, sep, 2)} m</b>
        </p>
        <p>
          <Tex src={`y=a\\left(\\frac{e^{x/a}+e^{-x/a}}{2}-1\\right),\\quad a\\approx ${num(a, sep, 4)}`} />
        </p>
        <p>
          <Tex src={`L=a\\left(e^{${span}/(2a)}-e^{-${span}/(2a)}\\right)${rel(chainLength(a, span))}${num(chainLength(a, span), sep, 3)}`} />
        </p>
        <p>
          {tc(L('Sag:', 'Lendutan:'))} <b>{txt(sag, sep, 3)} m</b>
        </p>
        {guess && (
          <p>
            {tc(L('The parabola with this sag is', 'Parabola dengan lendutan ini panjangnya'))} <b>{txt(par, sep, 3)} m</b>
          </p>
        )}
      </div>
    </Frame>
  )
}
