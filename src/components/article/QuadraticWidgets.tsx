import { useId, useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  brackets,
  areaRootTex,
  areaSquare,
  areaSteps,
  completeSquareSteps,
  discriminant,
  equationTex,
  factorTex,
  formulaSteps,
  fracPlain,
  fracTex,
  frac,
  fromRoots,
  graphInfo,
  nature,
  polyTex,
  productOfRoots,
  quad,
  realRoots,
  roots,
  rootsPmTex,
  rootsTex,
  sumOfRoots,
  symmetric,
  throwInfo,
  transformed,
  valueAt,
  vertexFormTex,
  zeroProductTex,
  type Transform,
} from '../../lib/quadratic'
import { Frame, L, Tex, dec, useSep } from './widgetKit'

/* ------------------------------------------------------------------------ small pieces */

/** a number with at most `d` decimals, trailing zeros dropped, in the reader's decimal mark */
const short = (x: number, sep: string, d = 2): string => {
  const s = Math.abs(x) < 0.5 * 10 ** -d ? '0' : x.toFixed(d).replace(/\.?0+$/, '')
  return dec(s, sep)
}

/** a real minus sign in plain text */
const minus = (s: string): string => s.replace(/-/g, '−')
/** a x² + b x + c as plain text for a screen reader: x² − 2x − 3 */
const polyPlain = (a: number, b: number, c: number): string => {
  const lead = a === 1 ? 'x²' : a === -1 ? '−x²' : `${minus(String(a))}x²`
  const mid = b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`
  const end = c === 0 ? '' : ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}`
  return lead + mid + end
}

/** a whole-number input from lo to hi */
function IntBox({ label, value, set, lo, hi }: { label: string; value: number; set: (k: number) => void; lo: number; hi: number }) {
  return (
    <label className="lbl">
      {label}{' '}
      <input
        type="number"
        min={lo}
        max={hi}
        step={1}
        value={value}
        style={{ width: '4.6em' }}
        onChange={(e) => {
          const k = Number(e.target.value)
          if (e.target.value !== '' && Number.isInteger(k) && k >= lo && k <= hi) set(k)
        }}
      />
    </label>
  )
}

const Lines = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map((l, i) => (
      <p key={i} className="qdline">
        <Tex src={l} />
      </p>
    ))}
  </>
)

const NATURE_TEXT: Record<ReturnType<typeof nature>, Loc> = {
  'two-rational': L('D > 0 and a perfect square: two different rational roots, and the left side factors with whole numbers.', 'D > 0 dan kuadrat sempurna: dua akar rasional yang berbeda, dan ruas kiri dapat difaktorkan dengan bilangan bulat.'),
  'two-irrational': L('D > 0 but not a perfect square: two different irrational roots, with a square root that does not come out.', 'D > 0 tetapi bukan kuadrat sempurna: dua akar irasional yang berbeda, dengan akar kuadrat yang tidak habis.'),
  double: L('D = 0: one double root; the parabola touches the x-axis.', 'D = 0: satu akar kembar; parabola menyinggung sumbu x.'),
  none: L('D < 0: no real root; the parabola does not reach the x-axis.', 'D < 0: tidak ada akar real; parabola tidak menyentuh sumbu x.'),
}

/* ------------------------------------------------------------------------ one equation, three methods */

const SOLVE_PRESETS: [number, number, number][] = [
  [1, -5, 6],
  [2, -3, -2],
  [1, -5, 0],
  [1, 4, 4],
  [1, 0, -9],
  [2, 3, -1],
  [1, 2, 5],
  [-1, 2, 3],
]
type Method = 'factor' | 'square' | 'formula'

export function QuadSolve() {
  const { tc } = useI18n()
  const sep = useSep()
  const [[a, b, c], setABC] = useState<[number, number, number]>(SOLVE_PRESETS[0])
  const [method, setMethod] = useState<Method>('formula')
  const q = quad(a, b, c)
  const D = discriminant(q)
  const kind = nature(q)
  const real = realRoots(q)
  const METHODS: [Method, Loc][] = [
    ['factor', L('factoring', 'pemfaktoran')],
    ['square', L('completing the square', 'melengkapkan kuadrat')],
    ['formula', L('quadratic formula', 'rumus abc')],
  ]
  const steps = () => {
    if (method === 'factor') {
      const f = factorTex(q)
      const zp = zeroProductTex(q)
      if (!f || !zp)
        return (
          <p className="small">
            {tc(
              D < 0n
                ? L(
                    `The left side does not factor with real numbers at all, because D = −${-D} < 0: there is no real root. The formula gives the complex roots.`,
                    `Ruas kiri sama sekali tidak dapat difaktorkan dengan bilangan real, karena D = −${-D} < 0: tidak ada akar real. Rumus abc memberi akar-akar kompleksnya.`,
                  )
                : L(
                    `The left side does not factor with whole numbers, because D = ${D} is not a perfect square. Use completing the square or the formula.`,
                    `Ruas kiri tidak dapat difaktorkan dengan bilangan bulat, karena D = ${D} bukan kuadrat sempurna. Gunakan melengkapkan kuadrat atau rumus abc.`,
                  ),
            )}
          </p>
        )
      return (
        <>
          <Lines lines={[equationTex(q), `${f}=0`]} />
          <p className="small">{tc(L('A product is 0 only when one of its factors is 0:', 'Hasil kali bernilai 0 hanya jika salah satu faktornya 0:'))}</p>
          <Lines lines={[...zp, rootsTex(q).join(',\\quad ')]} />
        </>
      )
    }
    const s = method === 'square' ? completeSquareSteps(q) : formulaSteps(q)
    return (
      <>
        <Lines lines={s.lines} />
        {s.none && (
          <p className="small">
            {method === 'square'
              ? tc(L('A square is never negative, so no real number works.', 'Kuadrat tidak pernah negatif, sehingga tidak ada bilangan real yang memenuhi.'))
              : tc(L('There is no real square root of a negative number.', 'Tidak ada akar kuadrat real dari bilangan negatif.'))}{' '}
            {tc(L('With the imaginary unit i, where i² = −1:', 'Dengan satuan imajiner i, dengan i² = −1:'))} <Tex src={rootsPmTex(q)} />
          </p>
        )}
      </>
    )
  }
  return (
    <Frame name="qdsolve">
      <div className="chips">
        {SOLVE_PRESETS.map((p) => (
          <button key={p.join()} className={`chip ${p[0] === a && p[1] === b && p[2] === c ? 'on' : ''}`} aria-pressed={p[0] === a && p[1] === b && p[2] === c} onClick={() => setABC(p)}>
            <Tex src={equationTex(quad(...p))} />
          </button>
        ))}
      </div>
      <div className="inrow" style={{ flexWrap: 'wrap', gap: 12 }}>
        <IntBox label="a =" value={a} lo={-20} hi={20} set={(k) => k !== 0 && setABC([k, b, c])} />
        <IntBox label="b =" value={b} lo={-50} hi={50} set={(k) => setABC([a, k, c])} />
        <IntBox label="c =" value={c} lo={-99} hi={99} set={(k) => setABC([a, b, k])} />
      </div>
      <div className="chips" role="group" aria-label={tc(L('Method', 'Metode'))}>
        {METHODS.map(([m, name]) => (
          <button key={m} className={`chip ${m === method ? 'on' : ''}`} aria-pressed={m === method} onClick={() => setMethod(m)}>
            {tc(name)}
          </button>
        ))}
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`D=b^2-4ac=${D}`} />
        </p>
        <p className="small">{tc(NATURE_TEXT[kind])}</p>
        {steps()}
        {kind === 'two-irrational' && (
          <p className="small">
            {tc(L('As decimals:', 'Dalam desimal:'))} <Tex src={`x_1\\approx${short(real[0], sep, 4)},\\quad x_2\\approx${short(real[1], sep, 4)}`} />
          </p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ completing the square as areas */

const AREA_PRESETS: [number, number][] = [
  [10, 39],
  [6, 16],
  [8, 20],
  [4, 5],
]

export function QuadSquare() {
  const { tc } = useI18n()
  const sep = useSep()
  const [[b, c], setBC] = useState<[number, number]>(AREA_PRESETS[0])
  const q = quad(1, b, -c)
  const r = roots(q)
  const { x, corner, bigArea } = areaSquare(b, c)
  const half = b / 2
  // the drawing: the big square of side x + b/2, scaled to 220 units
  const S = 220
  const k = S / (x + half)
  const X0 = 50
  const Y0 = 20
  const xs = x * k
  const hs = half * k
  const positive = areaRootTex(b, c)
  return (
    <Frame name="qdsquare">
      <div className="chips">
        {AREA_PRESETS.map(([pb, pc]) => (
          <button key={`${pb},${pc}`} className={`chip ${pb === b && pc === c ? 'on' : ''}`} aria-pressed={pb === b && pc === c} onClick={() => setBC([pb, pc])}>
            <Tex src={`x^2+${pb}x=${pc}`} />
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          b = <b>{b}</b>
          <input type="range" min={1} max={20} step={1} value={b} aria-label="b" onChange={(e) => setBC([Number(e.target.value), c])} />
        </label>
        <label className="lbl slider">
          c = <b>{c}</b>
          <input type="range" min={1} max={100} step={1} value={c} aria-label="c" onChange={(e) => setBC([b, Number(e.target.value)])} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${S + 70} ${S + 50}`}
        role="img"
        aria-label={tc(
          L(
            `A square of side x, two rectangles of x by ${short(half, '.')}, and a corner square of ${short(half, '.')} by ${short(half, '.')} make one big square of area ${short(bigArea, '.')}.`,
            `Persegi bersisi x, dua persegi panjang x kali ${short(half, ',')}, dan persegi pojok ${short(half, ',')} kali ${short(half, ',')} membentuk satu persegi besar seluas ${short(bigArea, ',')}.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 330, display: 'block', margin: '6px auto' }}
      >
        <rect x={X0} y={Y0} width={xs} height={xs} fill="var(--fig-a)" fillOpacity={0.3} stroke="var(--fig-a)" strokeWidth={2} />
        <rect x={X0 + xs} y={Y0} width={hs} height={xs} fill="var(--fig-c)" fillOpacity={0.3} stroke="var(--fig-c)" strokeWidth={2} />
        <rect x={X0} y={Y0 + xs} width={xs} height={hs} fill="var(--fig-c)" fillOpacity={0.3} stroke="var(--fig-c)" strokeWidth={2} />
        <rect x={X0 + xs} y={Y0 + xs} width={hs} height={hs} fill="var(--fig-result)" fillOpacity={0.35} stroke="var(--fig-result)" strokeWidth={2} strokeDasharray="5 4" />
        <text x={X0 + xs / 2} y={Y0 + xs / 2 + 5} fontSize={15} textAnchor="middle" fill="var(--text)" fontStyle="italic">
          x²
        </text>
        {hs > 22 && (
          <>
            <text x={X0 + xs + hs / 2} y={Y0 + xs / 2 + 5} fontSize={12} textAnchor="middle" fill="var(--text)">
              {short(half, sep)}x
            </text>
            <text x={X0 + xs / 2} y={Y0 + xs + hs / 2 + 5} fontSize={12} textAnchor="middle" fill="var(--text)">
              {short(half, sep)}x
            </text>
            <text x={X0 + xs + hs / 2} y={Y0 + xs + hs / 2 + 5} fontSize={12} textAnchor="middle" fill="var(--text)" fontWeight={700}>
              +{short(corner, sep)}
            </text>
          </>
        )}
        <text x={X0 + xs / 2} y={Y0 + S + 18} fontSize={13} textAnchor="middle" fill="var(--text)" fontStyle="italic">
          x
        </text>
        <text x={X0 + xs + hs / 2} y={Y0 + S + 18} fontSize={12} textAnchor="middle" fill="var(--text)">
          {short(half, sep)}
        </text>
        <text x={X0 - 8} y={Y0 + xs / 2 + 4} fontSize={13} textAnchor="end" fill="var(--text)" fontStyle="italic">
          x
        </text>
        <text x={X0 - 8} y={Y0 + xs + hs / 2 + 4} fontSize={12} textAnchor="end" fill="var(--text)">
          {short(half, sep)}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p className="small">
          {tc(L(`The square and the two strips are x² + ${b}x, which is ${c}. The corner that is missing is ${short(half, '.')}² = ${short(corner, '.')}.`, `Persegi dan dua lajur itu adalah x² + ${b}x, yaitu ${c}. Pojok yang kurang adalah ${short(half, ',')}² = ${short(corner, ',')}.`))}
        </p>
        <Lines lines={areaSteps(b, c)} />
        <p>
          <Tex src={`x=${positive}${r.kind === 'irrational' ? `\\approx${short(x, sep, 4)}` : ''}`} />
        </p>
        <p className="small">
          {tc(
            L(
              `A length cannot be negative, so the picture shows only the positive root. The equation also has the negative root ${r.kind === 'rational' ? fracPlain(r.r1).replace('-', '−') : `≈ −${short(x + b, '.', 4)}`}.`,
              `Panjang tidak mungkin negatif, sehingga gambar hanya menunjukkan akar positif. Persamaannya juga memiliki akar negatif ${r.kind === 'rational' ? fracPlain(r.r1).replace('-', '−') : `≈ −${short(x + b, ',', 4)}`}.`,
            ),
          )}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the parabola */

const W = 340
const plotFrame = (x0: number, x1: number, y0: number, y1: number, pad = 22) => ({
  X: (x: number) => pad + ((x - x0) / (x1 - x0)) * (W - 2 * pad),
  Y: (y: number) => pad + ((y1 - y) / (y1 - y0)) * (W - 2 * pad),
})

function Axes({ f, x0, x1, y0, y1, xs, ys, xl = 'x', yl = 'y' }: { f: ReturnType<typeof plotFrame>; x0: number; x1: number; y0: number; y1: number; xs: number; ys: number; xl?: string; yl?: string }) {
  const tick = (lo: number, hi: number, s: number) => {
    const out: number[] = []
    for (let v = Math.ceil(lo / s) * s; v <= hi + 1e-9; v += s) if (Math.abs(v) > 1e-9) out.push(Number(v.toPrecision(10)))
    return out
  }
  const ax = Math.min(Math.max(0, y0), y1)
  const ay = Math.min(Math.max(0, x0), x1)
  return (
    <>
      {tick(x0, x1, xs).map((v) => (
        <g key={`x${v}`}>
          <line x1={f.X(v)} y1={f.Y(y0)} x2={f.X(v)} y2={f.Y(y1)} stroke="var(--border)" strokeWidth={0.7} />
          <text x={f.X(v)} y={f.Y(ax) + 12} fontSize={9} textAnchor="middle" fill="var(--muted)">
            {v}
          </text>
        </g>
      ))}
      {tick(y0, y1, ys).map((v) => (
        <g key={`y${v}`}>
          <line x1={f.X(x0)} y1={f.Y(v)} x2={f.X(x1)} y2={f.Y(v)} stroke="var(--border)" strokeWidth={0.7} />
          <text x={f.X(ay) - 4} y={f.Y(v) + 3} fontSize={9} textAnchor="end" fill="var(--muted)">
            {v}
          </text>
        </g>
      ))}
      <line x1={f.X(x0)} y1={f.Y(ax)} x2={f.X(x1)} y2={f.Y(ax)} stroke="var(--text)" strokeWidth={1.2} />
      <line x1={f.X(ay)} y1={f.Y(y0)} x2={f.X(ay)} y2={f.Y(y1)} stroke="var(--text)" strokeWidth={1.2} />
      <text x={f.X(x1) - 2} y={f.Y(ax) - 5} fontSize={11} fontStyle="italic" textAnchor="end" fill="var(--text)">
        {xl}
      </text>
      <text x={f.X(ay) + 6} y={f.Y(y1) + 10} fontSize={11} fontStyle="italic" fill="var(--text)">
        {yl}
      </text>
    </>
  )
}

/** a curve y = g(x) sampled on [x0, x1], cut where it leaves the window (with a margin) */
function curvePath(g: (x: number) => number, f: ReturnType<typeof plotFrame>, x0: number, x1: number, y0: number, y1: number): string {
  const n = 240
  let d = ''
  let pen = false
  const span = y1 - y0
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n
    const y = g(x)
    if (y < y0 - span || y > y1 + span) {
      pen = false
      continue
    }
    d += `${pen ? 'L' : 'M'}${f.X(x).toFixed(1)},${f.Y(y).toFixed(1)}`
    pen = true
  }
  return d
}

const GRAPH_PRESETS: [number, number, number][] = [
  [1, -2, -3],
  [1, -4, 4],
  [1, 2, 3],
  [-1, 2, 3],
  [2, -4, -1],
  [-1, 0, -2],
]

export function QuadGraph() {
  const { tc } = useI18n()
  // the curve is cut at the edge of the grid; the id has no colons, so url(#...) can name it
  const clip = `qdclip${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const sep = useSep()
  const [[a, b, c], setABC] = useState<[number, number, number]>(GRAPH_PRESETS[0])
  const q = quad(a, b, c)
  const info = graphInfo(q)
  const D = discriminant(q)
  const xs = realRoots(q)
  const h = Number(info.vertex.h.n) / Number(info.vertex.h.d)
  const kv = Number(info.vertex.k.n) / Number(info.vertex.k.d)
  // the window: eight units each side of the axis, high enough for the vertex and the y-intercept
  const x0 = Math.floor(h) - 6
  const x1 = Math.floor(h) + 7
  const lo = Math.min(kv, 0, c) - 3
  const hi = Math.max(kv, 0, c) + 3
  const ya = a > 0 ? Math.floor(Math.min(kv, 0) - 2) : Math.floor(lo)
  const yb = a > 0 ? Math.ceil(hi) : Math.ceil(Math.max(kv, 0) + 2)
  const y0 = Math.min(ya, -2)
  const y1 = Math.max(yb, 2, y0 + 8)
  const f = plotFrame(x0, x1, y0, y1)
  const ys = y1 - y0 > 30 ? 10 : y1 - y0 > 14 ? 5 : 2
  const signText = info.definite === 'positive' ? L(' The whole parabola lies above the x-axis: the expression is positive for every x (positive definite).', ' Seluruh parabola di atas sumbu x: bentuknya positif untuk setiap x (definit positif).') : info.definite === 'negative' ? L(' The whole parabola lies below the x-axis: the expression is negative for every x (negative definite).', ' Seluruh parabola di bawah sumbu x: bentuknya negatif untuk setiap x (definit negatif).') : L('', '')
  return (
    <Frame name="qdgraph">
      <div className="chips">
        {GRAPH_PRESETS.map((p) => (
          <button key={p.join()} className={`chip ${p[0] === a && p[1] === b && p[2] === c ? 'on' : ''}`} aria-pressed={p[0] === a && p[1] === b && p[2] === c} onClick={() => setABC(p)}>
            <Tex src={`y=${polyTex(BigInt(p[0]), BigInt(p[1]), BigInt(p[2]))}`} />
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          a = <b>{a}</b>
          <input type="range" min={-3} max={3} step={1} value={a} aria-label="a" onChange={(e) => Number(e.target.value) !== 0 && setABC([Number(e.target.value), b, c])} />
        </label>
        <label className="lbl slider">
          b = <b>{b}</b>
          <input type="range" min={-8} max={8} step={1} value={b} aria-label="b" onChange={(e) => setABC([a, Number(e.target.value), c])} />
        </label>
        <label className="lbl slider">
          c = <b>{c}</b>
          <input type="range" min={-8} max={8} step={1} value={c} aria-label="c" onChange={(e) => setABC([a, b, Number(e.target.value)])} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={tc(
          L(
            `The parabola y = ${polyPlain(a, b, c)}, opening ${a > 0 ? 'upward' : 'downward'}, vertex at (${minus(fracPlain(info.vertex.h))}, ${minus(fracPlain(info.vertex.k))}), crossing the x-axis ${info.crossings} times.`,
            `Parabola y = ${polyPlain(a, b, c)}, terbuka ke ${a > 0 ? 'atas' : 'bawah'}, titik puncak (${minus(fracPlain(info.vertex.h))}, ${minus(fracPlain(info.vertex.k))}), memotong sumbu x ${info.crossings} kali.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '6px auto' }}
      >
        <Axes f={f} x0={x0} x1={x1} y0={y0} y1={y1} xs={2} ys={ys} />
        <line x1={f.X(h)} y1={f.Y(y0)} x2={f.X(h)} y2={f.Y(y1)} stroke="var(--fig-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
        <defs>
          <clipPath id={clip}>
            <rect x={f.X(x0)} y={f.Y(y1)} width={f.X(x1) - f.X(x0)} height={f.Y(y0) - f.Y(y1)} />
          </clipPath>
        </defs>
        <path d={curvePath((x) => valueAt(q, x), f, x0, x1, y0, y1)} clipPath={`url(#${clip})`} fill="none" stroke="var(--fig-a)" strokeWidth={3} strokeLinecap="round" />
        <circle cx={f.X(0)} cy={f.Y(c)} r={4} fill="var(--fig-c)" stroke="var(--surface)" strokeWidth={1.2} />
        <circle cx={f.X(h)} cy={f.Y(kv)} r={5} fill="var(--fig-a)" stroke="var(--surface)" strokeWidth={1.5} />
        {xs.map((x) => (
          <circle key={x} cx={f.X(x)} cy={f.Y(0)} r={5.5} fill="var(--fig-result)" stroke="var(--surface)" strokeWidth={1.5} />
        ))}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`D=${D}`} />
          {': '}
          {tc(info.crossings === 2 ? L('two crossings with the x-axis', 'dua titik potong dengan sumbu x') : info.crossings === 1 ? L('one touching point', 'satu titik singgung') : L('no crossing', 'tidak memotong'))}
        </p>
        <p className="small">
          {tc(L('Vertex', 'Titik puncak'))} <Tex src={brackets(`${fracTex(info.vertex.h)},\\ ${fracTex(info.vertex.k)}`)} />, {tc(L('axis', 'sumbu simetri'))} <Tex src={`x=${fracTex(info.vertex.h)}`} />,{' '}
          {tc(L('y-intercept', 'titik potong sumbu y'))} <Tex src={`(0,\\ ${c})`} />.
        </p>
        <p className="small">
          <Tex src={`y=${vertexFormTex(q)}`} />
        </p>
        {xs.length > 0 && (
          <p className="small">
            {tc(L('Roots, where y = 0:', 'Akar, tempat y = 0:'))} <Tex src={xs.map((x, i) => `x_${xs.length === 1 ? '' : i + 1}${Number.isInteger(x) ? '=' : '\\approx'}${short(x, sep, 3)}`).join(',\\quad ')} />
          </p>
        )}
        <p className="small">
          {tc(a > 0 ? L('a > 0: the parabola opens upward and the vertex is its lowest point.', 'a > 0: parabola terbuka ke atas dan titik puncaknya titik terendah.') : L('a < 0: the parabola opens downward and the vertex is its highest point.', 'a < 0: parabola terbuka ke bawah dan titik puncaknya titik tertinggi.'))}
          {tc(signText)}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ roots and coefficients */

const TRANSFORMS: { tr: Transform; name: Loc; roots: string }[] = [
  { tr: { t: 'shift', k: 2 }, name: L('each root plus 2', 'tiap akar ditambah 2'), roots: '\\alpha+2,\\ \\beta+2' },
  { tr: { t: 'scale', k: 3 }, name: L('each root times 3', 'tiap akar dikali 3'), roots: '3\\alpha,\\ 3\\beta' },
  { tr: { t: 'neg' }, name: L('the opposites', 'lawan akar'), roots: '-\\alpha,\\ -\\beta' },
  { tr: { t: 'recip' }, name: L('the reciprocals', 'kebalikan akar'), roots: '\\frac{1}{\\alpha},\\ \\frac{1}{\\beta}' },
  { tr: { t: 'square' }, name: L('the squares', 'kuadrat akar'), roots: '\\alpha^2,\\ \\beta^2' },
]

export function QuadVieta() {
  const { tc } = useI18n()
  const [r1, setR1] = useState(2)
  const [r2, setR2] = useState(5)
  const [ti, setTi] = useState(0)
  const q = fromRoots(frac(BigInt(r1)), frac(BigInt(r2)))
  const S = sumOfRoots(q)
  const P = productOfRoots(q)
  const sym = symmetric(q)
  const t = TRANSFORMS[ti]
  const nq = transformed(q, t.tr)
  return (
    <Frame name="qdvieta">
      <div className="amctl">
        <label className="lbl slider">
          α = <b>{r1}</b>
          <input type="range" min={-6} max={6} step={1} value={r1} aria-label="alpha" onChange={(e) => setR1(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          β = <b>{r2}</b>
          <input type="range" min={-6} max={6} step={1} value={r2} aria-label="beta" onChange={(e) => setR2(Number(e.target.value))} />
        </label>
      </div>
      <div className="wgtout" aria-live="polite">
        <p className="small">{tc(L('The equation with these roots:', 'Persamaan dengan akar-akar ini:'))}</p>
        <Lines lines={[`(x-\\alpha)(x-\\beta)=0`, equationTex(q)]} />
        <Lines lines={[`\\alpha+\\beta=-\\frac{b}{a}=${fracTex(S)}`, `\\alpha\\beta=\\frac{c}{a}=${fracTex(P)}`, `\\alpha^2+\\beta^2=(\\alpha+\\beta)^2-2\\alpha\\beta=${fracTex(sym.squares)}`]} />
      </div>
      <p className="small" style={{ marginTop: 10 }}>
        {tc(L('A new equation whose roots are', 'Persamaan baru yang akar-akarnya'))}
      </p>
      <div className="chips">
        {TRANSFORMS.map((x, i) => (
          <button key={i} className={`chip ${i === ti ? 'on' : ''}`} aria-pressed={i === ti} onClick={() => setTi(i)}>
            {tc(x.name)}
          </button>
        ))}
      </div>
      <div className="wgtout" aria-live="polite">
        {nq ? (
          <>
            <p>
              <Tex src={t.roots} />
            </p>
            <Lines lines={[equationTex(nq)]} />
            <p className="small">
              {tc(L('Built from the sum and product alone, without solving for α and β first.', 'Dibentuk dari jumlah dan hasil kali saja, tanpa mencari α dan β lebih dulu.'))}
            </p>
          </>
        ) : (
          <p className="small">{tc(L('A root is 0, and 0 has no reciprocal: choose other roots.', 'Ada akar yang 0, dan 0 tidak punya kebalikan: pilih akar lain.'))}</p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ a ball thrown upward */

export function QuadThrow() {
  const { tc } = useI18n()
  const sep = useSep()
  const [v, setV] = useState(15)
  const [h0, setH0] = useState(2)
  const [H, setH] = useState(10)
  const info = throwInfo(h0, v, H)
  const T = Math.max(info.land, 0.5)
  const t1 = Math.ceil(T)
  const ymax = Math.max(Math.ceil((Math.max(info.top, H) + 2) / 5) * 5, 10)
  const f = plotFrame(0, t1, 0, ymax)
  const g = (t: number) => h0 + v * t - 4.9 * t * t
  const c = h0 - H
  const g49 = dec('4.9', sep)
  const eq = `-${g49}t^2+${v}t${c === 0 ? '' : c > 0 ? `+${dec(String(c), sep)}` : `-${dec(String(-c), sep)}`}=0`
  return (
    <Frame name="qdthrow">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('speed', 'kecepatan'))} v = <b>{v}</b> m/s
          <input type="range" min={5} max={25} step={1} value={v} aria-label="v" onChange={(e) => setV(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('start height', 'tinggi awal'))} h₀ = <b>{h0}</b> m
          <input type="range" min={0} max={20} step={1} value={h0} aria-label="h0" onChange={(e) => setH0(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('target height', 'tinggi sasaran'))} H = <b>{dec(String(H), sep)}</b> m
          <input type="range" min={0} max={40} step={0.5} value={H} aria-label="H" onChange={(e) => setH(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={tc(L(`Height of the ball against time; the top is ${short(info.top, '.')} m after ${short(info.topTime, '.')} s, and it lands after ${short(info.land, '.')} s.`, `Tinggi bola terhadap waktu; puncaknya ${short(info.top, ',')} m setelah ${short(info.topTime, ',')} s, dan bola mendarat setelah ${short(info.land, ',')} s.`))}
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '6px auto' }}
      >
        <Axes f={f} x0={0} x1={t1} y0={0} y1={ymax} xs={1} ys={ymax > 30 ? 10 : 5} xl="t" yl="h" />
        <line x1={f.X(0)} y1={f.Y(H)} x2={f.X(t1)} y2={f.Y(H)} stroke="var(--fig-c)" strokeWidth={1.6} strokeDasharray="6 4" />
        <path d={curvePath((t) => (t <= info.land + 1e-9 ? g(t) : NaN), f, 0, Math.min(info.land, t1), 0, ymax)} fill="none" stroke="var(--fig-a)" strokeWidth={3} strokeLinecap="round" />
        <circle cx={f.X(info.topTime)} cy={f.Y(info.top)} r={4.5} fill="var(--fig-a)" stroke="var(--surface)" strokeWidth={1.2} />
        {info.times.map((t) => (
          <circle key={t} cx={f.X(t)} cy={f.Y(H)} r={5.5} fill="var(--fig-result)" stroke="var(--surface)" strokeWidth={1.5} />
        ))}
      </svg>
      <div className="wgtout" aria-live="polite">
        <Lines lines={[`h(t)=${h0 === 0 ? '' : `${h0}+`}${v}t-${g49}t^2`, `${h0 === 0 ? '' : `${h0}+`}${v}t-${g49}t^2=${dec(String(H), sep)}`, eq]} />
        {info.times.length === 2 && (
          <p className="okline">
            {tc(L(`Two answers: the ball is at ${dec(String(H), '.')} m on the way up, at t ≈ ${short(info.times[0], '.')} s, and on the way down, at t ≈ ${short(info.times[1], '.')} s.`, `Dua jawaban: bola berada di ${dec(String(H), ',')} m saat naik, pada t ≈ ${short(info.times[0], ',')} s, dan saat turun, pada t ≈ ${short(info.times[1], ',')} s.`))}
          </p>
        )}
        {info.times.length === 1 && (
          <p className="okline">
            {Math.abs(H - info.top) < 1e-9
              ? tc(L(`One answer (D = 0): ${dec(String(H), '.')} m is exactly the top, reached at t ≈ ${short(info.times[0], '.')} s.`, `Satu jawaban (D = 0): ${dec(String(H), ',')} m tepat puncaknya, dicapai pada t ≈ ${short(info.times[0], ',')} s.`))
              : tc(L(`One answer with t ≥ 0: t ≈ ${short(info.times[0], '.')} s. The other root is negative, a time before the throw.`, `Satu jawaban dengan t ≥ 0: t ≈ ${short(info.times[0], ',')} s. Akar lainnya negatif, waktu sebelum lemparan.`))}
          </p>
        )}
        {info.times.length === 0 && <p>{tc(L(`No answer: D < 0, because the ball never gets that high. The top is ${short(info.top, '.')} m.`, `Tidak ada jawaban: D < 0, karena bola tidak pernah setinggi itu. Puncaknya ${short(info.top, ',')} m.`))}</p>}
        <p className="small">
          {tc(L(`Top: ${short(info.top, '.')} m at t = ${short(info.topTime, '.')} s, the vertex of the parabola. It lands at t ≈ ${short(info.land, '.')} s.`, `Puncak: ${short(info.top, ',')} m pada t = ${short(info.topTime, ',')} s, titik puncak parabola. Bola mendarat pada t ≈ ${short(info.land, ',')} s.`))}
        </p>
      </div>
    </Frame>
  )
}
