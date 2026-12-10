import { useState } from 'react'
import { useI18n } from '../../i18n'
import { CITIES, EARTH_RADIUS, cap, cavalieri, greatCircle, sphere, tankDepth, tankFraction, type PiMode } from '../../lib/sphere'
import { Frame, L, useSep, Tex } from './widgetKit'
import { Range } from '../RangeInput'

/** A number with `digits` decimals and the reader's decimal mark, without trailing zeros. */
function short(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  return Number((Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)).toString().replace('.', sep)
}
/** The same inside TeX: an Indonesian decimal comma is written {,}. */
const texNum = (x: number, sep: string, digits = 2): string => short(x, sep, digits).replace(',', '{,}')
/** A whole number with thousands separators in the reader's style (1,234 or 1.234). */
const whole = (x: number, sep: string): string => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep === ',' ? '.' : ',')

const PI_TEX: Record<PiMode, string> = { pi: '\\pi ', '22/7': '\\frac{22}{7}', '3.14': '3{.}14' }

/* ------------------------------------------------------------------------ build a sphere */

export function SphereBuild() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(21)
  const [mode, setMode] = useState<PiMode>('pi')
  const s = sphere(r, mode)
  const p = PI_TEX[mode].replace('{.}', sep === ',' ? '{,}' : '.')
  // "4π" reads well, but a number after the 4 needs a dot: 4 · 3.14, not 43.14
  const pMul = mode === 'pi' ? '\\pi ' : `${p}\\cdot `
  const four = mode === 'pi' ? '4' : '4\\cdot'
  const W = 240
  const R = 90
  const cx = W / 2
  const cy = 105
  return (
    <Frame name="sbbuild">
      <div className="chips">
        {(['pi', '22/7', '3.14'] as PiMode[]).map((m) => (
          <button key={m} className={`chip ${m === mode ? 'on' : ''}`} onClick={() => setMode(m)} aria-pressed={m === mode}>
            <Tex src={`\\pi=${m === 'pi' ? '3{.}14159\\ldots' : PI_TEX[m]}`.replace(/\{\.\}/g, sep === ',' ? '{,}' : '.')} />
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('radius', 'jari-jari'))} r = <b>{short(r, sep)}</b>
          <Range min={0.5} max={30} step={0.5} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} 210`} role="img" aria-label={tc(L('A sphere with its center, radius and a great circle', 'Bola dengan titik pusat, jari-jari, dan sebuah lingkaran besar'))} style={{ width: '100%', maxWidth: 240, display: 'block', margin: '6px auto' }}>
        <circle cx={cx} cy={cy} r={R} fill="var(--brand)" fillOpacity={0.12} stroke="var(--text)" strokeWidth={2} />
        <path d={`M${cx - R},${cy} A${R},${R * 0.28} 0 0 1 ${cx + R},${cy}`} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="4 4" />
        <path d={`M${cx - R},${cy} A${R},${R * 0.28} 0 0 0 ${cx + R},${cy}`} fill="none" stroke="var(--fig-a)" strokeWidth={2} />
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke="var(--fig-result)" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={3} fill="var(--text)" />
        <text x={cx + R / 2} y={cy - 6} fontSize={13} fontWeight={700} fill="var(--fig-result)" textAnchor="middle">
          r
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`V=\\frac43${mode === 'pi' ? '' : '\\cdot'}${pMul}r^3=${texNum(s.volume, sep)}`} />
        </p>
        <p>
          <Tex src={`S=${four}${pMul}r^2=${texNum(s.surface, sep)}`} />
        </p>
        <p className="small">
          {tc(L('Diameter', 'Diameter'))} {short(s.diameter, sep)}, {tc(L('great circle', 'lingkaran besar'))} {short(s.greatCircle, sep)} ({tc(L('a quarter of the surface', 'seperempat luas permukaan'))}). {tc(L('Hemisphere: volume', 'Setengah bola: volume'))} {short(s.hemisphereVolume, sep)}, {tc(L('solid', 'pejal'))} {short(s.hemisphereSurface, sep)}, {tc(L('bowl', 'mangkuk'))} {short(s.bowl, sep)}. {tc(L('In centimeters, the ball holds', 'Dalam sentimeter, bola itu memuat'))} {short(s.volume / 1000, sep, 3)} {tc(L('liters.', 'liter.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ Cavalieri's slices */

export function SphereSlice() {
  const { tc } = useI18n()
  const sep = useSep()
  const [z, setZ] = useState(0.6)
  const r = 1
  const c = cavalieri(r, z)
  const k = 80
  const base = 112
  const yz = base - z * k
  // left: the half ball from the side (x 5..165); right: the cylinder (x 174..286) with the cone (apex at the bottom center) taken out
  const lx = 85
  const rx = 230
  return (
    <Frame name="sbslice">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('height of the slice', 'tinggi irisan'))} z = <b>{short(z, sep)}</b> r
          <Range min={0} max={1} step={0.01} value={z} aria-label="z" onChange={(e) => setZ(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox="0 0 300 122" role="img" aria-label={tc(L('A half ball and a cylinder with a cone taken out, cut at the same height', 'Setengah bola dan tabung yang dikurangi kerucut, dipotong pada ketinggian yang sama'))} style={{ width: '100%', maxWidth: 360, display: 'block', margin: '6px auto' }}>
        <path d={`M${lx - k},${base} A${k},${k} 0 0 1 ${lx + k},${base} Z`} fill="var(--fig-a)" fillOpacity={0.15} stroke="var(--fig-a)" strokeWidth={2} />
        <rect x={rx - k * 0.7} y={base - k} width={1.4 * k} height={k} fill="var(--fig-c)" fillOpacity={0.15} stroke="var(--fig-c)" strokeWidth={2} />
        <polygon points={`${rx},${base} ${rx - k * 0.7},${base - k} ${rx + k * 0.7},${base - k}`} fill="var(--surface)" stroke="var(--fig-b)" strokeWidth={2} />
        <line x1={lx - c.discRadius * k} y1={yz} x2={lx + c.discRadius * k} y2={yz} stroke="var(--fig-result)" strokeWidth={4} />
        <line x1={rx - 0.7 * k} y1={yz} x2={rx - 0.7 * z * k} y2={yz} stroke="var(--fig-result)" strokeWidth={4} />
        <line x1={rx + 0.7 * z * k} y1={yz} x2={rx + 0.7 * k} y2={yz} stroke="var(--fig-result)" strokeWidth={4} />
      </svg>
      <p className="small" style={{ textAlign: 'center' }}>{tc(L('The cylinder is drawn narrower to fit; its radius and height are both r.', 'Tabungnya digambar lebih sempit agar muat; jari-jari dan tingginya sama-sama r.'))}</p>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Half ball, a disc:', 'Setengah bola, cakram:'))} <Tex src={`\\pi\\left(r^2-z^2\\right)=${texNum(c.disc, sep, 4)}\\,r^2`} />
        </p>
        <p>
          {tc(L('Cylinder minus cone, a ring:', 'Tabung dikurangi kerucut, cincin:'))} <Tex src={`\\pi r^2-\\pi z^2=${texNum(c.ring, sep, 4)}\\,r^2`} />
        </p>
        <p className="okline">{tc(L('Equal at every height, so the half ball holds πr³ − ⅓πr³ = ⅔πr³.', 'Sama pada setiap ketinggian, sehingga setengah bola memuat πr³ − ⅓πr³ = ⅔πr³.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ a spherical tank */

export function SphereCap() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(1)
  const [frac, setFrac] = useState(0.25)
  const d = frac * 2 * r
  const filled = tankFraction(r, d)
  const c = cap(r, d)
  const W = 220
  const R = 90
  const cx = W / 2
  const cy = 100
  const yLine = cy + R - frac * 2 * R
  const half = Math.sqrt(Math.max(0, R * R - (yLine - cy) * (yLine - cy)))
  const large = yLine < cy ? 1 : 0
  const liquid = frac <= 0 ? '' : frac >= 1 ? `M${cx - R},${cy} A${R},${R} 0 1 0 ${cx + R},${cy} A${R},${R} 0 1 0 ${cx - R},${cy} Z` : `M${cx - half},${yLine} A${R},${R} 0 ${large} 0 ${cx + half},${yLine} Z`
  return (
    <Frame name="sbcap">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('depth', 'kedalaman'))} = <b>{short(frac * 100, sep, 1)}%</b> {tc(L('of the diameter', 'dari diameter'))}
          <Range min={0} max={1} step={0.005} at={(q) => q * 100} free suffix="%" value={frac} aria-label={tc(L('depth', 'kedalaman'))} onChange={(e) => setFrac(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          r = <b>{short(r, sep)}</b> m
          <Range min={0.25} max={3} step={0.05} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} 200`} role="img" aria-label={tc(L('A spherical tank from the side, filled to the chosen depth', 'Tangki bola dilihat dari samping, terisi sampai kedalaman yang dipilih'))} style={{ width: '100%', maxWidth: 240, display: 'block', margin: '6px auto' }}>
        {liquid && <path d={liquid} fill="var(--fig-a)" fillOpacity={0.45} />}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--text)" strokeWidth={2.2} />
        {frac > 0 && frac < 1 && <ellipse cx={cx} cy={yLine} rx={half} ry={half * 0.18} fill="var(--fig-a)" fillOpacity={0.35} stroke="var(--fig-a)" strokeWidth={1.5} />}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Filled:', 'Terisi:'))} <b>{short(filled * 100, sep, 1)}%</b> {tc(L('of the tank, which is', 'dari tangki, yaitu'))} {short(c.volume, sep, 3)} m³ = {whole(c.volume * 1000, sep)} {tc(L('liters', 'liter'))}.
        </p>
        <p>
          <Tex src={`V=\\frac13\\pi h^2(3r-h)`} />
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table className="rtable">
            <thead>
              <tr>
                <th>{tc(L('fraction of the volume', 'bagian volume'))}</th>
                <th>{tc(L('depth, % of the diameter', 'kedalaman, % diameter'))}</th>
              </tr>
            </thead>
            <tbody>
              {[0.1, 0.25, 0.5, 0.75, 0.9].map((q) => (
                <tr key={q}>
                  <td>{short(q * 100, sep, 0)}%</td>
                  <td>{short((tankDepth(1, q) / 2) * 100, sep, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small">{tc(L('A ball is narrow near the bottom, so the first quarter of the depth holds only about 16 percent.', 'Bola sempit di dekat dasar, sehingga seperempat kedalaman pertama hanya memuat sekitar 16 persen.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ distances on the Earth */

export function SphereGlobe() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [a, setA] = useState(5)
  const [b, setB] = useState(6)
  const A = CITIES[a]
  const B = CITIES[b]
  const g = greatCircle(A.lat, A.lon, B.lat, B.lon, EARTH_RADIUS)
  // a slice through the Earth's center and the two cities: the arc between them and the tunnel
  const W = 240
  const R = 95
  const cx = W / 2
  const cy = 110
  const t = (g.angle * Math.PI) / 180
  const p1: [number, number] = [cx + R * Math.sin(-t / 2), cy - R * Math.cos(t / 2)]
  const p2: [number, number] = [cx + R * Math.sin(t / 2), cy - R * Math.cos(t / 2)]
  const big = t > Math.PI ? 1 : 0
  const name = (i: number) => CITIES[i].name[lang === 'id' ? 'id' : 'en']
  return (
    <Frame name="sbglobe">
      <div className="amctl">
        <label className="lbl">
          {tc(L('from', 'dari'))}{' '}
          <select value={a} onChange={(e) => setA(Number(e.target.value))} aria-label={tc(L('first city', 'kota pertama'))}>
            {CITIES.map((_, i) => (
              <option key={i} value={i}>
                {name(i)}
              </option>
            ))}
          </select>
        </label>
        <label className="lbl">
          {tc(L('to', 'ke'))}{' '}
          <select value={b} onChange={(e) => setB(Number(e.target.value))} aria-label={tc(L('second city', 'kota kedua'))}>
            {CITIES.map((_, i) => (
              <option key={i} value={i}>
                {name(i)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <svg viewBox={`0 0 ${W} 215`} role="img" aria-label={tc(L('A slice of the Earth through its center and the two cities: the way along the surface and the straight tunnel', 'Irisan Bumi melalui titik pusat dan kedua kota: jalan sepanjang permukaan dan terowongan lurus'))} style={{ width: '100%', maxWidth: 240, display: 'block', margin: '6px auto' }}>
        <circle cx={cx} cy={cy} r={R} fill="var(--brand)" fillOpacity={0.1} stroke="var(--text)" strokeWidth={1.6} />
        <line x1={cx} y1={cy} x2={p1[0]} y2={p1[1]} stroke="var(--fig-muted)" strokeWidth={1.2} strokeDasharray="4 3" />
        <line x1={cx} y1={cy} x2={p2[0]} y2={p2[1]} stroke="var(--fig-muted)" strokeWidth={1.2} strokeDasharray="4 3" />
        {g.angle > 0.05 && <path d={`M${p1[0]},${p1[1]} A${R},${R} 0 ${big} 1 ${p2[0]},${p2[1]}`} fill="none" stroke="var(--fig-a)" strokeWidth={3.5} />}
        <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="var(--fig-c)" strokeWidth={2.4} />
        <circle cx={p1[0]} cy={p1[1]} r={4} fill="var(--text)" />
        <circle cx={p2[0]} cy={p2[1]} r={4} fill="var(--text)" />
        <circle cx={cx} cy={cy} r={2.5} fill="var(--text)" />
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Angle at the center', 'Sudut di titik pusat'))} <b>{short(g.angle, sep, 1)}°</b>.
        </p>
        <p>
          <span style={{ color: 'var(--fig-a)', fontWeight: 700 }}>{tc(L('Along the surface', 'Sepanjang permukaan'))}</span>: <b>{whole(g.arc, sep)} km</b>; <span style={{ color: 'var(--fig-c)', fontWeight: 700 }}>{tc(L('straight through', 'menembus lurus'))}</span>: {whole(g.chord, sep)} km.
        </p>
        <p>
          <Tex src={`d=2R\\arcsin\\sqrt a,\\quad R=${EARTH_RADIUS}`} />
        </p>
        <p className="small">{tc(L('The Earth taken as a ball; the true, slightly flattened Earth changes these by about half a percent.', 'Bumi dianggap bola; Bumi sebenarnya yang sedikit pepat mengubah angka ini sekitar setengah persen.'))}</p>
      </div>
    </Frame>
  )
}
