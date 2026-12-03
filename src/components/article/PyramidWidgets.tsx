import { useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import { regularBase } from '../../lib/prism'
import { frustum, pyramid, pyramidCounts, pyramidNet, regularPyramid, sliceSums, type P2, type P3 } from '../../lib/pyramid'
import { Frame, L, useSep, Tex } from './widgetKit'

/** A number with `digits` decimals and the reader's decimal mark, without trailing zeros. */
function short(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  return Number((Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)).toString().replace('.', sep)
}
/** The same inside TeX: an Indonesian decimal comma is written {,}. */
const texNum = (x: number, sep: string, digits = 2): string => short(x, sep, digits).replace(',', '{,}')

/** The regular n-gon of side s with one side facing the viewer (at the front, y < 0), corners counter-clockwise seen from above. */
function frontPolygon(n: number, s: number): P2[] {
  const R = regularBase(n, s).circumradius
  return Array.from({ length: n }, (_, k): P2 => {
    const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * k) / n
    return [R * Math.cos(t), R * Math.sin(t)]
  })
}

const NAMES: Record<number, Loc> = {
  3: L('triangular pyramid', 'limas segitiga'),
  4: L('square pyramid', 'limas persegi'),
  5: L('pentagonal pyramid', 'limas segilima'),
  6: L('hexagonal pyramid', 'limas segienam'),
  8: L('octagonal pyramid', 'limas segidelapan'),
}
const SIDES = [3, 4, 5, 6, 8]

/* ------------------------------------------------------------------------ the picture */

/** A pyramid seen from the front, a little from the right and above: x to the right, z up, y going back to the right and up the screen. A lateral face shows when it
 *  turns towards the viewer. */
function PyramidPicture({ base, apex, label }: { base: P2[]; apex: P3; label: string }) {
  const n = base.length
  // an oblique (cabinet) view: depth goes back to the right and up, so the base shows as a parallelogram
  const U = (x: number, y: number, z: number): [number, number] => [x + 0.45 * y, z + 0.32 * y]
  const bottom = base.map(([x, y]) => U(x, y, 0))
  const top = U(apex[0], apex[1], apex[2])
  const foot = U(apex[0], apex[1], 0)
  const all = [...bottom, top]
  const x0 = Math.min(...all.map((p) => p[0]))
  const x1 = Math.max(...all.map((p) => p[0]))
  const y0 = Math.min(...all.map((p) => p[1]))
  const y1 = Math.max(...all.map((p) => p[1]))
  const size = 240
  const pad = 18
  const k = (size - 2 * pad) / Math.max(x1 - x0, y1 - y0, 1e-9)
  const ox = pad + (size - 2 * pad - (x1 - x0) * k) / 2
  const oy = size - pad - (size - 2 * pad - (y1 - y0) * k) / 2
  const S = (p: [number, number]): [number, number] => [ox + (p[0] - x0) * k, oy - (p[1] - y0) * k]
  // a face is seen when its projected triangle runs counter-clockwise
  const visible = bottom.map((a, i) => {
    const b = bottom[(i + 1) % n]
    return (b[0] - a[0]) * (top[1] - a[1]) - (b[1] - a[1]) * (top[0] - a[0]) > 1e-9
  })
  const pts = (arr: [number, number][]) => arr.map((p) => S(p).map((v) => v.toFixed(1)).join(',')).join(' ')
  const lines: { a: [number, number]; b: [number, number]; hidden: boolean }[] = []
  for (let i = 0; i < n; i++) {
    const prev = (i + n - 1) % n
    lines.push({ a: bottom[i], b: bottom[(i + 1) % n], hidden: !visible[i] })
    lines.push({ a: bottom[i], b: top, hidden: !(visible[i] || visible[prev]) })
  }
  const [hx1, hy1] = S(top)
  const [hx2, hy2] = S(foot)
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 280, display: 'block', margin: '6px auto' }}>
      {visible.map((v, i) => (v ? <polygon key={`f${i}`} points={pts([bottom[i], bottom[(i + 1) % n], top])} fill="var(--brand)" fillOpacity={0.12} /> : null))}
      <line x1={hx1} y1={hy1} x2={hx2} y2={hy2} stroke="var(--fig-result)" strokeWidth={1.6} strokeDasharray="5 4" />
      {lines.map((l, i) => {
        const [x1p, y1p] = S(l.a)
        const [x2p, y2p] = S(l.b)
        return <line key={i} x1={x1p} y1={y1p} x2={x2p} y2={y2p} stroke="var(--text)" strokeWidth={l.hidden ? 1 : 2} strokeDasharray={l.hidden ? '4 4' : undefined} strokeLinecap="round" />
      })}
      <circle cx={hx1} cy={hy1} r={3.5} fill="var(--text)" />
      <text x={(hx1 + hx2) / 2 + 6} y={(hy1 + hy2) / 2} fontSize={13} fontWeight={700} fill="var(--fig-result)">
        h
      </text>
    </svg>
  )
}

/* ------------------------------------------------------------------------ build a pyramid */

export function PyramidBuild() {
  const { tc } = useI18n()
  const sep = useSep()
  const [n, setN] = useState(4)
  const [s, setS] = useState(10)
  const [h, setH] = useState(12)
  const [lean, setLean] = useState(0)
  const base = frontPolygon(n, s)
  const apex: P3 = [lean, 0, h]
  const p = pyramid(base, apex)
  const r = regularPyramid(n, s, h)
  const c = pyramidCounts(n)
  const right = lean === 0
  return (
    <Frame name="pybuild">
      <div className="chips">
        {SIDES.map((k) => (
          <button key={k} className={`chip ${k === n ? 'on' : ''}`} onClick={() => setN(k)} aria-pressed={k === n}>
            {tc(NAMES[k])}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('side of the base', 'sisi alas'))} s = <b>{short(s, sep)}</b>
          <input type="range" min={1} max={12} step={0.5} value={s} aria-label="s" onChange={(e) => setS(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('height', 'tinggi'))} h = <b>{short(h, sep)}</b>
          <input type="range" min={1} max={20} step={0.5} value={h} aria-label="h" onChange={(e) => setH(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('apex moved sideways', 'puncak digeser ke samping'))} = <b>{short(lean, sep)}</b>
          <input type="range" min={0} max={12} step={0.5} value={lean} aria-label={tc(L('apex moved sideways', 'puncak digeser ke samping'))} onChange={(e) => setLean(Number(e.target.value))} />
        </label>
      </div>
      <PyramidPicture base={base} apex={apex} label={tc(L('The pyramid drawn from the front and above, with its height dashed', 'Limas digambar dari depan atas, dengan tingginya putus-putus'))} />
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`V=\\tfrac13\\cdot A\\cdot h=\\tfrac13\\cdot${texNum(p.baseArea, sep)}\\cdot${texNum(h, sep)}=${texNum(p.volume, sep)}`.replace(/\\tfrac/g, '\\frac')} />
        </p>
        <p>
          {tc(L('Lateral area', 'Luas selimut'))} {short(p.lateral, sep)}, {tc(L('surface area', 'luas permukaan'))} <b>{short(p.surface, sep)}</b>.
        </p>
        {right ? (
          <p>
            {tc(L('Slant height', 'Tinggi sisi tegak'))} <Tex src={`\\sqrt{h^2+a^2}=${texNum(r.slant, sep)}`} /> ({tc(L('a is the apothem of the base', 'a adalah apotema alas'))}), {tc(L('lateral edge', 'rusuk tegak'))} {short(r.edge, sep)}; {tc(L('a face meets the base at', 'sisi tegak membentuk sudut'))} {short(r.faceAngle, sep, 1)}°, {tc(L('an edge at', 'rusuk tegak'))} {short(r.edgeAngle, sep, 1)}°.
          </p>
        ) : (
          <p className="okline">{tc(L('The apex has moved, the height has not: the volume stays the same, while the lateral area grows and the faces are no longer equal.', 'Puncak bergeser, tingginya tidak: volumenya tetap, sedangkan luas selimut bertambah dan sisi-sisi tegaknya tidak lagi sama.'))}</p>
        )}
        <p className="small">
          {tc(L(`${c.V} vertices, ${c.E} edges, ${c.F} faces: V − E + F = ${c.chi}.`, `${c.V} titik sudut, ${c.E} rusuk, ${c.F} sisi: V − E + F = ${c.chi}.`))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ a third, from slabs */

export function PyramidSlices() {
  const { tc } = useI18n()
  const sep = useSep()
  const [k, setK] = useState(6)
  const r = sliceSums(k)
  const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b))
  const frac = (num: number, den: number) => {
    const d = g(num, den)
    return `\\frac{${num / d}}{${den / d}}`
  }
  // the side view: apex at the top, the base 200 wide at the bottom
  const W = 300
  const Hh = 200
  const cx = W / 2
  const y0 = 10
  const half = (t: number) => (t * 180) / 2
  const rects = Array.from({ length: k }, (_, i) => {
    const top = y0 + ((i / k) * (Hh - 20))
    const hgt = (Hh - 20) / k
    return { top, hgt, outer: half((i + 1) / k), inner: half(i / k) }
  })
  return (
    <Frame name="pyslices">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('number of slabs', 'banyak lempeng'))} k = <b>{k}</b>
          <input type="range" min={1} max={40} step={1} value={k} aria-label="k" onChange={(e) => setK(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label={tc(L('A pyramid seen from the side, filled with k slabs from inside and covered with k slabs from outside', 'Limas dilihat dari samping, diisi k lempeng dari dalam dan ditutup k lempeng dari luar'))} style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}>
        {rects.map((q, i) => (
          <rect key={`o${i}`} x={cx - q.outer} y={q.top} width={2 * q.outer} height={q.hgt} fill="var(--gold)" fillOpacity={0.35} stroke="var(--border)" strokeWidth={0.6} />
        ))}
        {rects.map((q, i) => (q.inner > 0 ? <rect key={`i${i}`} x={cx - q.inner} y={q.top} width={2 * q.inner} height={q.hgt} fill="var(--brand)" fillOpacity={0.45} /> : null))}
        <polygon points={`${cx},${y0} ${cx + 90},${Hh - 10} ${cx - 90},${Hh - 10}`} fill="none" stroke="var(--text)" strokeWidth={2} />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('From inside (darker):', 'Dari dalam (lebih gelap):'))} <Tex src={`${frac(r.lowerN, r.d)}\\cdot A h\\approx${texNum(r.lower, sep, 4)}\\,A h`} />
        </p>
        <p>
          {tc(L('From outside (lighter):', 'Dari luar (lebih terang):'))} <Tex src={`${frac(r.upperN, r.d)}\\cdot A h\\approx${texNum(r.upper, sep, 4)}\\,A h`} />
        </p>
        <p className="okline">
          {tc(L('The true volume lies between them, and both close in on', 'Volume sebenarnya berada di antara keduanya, dan keduanya mendekati'))} <Tex src={`\\frac13 A h\\approx${texNum(1 / 3, sep, 4)}\\,A h`} />.
        </p>
        <p className="small">{tc(L('Each slab is a thin prism whose cross-section is the pyramid’s at that height: (distance from the apex / h)² times A. The sums of squares 1² + 2² + … + k² make the fractions.', 'Setiap lempeng adalah prisma tipis yang penampangnya adalah penampang limas pada ketinggian itu: (jarak dari puncak / h)² dikali A. Jumlah kuadrat 1² + 2² + … + k² membentuk pecahannya.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the frustum */

export function PyramidFrustum() {
  const { tc } = useI18n()
  const sep = useSep()
  const [n, setN] = useState(4)
  const [s1, setS1] = useState(6)
  const [s2, setS2] = useState(3)
  const [h, setH] = useState(4)
  const top = Math.min(s2, s1 - 0.5)
  const f = frustum(n, s1, top, h)
  const moscow = () => {
    setN(4)
    setS1(4)
    setS2(2)
    setH(6)
  }
  // the side view of a square frustum: the bottom, the top, and the dashed tip that was cut off
  const W = 300
  const Hh = 190
  const scale = Math.min((W - 40) / s1, (Hh - 20) / f.H)
  const cx = W / 2
  const yb = Hh - 10
  const yt = yb - h * scale
  const ya = yb - f.H * scale
  return (
    <Frame name="pyfrustum">
      <div className="chips">
        {[3, 4, 6].map((k) => (
          <button key={k} className={`chip ${k === n ? 'on' : ''}`} onClick={() => setN(k)} aria-pressed={k === n}>
            {tc(NAMES[k])}
          </button>
        ))}
        <button className="chip ghost" onClick={moscow}>
          {tc(L('Moscow papyrus: 4, 2, 6', 'Papirus Moskwa: 4, 2, 6'))}
        </button>
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('bottom side', 'sisi bawah'))} = <b>{short(s1, sep)}</b>
          <input type="range" min={1} max={12} step={0.5} value={s1} aria-label={tc(L('bottom side', 'sisi bawah'))} onChange={(e) => setS1(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('top side', 'sisi atas'))} = <b>{short(top, sep)}</b>
          <input type="range" min={0.5} max={11.5} step={0.5} value={s2} aria-label={tc(L('top side', 'sisi atas'))} onChange={(e) => setS2(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('height', 'tinggi'))} h = <b>{short(h, sep)}</b>
          <input type="range" min={0.5} max={12} step={0.5} value={h} aria-label="h" onChange={(e) => setH(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label={tc(L('The frustum seen from the side, with the cut-off tip dashed', 'Limas terpancung dilihat dari samping, dengan ujung yang terpotong putus-putus'))} style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}>
        <polygon points={`${cx - (s1 * scale) / 2},${yb} ${cx + (s1 * scale) / 2},${yb} ${cx + (top * scale) / 2},${yt} ${cx - (top * scale) / 2},${yt}`} fill="var(--brand)" fillOpacity={0.15} stroke="var(--text)" strokeWidth={2} />
        <polyline points={`${cx - (top * scale) / 2},${yt} ${cx},${ya} ${cx + (top * scale) / 2},${yt}`} fill="none" stroke="var(--text)" strokeWidth={1.2} strokeDasharray="5 4" />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`V=\\frac h3\\left(A_1+\\sqrt{A_1A_2}+A_2\\right)=${texNum(f.volume, sep)}`} />
        </p>
        <p>
          {tc(L('The same as the whole pyramid (height', 'Sama dengan limas utuh (tinggi'))} {short(f.H, sep)}) {tc(L('minus the tip:', 'dikurangi ujungnya:'))} {short(f.whole, sep)} − {short(f.cut, sep)} = <b>{short(f.whole - f.cut, sep)}</b>.
        </p>
        <p>
          A₁ = {short(f.A1, sep)}, A₂ = {short(f.A2, sep)}; {tc(L('lateral area', 'luas selimut'))} {short(f.lateral, sep)}, {tc(L('surface area', 'luas permukaan'))} {short(f.surface, sep)}.
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the net */

export function PyramidNetView() {
  const { tc } = useI18n()
  const sep = useSep()
  const [n, setN] = useState(4)
  const [s, setS] = useState(4)
  const [h, setH] = useState(4)
  const net = pyramidNet(n, s, h)
  const all = [...net.base, ...net.tips]
  const ext = Math.max(...all.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))))
  const size = 260
  const k = (size / 2 - 10) / ext
  const P = ([x, y]: P2): string => `${(size / 2 + x * k).toFixed(1)},${(size / 2 - y * k).toFixed(1)}`
  return (
    <Frame name="pynet">
      <div className="chips">
        {SIDES.map((m) => (
          <button key={m} className={`chip ${m === n ? 'on' : ''}`} onClick={() => setN(m)} aria-pressed={m === n}>
            {tc(NAMES[m])}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          s = <b>{short(s, sep)}</b>
          <input type="range" min={1} max={8} step={0.5} value={s} aria-label="s" onChange={(e) => setS(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          h = <b>{short(h, sep)}</b>
          <input type="range" min={0.1} max={10} step={0.1} value={h} aria-label="h" onChange={(e) => setH(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={tc(L('The net: the base in the middle and a triangle folded out over each side', 'Jaring-jaring: alas di tengah dan satu segitiga terlipat keluar di setiap sisi'))} style={{ width: '100%', maxWidth: 300, display: 'block', margin: '6px auto' }}>
        {net.base.map((a, i) => (
          <polygon key={i} points={`${P(a)} ${P(net.base[(i + 1) % n])} ${P(net.tips[i])}`} fill="var(--brand)" fillOpacity={0.15} stroke="var(--text)" strokeWidth={1.6} strokeLinejoin="round" />
        ))}
        <polygon points={net.base.map(P).join(' ')} fill="var(--gold)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={1.6} strokeDasharray="5 3" />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Angle of each triangle at the apex:', 'Sudut setiap segitiga di puncak:'))} {short(net.apexAngle, sep, 1)}°; {tc(L('all of them together:', 'semuanya bersama:'))} <b>{short(net.apexSum, sep, 1)}°</b>.
        </p>
        <p className="okline">
          {tc(L('Less than 360°, so the triangles can close up into a point above the base. The lower the pyramid, the nearer the sum is to 360°: a flat pyramid would make a full turn.', 'Kurang dari 360°, sehingga segitiga-segitiga dapat menutup menjadi satu titik di atas alas. Makin rendah limas, makin dekat jumlahnya ke 360°: limas yang pipih akan membentuk satu putaran penuh.'))}
        </p>
        <p className="small">
          {tc(L('The area of the net is the surface area:', 'Luas jaring-jaring adalah luas permukaan:'))} {short(net.area, sep)}. {tc(L('Dashed: the edges that fold.', 'Garis putus-putus: rusuk yang dilipat.'))}
        </p>
      </div>
    </Frame>
  )
}
