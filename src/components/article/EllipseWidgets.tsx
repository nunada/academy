import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import {
  AU_MKM,
  BODIES,
  add,
  aphelion,
  div,
  focalRadii,
  fr,
  frTex,
  general,
  isZero,
  meanCircle,
  mul,
  num,
  orbitAt,
  perihelion,
  perimeter,
  period,
  pointAt,
  ramanujan1,
  ramanujan2,
  reflectAt,
  rmsCircle,
  sqrtFr,
  sub,
  surdNum,
  surdTex,
  type Fr,
  type Surd,
} from '../../lib/ellipse'
import { Rich } from '../ui'
import { Frame, L, Tex, useSep } from './widgetKit'

/* ------------------------------------------------------------------------ number helpers */

/** A number with `digits` decimals, the reader's decimal mark and a true minus sign. */
function fx(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  const s = (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  return (sep === ',' ? s.replace('.', ',') : s).replace(/^-/, '−')
}
/** The same for TeX: the decimal comma as {,} and an ASCII minus. */
const tn = (x: number, sep: string, digits = 2): string => fx(x, sep, digits).replace('−', '-').replace(',', '{,}')
/** Decimals without trailing zeros, for TeX: 2.5, 3, 0.25. */
const tc0 = (x: number, sep: string, digits = 3): string => {
  const s = String(Number(x.toFixed(digits)))
  return sep === ',' ? s.replace('.', '{,}') : s
}
const DEG = 180 / Math.PI

/** A square window on the plane: world point to SVG point. */
function view(cx: number, cy: number, halfW: number, halfH: number, W: number) {
  const s = W / (2 * halfW)
  const H = 2 * halfH * s
  return { s, H, X: (x: number) => (x - (cx - halfW)) * s, Y: (y: number) => (cy + halfH - y) * s }
}

/* ------------------------------------------------------------------------ 1. two pins and a string */

export function EllipseString() {
  const { tc } = useI18n()
  const sep = useSep()
  const [len, setLen] = useState(10) // the string, 2a
  const [pins, setPins] = useState(8) // the distance between the pins, 2c
  const [deg, setDeg] = useState(60)
  const a = len / 2
  const c = Math.min(pins, len - 0.5) / 2
  const b = Math.sqrt(a * a - c * c)
  const t = deg / DEG
  const P = pointAt(a, b, t)
  const [d1, d2] = focalRadii(a, b, P[0])
  const W = 300
  const v = view(0, 0, a + 0.7, b + 0.7, W)
  // the part of the curve the pencil has drawn so far, from t = 0
  let drawn = ''
  for (let i = 0; i <= 120; i++) {
    const [x, y] = pointAt(a, b, (t * i) / 120)
    drawn += `${i ? 'L' : 'M'}${v.X(x).toFixed(1)},${v.Y(y).toFixed(1)}`
  }
  return (
    <Frame name="elstring">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('string', 'tali'))} <Tex src={`2a=${tc0(len, sep)}`} />
          <input
            type="range"
            min={4}
            max={12}
            step={0.5}
            value={len}
            aria-label={tc(L('length of the string, 2a', 'panjang tali, 2a'))}
            onChange={(e) => {
              const k = Number(e.target.value)
              setLen(k)
              if (pins > k - 0.5) setPins(k - 0.5)
            }}
          />
        </label>
        <label className="lbl slider">
          {tc(L('pins', 'paku'))} <Tex src={`2c=${tc0(2 * c, sep)}`} />
          <input type="range" min={0} max={len - 0.5} step={0.5} value={Math.min(pins, len - 0.5)} aria-label={tc(L('distance between the two pins, 2c', 'jarak kedua paku, 2c'))} onChange={(e) => setPins(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('pencil', 'pensil'))} <b>{deg}°</b>
          <input type="range" min={0} max={360} step={1} value={deg} aria-label={tc(L('how far round the pencil has gone, in degrees', 'seberapa jauh pensil sudah berputar, dalam derajat'))} onChange={(e) => setDeg(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${v.H.toFixed(1)}`}
        role="img"
        aria-label={tc(
          L(
            `Two pins ${fx(2 * c, '.')} apart with a string of length ${fx(len, '.')} tied to them and pulled tight by a pencil: the pencil is ${fx(d1, '.')} from one pin and ${fx(d2, '.')} from the other, ${fx(len, '.')} together.`,
            `Dua paku berjarak ${fx(2 * c, ',')} dengan tali sepanjang ${fx(len, ',')} terikat padanya dan ditegangkan oleh pensil: pensil berjarak ${fx(d1, ',')} dari satu paku dan ${fx(d2, ',')} dari paku lainnya, jumlahnya ${fx(len, ',')}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}
      >
        <ellipse cx={v.X(0)} cy={v.Y(0)} rx={a * v.s} ry={b * v.s} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 4" />
        <path d={drawn} fill="none" stroke="var(--fig-a)" strokeWidth={3} />
        <line x1={v.X(-c)} y1={v.Y(0)} x2={v.X(P[0])} y2={v.Y(P[1])} stroke="var(--fig-b)" strokeWidth={2.2} />
        <line x1={v.X(c)} y1={v.Y(0)} x2={v.X(P[0])} y2={v.Y(P[1])} stroke="var(--fig-c)" strokeWidth={2.2} />
        <circle cx={v.X(-c)} cy={v.Y(0)} r={5} fill="var(--text)" />
        <circle cx={v.X(c)} cy={v.Y(0)} r={5} fill="var(--text)" />
        <circle cx={v.X(P[0])} cy={v.Y(P[1])} r={6} fill="var(--fig-a)" stroke="var(--text)" strokeWidth={1.5} />
        <text x={v.X(-c)} y={v.Y(0) + 18} textAnchor="middle" fontSize={13} fill="var(--text)">
          F₁
        </text>
        <text x={v.X(c)} y={v.Y(0) + 18} textAnchor="middle" fontSize={13} fill="var(--text)">
          F₂
        </text>
        <text x={v.X(P[0]) + (P[0] >= 0 ? 8 : -8)} y={v.Y(P[1]) + (P[1] >= 0 ? -8 : 16)} textAnchor={P[0] >= 0 ? 'start' : 'end'} fontSize={13} fontWeight={700} fill="var(--text)">
          P
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p className="okline">
          <Tex src={`PF_1+PF_2=${tn(d1, sep)}+${tn(d2, sep)}=${tc0(len, sep)}=2a`} />
        </p>
        <p>
          <Tex src={`a=${tc0(a, sep)},\\ c=${tc0(c, sep)},\\ b=\\sqrt{a^2-c^2}=${tn(b, sep)}`} />
        </p>
        <p className="small">
          {c === 0
            ? tc(L('The two pins are one point: the pencil stays at the same distance from it, and draws a circle of radius a.', 'Kedua paku menjadi satu titik: pensil selalu berjarak sama darinya dan menggambar lingkaran berjari-jari a.'))
            : tc(L('The string does not stretch, so the two distances always add up to its length: move the pencil and only the split changes.', 'Tali tidak mulur, sehingga kedua jarak itu selalu berjumlah panjang tali: geser pensil, dan yang berubah hanya pembagiannya.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the equation and its parts */

type Coef = [number, number, number, number, number]
const PRESETS: Coef[] = [
  [9, 25, 0, 0, -225],
  [25, 9, 0, 0, -225],
  [4, 9, -16, 54, 61],
  [2, 3, 0, 0, -12],
  [1, 4, -6, 8, 9],
  [1, 1, -4, 6, -12],
  [1, 4, 2, -8, 5],
  [1, 4, 0, 0, 10],
  [1, -4, 0, 0, -4],
]

/** A sum of terms as TeX: coefficients of 1 are left out, signs joined, zero terms dropped. */
function sumTex(terms: [Fr, string][]): string {
  let s = ''
  for (const [c, m] of terms) {
    if (isZero(c)) continue
    const neg = c.n < 0n
    const absC = fr(neg ? -c.n : c.n, c.d)
    const body = m && absC.n === 1n && absC.d === 1n ? m : `${frTex(absC)}${m}`
    s += s ? `${neg ? '-' : '+'}${body}` : `${neg ? '-' : ''}${body}`
  }
  return s || '0'
}
/** (x − h)² with the sign of h folded in, or x² when h = 0. */
const sqTex = (x: string, h: Fr) => (isZero(h) ? `${x}^2` : `(${x}${h.n > 0n ? '-' : '+'}${frTex(fr(h.n > 0n ? h.n : -h.n, h.d))})^2`)
/** A coefficient in front of a bracket: nothing for 1, a minus for −1. */
const coefTex = (c: Fr) => (c.n === c.d ? '' : c.n === -c.d ? '-' : frTex(c))
const negFr = (a: Fr) => fr(-a.n, a.d)
const cmp = (a: Fr, b: Fr) => Number(a.n * b.d - b.n * a.d)
/** h ± s as TeX: exact numbers when the root is rational, otherwise the root written out. */
function plusMinus(h: Fr, s: Surd): [string, string] {
  if (s.r === 1n) return [frTex(add(h, s.k)), frTex(sub(h, s.k))]
  const base = isZero(h) ? '' : frTex(h)
  return [`${base}${base ? '+' : ''}${surdTex(s)}`, `${base}-${surdTex(s)}`]
}

export function EllipseEquation() {
  const { tc } = useI18n()
  const sep = useSep()
  const [co, setCo] = useState<Coef>(PRESETS[2])
  const [A, C, D, E, F] = co.map((x) => fr(x)) as [Fr, Fr, Fr, Fr, Fr]
  const g = general(A, C, D, E, F)
  const eqTex = `${sumTex([[A, 'x^2'], [C, 'y^2'], [D, 'x'], [E, 'y'], [F, '']])}=0`
  const setOne = (i: number, k: number) => setCo((p) => p.map((x, j) => (j === i ? k : x)) as Coef)
  const box = (i: number, name: string) => (
    <label className="lbl" key={name}>
      <Tex src={name} />{' '}
      <input
        type="number"
        step={1}
        min={-999}
        max={999}
        value={co[i]}
        aria-label={tc(L(`coefficient ${name}`, `koefisien ${name}`))}
        style={{ width: '4.4em' }}
        onChange={(e) => {
          const k = Number(e.target.value)
          if (e.target.value !== '' && Number.isInteger(k) && Math.abs(k) <= 999) setOne(i, k)
        }}
      />
    </label>
  )

  let body: ReactNode = null
  if (g.kind === 'none' || g.kind === 'parabola' || g.kind === 'hyperbola') {
    body = (
      <p>
        <Rich
          text={
            g.kind === 'none'
              ? tc(L('With $A=0$ and $C=0$ there is no squared term: the equation is a straight line (or nothing at all), not a conic section.', 'Dengan $A=0$ dan $C=0$ tidak ada suku kuadrat: persamaannya garis lurus (atau tidak ada apa-apa), bukan irisan kerucut.'))
              : g.kind === 'parabola'
                ? tc(L('Only one of $x$ and $y$ is squared, so this is a parabola (or a pair of parallel lines, or nothing), not an ellipse.', 'Hanya salah satu dari $x$ dan $y$ yang dikuadratkan, jadi ini parabola (atau sepasang garis sejajar, atau tidak ada titik), bukan elips.'))
                : tc(L('$A$ and $C$ have opposite signs, so this is a hyperbola (or two crossing lines), not an ellipse: an ellipse needs both squares with the same sign.', '$A$ dan $C$ berlawanan tanda, jadi ini hiperbola (atau dua garis berpotongan), bukan elips: elips memerlukan kedua kuadrat bertanda sama.'))
          }
        />
      </p>
    )
  } else {
    const h = g.h!
    const k = g.k!
    const K = g.K!
    const added = [negFr(F), mul(A, mul(h, h)), mul(C, mul(k, k))]
    const group = (c: Fr, lin: Fr, x: string) => (isZero(lin) ? `${coefTex(c)}${x}^2` : `${coefTex(c)}\\left(${x}^2${sumTex([[div(lin, c), x]]).replace(/^(?!-)/, '+')}\\right)`)
    const fix = (s: string) => s.replace(/\+-/g, '-')
    const grouped = fix(`${group(A, D, 'x')}+${group(C, E, 'y')}=${frTex(negFr(F))}`)
    const completed = fix(`${coefTex(A)}${sqTex('x', h)}+${coefTex(C)}${sqTex('y', k)}=${added.map((x, i) => (i && x.n >= 0n ? '+' : '') + frTex(x)).join('')}`)
    const centerTex = `\\left(${frTex(h)},\\,${frTex(k)}\\right)`
    const stepLines = (
      <>
        <p className="small">
          <Rich text={tc(L('Group the $x$ terms and the $y$ terms, then complete each square:', 'Kelompokkan suku-suku $x$ dan suku-suku $y$, lalu lengkapkan setiap kuadrat:'))} />
        </p>
        <p>
          <Tex src={grouped} />
        </p>
        <p>
          <Tex src={completed} />
          <br />
          <Tex src={`\\quad=${frTex(K)}`} />
        </p>
      </>
    )
    if (g.kind === 'point' || g.kind === 'empty') {
      body = (
        <>
          {stepLines}
          <p>
            <Rich
              text={
                g.kind === 'point'
                  ? tc(L(`The right side is $0$, and a sum of two squares with the same sign is $0$ only when both are $0$: the graph is the single point $${centerTex}$, a point ellipse.`, `Ruas kanan $0$, dan jumlah dua kuadrat bertanda sama hanya $0$ bila keduanya $0$: grafiknya satu titik $${centerTex}$, elips titik.`))
                  : tc(L('The squares on the left can never have the sign of the right side, so no point satisfies the equation: it has no graph at all.', 'Kuadrat-kuadrat di kiri tidak pernah bertanda sama dengan ruas kanan, jadi tidak ada titik yang memenuhi persamaan: grafiknya kosong.'))
              }
            />
          </p>
        </>
      )
    } else {
      const rx2 = g.rx2!
      const ry2 = g.ry2!
      const horizontal = cmp(rx2, ry2) >= 0
      const a2 = horizontal ? rx2 : ry2
      const b2 = horizontal ? ry2 : rx2
      const c2 = sub(a2, b2)
      const aS = sqrtFr(a2)
      const bS = sqrtFr(b2)
      const cS = sqrtFr(c2)
      const eS = sqrtFr(div(c2, a2))
      const latus = sqrtFr(div(mul(fr(4), mul(b2, b2)), a2))
      const frac = (sq: string, d: Fr) => (d.n === 1n && d.d === 1n ? sq : `\\frac{${sq}}{${frTex(d)}}`)
      const std = `${frac(sqTex('x', h), rx2)}+${frac(sqTex('y', k), ry2)}=1`
      const along = (s: Surd): [string, string] => {
        const [p, m] = plusMinus(horizontal ? h : k, s)
        return horizontal ? [`\\left(${p},\\,${frTex(k)}\\right)`, `\\left(${m},\\,${frTex(k)}\\right)`] : [`\\left(${frTex(h)},\\,${p}\\right)`, `\\left(${frTex(h)},\\,${m}\\right)`]
      }
      const across = (s: Surd): [string, string] => {
        const [p, m] = plusMinus(horizontal ? k : h, s)
        return horizontal ? [`\\left(${frTex(h)},\\,${p}\\right)`, `\\left(${frTex(h)},\\,${m}\\right)`] : [`\\left(${p},\\,${frTex(k)}\\right)`, `\\left(${m},\\,${frTex(k)}\\right)`]
      }
      const approx = (s: Surd) => (s.r === 1n ? '' : `\\approx${tn(surdNum(s), sep, 3)}`)
      const circle = g.kind === 'circle'
      const dirS = circle ? null : sqrtFr(div(mul(a2, a2), c2))
      const dirLines = dirS ? plusMinus(horizontal ? h : k, dirS) : null
      body = (
        <>
          {stepLines}
          <p className="small">
            <Rich text={tc(L(`Divide both sides by $${frTex(K)}$:`, `Bagi kedua ruas dengan $${frTex(K)}$:`))} />
          </p>
          <p className="okline">
            <Tex src={std} />
          </p>
          {circle ? (
            <p>
              <Rich text={tc(L(`Both denominators are equal: a circle with center $(${frTex(h)},\\,${frTex(k)})$ and radius $r=${surdTex(aS)}${approx(aS)}$, an ellipse with $e=0$.`, `Kedua penyebut sama: lingkaran berpusat $(${frTex(h)},\\,${frTex(k)})$ dan berjari-jari $r=${surdTex(aS)}${approx(aS)}$, yaitu elips dengan $e=0$.`))} />
            </p>
          ) : (
            <table className="small" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {(
                  [
                    [L('center', 'pusat'), centerTex],
                    [L('major axis', 'sumbu mayor'), horizontal ? L(`horizontal, on $y=${frTex(k)}$`, `horizontal, pada $y=${frTex(k)}$`) : L(`vertical, on $x=${frTex(h)}$`, `vertikal, pada $x=${frTex(h)}$`)],
                    [L('semi-axes', 'setengah sumbu'), `a=${surdTex(aS)}${approx(aS)},\\ b=${surdTex(bS)}${approx(bS)}`],
                    [L('focal distance', 'jarak fokus'), `c=\\sqrt{a^2-b^2}=${surdTex(cS)}${approx(cS)}`],
                    [L('vertices', 'titik puncak'), along(aS).join(',\\ ')],
                    [L('co-vertices', 'titik ujung sumbu minor'), across(bS).join(',\\ ')],
                    [L('foci', 'titik api'), along(cS).join(',\\ ')],
                    [L('eccentricity', 'eksentrisitas'), `e=\\frac ca=${surdTex(eS)}${approx(eS)}`],
                    [L('latus rectum', 'latus rectum'), `\\frac{2b^2}{a}=${surdTex(latus)}${approx(latus)}`],
                    [L('directrices', 'direktris'), `${horizontal ? 'x' : 'y'}=${dirLines![0]},\\ ${horizontal ? 'x' : 'y'}=${dirLines![1]}`],
                  ] as [ReturnType<typeof L>, string | ReturnType<typeof L>][]
                ).map(([name, val]) => (
                  <tr key={name.en} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '3px 6px 3px 0', verticalAlign: 'top', width: '34%' }}>{tc(name)}</td>
                    <td style={{ padding: '3px 0' }}>{typeof val === 'string' ? <Tex src={val} /> : <Rich text={tc(val)} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )
    }
  }

  // the picture
  let pic: ReactNode = null
  if (g.kind === 'ellipse' || g.kind === 'circle' || g.kind === 'point') {
    const h = num(g.h!)
    const k = num(g.k!)
    const rx = g.rx2 ? Math.sqrt(num(g.rx2)) : 0
    const ry = g.ry2 ? Math.sqrt(num(g.ry2)) : 0
    const half = Math.max(rx, ry, 1) + 1.2
    const W = 300
    const v = view(h, k, half, half, W)
    const step = half > 30 ? 10 : half > 12 ? 5 : half > 6 ? 2 : 1
    const lines: ReactNode[] = []
    for (let x = Math.ceil((h - half) / step) * step; x <= h + half; x += step) lines.push(<line key={`x${x}`} x1={v.X(x)} y1={0} x2={v.X(x)} y2={v.H} stroke="var(--border)" strokeWidth={x === 0 ? 1.6 : 0.5} />)
    for (let y = Math.ceil((k - half) / step) * step; y <= k + half; y += step) lines.push(<line key={`y${y}`} x1={0} y1={v.Y(y)} x2={W} y2={v.Y(y)} stroke="var(--border)" strokeWidth={y === 0 ? 1.6 : 0.5} />)
    const p = g.kind === 'point' ? null : { horizontal: rx >= ry, a: Math.max(rx, ry), b: Math.min(rx, ry) }
    const cc = p ? Math.sqrt(p.a * p.a - p.b * p.b) : 0
    const pt = (x: number, y: number) => [v.X(x), v.Y(y)] as const
    const foci = p ? (p.horizontal ? [pt(h - cc, k), pt(h + cc, k)] : [pt(h, k - cc), pt(h, k + cc)]) : []
    const verts = p ? (p.horizontal ? [pt(h - p.a, k), pt(h + p.a, k)] : [pt(h, k - p.a), pt(h, k + p.a)]) : []
    const dirD = p && cc > 0 ? (p.a * p.a) / cc : Infinity
    pic = (
      <svg
        viewBox={`0 0 ${W} ${v.H.toFixed(1)}`}
        role="img"
        aria-label={tc(
          g.kind === 'point'
            ? L('The graph is a single point.', 'Grafiknya satu titik.')
            : L(`The ellipse with center (${fx(h, '.')}, ${fx(k, '.')}), half-width ${fx(rx, '.')} along x and ${fx(ry, '.')} along y, with its foci and vertices; grid lines every ${step}.`, `Elips berpusat (${fx(h, ',')}, ${fx(k, ',')}), setengah lebar ${fx(rx, ',')} pada arah x dan ${fx(ry, ',')} pada arah y, dengan titik api dan titik puncaknya; garis kisi setiap ${step}.`),
        )}
        style={{ width: '100%', maxWidth: 320, display: 'block', margin: '8px auto' }}
      >
        {lines}
        {p && Number.isFinite(dirD) && dirD < half * 1.6 &&
          [-1, 1].map((sg) =>
            p.horizontal ? (
              <line key={sg} x1={v.X(h + sg * dirD)} y1={0} x2={v.X(h + sg * dirD)} y2={v.H} stroke="var(--fig-b)" strokeDasharray="5 4" strokeWidth={1.4} />
            ) : (
              <line key={sg} x1={0} y1={v.Y(k + sg * dirD)} x2={W} y2={v.Y(k + sg * dirD)} stroke="var(--fig-b)" strokeDasharray="5 4" strokeWidth={1.4} />
            ),
          )}
        {p && <ellipse cx={v.X(h)} cy={v.Y(k)} rx={rx * v.s} ry={ry * v.s} fill="var(--fig-a)" fillOpacity={0.1} stroke="var(--fig-a)" strokeWidth={2.6} />}
        {p && (p.horizontal ? <line x1={verts[0][0]} y1={verts[0][1]} x2={verts[1][0]} y2={verts[1][1]} stroke="var(--fig-a)" strokeDasharray="2 3" /> : <line x1={verts[0][0]} y1={verts[0][1]} x2={verts[1][0]} y2={verts[1][1]} stroke="var(--fig-a)" strokeDasharray="2 3" />)}
        {verts.map(([x, y], i) => (
          <circle key={`v${i}`} cx={x} cy={y} r={4} fill="var(--fig-a)" />
        ))}
        {foci.map(([x, y], i) => (
          <g key={`f${i}`}>
            <circle cx={x} cy={y} r={4.5} fill="var(--fig-c)" stroke="var(--text)" strokeWidth={1} />
            <text x={x} y={y - 8} textAnchor="middle" fontSize={12} fill="var(--text)">
              {i ? 'F₂' : 'F₁'}
            </text>
          </g>
        ))}
        <circle cx={v.X(h)} cy={v.Y(k)} r={3} fill="var(--text)" />
      </svg>
    )
  }

  return (
    <Frame name="elequation">
      <div className="chips">
        {PRESETS.map((p) => {
          const on = p.every((x, i) => x === co[i])
          return (
            <button key={p.join()} type="button" className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setCo(p)}>
              <Tex src={`${sumTex([[fr(p[0]), 'x^2'], [fr(p[1]), 'y^2'], [fr(p[2]), 'x'], [fr(p[3]), 'y'], [fr(p[4]), '']])}=0`} />
            </button>
          )
        })}
      </div>
      <p style={{ margin: '6px 0 2px' }}>
        <Tex src="Ax^2+Cy^2+Dx+Ey+F=0" />
      </p>
      <div className="inrow" style={{ flexWrap: 'wrap', gap: 10 }}>
        {box(0, 'A')}
        {box(1, 'C')}
        {box(2, 'D')}
        {box(3, 'E')}
        {box(4, 'F')}
      </div>
      <div className="wgtout" aria-live="polite">
        <p className="okline">
          <Tex src={eqTex} />
        </p>
        {body}
      </div>
      {pic}
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. area and perimeter */

export function EllipseMeasure() {
  const { tc } = useI18n()
  const sep = useSep()
  const [aIn, setA] = useState(5)
  const [bIn, setB] = useState(3)
  const a = Math.max(aIn, bIn)
  const b = Math.min(aIn, bIn)
  const exact = perimeter(a, b)
  const rows: [ReturnType<typeof L>, string, number][] = [
    [L('Ramanujan II', 'Ramanujan II'), '\\pi(a+b)\\left(1+\\frac{3h}{10+\\sqrt{4-3h}}\\right)', ramanujan2(a, b)],
    [L('Ramanujan I', 'Ramanujan I'), '\\pi\\left(3(a+b)-\\sqrt{(3a+b)(a+3b)}\\right)', ramanujan1(a, b)],
    [L('mean radius', 'jari-jari rata-rata'), '\\pi(a+b)', meanCircle(a, b)],
    [L('root mean square', 'akar rata-rata kuadrat'), '2\\pi\\sqrt{\\frac{a^2+b^2}{2}}', rmsCircle(a, b)],
  ]
  /** The relative error in percent, as TeX: +0.02\,\%, -4.9\cdot10^{-5}\,\%; null when it is below rounding. */
  const err = (x: number): string | null => {
    const r = ((x - exact) / exact) * 100
    if (Math.abs(r) < 1e-11) return null
    const sg = r > 0 ? '+' : '-'
    if (Math.abs(r) >= 0.01) return `${sg}${tn(Math.abs(r), sep, 2)}\\,\\%`
    const ex = Math.floor(Math.log10(Math.abs(r)))
    let m = Math.abs(r) / 10 ** ex
    let e2 = ex
    if (Number(m.toFixed(1)) >= 10) {
      m /= 10
      e2 += 1
    }
    return `${sg}${tn(m, sep, 1)}\\cdot10^{${e2}}\\,\\%`
  }
  const W = 300
  const mean = (a + b) / 2
  const v = view(0, 0, Math.max(a, 1) + 0.5, Math.max(mean, 1) + 0.5, W)
  return (
    <Frame name="elmeasure">
      <div className="amctl">
        <label className="lbl slider">
          <Tex src={`a=${tc0(aIn, sep)}`} />
          <input type="range" min={0.5} max={10} step={0.5} value={aIn} aria-label={tc(L('semi-axis a', 'setengah sumbu a'))} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          <Tex src={`b=${tc0(bIn, sep)}`} />
          <input type="range" min={0.5} max={10} step={0.5} value={bIn} aria-label={tc(L('semi-axis b', 'setengah sumbu b'))} onChange={(e) => setB(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${v.H.toFixed(1)}`}
        role="img"
        aria-label={tc(L(`An ellipse with semi-axes ${fx(a, '.')} and ${fx(b, '.')}, and dashed the circle of the mean radius ${fx(mean, '.')}.`, `Elips dengan setengah sumbu ${fx(a, ',')} dan ${fx(b, ',')}, serta lingkaran putus-putus berjari-jari rata-rata ${fx(mean, ',')}.`))}
        style={{ width: '100%', maxWidth: 320, display: 'block', margin: '6px auto' }}
      >
        <ellipse cx={v.X(0)} cy={v.Y(0)} rx={a * v.s} ry={b * v.s} fill="var(--fig-a)" fillOpacity={0.15} stroke="var(--fig-a)" strokeWidth={2.6} />
        <circle cx={v.X(0)} cy={v.Y(0)} r={mean * v.s} fill="none" stroke="var(--fig-muted)" strokeDasharray="4 4" />
        <line x1={v.X(0)} y1={v.Y(0)} x2={v.X(a)} y2={v.Y(0)} stroke="var(--fig-b)" strokeWidth={2} />
        <line x1={v.X(0)} y1={v.Y(0)} x2={v.X(0)} y2={v.Y(b)} stroke="var(--fig-c)" strokeWidth={2} />
        <text x={v.X(a / 2)} y={v.Y(0) + 15} textAnchor="middle" fontSize={13} fill="var(--text)" fontStyle="italic">
          a
        </text>
        <text x={v.X(0) - 8} y={v.Y(b / 2) + 4} textAnchor="end" fontSize={13} fill="var(--text)" fontStyle="italic">
          b
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p className="okline">
          <Tex src={`${tc(L('A', 'L'))}=\\pi ab=\\pi\\cdot${tc0(a, sep)}\\cdot${tc0(b, sep)}\\approx${tn(Math.PI * a * b, sep, 3)}`} />
        </p>
        <p>
          <Tex src={`${tc(L('P', 'K'))}\\approx${tn(exact, sep, 6)}`} />{' '}
          <span className="small">{tc(L('(exact, by the arithmetic-geometric mean)', '(tepat, dengan rata-rata aritmetika-geometri)'))}</span>
        </p>
        <table className="small" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            {rows.flatMap(([name, tex, val]) => {
              const e = err(val)
              return [
                <tr key={name.en} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '4px 6px 0 0', verticalAlign: 'top' }}>{tc(name)}</td>
                  <td style={{ padding: '4px 0 0', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                    <Tex src={tn(val, sep, 6)} />
                    {' · '}
                    {e === null ? tc(L('no error to 12 digits', 'tanpa galat sampai 12 digit')) : <Tex src={e} />}
                  </td>
                </tr>,
                <tr key={name.en + '-f'}>
                  <td colSpan={2} style={{ padding: '0 0 4px' }}>
                    <Tex src={tex} />
                  </td>
                </tr>,
              ]
            })}
          </tbody>
        </table>
        <p className="small">
          <Rich text={tc(L(`Here $h=\\left(\\frac{a-b}{a+b}\\right)^2=${tn(((a - b) / (a + b)) ** 2, sep, 4)}$. The percentages are the errors against the exact perimeter.`, `Di sini $h=\\left(\\frac{a-b}{a+b}\\right)^2=${tn(((a - b) / (a + b)) ** 2, sep, 4)}$. Persentasenya adalah galat terhadap keliling yang tepat.`))} />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. reflection */

export function EllipseReflect() {
  const { tc } = useI18n()
  const sep = useSep()
  const [ecc, setEcc] = useState(0.8)
  const [deg, setDeg] = useState(70)
  const [many, setMany] = useState(false)
  const a = 5
  const b = a * Math.sqrt(1 - ecc * ecc)
  const c = a * ecc
  const r = reflectAt(a, b, deg / DEG)
  const W = 300
  const v = view(0, 0, a + 0.5, Math.max(b, 1.2) + 0.5, W)
  const [px, py] = r.P
  // the tangent: perpendicular to the normal, drawn 2.5 units each way
  const tx = -r.normal[1]
  const ty = r.normal[0]
  const fan = many ? Array.from({ length: 24 }, (_, i) => pointAt(a, b, ((i + 0.5) * 2 * Math.PI) / 24)) : []
  return (
    <Frame name="elreflect">
      <div className="amctl">
        <label className="lbl slider">
          <Tex src={`e=${tn(ecc, sep, 2)}`} />
          <input type="range" min={0} max={0.95} step={0.01} value={ecc} aria-label={tc(L('eccentricity', 'eksentrisitas'))} onChange={(e) => setEcc(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('point', 'titik'))} <b>{deg}°</b>
          <input type="range" min={0} max={359} step={1} value={deg} aria-label={tc(L('where the ray meets the ellipse, as an angle', 'tempat sinar mengenai elips, sebagai sudut'))} onChange={(e) => setDeg(Number(e.target.value))} />
        </label>
      </div>
      <div className="chips">
        <button type="button" className={`chip${!many ? ' on' : ''}`} aria-pressed={!many} onClick={() => setMany(false)}>
          {tc(L('one ray', 'satu sinar'))}
        </button>
        <button type="button" className={`chip${many ? ' on' : ''}`} aria-pressed={many} onClick={() => setMany(true)}>
          {tc(L('24 rays', '24 sinar'))}
        </button>
      </div>
      <svg
        viewBox={`0 0 ${W} ${v.H.toFixed(1)}`}
        role="img"
        aria-label={tc(
          many
            ? L('Twenty-four rays leave one focus in all directions; each bounces off the ellipse and passes through the other focus.', 'Dua puluh empat sinar keluar dari satu titik api ke segala arah; masing-masing dipantulkan elips dan melewati titik api yang lain.')
            : L(`A ray from the focus F1 hits the ellipse and bounces to the focus F2; it makes an angle of ${fx(r.angle1 * DEG, '.', 1)} degrees with the normal on both sides.`, `Sinar dari titik api F1 mengenai elips dan memantul ke titik api F2; sudutnya dengan garis normal ${fx(r.angle1 * DEG, ',', 1)} derajat di kedua sisi.`),
        )}
        style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}
      >
        <ellipse cx={v.X(0)} cy={v.Y(0)} rx={a * v.s} ry={b * v.s} fill="var(--fig-a)" fillOpacity={0.06} stroke="var(--fig-a)" strokeWidth={2.6} />
        {fan.map(([x, y], i) => (
          <g key={i}>
            <line x1={v.X(-c)} y1={v.Y(0)} x2={v.X(x)} y2={v.Y(y)} stroke="var(--fig-b)" strokeWidth={1} strokeOpacity={0.8} />
            <line x1={v.X(x)} y1={v.Y(y)} x2={v.X(c)} y2={v.Y(0)} stroke="var(--fig-c)" strokeWidth={1} strokeOpacity={0.8} />
          </g>
        ))}
        {!many && (
          <>
            <line x1={v.X(px - 2.5 * tx)} y1={v.Y(py - 2.5 * ty)} x2={v.X(px + 2.5 * tx)} y2={v.Y(py + 2.5 * ty)} stroke="var(--fig-muted)" strokeWidth={1.6} />
            <line x1={v.X(px)} y1={v.Y(py)} x2={v.X(px - 1.8 * r.normal[0])} y2={v.Y(py - 1.8 * r.normal[1])} stroke="var(--fig-muted)" strokeDasharray="3 3" strokeWidth={1.4} />
            <line x1={v.X(-c)} y1={v.Y(0)} x2={v.X(px)} y2={v.Y(py)} stroke="var(--fig-b)" strokeWidth={2.4} />
            <line x1={v.X(px)} y1={v.Y(py)} x2={v.X(c)} y2={v.Y(0)} stroke="var(--fig-c)" strokeWidth={2.4} />
            <circle cx={v.X(px)} cy={v.Y(py)} r={4.5} fill="var(--text)" />
          </>
        )}
        <circle cx={v.X(-c)} cy={v.Y(0)} r={5} fill="var(--fig-b)" stroke="var(--text)" strokeWidth={1} />
        <circle cx={v.X(c)} cy={v.Y(0)} r={5} fill="var(--fig-c)" stroke="var(--text)" strokeWidth={1} />
        <text x={v.X(-c)} y={v.Y(0) + 18} textAnchor="middle" fontSize={13} fill="var(--text)">
          F₁
        </text>
        <text x={v.X(c)} y={v.Y(0) + 18} textAnchor="middle" fontSize={13} fill="var(--text)">
          F₂
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        {many ? (
          <p>
            <Rich text={tc(L('Every ray from $F_1$ arrives at $F_2$, and every path has the same length $2a=10$, so a sound made at one focus reaches the other focus all at once.', 'Setiap sinar dari $F_1$ tiba di $F_2$, dan setiap lintasan sama panjang $2a=10$, sehingga bunyi di satu titik api tiba serentak di titik api yang lain.'))} />
          </p>
        ) : (
          <>
            <p className="okline">
              <Tex src={`\\angle(PF_1,\\,n)=${tn(r.angle1 * DEG, sep, 1)}^\\circ=\\angle(PF_2,\\,n)`} />
            </p>
            <p>
              <Tex src={`PF_1+PF_2=${tn(r.path, sep, 2)}=2a`} />
            </p>
            <p className="small">{tc(L('The dashed line is the normal, at right angles to the tangent. The ray comes in and goes out at the same angle to it, as off a mirror.', 'Garis putus-putus adalah garis normal, tegak lurus garis singgung. Sinar datang dan pergi dengan sudut yang sama terhadapnya, seperti pada cermin.'))}</p>
          </>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. orbits */

export function EllipseOrbit() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState('earth')
  const [f, setF] = useState(0.25)
  const body = BODIES.find((x) => x.key === key)!
  const { a, e } = body
  const b = a * Math.sqrt(1 - e * e)
  const T = period(a)
  const now = orbitAt(a, e, f)
  // the window: perihelion on the right, the Sun at the origin
  const W = 300
  const cx = -a * e
  const v = view(cx, 0, a * 1.08, Math.max(b * 1.08, a * 0.22), W)
  const months = Array.from({ length: 12 }, (_, i) => orbitAt(a, e, i / 12))
  // the area swept in the last twelfth of a period, up to now
  let sector = `M${v.X(0)},${v.Y(0)}`
  for (let i = 0; i <= 30; i++) {
    const p = orbitAt(a, e, f - 1 / 12 + i / 360)
    sector += `L${v.X(p.x).toFixed(1)},${v.Y(p.y).toFixed(1)}`
  }
  sector += 'Z'
  const days = f * T * 365.25
  const timeText = T < 3 ? `${fx(days, sep, 0)} ${tc(L('days', 'hari'))}` : `${fx(f * T, sep, 1)} ${tc(L('years', 'tahun'))}`
  const q = perihelion(a, e)
  const Q = aphelion(a, e)
  return (
    <Frame name="elorbit">
      <div className="chips">
        {BODIES.map((x) => (
          <button key={x.key} type="button" className={`chip${key === x.key ? ' on' : ''}`} aria-pressed={key === x.key} onClick={() => setKey(x.key)}>
            {lang === 'id' ? x.id : x.en}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('time since perihelion', 'waktu sejak perihelion'))} <b>{timeText}</b>
          <input type="range" min={0} max={1} step={0.005} value={f} aria-label={tc(L('time since perihelion, as a part of one orbit', 'waktu sejak perihelion, sebagai bagian dari satu putaran'))} onChange={(ev) => setF(Number(ev.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${v.H.toFixed(1)}`}
        role="img"
        aria-label={tc(
          L(
            `The orbit of ${body.en} to scale, with the Sun at one focus, its positions at twelve equal intervals of time, and the area swept in the last twelfth of the orbit. It is now ${fx(now.r, '.', 3)} AU from the Sun.`,
            `Orbit ${body.id} sesuai skala, dengan Matahari di salah satu titik api, posisinya pada dua belas selang waktu yang sama, dan luas yang disapu dalam seperdua belas orbit terakhir. Kini jaraknya ${fx(now.r, ',', 3)} SA dari Matahari.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}
      >
        <path d={sector} fill="var(--fig-c)" fillOpacity={0.3} stroke="none" />
        <ellipse cx={v.X(cx)} cy={v.Y(0)} rx={a * v.s} ry={b * v.s} fill="none" stroke="var(--fig-a)" strokeWidth={2.2} />
        <line x1={v.X(cx - a)} y1={v.Y(0)} x2={v.X(cx + a)} y2={v.Y(0)} stroke="var(--fig-muted)" strokeDasharray="2 4" />
        {months.map((p, i) => (
          <circle key={i} cx={v.X(p.x)} cy={v.Y(p.y)} r={2.6} fill="var(--fig-muted)" />
        ))}
        <line x1={v.X(0)} y1={v.Y(0)} x2={v.X(now.x)} y2={v.Y(now.y)} stroke="var(--fig-c)" strokeWidth={1.6} />
        <circle cx={v.X(0)} cy={v.Y(0)} r={7} fill="var(--fig-result)" stroke="var(--text)" strokeWidth={1} />
        <circle cx={v.X(cx)} cy={v.Y(0)} r={2} fill="var(--text)" />
        <circle cx={v.X(now.x)} cy={v.Y(now.y)} r={5.5} fill="var(--fig-b)" stroke="var(--text)" strokeWidth={1.2} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p className="okline">
          <Tex src={`T=a^{3/2}=${tc0(a, sep, 3)}^{3/2}\\approx${tn(T, sep, T < 10 ? 3 : 1)}`} /> {tc(L('years', 'tahun'))}
        </p>
        <p>
          <Tex src={`a(1-e)=${tn(q, sep, 3)}`} /> {tc(L('AU at perihelion', 'SA di perihelion'))} <span className="small">({fx(q * AU_MKM, sep, 1)} {tc(L('million km', 'juta km'))})</span>
        </p>
        <p>
          <Tex src={`a(1+e)=${tn(Q, sep, 3)}`} /> {tc(L('AU at aphelion', 'SA di aphelion'))} <span className="small">({fx(Q * AU_MKM, sep, 1)} {tc(L('million km', 'juta km'))})</span>
        </p>
        <p>
          {tc(L('now', 'sekarang'))}: <Tex src={`r=${tn(now.r, sep, 3)}`} /> {tc(L('AU', 'SA'))}, <Tex src={`v=${tn(now.v, sep, 1)}`} /> km/s
        </p>
        <p className="small">
          <Rich
            text={tc(
              L(
                `$e=${tn(e, sep, 4)}$, $b=a\\sqrt{1-e^2}=${tn(b, sep, 3)}$. The gray dots are a twelfth of a period apart: they crowd together far from the Sun, where the body is slow, and the shaded areas of equal times are equal (Kepler's second law).`,
                `$e=${tn(e, sep, 4)}$, $b=a\\sqrt{1-e^2}=${tn(b, sep, 3)}$. Titik-titik abu-abu berselang seperdua belas periode: titik-titik itu berdesakan jauh dari Matahari, tempat benda bergerak lambat, dan luas arsiran untuk waktu yang sama selalu sama (hukum kedua Kepler).`,
              ),
            )}
          />
        </p>
      </div>
    </Frame>
  )
}
