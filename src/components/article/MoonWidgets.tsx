import { useEffect, useState, type ReactElement } from 'react'
import { useI18n } from '../../i18n'
import {
  ANOMALISTIC_MONTH,
  DRACONIC_MONTH,
  PHASES,
  SIDEREAL_MONTH,
  SIDEREAL_YEAR,
  SYNODIC_MONTH,
  convexLimit,
  dailyDelayMinutes,
  librationLat,
  librationLon,
  litFraction,
  loopLimit,
  monthState,
  moonTimes,
  pathBend,
  pathKind,
  pathPoint,
  phaseIndex,
  project,
  sunPullRatio,
  syncState,
  terminator,
} from '../../lib/moon'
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
/** A signed number of degrees for TeX: +4.1, -2.0. */
const tsg = (x: number, sep: string, digits = 1): string => (x >= 0.5 * 10 ** -digits ? '+' : '') + tn(x, sep, digits)
/** Hours after midnight as hh:mm. */
function clock(h: number): string {
  let m = Math.round(h * 60) % 1440
  if (m < 0) m += 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
const RAD = Math.PI / 180

/** The lit part of a disk of radius r at (cx, cy) as an SVG path: the limb on the Sun's side and half an ellipse. */
function litPath(cx: number, cy: number, r: number, c: number): string {
  const rx = Math.max(0.001, Math.abs(c) * r)
  return `M${cx},${(cy - r).toFixed(2)} A${r},${r} 0 0 1 ${cx},${(cy + r).toFixed(2)} A${rx.toFixed(2)},${r} 0 0 ${c > 0 ? 0 : 1} ${cx},${(cy - r).toFixed(2)} Z`
}
/** Half a disk lit from the direction `deg` (0 = from the right), for the view from above. */
function halfLit(cx: number, cy: number, r: number, deg: number): string {
  const a = deg * RAD
  const [ux, uy] = [-Math.sin(a), -Math.cos(a)]
  const p = (s: number) => `${(cx + s * r * ux).toFixed(2)},${(cy + s * r * uy).toFixed(2)}`
  return `M${p(1)} A${r},${r} 0 0 1 ${p(-1)} Z`
}

/* ------------------------------------------------------------------------ 1. one rotation per orbit */

export function MoonSync() {
  const { tc } = useI18n()
  const sep = useSep()
  const [rotates, setRotates] = useState(true)
  const [t, setT] = useState(4)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setT((x) => (x + 0.15 > SIDEREAL_MONTH ? 0 : x + 0.15)), 50)
    return () => window.clearInterval(id)
  }, [playing])
  const s = syncState(t, rotates)
  const W = 300
  const cx = 150
  const cy = 150
  const Ro = 100
  const rm = 19
  const at = (deg: number): [number, number] => [cx + Ro * Math.cos(deg * RAD), cy - Ro * Math.sin(deg * RAD)]
  // the mountain marks the middle of the near side: it points along spin + 180°
  const moonAt = (orbit: number, spin: number, key: string, faint: boolean) => {
    const [mx, my] = at(orbit)
    const f = (spin + 180) * RAD
    const px = mx + rm * Math.cos(f)
    const py = my - rm * Math.sin(f)
    return (
      <g key={key} opacity={faint ? 0.35 : 1}>
        <circle cx={mx} cy={my} r={rm} fill="var(--fig-muted)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={faint ? 1 : 1.6} />
        <line x1={mx} y1={my} x2={px} y2={py} stroke="var(--fig-b)" strokeWidth={faint ? 1.6 : 2.6} />
        <circle cx={px} cy={py} r={faint ? 3 : 4.5} fill="var(--fig-b)" />
      </g>
    )
  }
  const ghosts = Array.from({ length: 8 }, (_, i) => {
    const g = syncState((i * SIDEREAL_MONTH) / 8, rotates)
    return moonAt(g.orbit, g.spin, `g${i}`, true)
  })
  // the small disk: the Moon as seen from Earth, the mark on the near side and the meridians every 45°
  const dR = 36
  const dCx = 48
  const dCy = 48
  const mark = project(0, 0, s.facing, 0)
  const merid = [-135, -90, -45, 45, 90, 135, 180].map((lon) => {
    const pts: string[] = []
    for (let lat = -90; lat <= 90; lat += 10) {
      const p = project(lon, lat, s.facing, 0)
      if (p.visible) pts.push(`${(dCx + dR * p.x).toFixed(1)},${(dCy - dR * p.y).toFixed(1)}`)
    }
    return pts.length > 1 ? <polyline key={lon} points={pts.join(' ')} fill="none" stroke="var(--fig-muted)" strokeWidth={1} /> : null
  })
  const farNow = Math.cos(s.facing * RAD) < 0
  return (
    <Frame name="mnsync">
      <div className="chips">
        <button type="button" className={`chip${rotates ? ' on' : ''}`} aria-pressed={rotates} onClick={() => setRotates(true)}>
          {tc(L('rotates once per orbit (the real Moon)', 'berotasi sekali tiap orbit (Bulan sebenarnya)'))}
        </button>
        <button type="button" className={`chip${!rotates ? ' on' : ''}`} aria-pressed={!rotates} onClick={() => setRotates(false)}>
          {tc(L('does not rotate', 'tidak berotasi'))}
        </button>
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('day', 'hari ke'))} <b>{fx(t, sep, 1)}</b>
          <input type="range" min={0} max={SIDEREAL_MONTH} step={0.05} value={t} aria-label={tc(L('days since the start of the orbit', 'hari sejak awal orbit'))} onChange={(e) => setT(Number(e.target.value))} />
        </label>
        <button type="button" className="chip" aria-pressed={playing} onClick={() => setPlaying((p) => !p)}>
          {playing ? tc(L('pause', 'jeda')) : tc(L('play', 'putar'))}
        </button>
      </div>
      <svg
        viewBox={`0 0 ${W} 300`}
        role="img"
        aria-label={tc(
          rotates
            ? L(`The Moon seen from above Earth's north pole, on day ${fx(t, '.', 1)} of its orbit. A mark on the middle of the near side always points at Earth, because the Moon turns once on its axis in each orbit.`, `Bulan dilihat dari atas kutub utara Bumi, pada hari ke-${fx(t, ',', 1)} orbitnya. Tanda di tengah sisi dekat selalu menunjuk ke Bumi, karena Bulan berputar sekali pada porosnya dalam setiap orbit.`)
            : L(`A Moon that did not rotate, seen from above, on day ${fx(t, '.', 1)}: its mark keeps pointing the same way in space, so Earth would see longitude ${fx(s.facing, '.', 0)} degrees.`, `Bulan yang tidak berotasi, dilihat dari atas, pada hari ke-${fx(t, ',', 1)}: tandanya tetap menunjuk ke arah yang sama di ruang angkasa, sehingga Bumi akan melihat bujur ${fx(s.facing, ',', 0)} derajat.`),
        )}
        style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}
      >
        <circle cx={cx} cy={cy} r={Ro} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 5" />
        {ghosts}
        <circle cx={cx} cy={cy} r={24} fill="var(--fig-a)" stroke="var(--text)" strokeWidth={1.2} />
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fill="var(--bg, #fff)">
          {tc(L('Earth', 'Bumi'))}
        </text>
        <line x1={cx} y1={cy} x2={at(s.orbit)[0]} y2={at(s.orbit)[1]} stroke="var(--fig-a)" strokeDasharray="2 3" strokeWidth={1.2} />
        {moonAt(s.orbit, s.spin, 'now', false)}
        <line x1={284} y1={56} x2={284} y2={18} stroke="var(--fig-muted)" strokeWidth={1.6} />
        <path d="M278,26 L284,14 L290,26 Z" fill="var(--fig-muted)" />
        <text x={298} y={72} textAnchor="end" fontSize={11} fill="var(--fig-muted)">
          {tc(L('to a star', 'ke bintang'))}
        </text>
      </svg>
      <div className="inrow" style={{ alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <svg viewBox="0 0 96 96" role="img" aria-label={tc(L(farNow ? 'From Earth: the far side of the Moon.' : 'From Earth: the Moon with its mark.', farNow ? 'Dari Bumi: sisi jauh Bulan.' : 'Dari Bumi: Bulan dengan tandanya.'))} style={{ width: 96, height: 96 }}>
          <circle cx={dCx} cy={dCy} r={dR} fill="var(--fig-muted)" fillOpacity={0.25} stroke="var(--text)" strokeWidth={1.2} />
          {merid}
          {mark.visible && <circle cx={dCx + dR * mark.x} cy={dCy - dR * mark.y} r={5} fill="var(--fig-b)" />}
        </svg>
        <div className="small" style={{ maxWidth: 190 }}>
          {tc(L('What Earth sees: the dot is the middle of the near side.', 'Yang terlihat dari Bumi: titik itu adalah tengah sisi dekat.'))}
        </div>
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('around Earth', 'mengelilingi Bumi'))}: <Tex src={`${tn(s.orbit, sep, 0)}^\\circ`} />, {tc(L('turned on its axis', 'berputar pada porosnya'))}: <Tex src={`${tn(s.spin, sep, 0)}^\\circ`} />
        </p>
        {rotates ? (
          <p className="okline">{tc(L('The two angles are always equal, so the same side, with the mark, faces Earth all the time.', 'Kedua sudut selalu sama, sehingga sisi yang sama, yang bertanda, selalu menghadap Bumi.'))}</p>
        ) : (
          <p>
            {farNow
              ? tc(L(`Earth would now see the far side: the mark is ${fx(s.facing, sep, 0)}° round from the middle.`, `Bumi kini akan melihat sisi jauh: tandanya ${fx(s.facing, sep, 0)}° dari tengah.`))
              : tc(L(`Earth would see the mark move: it is ${fx(s.facing, sep, 0)}° round from the middle.`, `Bumi akan melihat tandanya bergeser: tandanya ${fx(s.facing, sep, 0)}° dari tengah.`))}
          </p>
        )}
        <p className="small">
          {tc(
            L(
              `One orbit takes ${fx(SIDEREAL_MONTH, sep, 2)} days, and so does one rotation. Against the arrow to a far star, the real Moon's mark turns all the way round in one orbit: the Moon does rotate.`,
              `Satu orbit memerlukan ${fx(SIDEREAL_MONTH, sep, 2)} hari, begitu pula satu rotasi. Terhadap panah ke bintang jauh, tanda pada Bulan sebenarnya berputar penuh dalam satu orbit: Bulan memang berotasi.`,
            ),
          )}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. sidereal and synodic month */

export function MoonMonth() {
  const { tc } = useI18n()
  const sep = useSep()
  const [t, setT] = useState(SIDEREAL_MONTH)
  const st = monthState(t)
  const W = 300
  // the Sun below the picture at (0, 0); Earth moves leftward along the top of its orbit, from 75° to 105°
  const view = { x0: -0.42, x1: 0.42, y0: 0.74, y1: 1.19 }
  const s = W / (view.x1 - view.x0)
  const H = (view.y1 - view.y0) * s
  const X = (x: number) => (x - view.x0) * s
  const Y = (y: number) => (view.y1 - y) * s
  const start = 75
  const ex = (deg: number): [number, number] => [Math.cos(deg * RAD), Math.sin(deg * RAD)]
  const [Ex, Ey] = ex(start + st.earth)
  const [E0x, E0y] = ex(start)
  const rm = 0.13
  const dirStar = start + 180
  const moonDir = dirStar + st.moon
  const sunDir = start + st.earth + 180
  const Mx = Ex + rm * Math.cos(moonDir * RAD)
  const My = Ey + rm * Math.sin(moonDir * RAD)
  const arc: string[] = []
  for (let d = 68; d <= 112; d += 1) arc.push(`${X(Math.cos(d * RAD)).toFixed(1)},${Y(Math.sin(d * RAD)).toFixed(1)}`)
  const ray = (x: number, y: number, deg: number, len: number) => [X(x), Y(y), X(x + len * Math.cos(deg * RAD)), Y(y + len * Math.sin(deg * RAD))]
  const [sx1, sy1, sx2, sy2] = ray(Ex, Ey, sunDir, 0.2)
  const [kx1, ky1, kx2, ky2] = ray(Ex, Ey, dirStar, 0.2)
  const near = (x: number, y: number) => Math.abs(t - x) < y
  const behind = 360 - st.elong
  return (
    <Frame name="mnmonth">
      <div className="chips">
        <button type="button" className={`chip${near(SIDEREAL_MONTH, 0.01) ? ' on' : ''}`} aria-pressed={near(SIDEREAL_MONTH, 0.01)} onClick={() => setT(SIDEREAL_MONTH)}>
          {tc(L('27.32 days', '27,32 hari'))}
        </button>
        <button type="button" className={`chip${near(SYNODIC_MONTH, 0.01) ? ' on' : ''}`} aria-pressed={near(SYNODIC_MONTH, 0.01)} onClick={() => setT(SYNODIC_MONTH)}>
          {tc(L('29.53 days', '29,53 hari'))}
        </button>
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('days after new moon', 'hari setelah bulan baru'))} <b>{fx(t, sep, 2)}</b>
          <input type="range" min={0} max={30} step={0.05} value={t} aria-label={tc(L('days after new moon', 'hari setelah bulan baru'))} onChange={(e) => setT(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H.toFixed(1)}`}
        role="img"
        aria-label={tc(
          L(
            `Earth on its orbit around the Sun, which is below the picture, ${fx(t, '.', 2)} days after a new moon. The Moon has turned ${fx(st.moon, '.', 0)} degrees against the stars and is ${fx(st.elong, '.', 0)} degrees east of the Sun.`,
            `Bumi pada orbitnya mengelilingi Matahari, yang berada di bawah gambar, ${fx(t, ',', 2)} hari setelah bulan baru. Bulan sudah berputar ${fx(st.moon, ',', 0)} derajat terhadap bintang dan berada ${fx(st.elong, ',', 0)} derajat di timur Matahari.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 380, display: 'block', margin: '6px auto' }}
      >
        <polyline points={arc.join(' ')} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 5" />
        <circle cx={X(E0x)} cy={Y(E0y)} r={6} fill="var(--fig-a)" opacity={0.35} />
        <circle cx={X(Ex)} cy={Y(Ey)} r={rm * s} fill="none" stroke="var(--fig-muted)" strokeWidth={1} strokeDasharray="2 3" />
        <line x1={kx1} y1={ky1} x2={kx2} y2={ky2} stroke="var(--fig-muted)" strokeWidth={1.6} strokeDasharray="5 4" />
        <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="var(--fig-c)" strokeWidth={2.4} />
        <line x1={X(Ex)} y1={Y(Ey)} x2={X(Mx)} y2={Y(My)} stroke="var(--fig-b)" strokeWidth={2} />
        <circle cx={X(Ex)} cy={Y(Ey)} r={9} fill="var(--fig-a)" stroke="var(--text)" strokeWidth={1} />
        <circle cx={X(Mx)} cy={Y(My)} r={6} fill="var(--fig-b)" stroke="var(--text)" strokeWidth={1} />
        <text x={sx2} y={sy2 + 14} textAnchor="middle" fontSize={12} fill="var(--fig-c)">
          {tc(L('to the Sun', 'ke Matahari'))}
        </text>
        <text x={kx2 + (kx2 < X(Ex) ? -4 : 4)} y={ky2 - 4} textAnchor={kx2 < X(Ex) ? 'end' : 'start'} fontSize={12} fill="var(--fig-muted)">
          {tc(L('to a star', 'ke bintang'))}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('turned against the stars', 'berputar terhadap bintang'))}: <Tex src={`${tn(st.moon, sep, 1)}^\\circ`} />; {tc(L('Earth has moved', 'Bumi sudah bergeser'))} <Tex src={`${tn(st.earth, sep, 1)}^\\circ`} />
        </p>
        <p className={near(SYNODIC_MONTH, 0.03) ? 'okline' : undefined}>
          {near(SYNODIC_MONTH, 0.03)
            ? tc(L('The Moon is between Earth and the Sun again: new moon. A synodic month has passed.', 'Bulan kembali berada di antara Bumi dan Matahari: bulan baru. Satu bulan sinodis telah berlalu.'))
            : near(SIDEREAL_MONTH, 0.03)
              ? tc(L(`One full turn against the stars, a sidereal month, but the Sun has moved: the Moon is still ${fx(behind, sep, 1)}° short of new moon, about ${fx(SYNODIC_MONTH - SIDEREAL_MONTH, sep, 1)} more days.`, `Satu putaran penuh terhadap bintang, yaitu satu bulan sideris, tetapi Matahari sudah bergeser: Bulan masih kurang ${fx(behind, sep, 1)}° dari bulan baru, sekitar ${fx(SYNODIC_MONTH - SIDEREAL_MONTH, sep, 1)} hari lagi.`))
              : tc(L(`The Moon is ${fx(st.elong, sep, 1)}° east of the Sun.`, `Bulan berada ${fx(st.elong, sep, 1)}° di timur Matahari.`))}
        </p>
        <p>
          <Tex src={`\\frac{1}{S}=\\frac{1}{${tn(SIDEREAL_MONTH, sep, 2)}}-\\frac{1}{${tn(SIDEREAL_YEAR, sep, 2)}}\\ \\Rightarrow\\ S\\approx${tn(SYNODIC_MONTH, sep, 2)}`} />
        </p>
        <p className="small">{tc(L('The Moon is drawn much closer to Earth than it is; the directions are right.', 'Bulan digambar jauh lebih dekat ke Bumi daripada sebenarnya; arah-arahnya tepat.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. phases */

export function MoonPhase() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [age, setAge] = useState(5)
  const [south, setSouth] = useState(true)
  const term = terminator(age)
  const elong = (360 * age) / SYNODIC_MONTH
  const k = litFraction(age)
  const name = PHASES[phaseIndex(age)]
  const times = moonTimes(age)
  // the view from above the north pole: the Sun far to the right, the Moon going round anticlockwise
  const W = 300
  const H = 190
  const ecx = 140
  const ecy = 95
  const Ro = 70
  const mx = ecx + Ro * Math.cos(elong * RAD)
  const my = ecy - Ro * Math.sin(elong * RAD)
  const flip = (term.side === -1) !== south
  const dc = 60
  return (
    <Frame name="mnphase">
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('age of the Moon', 'umur Bulan'))} <b>{fx(age, sep, 1)}</b> {tc(L('days', 'hari'))}
          <input type="range" min={0} max={29.5} step={0.1} value={age} aria-label={tc(L('days since new moon', 'hari sejak bulan baru'))} onChange={(e) => setAge(Number(e.target.value))} />
        </label>
      </div>
      <div className="chips">
        <button type="button" className={`chip${!south ? ' on' : ''}`} aria-pressed={!south} onClick={() => setSouth(false)}>
          {tc(L('seen from north of the equator', 'dilihat dari utara khatulistiwa'))}
        </button>
        <button type="button" className={`chip${south ? ' on' : ''}`} aria-pressed={south} onClick={() => setSouth(true)}>
          {tc(L('seen from south of the equator', 'dilihat dari selatan khatulistiwa'))}
        </button>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={tc(
          L(
            `Seen from above: sunlight comes from the right, and the Moon is ${fx(elong, '.', 0)} degrees round its orbit from the Sun's direction. Its half facing the Sun is always lit.`,
            `Dilihat dari atas: cahaya Matahari datang dari kanan, dan Bulan berada ${fx(elong, ',', 0)} derajat pada orbitnya dari arah Matahari. Separuh yang menghadap Matahari selalu terang.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 360, display: 'block', margin: '6px auto' }}
      >
        {[40, 95, 150].map((y) => (
          <g key={y}>
            <line x1={296} y1={y} x2={258} y2={y} stroke="var(--fig-c)" strokeWidth={1.6} />
            <path d={`M262,${y - 4} L254,${y} L262,${y + 4} Z`} fill="var(--fig-c)" />
          </g>
        ))}
        <text x={292} y={H - 8} textAnchor="end" fontSize={12} fill="var(--fig-c)">
          {tc(L('sunlight', 'cahaya Matahari'))}
        </text>
        <circle cx={ecx} cy={ecy} r={Ro} fill="none" stroke="var(--fig-muted)" strokeDasharray="3 5" />
        <line x1={ecx} y1={ecy} x2={mx} y2={my} stroke="var(--fig-muted)" strokeWidth={1.2} strokeDasharray="2 3" />
        <circle cx={ecx} cy={ecy} r={17} fill="var(--fig-a)" fillOpacity={0.35} stroke="var(--text)" strokeWidth={1} />
        <path d={halfLit(ecx, ecy, 17, 0)} fill="var(--fig-a)" />
        <circle cx={mx} cy={my} r={12} fill="var(--fig-muted)" fillOpacity={0.35} stroke="var(--text)" strokeWidth={1} />
        <path d={halfLit(mx, my, 12, 0)} fill="var(--fig-c)" />
        <text x={ecx} y={ecy + 34} textAnchor="middle" fontSize={12} fill="var(--text)">
          {tc(L('Earth', 'Bumi'))}
        </text>
      </svg>
      <div className="inrow" style={{ alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        <svg viewBox="0 0 120 120" role="img" aria-label={tc(L(`The Moon as seen from Earth: ${name.en}, ${fx(100 * k, '.', 0)} percent lit.`, `Bulan dilihat dari Bumi: ${name.id}, ${fx(100 * k, ',', 0)} persen terang.`))} style={{ width: 120, height: 120 }}>
          <circle cx={dc} cy={dc} r={50} fill="var(--fig-muted)" fillOpacity={0.3} stroke="var(--border)" strokeWidth={1.2} />
          <g transform={flip ? `translate(${2 * dc},0) scale(-1,1)` : undefined}>
            <path d={litPath(dc, dc, 50, term.c)} fill="var(--fig-c)" />
          </g>
        </svg>
        <div>
          <p className="okline" style={{ margin: 0 }}>
            <b>{lang === 'id' ? name.id : name.en}</b>
          </p>
          <p style={{ margin: '4px 0' }}>
            {tc(L('lit', 'bagian terang'))}: <Tex src={`\\frac{1-\\cos ${tn(elong, sep, 0)}^\\circ}{2}\\approx${tn(100 * k, sep, 0)}\\%`} />
          </p>
        </div>
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('near the equator it rises about', 'di dekat khatulistiwa Bulan terbit sekitar'))} <b>{clock(times.rise)}</b>, {tc(L('is highest about', 'paling tinggi sekitar'))} <b>{clock(times.transit)}</b>
          {tc(L(' and sets about ', ' dan terbenam sekitar '))}
          <b>{clock(times.set)}</b>
        </p>
        <p className="small">
          <Rich
            text={tc(
              L(
                `Each day it rises about $${tn(dailyDelayMinutes(), sep, 0)}$ minutes later, because it moves about $12^\\circ$ east of the Sun every day. Seen from south of the equator the Moon is upside down compared with the view from the north, so the lit side of a waxing Moon is on the left; near the equator an evening crescent lies on its back.`,
                `Setiap hari Bulan terbit sekitar $${tn(dailyDelayMinutes(), sep, 0)}$ menit lebih lambat, karena setiap hari ia bergeser sekitar $12^\\circ$ ke timur dari Matahari. Dilihat dari selatan khatulistiwa Bulan tampak terbalik dibandingkan dari utara, sehingga sisi terang Bulan yang sedang membesar ada di kiri; di dekat khatulistiwa, sabit sore hari tampak telentang.`,
              ),
            )}
          />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. libration */

export function MoonLibration() {
  const { tc } = useI18n()
  const sep = useSep()
  const [t, setT] = useState(5)
  const [mode, setMode] = useState<'both' | 'lon' | 'lat'>('both')
  const [big, setBig] = useState(false)
  const lonOf = (d: number) => (mode === 'lat' ? 0 : librationLon(d / ANOMALISTIC_MONTH))
  const latOf = (d: number) => (mode === 'lon' ? 0 : librationLat(d / DRACONIC_MONTH + 0.2))
  const lon0 = lonOf(t)
  const lat0 = latOf(t)
  const m = big ? 4 : 1
  const W = 300
  const R = 110
  const cx = 150
  const cy = 120
  const P = (lon: number, lat: number) => project(lon, lat, m * lon0, m * lat0)
  const toXY = (x: number, y: number) => `${(cx + R * x).toFixed(1)},${(cy - R * y).toFixed(1)}`
  // the near side, the half that faces Earth on average, bounded by the great circle 90° from its middle
  const near: string[] = []
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * 2 * Math.PI
    const [Y, Z] = [Math.cos(a), Math.sin(a)]
    const lat = Math.asin(Z) / RAD
    const lon = Math.abs(Y) < 1e-12 ? 0 : (Y > 0 ? 90 : -90)
    const p = P(lon, lat)
    if (p.visible) near.push(toXY(p.x, p.y))
    else {
      const l = Math.hypot(p.x, p.y) || 1
      near.push(toXY(p.x / l, p.y / l))
    }
  }
  const lines: ReactElement[] = []
  const curve = (pts: [number, number][], key: string, strong = false) => {
    let seg: string[] = []
    const out: ReactElement[] = []
    const flush = (n: number) => {
      if (seg.length > 1) out.push(<polyline key={`${key}-${n}`} points={seg.join(' ')} fill="none" stroke="var(--fig-muted)" strokeWidth={strong ? 1.6 : 0.9} />)
      seg = []
    }
    pts.forEach(([lon, lat], n) => {
      const p = P(lon, lat)
      if (p.visible) seg.push(toXY(p.x, p.y))
      else flush(n)
    })
    flush(pts.length)
    lines.push(...out)
  }
  for (let lon = -180; lon < 180; lon += 30) curve(Array.from({ length: 37 }, (_, i) => [lon, -90 + 5 * i] as [number, number]), `m${lon}`, lon === 0)
  for (let lat = -60; lat <= 60; lat += 30) curve(Array.from({ length: 73 }, (_, i) => [-180 + 5 * i, lat] as [number, number]), `p${lat}`, lat === 0)
  const mid = P(0, 0)
  // the trace of the point facing Earth, over the slider's whole range
  const trace: string[] = []
  for (let d = 0; d <= 110; d += 0.5) trace.push(`${(60 + 5 * lonOf(d)).toFixed(1)},${(60 - 5 * latOf(d)).toFixed(1)}`)
  const side = (x: number, pos: string, neg: string) => (Math.abs(x) < 0.05 ? '' : x > 0 ? pos : neg)
  const lonWord = side(lon0, tc(L('east', 'timur')), tc(L('west', 'barat')))
  const latWord = side(lat0, tc(L('north', 'utara')), tc(L('south', 'selatan')))
  return (
    <Frame name="mnlibration">
      <div className="chips">
        {(
          [
            ['both', L('both', 'keduanya')],
            ['lon', L('longitude only', 'bujur saja')],
            ['lat', L('latitude only', 'lintang saja')],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" className={`chip${mode === k ? ' on' : ''}`} aria-pressed={mode === k} onClick={() => setMode(k)}>
            {tc(label)}
          </button>
        ))}
        <button type="button" className={`chip${big ? ' on' : ''}`} aria-pressed={big} onClick={() => setBig((b) => !b)}>
          {tc(L('draw it 4 times larger', 'gambar 4 kali lebih besar'))}
        </button>
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('day', 'hari ke'))} <b>{fx(t, sep, 1)}</b>
          <input type="range" min={0} max={110} step={0.25} value={t} aria-label={tc(L('days', 'hari'))} onChange={(e) => setT(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} 240`}
        role="img"
        aria-label={tc(
          L(
            `The Moon as seen from Earth with a grid of meridians and parallels. Its middle has moved ${fx(lon0, '.', 1)} degrees in longitude and ${fx(lat0, '.', 1)} degrees in latitude; the shaded strips beyond the near side are parts of the far side that show now.`,
            `Bulan dilihat dari Bumi dengan jaring meridian dan garis lintang. Titik tengahnya bergeser ${fx(lon0, ',', 1)} derajat dalam bujur dan ${fx(lat0, ',', 1)} derajat dalam lintang; jalur berarsir di luar sisi dekat adalah bagian sisi jauh yang kini tampak.`,
          ),
        )}
        style={{ width: '100%', maxWidth: 340, display: 'block', margin: '6px auto' }}
      >
        <circle cx={cx} cy={cy} r={R} fill="var(--fig-b)" fillOpacity={0.85} />
        <polygon points={near.join(' ')} fill="var(--surface)" />
        <polygon points={near.join(' ')} fill="var(--fig-muted)" fillOpacity={0.25} />
        {lines}
        {mid.visible && <circle cx={cx + R * mid.x} cy={cy - R * mid.y} r={5} fill="var(--fig-a)" stroke="var(--text)" strokeWidth={1} />}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--text)" strokeWidth={1.4} />
        <circle cx={cx} cy={cy} r={2} fill="var(--text)" />
      </svg>
      <div className="inrow" style={{ alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <svg viewBox="0 0 120 120" role="img" aria-label={tc(L('The path of the point facing Earth over the 110 days, in degrees of longitude and latitude.', 'Lintasan titik yang menghadap Bumi selama 110 hari, dalam derajat bujur dan lintang.'))} style={{ width: 120, height: 120 }}>
          <rect x={20} y={20} width={80} height={80} fill="none" stroke="var(--border)" />
          <line x1={20} y1={60} x2={100} y2={60} stroke="var(--fig-muted)" strokeDasharray="2 3" />
          <line x1={60} y1={20} x2={60} y2={100} stroke="var(--fig-muted)" strokeDasharray="2 3" />
          <polyline points={trace.join(' ')} fill="none" stroke="var(--fig-a)" strokeWidth={1} />
          <circle cx={60 + 5 * lon0} cy={60 - 5 * lat0} r={4} fill="var(--fig-b)" />
          <text x={60} y={14} textAnchor="middle" fontSize={10} fill="var(--fig-muted)">
            8°
          </text>
        </svg>
        <div className="small" style={{ maxWidth: 180 }}>
          {tc(L('The middle point of the near side wanders inside a box about 8° each way.', 'Titik tengah sisi dekat berkelana di dalam kotak sekitar 8° ke setiap arah.'))}
        </div>
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('in longitude', 'dalam bujur'))} <Tex src={`${tsg(lon0, sep)}^\\circ`} /> {lonWord && `(${lonWord})`}, {tc(L('in latitude', 'dalam lintang'))} <Tex src={`${tsg(lat0, sep)}^\\circ`} /> {latWord && `(${latWord})`}
        </p>
        <p className="small">
          {tc(
            mode === 'lat'
              ? L(`The Moon's equator is tilted ${fx(6.68, sep, 2)}° to its orbit, so we look over the north pole for half of each ${fx(DRACONIC_MONTH, sep, 2)}-day draconic month and under the south pole for the other half.`, `Khatulistiwa Bulan miring ${fx(6.68, sep, 2)}° terhadap orbitnya, sehingga kita melihat melewati kutub utara selama setengah bulan drakonik ${fx(DRACONIC_MONTH, sep, 2)} hari dan melewati kutub selatan pada setengah lainnya.`)
              : L(`The Moon turns at a steady rate but moves faster near perigee, every ${fx(ANOMALISTIC_MONTH, sep, 2)} days, so its turning runs behind and then ahead of its motion and it seems to shake its head.`, `Bulan berputar dengan laju tetap, tetapi bergerak lebih cepat di dekat perigee, setiap ${fx(ANOMALISTIC_MONTH, sep, 2)} hari, sehingga putarannya tertinggal lalu mendahului geraknya dan Bulan seolah menggeleng.`),
          )}
          {big ? tc(L(' The angles are drawn 4 times larger, so the strips can be seen.', ' Sudutnya digambar 4 kali lebih besar agar jalurnya terlihat.')) : tc(L(' At true size the strips are thin, because they lie at the edge, where the view is foreshortened.', ' Pada ukuran sebenarnya jalurnya tipis, karena letaknya di tepi, tempat pandangan memendek.'))}
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. the path around the Sun */

export function MoonPath() {
  const { tc } = useI18n()
  const sep = useSep()
  const [k, setK] = useState(1)
  const kind = pathKind(k)
  const W = 300
  // a quarter of the year, the Sun in the corner
  const R = 149.6e6
  const lo = -0.06 * R
  const hi = 1.12 * R
  const s = W / (hi - lo)
  const X = (x: number) => (x - lo) * s
  const Y = (y: number) => (hi - y) * s
  const pathPts: string[] = []
  const orbitPts: string[] = []
  for (let d = 0; d <= 91.3; d += 0.25) {
    const [x, y] = pathPoint(d, k)
    pathPts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`)
    const [ox, oy] = pathPoint(d, 0)
    orbitPts.push(`${X(ox).toFixed(1)},${Y(oy).toFixed(1)}`)
  }
  // the bend over one month, from new moon
  const PW = 300
  const PH = 120
  const bends = Array.from({ length: 241 }, (_, i) => pathBend((i / 240) * SYNODIC_MONTH, k))
  const top = Math.max(...bends, 0.5) * 1.1
  const bot = Math.min(...bends, -0.3) * 1.1
  const px = (i: number) => 34 + (i / 240) * (PW - 44)
  const py = (v: number) => 8 + ((top - v) / (top - bot)) * (PH - 26)
  const segs: ReactElement[] = []
  for (let i = 0; i < 240; i++) {
    const up = (bends[i] + bends[i + 1]) / 2 >= 0
    segs.push(<line key={i} x1={px(i)} y1={py(bends[i])} x2={px(i + 1)} y2={py(bends[i + 1])} stroke={up ? 'var(--fig-a)' : 'var(--fig-b)'} strokeWidth={2.2} />)
  }
  const msg =
    kind === 'convex'
      ? L('The path always bends toward the Sun, even at new moon. It never loops and never bends away.', 'Lintasannya selalu melengkung ke arah Matahari, bahkan saat bulan baru. Lintasannya tidak pernah membentuk simpul dan tidak pernah melengkung menjauh.')
      : kind === 'wavy'
        ? L('Around new moon the path now bends away from the Sun for a while: it is wavy, but it still goes forward.', 'Di sekitar bulan baru lintasannya kini melengkung menjauhi Matahari untuk sementara: lintasannya bergelombang, tetapi tetap bergerak maju.')
        : L('Around new moon the Moon would move backward for a while and draw a loop.', 'Di sekitar bulan baru Bulan akan bergerak mundur sesaat dan membentuk simpul.')
  return (
    <Frame name="mnpath">
      <div className="chips">
        {[1, 10, 35].map((v) => (
          <button key={v} type="button" className={`chip${k === v ? ' on' : ''}`} aria-pressed={k === v} onClick={() => setK(v)}>
            {v === 1 ? tc(L('real distance', 'jarak sebenarnya')) : `×${v}`}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('Earth–Moon distance', 'jarak Bumi–Bulan'))} <b>×{fx(k, sep, 1)}</b>
          <input type="range" min={1} max={40} step={0.5} value={k} aria-label={tc(L('the Earth–Moon distance, as a multiple of the real one', 'jarak Bumi–Bulan, sebagai kelipatan jarak sebenarnya'))} onChange={(e) => setK(Number(e.target.value))} />
        </label>
      </div>
      <svg
        viewBox={`0 0 ${W} ${W}`}
        role="img"
        aria-label={tc(
          L(
            `A quarter of a year of the Moon's path around the Sun, with the Earth–Moon distance multiplied by ${fx(k, '.', 1)}, next to Earth's orbit. ${msg.en}`,
            `Seperempat tahun lintasan Bulan mengelilingi Matahari, dengan jarak Bumi–Bulan dikali ${fx(k, ',', 1)}, di samping orbit Bumi. ${msg.id}`,
          ),
        )}
        style={{ width: '100%', maxWidth: 320, display: 'block', margin: '6px auto' }}
      >
        <polyline points={orbitPts.join(' ')} fill="none" stroke="var(--fig-a)" strokeWidth={1.2} strokeDasharray="4 4" />
        <polyline points={pathPts.join(' ')} fill="none" stroke="var(--fig-b)" strokeWidth={1.6} />
        <circle cx={X(0)} cy={Y(0)} r={9} fill="var(--fig-c)" stroke="var(--text)" strokeWidth={1} />
        <text x={X(0) + 14} y={Y(0) - 6} fontSize={12} fill="var(--text)">
          {tc(L('Sun', 'Matahari'))}
        </text>
      </svg>
      <svg
        viewBox={`0 0 ${PW} ${PH}`}
        role="img"
        aria-label={tc(L('How strongly the path bends toward the Sun over one month from new moon: above the line it bends toward the Sun, below it bends away.', 'Seberapa kuat lintasan melengkung ke arah Matahari selama satu bulan sejak bulan baru: di atas garis melengkung ke arah Matahari, di bawahnya melengkung menjauh.'))}
        style={{ width: '100%', maxWidth: 360, display: 'block', margin: '6px auto' }}
      >
        <line x1={34} y1={py(0)} x2={PW - 10} y2={py(0)} stroke="var(--fig-muted)" strokeDasharray="3 3" />
        <line x1={34} y1={py(1)} x2={PW - 10} y2={py(1)} stroke="var(--fig-a)" strokeOpacity={0.4} strokeDasharray="1 4" />
        {segs}
        <text x={30} y={py(0) + 4} textAnchor="end" fontSize={10} fill="var(--fig-muted)">
          0
        </text>
        <text x={30} y={py(1) + 4} textAnchor="end" fontSize={10} fill="var(--fig-a)">
          1
        </text>
        <text x={px(0)} y={PH - 4} fontSize={10} fill="var(--fig-muted)">
          {tc(L('new moon', 'bulan baru'))}
        </text>
        <text x={px(120)} y={PH - 4} textAnchor="middle" fontSize={10} fill="var(--fig-muted)">
          {tc(L('full moon', 'purnama'))}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p className={kind === 'convex' ? 'okline' : undefined}>{tc(msg)}</p>
        <p className="small">
          <Rich
            text={tc(
              L(
                `The lower graph is the bend of the path compared with the bend of Earth's orbit ($1$). The Sun pulls on the Moon about $${tn(sunPullRatio(), sep, 1)}$ times as hard as Earth does, so the path bends toward the Sun all month. It would start to wave only past $${tn(convexLimit(), sep, 2)}$ times the real distance, and loop past $${tn(loopLimit(), sep, 1)}$ times, keeping the month the same.`,
                `Grafik bawah adalah lengkungan lintasan dibandingkan dengan lengkungan orbit Bumi ($1$). Matahari menarik Bulan sekitar $${tn(sunPullRatio(), sep, 1)}$ kali lebih kuat daripada Bumi, sehingga lintasannya melengkung ke arah Matahari sepanjang bulan. Lintasan itu baru mulai bergelombang setelah $${tn(convexLimit(), sep, 2)}$ kali jarak sebenarnya, dan membentuk simpul setelah $${tn(loopLimit(), sep, 1)}$ kali, dengan lama sebulan tetap sama.`,
              ),
            )}
          />
        </p>
      </div>
    </Frame>
  )
}
