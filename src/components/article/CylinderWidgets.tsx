import { useState } from 'react'
import { useI18n } from '../../i18n'
import { archimedes, cylinder, segmentArea, tankDepth, tankVolume, type PiMode } from '../../lib/cylinder'
import { Frame, L, useSep, Tex } from './widgetKit'

/** A number with `digits` decimals and the reader's decimal mark, without trailing zeros. */
function short(x: number, sep: string, digits = 2): string {
  if (!Number.isFinite(x)) return '–'
  return Number((Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)).toString().replace('.', sep)
}
/** The same inside TeX: an Indonesian decimal comma is written {,}. */
const texNum = (x: number, sep: string, digits = 2): string => short(x, sep, digits).replace(',', '{,}')

const PI_TEX: Record<PiMode, string> = { pi: '\\pi ', '22/7': '\\frac{22}{7}', '3.14': '3{.}14' }

/* ------------------------------------------------------------------------ the picture */

/** A cylinder seen from the front and a little above: the bases are ellipses, the back half of the bottom one dashed. */
function CylinderPicture({ r, h, label }: { r: number; h: number; label: string }) {
  const W = 240
  const Hs = 240
  const tilt = 0.3
  const k = Math.min((W - 40) / (2 * r), (Hs - 40) / (h + 2 * r * tilt))
  const rx = r * k
  const ry = rx * tilt
  const cx = W / 2
  const yTop = (Hs - h * k) / 2
  const yBot = yTop + h * k
  return (
    <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 260, display: 'block', margin: '6px auto' }}>
      <path d={`M${cx - rx},${yTop} L${cx - rx},${yBot} A${rx},${ry} 0 0 0 ${cx + rx},${yBot} L${cx + rx},${yTop} Z`} fill="var(--brand)" fillOpacity={0.12} />
      <ellipse cx={cx} cy={yTop} rx={rx} ry={ry} fill="var(--gold)" fillOpacity={0.25} stroke="var(--text)" strokeWidth={2} />
      <path d={`M${cx - rx},${yBot} A${rx},${ry} 0 0 1 ${cx + rx},${yBot}`} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="4 4" />
      <path d={`M${cx - rx},${yBot} A${rx},${ry} 0 0 0 ${cx + rx},${yBot}`} fill="none" stroke="var(--text)" strokeWidth={2} />
      <line x1={cx - rx} y1={yTop} x2={cx - rx} y2={yBot} stroke="var(--text)" strokeWidth={2} />
      <line x1={cx + rx} y1={yTop} x2={cx + rx} y2={yBot} stroke="var(--text)" strokeWidth={2} />
      <line x1={cx} y1={yTop} x2={cx + rx} y2={yTop} stroke="var(--fig-result)" strokeWidth={2} />
      <line x1={cx} y1={yTop} x2={cx} y2={yBot} stroke="var(--fig-result)" strokeWidth={1.4} strokeDasharray="5 4" />
      <text x={cx + rx / 2} y={yTop - 6} fontSize={13} fontWeight={700} fill="var(--fig-result)" textAnchor="middle">
        r
      </text>
      <text x={cx + 6} y={(yTop + yBot) / 2} fontSize={13} fontWeight={700} fill="var(--fig-result)">
        h
      </text>
    </svg>
  )
}

/* ------------------------------------------------------------------------ build a cylinder */

export function CylinderBuild() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(7)
  const [h, setH] = useState(10)
  const [mode, setMode] = useState<PiMode>('pi')
  const c = cylinder(r, h, mode)
  const p = PI_TEX[mode].replace('{.}', sep === ',' ? '{,}' : '.')
  // "2π" reads well, but a number after the 2 needs a dot: 2 · 3.14, not 23.14
  const twoP = mode === 'pi' ? '2\\pi ' : `2\\cdot${p}`
  return (
    <Frame name="cybuild">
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
          <input type="range" min={0.5} max={20} step={0.5} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('height', 'tinggi'))} h = <b>{short(h, sep)}</b>
          <input type="range" min={0.5} max={30} step={0.5} value={h} aria-label="h" onChange={(e) => setH(Number(e.target.value))} />
        </label>
      </div>
      <CylinderPicture r={r} h={h} label={tc(L('The cylinder with its radius and height', 'Tabung dengan jari-jari dan tingginya'))} />
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`V=${p}r^2h=${texNum(c.volume, sep)}`} />
        </p>
        <p>
          <Tex src={`L=${twoP}rh=${texNum(c.lateral, sep)}`} />
        </p>
        <p>
          <Tex src={`S=${twoP}r(r+h)=${texNum(c.surface, sep)}`} />
        </p>
        <p className="small">
          {tc(L('Base area', 'Luas alas'))} {short(c.baseArea, sep)}, {tc(L('circumference', 'keliling alas'))} {short(c.circumference, sep)}, {tc(L('longest rod inside', 'batang terpanjang di dalamnya'))} {short(c.diagonal, sep)}. {tc(L('In centimeters, the volume is', 'Dalam sentimeter, volumenya'))} {short(c.volume / 1000, sep, 3)} {tc(L('liters.', 'liter.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the net */

export function CylinderNet() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(3)
  const [h, setH] = useState(8)
  const c = cylinder(r, h)
  const w = 2 * Math.PI * r
  const totalW = Math.max(w, 2 * r)
  const totalH = h + 4 * r
  const W = 300
  const Hs = 260
  const k = Math.min((W - 20) / totalW, (Hs - 20) / totalH)
  const x0 = (W - w * k) / 2
  const y0 = (Hs - totalH * k) / 2 + 2 * r * k
  return (
    <Frame name="cynet">
      <div className="amctl">
        <label className="lbl slider">
          r = <b>{short(r, sep)}</b>
          <input type="range" min={0.5} max={6} step={0.25} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          h = <b>{short(h, sep)}</b>
          <input type="range" min={0.5} max={15} step={0.5} value={h} aria-label="h" onChange={(e) => setH(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={tc(L('The net of the cylinder: a rectangle between two circles', 'Jaring-jaring tabung: persegi panjang di antara dua lingkaran'))} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '6px auto' }}>
        <rect x={x0} y={y0} width={w * k} height={h * k} fill="var(--brand)" fillOpacity={0.15} stroke="var(--text)" strokeWidth={1.8} />
        <circle cx={W / 2} cy={y0 - r * k} r={r * k} fill="var(--gold)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={1.8} />
        <circle cx={W / 2} cy={y0 + h * k + r * k} r={r * k} fill="var(--gold)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={1.8} />
        <text x={W / 2} y={y0 + h * k / 2 + 5} fontSize={13} fontWeight={700} fill="var(--text)" textAnchor="middle">
          2πr × h
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('The rectangle is as long as the circumference,', 'Persegi panjang itu sepanjang keliling alas,'))} <Tex src={`2\\pi r=${texNum(w, sep)}`} />, {tc(L('and as wide as the height', 'dan selebar tinggi'))} {short(h, sep)}: <Tex src={`L=2\\pi rh=${texNum(c.lateral, sep)}`} />.
        </p>
        <p>
          {tc(L('With the two circles:', 'Dengan dua lingkaran:'))} <Tex src={`S=2\\pi r^2+2\\pi rh=${texNum(c.surface, sep)}`} />.
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ Archimedes */

export function CylinderArchimedes() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(3)
  const a = archimedes(r)
  const W = 300
  const Hs = 170
  const s = 120
  const x0 = 20
  const y0 = 25
  const bars: [string, number, string][] = [
    [tc(L('cone', 'kerucut')), a.cone, 'var(--fig-b)'],
    [tc(L('sphere', 'bola')), a.sphere, 'var(--fig-a)'],
    [tc(L('cylinder', 'tabung')), a.cylinder, 'var(--fig-c)'],
  ]
  return (
    <Frame name="cyarch">
      <div className="amctl">
        <label className="lbl slider">
          r = <b>{short(r, sep)}</b>
          <input type="range" min={0.5} max={10} step={0.5} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={tc(L('A cylinder seen from the side with the sphere and the cone inside, and bars for their volumes', 'Tabung dilihat dari samping dengan bola dan kerucut di dalamnya, dan batang untuk volumenya'))} style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}>
        <rect x={x0} y={y0} width={s} height={s} fill="none" stroke="var(--fig-c)" strokeWidth={2.2} />
        <circle cx={x0 + s / 2} cy={y0 + s / 2} r={s / 2} fill="var(--fig-a)" fillOpacity={0.15} stroke="var(--fig-a)" strokeWidth={2} />
        <polygon points={`${x0},${y0 + s} ${x0 + s},${y0 + s} ${x0 + s / 2},${y0}`} fill="var(--fig-b)" fillOpacity={0.12} stroke="var(--fig-b)" strokeWidth={2} />
        {bars.map(([name, v, color], i) => {
          const bh = (v / a.cylinder) * s
          const bx = 175 + i * 40
          return (
            <g key={i}>
              <rect x={bx} y={y0 + s - bh} width={28} height={bh} fill={color} fillOpacity={0.55} />
              <text x={bx + 14} y={y0 + s + 16} fontSize={11} textAnchor="middle" fill="var(--text)">
                {name}
              </text>
              <text x={bx + 14} y={y0 + s - bh - 5} fontSize={12} fontWeight={700} textAnchor="middle" fill="var(--text)">
                {i + 1}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Volumes:', 'Volume:'))} {tc(L('cone', 'kerucut'))} {short(a.cone, sep)}, {tc(L('sphere', 'bola'))} {short(a.sphere, sep)}, {tc(L('cylinder', 'tabung'))} {short(a.cylinder, sep)}: <b>1 : 2 : 3</b>.
        </p>
        <p>
          {tc(L('Surfaces: the sphere', 'Luas: bola'))} <Tex src={`4\\pi r^2=${texNum(a.sphereArea, sep)}`} />, {tc(L('the curved side of the cylinder', 'selimut tabung'))} <Tex src={`2\\pi r\\cdot2r=${texNum(a.lateral, sep)}`} />, {tc(L('the whole cylinder', 'seluruh tabung'))} <Tex src={`6\\pi r^2=${texNum(a.cylinderArea, sep)}`} />.
        </p>
        <p className="okline">{tc(L('The sphere has two thirds of the cylinder’s volume and two thirds of its surface: the result Archimedes wanted on his tomb.', 'Bola memiliki dua pertiga volume tabung dan dua pertiga luas permukaannya: hasil yang ingin dipahatkan Archimedes di makamnya.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ a tank on its side */

export function CylinderTank() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(1)
  const [len, setLen] = useState(3)
  const [frac, setFrac] = useState(0.25)
  const d = frac * 2 * r
  const filled = segmentArea(r, d) / (Math.PI * r * r)
  const vol = tankVolume(r, len, d)
  const full = Math.PI * r * r * len
  const W = 220
  const R = 90
  const cx = W / 2
  const cy = 100
  const yLine = cy + R - frac * 2 * R
  const half = Math.sqrt(Math.max(0, R * R - (yLine - cy) * (yLine - cy)))
  // the liquid: the part of the circle below the line
  const large = yLine < cy ? 1 : 0
  const liquid = frac <= 0 ? '' : frac >= 1 ? `M${cx - R},${cy} A${R},${R} 0 1 0 ${cx + R},${cy} A${R},${R} 0 1 0 ${cx - R},${cy} Z` : `M${cx - half},${yLine} A${R},${R} 0 ${large} 0 ${cx + half},${yLine} Z`
  return (
    <Frame name="cytank">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('depth', 'kedalaman'))} = <b>{short(frac * 100, sep, 1)}%</b> {tc(L('of the diameter', 'dari diameter'))}
          <input type="range" min={0} max={1} step={0.005} value={frac} aria-label={tc(L('depth', 'kedalaman'))} onChange={(e) => setFrac(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          r = <b>{short(r, sep)}</b> m
          <input type="range" min={0.25} max={2} step={0.05} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('length', 'panjang'))} = <b>{short(len, sep)}</b> m
          <input type="range" min={0.5} max={10} step={0.5} value={len} aria-label={tc(L('length', 'panjang'))} onChange={(e) => setLen(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} 200`} role="img" aria-label={tc(L('The end of a tank lying on its side, filled to the chosen depth', 'Ujung tangki yang terbaring, terisi sampai kedalaman yang dipilih'))} style={{ width: '100%', maxWidth: 240, display: 'block', margin: '6px auto' }}>
        {liquid && <path d={liquid} fill="var(--fig-a)" fillOpacity={0.45} />}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--text)" strokeWidth={2.2} />
        {frac > 0 && frac < 1 && <line x1={cx - half} y1={yLine} x2={cx + half} y2={yLine} stroke="var(--fig-a)" strokeWidth={2} />}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Filled:', 'Terisi:'))} <b>{short(filled * 100, sep, 1)}%</b> {tc(L('of the tank, which is', 'dari tangki, yaitu'))} {short(vol, sep, 3)} m³ = {short(vol * 1000, sep, 0)} {tc(L('liters of', 'liter dari'))} {short(full * 1000, sep, 0)}.
        </p>
        <p>
          <Tex src={`A=r^2\\arccos\\frac{r-d}{r}-(r-d)\\sqrt{2rd-d^2}`} />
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
        <p className="small">{tc(L('A quarter of the depth is not a quarter of the volume: the tank is narrow near the bottom and wide in the middle.', 'Seperempat kedalaman bukan seperempat volume: tangki sempit di dekat dasar dan lebar di tengah.'))}</p>
      </div>
    </Frame>
  )
}
