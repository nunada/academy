import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  SOLID_IDS,
  counts,
  cube,
  dodecahedron,
  edgesOf,
  icosahedron,
  octahedron,
  possible,
  proofSteps,
  regular,
  solidOf,
  tetrahedron,
  third,
  totalDefect,
  truncate,
  view,
  type Counts,
  type PlatonicName,
  type Solid,
  type SolidId,
} from '../../lib/euler'
import { Frame, L, Tex, useSep } from './widgetKit'

/* ------------------------------------------------------------------------ words */

const SOLID_NAME: Record<SolidId, Loc> = {
  tetrahedron: L('tetrahedron', 'tetrahedron'),
  cube: L('cube', 'kubus'),
  octahedron: L('octahedron', 'oktahedron'),
  dodecahedron: L('dodecahedron', 'dodekahedron'),
  icosahedron: L('icosahedron', 'ikosahedron'),
  pyramid4: L('square pyramid', 'limas persegi'),
  prism5: L('pentagonal prism', 'prisma segi lima'),
  bipyramid3: L('triangular bipyramid', 'limas ganda segitiga'),
  antiprism4: L('square antiprism', 'antiprisma persegi'),
  soccer: L('soccer ball', 'bola sepak'),
  frame: L('picture frame', 'bingkai foto'),
}
const PLATONIC_NAME: Record<PlatonicName, Loc> = {
  tetrahedron: SOLID_NAME.tetrahedron,
  cube: SOLID_NAME.cube,
  octahedron: SOLID_NAME.octahedron,
  dodecahedron: SOLID_NAME.dodecahedron,
  icosahedron: SOLID_NAME.icosahedron,
}
/** the name of a polygon with n sides, singular and plural */
const POLYGON: Record<number, [Loc, Loc]> = {
  3: [L('triangle', 'segitiga'), L('triangles', 'segitiga')],
  4: [L('quadrilateral', 'segi empat'), L('quadrilaterals', 'segi empat')],
  5: [L('pentagon', 'segi lima'), L('pentagons', 'segi lima')],
  6: [L('hexagon', 'segi enam'), L('hexagons', 'segi enam')],
  8: [L('octagon', 'segi delapan'), L('octagons', 'segi delapan')],
  10: [L('decagon', 'segi sepuluh'), L('decagons', 'segi sepuluh')],
}
const PLATONIC_FACE: Record<number, Loc> = { 3: L('triangles', 'segitiga'), 4: L('squares', 'persegi'), 5: L('pentagons', 'segi lima'), 6: L('hexagons', 'segi enam') }

type TC = (l: Loc) => string

/** "6 quadrilaterals" or "12 pentagons and 20 hexagons" */
function faceList(c: Counts, tc: TC): string {
  const parts = Object.entries(c.faceSides)
    .map(([k, m]) => [Number(k), m] as [number, number])
    .sort((a, b) => a[0] - b[0])
    .map(([k, m]) => `${m} ${tc(POLYGON[k]?.[m === 1 ? 0 : 1] ?? L(`${k}-gons`, `segi-${k}`))}`)
  return parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${tc(L('and', 'dan'))} ${parts[parts.length - 1]}`
}
/** "3 edges at every corner" or "3 or 4 edges at a corner" */
function degreeList(c: Counts, tc: TC): string {
  const ds = Object.keys(c.degrees).map(Number).sort((a, b) => a - b)
  if (ds.length === 1) return tc(L(`${ds[0]} edges at every corner`, `${ds[0]} rusuk di setiap titik sudut`))
  return tc(L(`${ds.slice(0, -1).join(', ')} or ${ds[ds.length - 1]} edges at a corner`, `${ds.slice(0, -1).join(', ')} atau ${ds[ds.length - 1]} rusuk di satu titik sudut`))
}

/** V − E + F = 8 − 12 + 6 = 2 */
const eulerTex = (c: { V: number; E: number; F: number }) => {
  const n = (x: number) => (x < 0 ? `(${x})` : `${x}`)
  return `V-E+F=${n(c.V)}-${n(c.E)}+${n(c.F)}=${c.V - c.E + c.F}`
}

/* ------------------------------------------------------------------------ a solid drawn as a wire model */

function Wire({ solid, yaw, pitch = 0.42, size = 240, label }: { solid: Solid; yaw: number; pitch?: number; size?: number; label: string }) {
  const v = view(solid, yaw, pitch)
  const R = Math.max(...v.pts.map((p) => Math.hypot(p[0], p[1])), 1e-9)
  const k = (size / 2 - 14) / R
  const X = (i: number) => size / 2 + v.pts[i][0] * k
  const Y = (i: number) => size / 2 + v.pts[i][1] * k
  // which faces each edge belongs to, to tell the edges in front from those behind
  const sideOf = new Map<string, number[]>()
  solid.faces.forEach((f, fi) =>
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length]
      const key = a < b ? `${a},${b}` : `${b},${a}`
      sideOf.set(key, [...(sideOf.get(key) ?? []), fi])
    }),
  )
  const edges = edgesOf(solid)
  const shown = (a: number, b: number) => (sideOf.get(`${a},${b}`) ?? []).some((fi) => v.front[fi])
  const order = solid.faces.map((f, fi) => ({ fi, d: f.reduce((s, i) => s + v.depth[i], 0) / f.length })).sort((a, b) => b.d - a.d)
  // with two or more kinds of face, the faces with the fewest sides get the second color (the pentagons of a soccer ball)
  const fewest = Math.min(...solid.faces.map((f) => f.length))
  const mixed = solid.faces.some((f) => f.length !== fewest)
  const tint = (fi: number) => (mixed && solid.faces[fi].length === fewest ? 'var(--fig-b)' : 'var(--fig-a)')
  const cornerSeen = solid.verts.map(() => false)
  solid.faces.forEach((f, fi) => v.front[fi] && f.forEach((i) => (cornerSeen[i] = true)))
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: size, display: 'block', margin: '6px auto' }}>
      {edges
        .filter(([a, b]) => !shown(a, b))
        .map(([a, b]) => (
          <line key={`b${a}-${b}`} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
        ))}
      {order
        .filter(({ fi }) => v.front[fi])
        .map(({ fi }) => (
          <polygon key={`f${fi}`} points={solid.faces[fi].map((i) => `${X(i).toFixed(1)},${Y(i).toFixed(1)}`).join(' ')} fill={tint(fi)} fillOpacity={mixed && solid.faces[fi].length === fewest ? 0.4 : 0.16} stroke="var(--fig-a)" strokeWidth={1.8} strokeLinejoin="round" />
        ))}
      {solid.verts.map((_, i) =>
        cornerSeen[i] ? <circle key={`v${i}`} cx={X(i)} cy={Y(i)} r={2.6} fill="var(--text)" /> : null,
      )}
    </svg>
  )
}

function TurnSlider({ turn, setTurn }: { turn: number; setTurn: (t: number) => void }) {
  const { tc } = useI18n()
  return (
    <label className="lbl slider">
      {tc(L('turn', 'putar'))} <b>{turn}°</b>
      <input type="range" min={0} max={360} step={5} value={turn} aria-label={tc(L('turn the solid', 'putar bangun'))} onChange={(e) => setTurn(Number(e.target.value))} />
    </label>
  )
}

/* ------------------------------------------------------------------------ count a solid */

export function EulerSolid() {
  const { tc } = useI18n()
  const sep = useSep()
  const [id, setId] = useState<SolidId>('cube')
  const [turn, setTurn] = useState(25)
  const solid = solidOf(id)
  const c = counts(solid)
  const defect = totalDefect(solid)
  return (
    <Frame name="eusolid">
      <div className="chips">
        {SOLID_IDS.map((s) => (
          <button key={s} className={`chip ${s === id ? 'on' : ''}`} aria-pressed={s === id} onClick={() => setId(s)}>
            {tc(SOLID_NAME[s])}
          </button>
        ))}
      </div>
      <Wire solid={solid} yaw={(turn * Math.PI) / 180} label={tc(L(`A ${tc(SOLID_NAME[id])} drawn as a wire model`, `Model kawat ${tc(SOLID_NAME[id])}`))} />
      <div className="amctl">
        <TurnSlider turn={turn} setTurn={setTurn} />
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('Vertices', 'Titik sudut'))} <b>{c.V}</b>, {tc(L('edges', 'rusuk'))} <b>{c.E}</b>, {tc(L('faces', 'sisi'))} <b>{c.F}</b>.
        </p>
        <p>
          <Tex src={eulerTex(c)} />
        </p>
        <p className="small">
          {tc(L('Faces', 'Sisi'))}: {faceList(c, tc)}; {degreeList(c, tc)}. {tc(L('Angle defects add up to', 'Jumlah defek sudut'))} {Math.round(defect).toString().replace('.', sep)}°.
        </p>
        {c.chi !== 2 && (
          <p className="small">
            {tc(L('The frame has a hole through it, so the count is 0, not 2: every hole takes 2 away.', 'Bingkai ini berlubang tembus, sehingga hasilnya 0, bukan 2: setiap lubang mengurangi 2.'))}
          </p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the missing count */

type Which = 'V' | 'E' | 'F'

export function EulerFind() {
  const { tc } = useI18n()
  const [which, setWhich] = useState<Which>('V')
  const [vals, setVals] = useState<Record<Which, number | null>>({ V: 12, E: 24, F: 10 })
  const known = { V: which === 'V' ? undefined : vals.V ?? undefined, E: which === 'E' ? undefined : vals.E ?? undefined, F: which === 'F' ? undefined : vals.F ?? undefined }
  const all = third(known)
  const verdict = all ? possible(all.V, all.E, all.F) : null
  const NAME: Record<Which, Loc> = { V: L('vertices V', 'titik sudut V'), E: L('edges E', 'rusuk E'), F: L('faces F', 'sisi F') }
  const FORMULA: Record<Which, string> = { V: 'V=2+E-F', E: 'E=V+F-2', F: 'F=2-V+E' }
  return (
    <Frame name="eufind">
      <div className="chips">
        {(['V', 'E', 'F'] as Which[]).map((w) => (
          <button key={w} className={`chip ${w === which ? 'on' : ''}`} aria-pressed={w === which} onClick={() => setWhich(w)}>
            {tc(L('find', 'cari'))} {tc(NAME[w])}
          </button>
        ))}
      </div>
      <div className="inrow">
        {(['V', 'E', 'F'] as Which[])
          .filter((w) => w !== which)
          .map((w) => (
            <label key={w} className="lbl">
              {tc(NAME[w])}{' '}
              <input
                type="number"
                min={1}
                max={999}
                value={vals[w] ?? ''}
                style={{ width: '5.5em' }}
                onChange={(e) => {
                  const k = Number(e.target.value)
                  setVals({ ...vals, [w]: e.target.value !== '' && Number.isInteger(k) && k >= 1 && k <= 999 ? k : null })
                }}
              />
            </label>
          ))}
      </div>
      <div className="wgtout" aria-live="polite">
        {all ? (
          <>
            <p>
              <Tex src={`${FORMULA[which]}=${all[which]}`} />
            </p>
            <p>
              <Tex src={eulerTex(all)} />
            </p>
            {verdict === 'ok' && (
              <p className="okline">
                {tc(L('A convex solid with these counts exists: every face can have three or more edges and every corner three or more.', 'Ada bangun ruang konveks dengan banyak seperti ini: setiap sisi dapat memiliki tiga rusuk atau lebih dan setiap titik sudut tiga atau lebih.'))}
              </p>
            )}
            {verdict === 'small' && <p>{tc(L('A count must be a whole number above 0, so no solid has these numbers.', 'Banyaknya harus bilangan bulat lebih dari 0, sehingga tidak ada bangun ruang dengan bilangan ini.'))}</p>}
            {verdict === 'faces' && (
              <p>
                {tc(L(`No solid: ${all.F} faces need at least ${Math.ceil((3 * all.F) / 2)} edges, because every face has three edges or more and every edge borders two faces.`, `Tidak ada bangun ruang: ${all.F} sisi memerlukan sedikitnya ${Math.ceil((3 * all.F) / 2)} rusuk, karena setiap sisi memiliki tiga rusuk atau lebih dan setiap rusuk membatasi dua sisi.`))}
              </p>
            )}
            {verdict === 'corners' && (
              <p>
                {tc(L(`No solid: ${all.V} corners need at least ${Math.ceil((3 * all.V) / 2)} edges, because three edges or more meet at every corner and every edge has two ends.`, `Tidak ada bangun ruang: ${all.V} titik sudut memerlukan sedikitnya ${Math.ceil((3 * all.V) / 2)} rusuk, karena tiga rusuk atau lebih bertemu di setiap titik sudut dan setiap rusuk memiliki dua ujung.`))}
              </p>
            )}
          </>
        ) : (
          <p>{tc(L('Type the two counts you know.', 'Ketik dua banyak yang diketahui.'))}</p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ the proof, step by step */

const PROOF_SOLIDS: SolidId[] = ['tetrahedron', 'cube', 'pyramid4', 'octahedron', 'prism5', 'icosahedron']

export function EulerProof() {
  const { tc } = useI18n()
  const [id, setId] = useState<SolidId>('cube')
  const [k, setK] = useState(0)
  const steps = useMemo(() => {
    const s = solidOf(id)
    // the outline is the face with the most sides, so a pyramid is seen through its base
    let top = 0
    s.faces.forEach((f, i) => {
      if (f.length > s.faces[top].length) top = i
    })
    return proofSteps(s, top)
  }, [id])
  const N = steps.length - 1
  const step = steps[Math.min(k, N)]
  const prev = k > 0 ? steps[k - 1] : null
  const net = step.net
  const S = 240
  const X = (i: number) => S / 2 + net.pts[i][0] * (S / 2 - 16)
  const Y = (i: number) => S / 2 - net.pts[i][1] * (S / 2 - 16)
  const mv = step.move
  const fresh = mv.k === 'diagonal' ? `${mv.edge[0]},${mv.edge[1]}` : ''
  const gone: [number, number][] = mv.k === 'edge' ? [mv.edge] : mv.k === 'ear' ? mv.edges : []
  const say = (() => {
    switch (mv.k) {
      case 'flat':
        return tc(L('One face is taken out and the rest is stretched flat: that face is now the outline, every other face a region inside it.', 'Satu sisi diambil dan sisanya diregangkan menjadi datar: sisi itu kini menjadi garis tepi, setiap sisi lain menjadi daerah di dalamnya.'))
      case 'diagonal':
        return tc(L('A diagonal cuts a region in two: one more edge and one more region, so V − E + F does not change.', 'Sebuah diagonal membelah satu daerah menjadi dua: satu rusuk dan satu daerah bertambah, sehingga V − E + F tidak berubah.'))
      case 'edge':
        return tc(L('A triangle on the outside loses its outer edge: one edge and one region fewer.', 'Segitiga di tepi kehilangan rusuk luarnya: satu rusuk dan satu daerah berkurang.'))
      default:
        return tc(L('A triangle with two outer edges goes with the corner between them: one corner, two edges and one region fewer.', 'Segitiga dengan dua rusuk luar dibuang bersama titik sudut di antaranya: satu titik sudut, dua rusuk, dan satu daerah berkurang.'))
    }
  })()
  return (
    <Frame name="euproof">
      <div className="chips">
        {PROOF_SOLIDS.map((s) => (
          <button
            key={s}
            className={`chip ${s === id ? 'on' : ''}`}
            aria-pressed={s === id}
            onClick={() => {
              setId(s)
              setK(0)
            }}
          >
            {tc(SOLID_NAME[s])}
          </button>
        ))}
      </div>
      <div className="inrow">
        <button className="btn ghost" onClick={() => setK(0)} disabled={k === 0}>
          {tc(L('start', 'awal'))}
        </button>
        <button className="btn soft" onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0} aria-label={tc(L('Previous step', 'Langkah sebelumnya'))}>
          ◀
        </button>
        <button className="btn soft" onClick={() => setK(Math.min(N, k + 1))} disabled={k === N} aria-label={tc(L('Next step', 'Langkah berikutnya'))}>
          ▶
        </button>
        <button className="btn ghost" onClick={() => setK(N)} disabled={k === N}>
          {tc(L('finish', 'selesai'))}
        </button>
      </div>
      <label className="lbl slider">
        {tc(L('step', 'langkah'))} <b>{k}</b> / {N}
        <input type="range" min={0} max={N} value={k} aria-label={tc(L('step', 'langkah'))} aria-valuetext={`${tc(L('step', 'langkah'))} ${k} ${tc(L('of', 'dari'))} ${N}`} onChange={(e) => setK(Number(e.target.value))} />
      </label>
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={tc(L('The flattened solid: corners, edges and the regions between them', 'Bangun yang diratakan: titik sudut, rusuk, dan daerah di antaranya'))} style={{ width: '100%', maxWidth: 280, display: 'block', margin: '6px auto' }}>
        {net.faces.map((f, i) => (
          <polygon key={`r${i}`} points={f.map((v) => `${X(v).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="var(--fig-a)" fillOpacity={0.13} stroke="none" />
        ))}
        {prev &&
          gone.map(([a, b]) => <line key={`g${a}-${b}`} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="4 4" />)}
        {net.edges.map(([a, b]) => {
          const hot = `${a},${b}` === fresh
          return <line key={`e${a}-${b}`} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke={hot ? 'var(--fig-result)' : 'var(--fig-a)'} strokeWidth={hot ? 3 : 1.8} />
        })}
        {net.pts.map((_, i) => (net.alive[i] ? <circle key={`p${i}`} cx={X(i)} cy={Y(i)} r={3} fill="var(--text)" /> : null))}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>{say}</p>
        <p>
          <Tex src={eulerTex(step)} />
        </p>
        {k === N && (
          <p className="okline">
            {tc(L('One triangle is left, 3 − 3 + 1 = 1. Put back the face taken out at the start, and the solid has V − E + F = 1 + 1 = 2.', 'Tersisa satu segitiga, 3 − 3 + 1 = 1. Kembalikan sisi yang diambil di awal, dan bangun itu memiliki V − E + F = 1 + 1 = 2.'))}
          </p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ cutting corners */

const CUT_SOLIDS: [SolidId, () => Solid][] = [
  ['tetrahedron', tetrahedron],
  ['cube', cube],
  ['octahedron', octahedron],
  ['dodecahedron', dodecahedron],
  ['icosahedron', icosahedron],
]
const cutMemo = new Map<string, Solid>()

export function EulerCut() {
  const { tc } = useI18n()
  const [id, setId] = useState<SolidId>('icosahedron')
  const [k, setK] = useState(12)
  const [turn, setTurn] = useState(20)
  const base = solidOf(id)
  const n = base.verts.length
  const kk = Math.min(k, n)
  const key = `${id}:${kk}`
  let solid = cutMemo.get(key)
  if (!solid) {
    solid = truncate(base, base.verts.map((_, i) => i < kk))
    cutMemo.set(key, solid)
  }
  const c0 = counts(base)
  const c = counts(solid)
  const d = Number(Object.keys(c0.degrees)[0])
  return (
    <Frame name="eucut">
      <div className="chips">
        {CUT_SOLIDS.map(([s]) => (
          <button
            key={s}
            className={`chip ${s === id ? 'on' : ''}`}
            aria-pressed={s === id}
            onClick={() => {
              setId(s)
              setK(solidOf(s).verts.length)
            }}
          >
            {tc(SOLID_NAME[s])}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          {tc(L('corners cut off', 'titik sudut dipotong'))} <b>{kk}</b> / {n}
          <input type="range" min={0} max={n} value={kk} aria-label={tc(L('corners cut off', 'titik sudut dipotong'))} onChange={(e) => setK(Number(e.target.value))} />
        </label>
      </div>
      <Wire solid={solid} yaw={(turn * Math.PI) / 180} label={tc(L(`A ${tc(SOLID_NAME[id])} with ${kk} corners cut off`, `${tc(SOLID_NAME[id])} dengan ${kk} titik sudut dipotong`))} />
      <div className="amctl">
        <TurnSlider turn={turn} setTurn={setTurn} />
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L(`Each cut corner has ${d} edges: it adds ${d - 1} corners, ${d} edges and 1 face.`, `Setiap titik sudut yang dipotong memiliki ${d} rusuk: menambah ${d - 1} titik sudut, ${d} rusuk, dan 1 sisi.`))}
        </p>
        <p>
          <Tex src={`V=${c0.V}+${kk}\\cdot${d - 1}=${c.V}`} />
        </p>
        <p>
          <Tex src={`E=${c0.E}+${kk}\\cdot${d}=${c.E}`} />
        </p>
        <p>
          <Tex src={`F=${c0.F}+${kk}=${c.F}`} />
        </p>
        <p>
          <Tex src={eulerTex(c)} />
        </p>
        <p className="small">
          {tc(L('Faces', 'Sisi'))}: {faceList(c, tc)}.
        </p>
        {id === 'icosahedron' && kk === n && (
          <p className="okline">{tc(L('Every corner cut: the soccer ball, 12 pentagons and 20 hexagons.', 'Semua titik sudut dipotong: bola sepak, 12 segi lima dan 20 segi enam.'))}</p>
        )}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ only five */

const P_Q = [3, 4, 5, 6]
const PLATONIC_SOLID: Record<PlatonicName, () => Solid> = { tetrahedron, cube, octahedron, dodecahedron, icosahedron }

export function EulerPlatonic() {
  const { tc } = useI18n()
  const [pq, setPq] = useState<[number, number]>([5, 3])
  const r = regular(pq[0], pq[1])
  const shape = useMemo(() => (r.name ? PLATONIC_SOLID[r.name]() : null), [r.name])
  const [p, q] = pq
  return (
    <Frame name="euplatonic">
      <div className="gridwrap">
        <table className="eupq">
          <thead>
            <tr>
              <th scope="col">{tc(L('faces ↓ · at a corner →', 'sisi ↓ · di satu titik sudut →'))}</th>
              {P_Q.map((qq) => (
                <th key={qq} scope="col">
                  {qq}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {P_Q.map((pp) => (
              <tr key={pp}>
                <th scope="row">{tc(PLATONIC_FACE[pp])}</th>
                {P_Q.map((qq) => {
                  const x = regular(pp, qq)
                  const on = pp === p && qq === q
                  return (
                    <td key={qq}>
                      <button
                        className={`chip ${on ? 'on' : ''}`}
                        aria-pressed={on}
                        aria-label={tc(L(`${qq} ${tc(PLATONIC_FACE[pp])} at each corner`, `${qq} ${tc(PLATONIC_FACE[pp])} di setiap titik sudut`))}
                        onClick={() => setPq([pp, qq])}
                      >
                        {x.kind === 'solid' ? '✓' : x.kind === 'flat' ? '▱' : '·'}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shape && <Wire solid={shape} yaw={0.45} size={200} label={tc(r.name ? PLATONIC_NAME[r.name] : L('', ''))} />}
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`${q}\\cdot\\left(180^\\circ-\\frac{360^\\circ}{${p}}\\right)=${r.angleSum}^\\circ`} />
        </p>
        {r.kind === 'solid' && (
          <>
            <p className="okline">
              {tc(L(`Less than 360°: the faces fold up into a solid, the ${tc(PLATONIC_NAME[r.name!])}.`, `Kurang dari 360°: sisi-sisinya terlipat menjadi bangun ruang, yaitu ${tc(PLATONIC_NAME[r.name!])}.`))}
            </p>
            <p>
              <Tex src={`E=\\frac{2pq}{2p+2q-pq}=${r.E}`} />
            </p>
            <p>
              <Tex src={`V=\\frac{2E}{q}=${r.V},\\ F=\\frac{2E}{p}=${r.F}`} />
            </p>
          </>
        )}
        {r.kind === 'flat' && <p>{tc(L('Exactly 360°: the faces lie flat and tile the plane, with no corner to fold.', 'Tepat 360°: sisi-sisinya rata dan menutupi bidang, tanpa titik sudut yang terlipat.'))}</p>}
        {r.kind === 'none' && <p>{tc(L('More than 360°: the faces do not fit around one corner at all.', 'Lebih dari 360°: sisi-sisinya sama sekali tidak muat di sekitar satu titik sudut.'))}</p>}
      </div>
    </Frame>
  )
}
