import { useState } from 'react'
import { useI18n } from '../../i18n'
import { bestPaperCone, cone, coneFromSector, conic, conicCurve, fillDepth, fillFraction, type ConicKind, type PiMode } from '../../lib/cone'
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

/** A cone seen from the front and a little above: the base is an ellipse whose back half is dashed. */
function ConePicture({ r, h, label }: { r: number; h: number; label: string }) {
  const W = 240
  const Hs = 240
  const tilt = 0.3
  const k = Math.min((W - 40) / (2 * r), (Hs - 40) / (h + r * tilt))
  const rx = r * k
  const ry = rx * tilt
  const cx = W / 2
  const yApex = (Hs - h * k - ry) / 2
  const yBase = yApex + h * k
  return (
    <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 260, display: 'block', margin: '6px auto' }}>
      <path d={`M${cx},${yApex} L${cx - rx},${yBase} A${rx},${ry} 0 0 0 ${cx + rx},${yBase} Z`} fill="var(--brand)" fillOpacity={0.12} />
      <path d={`M${cx - rx},${yBase} A${rx},${ry} 0 0 1 ${cx + rx},${yBase}`} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="4 4" />
      <path d={`M${cx - rx},${yBase} A${rx},${ry} 0 0 0 ${cx + rx},${yBase}`} fill="none" stroke="var(--text)" strokeWidth={2} />
      <line x1={cx} y1={yApex} x2={cx - rx} y2={yBase} stroke="var(--text)" strokeWidth={2} />
      <line x1={cx} y1={yApex} x2={cx + rx} y2={yBase} stroke="var(--fig-a)" strokeWidth={2.4} />
      <line x1={cx} y1={yApex} x2={cx} y2={yBase} stroke="var(--fig-result)" strokeWidth={1.4} strokeDasharray="5 4" />
      <line x1={cx} y1={yBase} x2={cx + rx} y2={yBase} stroke="var(--fig-result)" strokeWidth={2} />
      <circle cx={cx} cy={yApex} r={3} fill="var(--text)" />
      <text x={cx + rx / 2} y={yBase - 5} fontSize={13} fontWeight={700} fill="var(--fig-result)" textAnchor="middle">
        r
      </text>
      <text x={cx - 12} y={(yApex + yBase) / 2} fontSize={13} fontWeight={700} fill="var(--fig-result)" textAnchor="middle">
        h
      </text>
      <text x={cx + rx / 2 + 10} y={(yApex + yBase) / 2} fontSize={13} fontWeight={700} fill="var(--fig-a)">
        s
      </text>
    </svg>
  )
}

/* ------------------------------------------------------------------------ build a cone */

export function ConeBuild() {
  const { tc } = useI18n()
  const sep = useSep()
  const [r, setR] = useState(7)
  const [h, setH] = useState(24)
  const [mode, setMode] = useState<PiMode>('pi')
  const c = cone(r, h, mode)
  const p = PI_TEX[mode].replace('{.}', sep === ',' ? '{,}' : '.')
  // "πrs" reads well, but a number before the letters needs a dot: 3.14 · rs
  const pMul = mode === 'pi' ? '\\pi ' : `${p}\\cdot `
  const third = mode === 'pi' ? '\\frac13' : '\\frac13\\cdot'
  return (
    <Frame name="cobuild">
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
      <ConePicture r={r} h={h} label={tc(L('The cone with its radius, height and slant height', 'Kerucut dengan jari-jari, tinggi, dan garis pelukisnya'))} />
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`s=\\sqrt{r^2+h^2}=${texNum(c.s, sep)}`} />
        </p>
        <p>
          <Tex src={`V=${third}${pMul}r^2h=${texNum(c.volume, sep)}`} />
        </p>
        <p>
          <Tex src={`L=${pMul}rs=${texNum(c.lateral, sep)}`} />
        </p>
        <p>
          <Tex src={`S=${pMul}r(r+s)=${texNum(c.surface, sep)}`} />
        </p>
        <p className="small">
          {tc(L('Base area', 'Luas alas'))} {short(c.baseArea, sep)}; {tc(L('the cylinder with the same base and height holds', 'tabung dengan alas dan tinggi yang sama memuat'))} {short(3 * c.volume, sep)}, {tc(L('three times as much', 'tiga kali lebih banyak'))}. {tc(L('Sector of the net', 'Juring jaring-jaring'))} {short(c.sectorAngle, sep, 1)}°, {tc(L('angle between axis and side', 'sudut antara sumbu dan selimut'))} {short(c.halfAngle, sep, 1)}°. {tc(L('In centimeters, the volume is', 'Dalam sentimeter, volumenya'))} {short(c.volume / 1000, sep, 3)} {tc(L('liters.', 'liter.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the net */

/** The points of a sector with its apex at (0, 0), radius R and angle θ (degrees), opening downwards. */
function sectorPath(R: number, theta: number, map: (x: number, y: number) => [number, number]): string {
  const n = Math.max(8, Math.ceil(theta / 3))
  const pts: [number, number][] = [[0, 0]]
  for (let i = 0; i <= n; i++) {
    const a = (-90 - theta / 2 + (theta * i) / n) * (Math.PI / 180)
    pts.push([R * Math.cos(a), R * Math.sin(a)])
  }
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${map(x, y).join(',')}`).join(' ') + ' Z'
}

export function ConeNet() {
  const { tc } = useI18n()
  const sep = useSep()
  const [paper, setPaper] = useState(false)
  const [r, setR] = useState(3)
  const [h, setH] = useState(4)
  const [theta, setTheta] = useState(216)
  const R0 = 10
  const c = paper ? coneFromSector(R0, theta) : cone(r, h)
  const best = bestPaperCone(R0)
  const s = c.s
  const ang = c.sectorAngle
  // the bounding box in math coordinates (y up): the sector around the downward direction, the base circle below it
  const half = (Math.min(ang, 359.9) / 2) * (Math.PI / 180)
  const wide = ang >= 180 ? s : s * Math.sin(half)
  const top = ang >= 180 ? -s * Math.cos(half) : 0
  const xMax = Math.max(wide, c.r)
  const yTop = paper ? s : Math.max(top, 0)
  const yBot = paper ? -s : -s - 2 * c.r
  const W = 300
  const Hs = 280
  const k = Math.min((W - 20) / (2 * (paper ? s : xMax)), (Hs - 20) / (yTop - yBot))
  const map = (x: number, y: number): [number, number] => [W / 2 + x * k, 10 + (yTop - y) * k]
  return (
    <Frame name="conet">
      <div className="chips">
        <button className={`chip ${!paper ? 'on' : ''}`} onClick={() => setPaper(false)} aria-pressed={!paper}>
          {tc(L('from a cone', 'dari kerucut'))}
        </button>
        <button className={`chip ${paper ? 'on' : ''}`} onClick={() => setPaper(true)} aria-pressed={paper}>
          {tc(L('from a paper circle', 'dari lingkaran kertas'))}
        </button>
      </div>
      <div className="amctl">
        {paper ? (
          <label className="lbl slider">
            {tc(L('sector', 'juring'))} θ = <b>{short(theta, sep, 1)}°</b>
            <input type="range" min={10} max={355} step={0.5} value={theta} aria-label="θ" onChange={(e) => setTheta(Number(e.target.value))} />
          </label>
        ) : (
          <>
            <label className="lbl slider">
              r = <b>{short(r, sep)}</b>
              <input type="range" min={0.5} max={8} step={0.25} value={r} aria-label="r" onChange={(e) => setR(Number(e.target.value))} />
            </label>
            <label className="lbl slider">
              h = <b>{short(h, sep)}</b>
              <input type="range" min={0.5} max={15} step={0.25} value={h} aria-label="h" onChange={(e) => setH(Number(e.target.value))} />
            </label>
          </>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={tc(L('The net of the cone: a sector of a circle touching the base circle', 'Jaring-jaring kerucut: juring lingkaran yang menempel pada lingkaran alas'))} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '6px auto' }}>
        {paper && <circle cx={map(0, 0)[0]} cy={map(0, 0)[1]} r={s * k} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="4 4" />}
        <path d={sectorPath(s, Math.min(ang, 359.9), map)} fill="var(--brand)" fillOpacity={0.15} stroke="var(--text)" strokeWidth={1.8} />
        {!paper && <circle cx={map(0, -s - c.r)[0]} cy={map(0, -s - c.r)[1]} r={c.r * k} fill="var(--gold)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={1.8} />}
        <circle cx={map(0, 0)[0]} cy={map(0, 0)[1]} r={3} fill="var(--text)" />
      </svg>
      <div className="wgtout" aria-live="polite">
        {paper ? (
          <>
            <p>
              {tc(L('The paper’s radius becomes the slant height,', 'Jari-jari kertas menjadi garis pelukis,'))} <Tex src={`s=${R0}`} />, {tc(L('and the arc the rim of the base:', 'dan busurnya menjadi tepi alas:'))} <Tex src={`r=${R0}\\cdot\\frac{\\theta}{360^\\circ}=${texNum(c.r, sep)}`} />, <Tex src={`h=${texNum(c.h, sep)}`} />.
            </p>
            <p>
              <Tex src={`V=\\frac13\\pi r^2h=${texNum(c.volume, sep, 1)}`} />
            </p>
            <p className={Math.abs(theta - best.theta) < 1 ? 'okline' : 'small'}>
              {tc(L('The largest cone comes from a sector of', 'Kerucut terbesar berasal dari juring'))} {short(best.theta, sep, 1)}°: V = {short(best.volume, sep, 1)}.
            </p>
          </>
        ) : (
          <>
            <p>
              {tc(L('The sector has radius', 'Juringnya berjari-jari'))} <Tex src={`s=${texNum(s, sep)}`} /> {tc(L('and angle', 'dan bersudut'))} <Tex src={`360^\\circ\\cdot\\frac rs=${texNum(ang, sep, 1)}^\\circ`} />{tc(L(', so its arc is the circumference', ', sehingga busurnya sama dengan keliling alas'))} <Tex src={`2\\pi r=${texNum(c.circumference, sep)}`} />.
            </p>
            <p>
              <Tex src={`L=\\pi rs=${texNum(c.lateral, sep)}`} />, <Tex src={`S=\\pi r(r+s)=${texNum(c.surface, sep)}`} />
            </p>
          </>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ filling a glass */

export function ConeGlass() {
  const { tc } = useI18n()
  const sep = useSep()
  const [down, setDown] = useState(true)
  const [k, setK] = useState(0.5)
  const f = fillFraction(k, down)
  const W = 240
  const Hs = 200
  const top = 20
  const bot = 180
  const halfW = 90
  const cx = W / 2
  const yLevel = bot - k * (bot - top)
  // the outline: point down is a V, point up is a Λ
  const outline = down ? `M${cx - halfW},${top} L${cx},${bot} L${cx + halfW},${top}` : `M${cx - halfW},${bot} L${cx},${top} L${cx + halfW},${bot} Z`
  // half the width of the cone at a height y
  const widthAt = (y: number) => (down ? (halfW * (bot - y)) / (bot - top) : (halfW * (y - top)) / (bot - top))
  const wl = widthAt(yLevel)
  const liquid = k <= 0 ? '' : down ? `M${cx},${bot} L${cx - wl},${yLevel} L${cx + wl},${yLevel} Z` : `M${cx - halfW},${bot} L${cx - wl},${yLevel} L${cx + wl},${yLevel} L${cx + halfW},${bot} Z`
  return (
    <Frame name="coglass">
      <div className="chips">
        <button className={`chip ${down ? 'on' : ''}`} onClick={() => setDown(true)} aria-pressed={down}>
          {tc(L('point down (a glass)', 'ujung di bawah (gelas)'))}
        </button>
        <button className={`chip ${!down ? 'on' : ''}`} onClick={() => setDown(false)} aria-pressed={!down}>
          {tc(L('point up (a pile)', 'ujung di atas (tumpukan)'))}
        </button>
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('level', 'permukaan'))} = <b>{short(k * 100, sep, 1)}%</b> {tc(L('of the height', 'dari tinggi'))}
          <input type="range" min={0} max={1} step={0.005} value={k} aria-label={tc(L('level', 'permukaan'))} onChange={(e) => setK(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${Hs}`} role="img" aria-label={tc(L('A cone from the side, filled to the chosen level', 'Kerucut dilihat dari samping, terisi sampai permukaan yang dipilih'))} style={{ width: '100%', maxWidth: 240, display: 'block', margin: '6px auto' }}>
        {liquid && <path d={liquid} fill="var(--fig-a)" fillOpacity={0.45} />}
        <path d={outline} fill="none" stroke="var(--text)" strokeWidth={2.2} />
        {k > 0 && k < 1 && <line x1={cx - wl} y1={yLevel} x2={cx + wl} y2={yLevel} stroke="var(--fig-a)" strokeWidth={2} />}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Filled:', 'Terisi:'))} <b>{short(f * 100, sep, 1)}%</b> {tc(L('of the volume', 'dari volume'))}, <Tex src={down ? `k^3=${texNum(f, sep, 4)}` : `1-(1-k)^3=${texNum(f, sep, 4)}`} />
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table className="rtable">
            <thead>
              <tr>
                <th>{tc(L('fraction of the volume', 'bagian volume'))}</th>
                <th>{tc(L('level, % of the height', 'permukaan, % tinggi'))}</th>
              </tr>
            </thead>
            <tbody>
              {[0.1, 0.25, 0.5, 0.75, 0.9].map((q) => (
                <tr key={q}>
                  <td>{short(q * 100, sep, 0)}%</td>
                  <td>{short(fillDepth(q, down) * 100, sep, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small">{tc(L('The liquid is a cone similar to the whole (or the whole minus one): every length scales by the same factor, the volume by its cube.', 'Cairannya kerucut yang sebangun dengan keseluruhan (atau keseluruhan dikurangi satu kerucut): setiap panjang berskala sama, volumenya berskala pangkat tiga.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ conic sections */

const KIND: Record<ConicKind, [string, string]> = {
  circle: ['a circle', 'lingkaran'],
  ellipse: ['an ellipse', 'elips'],
  parabola: ['a parabola', 'parabola'],
  hyperbola: ['a hyperbola', 'hiperbola'],
}

export function ConeCut() {
  const { tc } = useI18n()
  const sep = useSep()
  const [alpha, setAlpha] = useState(30)
  const [beta, setBeta] = useState(60)
  const z0 = 1
  const H = 2.5
  const cut = conic(alpha, beta)
  const curve = conicCurve(alpha, beta, z0, H, 120)
  const T = Math.tan((alpha * Math.PI) / 180)
  const sb = Math.sin((beta * Math.PI) / 180)
  const cb = Math.cos((beta * Math.PI) / 180)
  // the side view: x across, z up; the double cone is |x| = |z| tan α for |z| ≤ H
  const SW = 150
  const SH = 200
  const X = Math.max(H * T, 1.2)
  const ks = Math.min((SW - 10) / (2 * X), (SH - 10) / (2 * H))
  const sv = (x: number, z: number): [number, number] => [SW / 2 + x * ks, SH / 2 - z * ks]
  const plane = [-6, 6].map((t) => sv(t * sb, z0 + t * cb))
  // the curve in the plane: t along the steepest line of the plane, y across it
  const all = curve.flat()
  const tMin = Math.min(...all.map((p) => p[0]))
  const tMax = Math.max(...all.map((p) => p[0]))
  const yMax = Math.max(...all.map((p) => Math.abs(p[1])), 0.01)
  const CW = 170
  const CH = 200
  const kc = Math.min((CW - 16) / Math.max(tMax - tMin, 0.01), (CH - 16) / (2 * yMax))
  const cmap = (t: number, y: number): string => `${(CW / 2 + (t - (tMin + tMax) / 2) * kc).toFixed(2)},${(CH / 2 - y * kc).toFixed(2)}`
  const presets: [ConicKind, number][] = [
    ['circle', 90],
    ['ellipse', Math.min(89, Math.round((alpha + 90) / 2))],
    ['parabola', alpha],
    ['hyperbola', Math.max(5, Math.round(alpha / 2))],
  ]
  return (
    <Frame name="cocut">
      <div className="chips">
        {presets.map(([kind, b]) => (
          <button key={kind} className={`chip ${cut.kind === kind && beta === b ? 'on' : ''}`} onClick={() => setBeta(b)} aria-pressed={cut.kind === kind && beta === b}>
            {tc(L(KIND[kind][0], KIND[kind][1]))}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('cone, axis to side', 'kerucut, sumbu ke selimut'))} α = <b>{alpha}°</b>
          <input type="range" min={15} max={60} step={1} value={alpha} aria-label="α" onChange={(e) => setAlpha(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          {tc(L('plane, to the axis', 'bidang, terhadap sumbu'))} β = <b>{beta}°</b>
          <input type="range" min={5} max={90} step={1} value={beta} aria-label="β" onChange={(e) => setBeta(Number(e.target.value))} />
        </label>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        <svg viewBox={`0 0 ${SW} ${SH}`} role="img" aria-label={tc(L('The double cone from the side and the cutting plane as a line', 'Kerucut ganda dilihat dari samping dan bidang potong sebagai garis'))} style={{ width: '45%', minWidth: 130, maxWidth: 170 }}>
          <defs>
            <clipPath id="cocut-side">
              <rect x={0} y={sv(0, H)[1]} width={SW} height={2 * H * ks} />
            </clipPath>
          </defs>
          <path d={`M${sv(-H * T, H).join(',')} L${sv(0, 0).join(',')} L${sv(H * T, H).join(',')} Z M${sv(-H * T, -H).join(',')} L${sv(0, 0).join(',')} L${sv(H * T, -H).join(',')} Z`} fill="var(--brand)" fillOpacity={0.12} stroke="var(--text)" strokeWidth={1.8} />
          <line x1={sv(0, -H)[0]} y1={sv(0, -H)[1]} x2={sv(0, H)[0]} y2={sv(0, H)[1]} stroke="var(--text)" strokeWidth={1} strokeDasharray="4 4" />
          <line x1={plane[0][0]} y1={plane[0][1]} x2={plane[1][0]} y2={plane[1][1]} stroke="var(--fig-result)" strokeWidth={2.4} clipPath="url(#cocut-side)" />
        </svg>
        <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={tc(L('The curve the plane cuts from the cone, seen face on', 'Kurva yang dipotong bidang dari kerucut, dilihat dari depan'))} style={{ width: '50%', minWidth: 140, maxWidth: 190 }}>
          <rect x={1} y={1} width={CW - 2} height={CH - 2} fill="none" stroke="var(--border)" strokeWidth={1} />
          {curve.map((line, i) => (
            <polyline key={i} points={line.map(([t, y]) => cmap(t, y)).join(' ')} fill="none" stroke="var(--fig-a)" strokeWidth={2.4} strokeLinejoin="round" />
          ))}
        </svg>
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          <b>{tc(L(KIND[cut.kind][0], KIND[cut.kind][1]))}</b>: <Tex src={`e=\\frac{\\cos\\beta}{\\cos\\alpha}=${texNum(cut.e, sep, 4)}`} />
        </p>
        <p className="small">
          {beta === 90
            ? tc(L('The plane is straight across the axis: every point of the cut is at the same distance from the axis.', 'Bidang memotong tegak lurus sumbu: setiap titik potongan berjarak sama dari sumbu.'))
            : beta > alpha
              ? tc(L('The plane is less steep than the side, so it crosses the whole cone and closes up.', 'Bidang kurang curam daripada selimut, sehingga memotong seluruh kerucut dan menutup.'))
              : beta === alpha
                ? tc(L('The plane is parallel to the side, so it never closes and never reaches the other cone.', 'Bidang sejajar selimut, sehingga tidak pernah menutup dan tidak pernah mencapai kerucut yang lain.'))
                : tc(L('The plane is steeper than the side, so it meets both cones: two branches (the drawing is cut at the cones’ rims).', 'Bidang lebih curam daripada selimut, sehingga memotong kedua kerucut: dua cabang (gambar dipotong di tepi kerucut).'))}
        </p>
      </div>
    </Frame>
  )
}
