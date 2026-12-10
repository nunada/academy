import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import {
  FUNCS,
  FUNC_KEYS,
  LIMITS,
  LIMIT_KEYS,
  POWERS,
  TERMS,
  TERM_KEYS,
  equalSum,
  gnomon,
  norm,
  partition,
  pieces,
  powerSum,
  range,
  riemann,
  ruleRows,
  sumOf,
  sumTex,
  termTex,
  termsFor,
  widths,
  type FuncKey,
  type LimitKey,
  type PartitionKey,
  type PointRule,
  type Power,
  type RuleRow,
  type SampleRule,
  type TermKey,
} from '../../lib/sigma'
import { Frame, L, Tex, groupNumber, useSep } from './widgetKit'
import { Range } from '../RangeInput'

/** The six widgets of the "Sigma Notation and Limits of Finite Sums" article. */

/** At most `d` decimals, no trailing zeros, with the reader's decimal mark. */
const num = (x: number, sep: string, d = 4): string => {
  const s = String(Number((Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d)))
  return sep === ',' ? s.replace('.', ',') : s
}
/** The same for running text, with a true minus sign. */
const txt = (x: number, sep: string, d = 4): string => num(x, sep, d).replace(/^-/, '−')
/** Σ_{k=m}^{n} body */
const sigma = (m: number | string, n: number | string, body: string) => `\\sum_{k=${m}}^{${n}} ${body}`

function Chips<T extends string | number>({ label, value, options, onChange }: { label: Loc; value: T; options: { key: T; label: ReactNode }[]; onChange: (k: T) => void }) {
  const { tc } = useI18n()
  return (
    <div className="chips" role="group" aria-label={tc(label)}>
      {options.map((o) => (
        <button key={o.key} type="button" className={`chip${value === o.key ? ' on' : ''}`} aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Slider({ label, value, min, max, onChange, shown, at }: { label: Loc; value: number; min: number; max: number; onChange: (v: number) => void; at?: (v: number) => number; shown?: string }) {
  const { tc } = useI18n()
  return (
    <label className="lbl slider">
      {tc(label)} <b>{shown ?? value}</b>
      <Range at={at} min={min} max={max} step={1} value={value} aria-label={tc(label)} aria-valuetext={shown ?? String(value)} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

const SVG_STYLE = { width: '100%', maxWidth: 480, display: 'block', margin: '6px auto' } as const

/* ------------------------------------------------------------------------ 1. writing a sum out */

export function SgExpand() {
  const { tc } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<TermKey>('line')
  const [m, setM] = useState(1)
  const [len, setLen] = useState(5)
  const n = m + len - 1
  const ks = range(m, n)
  const values = ks.map(TERMS[key].value)
  const value = sumOf(key, m, n)
  const big = Math.max(...values.map(Math.abs), 1e-9)
  const hasNegative = values.some((v) => v < 0)
  const zero = hasNegative ? 62 : 112
  const unit = (hasNegative ? 50 : 100) / big
  const w = 320 / ks.length
  const shownTerms = ks.map((k) => termTex(key, k))
  const written = shownTerms.map((s, i) => (i === 0 ? s : s.startsWith('-') ? s : `+${s}`)).join('')
  return (
    <Frame name="sgexpand">
      <Chips label={L('general term', 'suku umum')} value={key} onChange={setKey} options={TERM_KEYS.map((k) => ({ key: k, label: <Tex src={TERMS[k].tex} /> }))} />
      <div className="amctl">
        <Slider label={L('first index', 'indeks awal')} value={m} min={1} max={10} onChange={setM} />
        <Slider label={L('number of terms', 'banyak suku')} value={len} min={1} max={10} onChange={setLen} />
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex display src={`${sigma(m, n, TERMS[key].tex)}=${written}=${sumTex(key, m, n)}`} />
        </p>
        <p>
          {tc(L('terms', 'banyak suku'))}: <b>{ks.length}</b> <Tex src={`(n-m+1=${n}-${m}+1)`} />
        </p>
      </div>
      <svg
        viewBox="0 0 360 132"
        role="img"
        aria-label={tc(L(`Bars for the ${ks.length} terms from k = ${m} to k = ${n}. Their sum is ${txt(value, '.')}.`, `Batang untuk ${ks.length} suku dari k = ${m} sampai k = ${n}. Jumlahnya ${txt(value, ',')}.`))}
        style={SVG_STYLE}
      >
        <line x1={16} y1={zero} x2={344} y2={zero} stroke="var(--text)" />
        {ks.map((k, i) => (
          <g key={k}>
            <rect x={20 + i * w + w * 0.12} y={values[i] >= 0 ? zero - values[i] * unit : zero} width={w * 0.76} height={Math.max(1, Math.abs(values[i]) * unit)} fill={values[i] >= 0 ? 'var(--fig-a)' : 'var(--fig-c)'} fillOpacity={0.65} />
            <text x={20 + i * w + w / 2} y={128} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
              {k}
            </text>
          </g>
        ))}
        <text x={344} y={11} fontSize={10} textAnchor="end" fill="var(--text)">
          Σ {key === 'unit' ? '≈' : '='} {txt(value, sep)}
        </text>
      </svg>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the rules */

const paren = (c: number): string => (c < 0 ? `(${c})` : String(c))

const RULE_TEX: Record<RuleRow['key'], (c: number) => string> = {
  sum: () => `\\sum(a_k+b_k)=\\sum a_k+\\sum b_k`,
  difference: () => `\\sum(a_k-b_k)=\\sum a_k-\\sum b_k`,
  multiple: (c) => `\\sum ${paren(c)}\\,a_k=${paren(c)}\\sum a_k`,
  constant: (c) => `\\sum ${paren(c)}=n\\cdot ${paren(c)}`,
  product: () => `\\sum a_kb_k \\ne \\sum a_k\\cdot\\sum b_k`,
  square: () => `\\sum a_k^2 \\ne \\left(\\sum a_k\\right)^2`,
}

const LISTS: { key: string; a: number[]; b: number[] }[] = [
  { key: 'A', a: [1, 2, 3], b: [4, 5, 6] },
  { key: 'B', a: [2, -1, 4, 3], b: [1, 1, -2, 5] },
  { key: 'C', a: [5, 0, 7, -3, 1], b: [2, 8, -1, 4, 6] },
]

export function SgRules() {
  const { tc } = useI18n()
  const [lk, setLk] = useState('A')
  const [c, setC] = useState(3)
  const list = LISTS.find((l) => l.key === lk) ?? LISTS[0]
  const rows = ruleRows(list.a, list.b, c)
  return (
    <Frame name="sgrules">
      <Chips label={L('pairs of lists', 'pasangan daftar')} value={lk} onChange={setLk} options={LISTS.map((l) => ({ key: l.key, label: <>{`${tc(L('pair', 'pasangan'))} ${l.key}`}</> }))} />
      <div className="amctl">
        <Slider label={L('constant c', 'konstanta c')} value={c} min={-5} max={5} onChange={setC} />
      </div>
      <p>
        <Tex src={`a_k:\\ ${list.a.join(',\\ ')}`} />
      </p>
      <p>
        <Tex src={`b_k:\\ ${list.b.join(',\\ ')}`} />
      </p>
      <div className="gridwrap" aria-live="polite">
        <table className="rtable">
          <thead>
            <tr>
              <th>{tc(L('statement', 'pernyataan'))}</th>
              <th>{tc(L('left side', 'ruas kiri'))}</th>
              <th>{tc(L('right side', 'ruas kanan'))}</th>
              <th>{tc(L('verdict', 'kesimpulan'))}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td className={r.valid ? undefined : 'wrongcell'}>
                  {!r.valid && '❌ '}
                  <Tex src={RULE_TEX[r.key](c)} />
                </td>
                <td>{r.left}</td>
                <td>{r.right}</td>
                <td>{r.valid ? tc(L('rule: always equal', 'sifat: selalu sama')) : r.left === r.right ? tc(L('equal here by luck, not a rule', 'kebetulan sama, bukan sifat')) : tc(L('not equal: no such rule', 'tidak sama: bukan sifat'))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. pictures of the standard sums */

export function SgPowers() {
  const { tc, lang } = useI18n()
  const [p, setP] = useState<Power>(3)
  const [n, setN] = useState(4)
  const value = powerSum(p, n)
  const T = powerSum(1, n)
  const parts = range(1, n).map((k) => k ** p)
  const formula = p === 1 ? `\\dfrac{n(n+1)}{2}=\\dfrac{${n}\\cdot${n + 1}}{2}` : p === 2 ? `\\dfrac{n(n+1)(2n+1)}{6}=\\dfrac{${n}\\cdot${n + 1}\\cdot${2 * n + 1}}{6}` : `\\left(\\dfrac{n(n+1)}{2}\\right)^2=${T}^2`
  const body = p === 1 ? 'k' : `k^${p}`
  let drawing: ReactNode
  let height = 200
  if (p === 1) {
    const s = Math.min(180 / n, 300 / n)
    drawing = range(1, n).map((k) => <rect key={k} x={30 + (k - 1) * s} y={190 - k * s} width={s - 1} height={k * s} fill={k % 2 ? 'var(--fig-a)' : 'var(--fig-c)'} fillOpacity={0.7} />)
  } else if (p === 2) {
    const s = Math.min(330 / T, 18)
    let x = 14
    height = n * s + 34
    drawing = range(1, n).map((k) => {
      const left = x
      x += k * s + 3
      return (
        <g key={k}>
          {range(0, k - 1).map((i) =>
            range(0, k - 1).map((j) => <rect key={`${i}-${j}`} x={left + i * s} y={n * s + 8 - (j + 1) * s} width={Math.max(0.8, s - 0.8)} height={Math.max(0.8, s - 0.8)} fill={k % 2 ? 'var(--fig-a)' : 'var(--fig-c)'} fillOpacity={0.7} />),
          )}
          <text x={left + (k * s) / 2} y={n * s + 24} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {k}²
          </text>
        </g>
      )
    })
  } else {
    const s = 180 / T
    drawing = range(1, n)
      .reverse()
      .map((k) => {
        const g = gnomon(k)
        return (
          <g key={k}>
            <rect x={90} y={190 - g.outer * s} width={g.outer * s} height={g.outer * s} fill={k % 2 ? 'var(--fig-a)' : 'var(--fig-c)'} />
            {k * s > 11 && (
              <text x={90 + (g.inner + k / 2) * s} y={190 - (g.inner + k / 2) * s + 4} fontSize={11} textAnchor="middle" fill="var(--surface)">
                {k}³
              </text>
            )}
          </g>
        )
      })
  }
  return (
    <Frame name="sgpowers">
      <Chips label={L('power', 'pangkat')} value={p} onChange={setP} options={POWERS.map((q) => ({ key: q, label: <Tex src={q === 1 ? '\\sum k' : `\\sum k^${q}`} /> }))} />
      <div className="amctl">
        <Slider label={L('last number n', 'bilangan terakhir n')} value={n} min={1} max={8} onChange={setN} />
      </div>
      <svg
        viewBox={`0 0 360 ${height}`}
        role="img"
        aria-label={tc(
          p === 1
            ? L(`A staircase with columns of heights 1 to ${n}: ${value} unit squares.`, `Tangga dengan kolom setinggi 1 sampai ${n}: ${value} persegi satuan.`)
            : p === 2
              ? L(`Squares of sides 1 to ${n} side by side: ${value} unit squares.`, `Persegi bersisi 1 sampai ${n} berjajar: ${value} persegi satuan.`)
              : L(`A square of side ${T} cut into ${n} L-shaped strips with areas ${parts.join(', ')}.`, `Persegi bersisi ${T} dibagi menjadi ${n} pita berbentuk L dengan luas ${parts.join(', ')}.`),
        )}
        style={SVG_STYLE}
      >
        {drawing}
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`${sigma(1, n, body)}=${parts.join('+')}=${value}`} />
        </p>
        <p>
          <Tex src={`${formula}=${value}`} />
        </p>
        <p className="small">
          {tc(L('with n = 100', 'untuk n = 100'))}: <b>{groupNumber(powerSum(p, 100), lang)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. telescoping */

type Mode = 'fractions' | 'cubes'

export function SgTelescope() {
  const { tc } = useI18n()
  const [mode, setMode] = useState<Mode>('fractions')
  const [n, setN] = useState(4)
  const X = (v: number) => 20 + v * 320
  const shown = n <= 4 ? range(1, n) : [1, 2, 0, n]
  const fractionLine = shown
    .map((k) => (k === 0 ? '\\cdots' : `\\left(\\tfrac{1}{${k}}-\\tfrac{1}{${k + 1}}\\right)`))
    .join('+')
  const cubesLine = shown.map((k) => (k === 0 ? '\\cdots' : `\\left(${k + 1}^3-${k}^3\\right)`)).join('+')
  const s1 = powerSum(1, n)
  const left = (n + 1) ** 3 - 1
  return (
    <Frame name="sgtelescope">
      <Chips label={L('which sum', 'jumlah yang mana')} value={mode} onChange={setMode} options={[{ key: 'fractions' as Mode, label: <Tex src={'\\sum\\tfrac{1}{k(k+1)}'} /> }, { key: 'cubes' as Mode, label: <Tex src={'\\sum\\left[(k+1)^3-k^3\\right]'} /> }]} />
      <div className="amctl">
        <Slider label={L('number of terms n', 'banyak suku n')} value={n} min={1} max={30} onChange={setN} />
      </div>
      {mode === 'fractions' ? (
        <>
          <svg
            viewBox="0 0 360 86"
            role="img"
            aria-label={tc(L(`The segment from 1/${n + 1} to 1 cut into ${n} pieces; their total length is ${n}/${n + 1}.`, `Ruas dari 1/${n + 1} sampai 1 dipotong menjadi ${n} bagian; panjang totalnya ${n}/${n + 1}.`))}
            style={SVG_STYLE}
          >
            <line x1={X(0)} y1={46} x2={X(1)} y2={46} stroke="var(--fig-muted)" strokeWidth={2} />
            {range(1, n).map((k) => (
              <rect key={k} x={X(1 / (k + 1))} y={28} width={Math.max(0.5, X(1 / k) - X(1 / (k + 1)))} height={18} fill={k % 2 ? 'var(--fig-a)' : 'var(--fig-c)'} fillOpacity={0.75} />
            ))}
            {[0, 1 / 4, 1 / 3, 1 / 2, 1].map((v, i) => (
              <g key={v}>
                <line x1={X(v)} y1={42} x2={X(v)} y2={54} stroke="var(--text)" />
                <text x={X(v)} y={68} fontSize={10} textAnchor="middle" fill="var(--text)">
                  {['0', '¼', '⅓', '½', '1'][i]}
                </text>
              </g>
            ))}
            {range(1, Math.min(n, 3)).map((k) => (
              <text key={k} x={(X(1 / k) + X(1 / (k + 1))) / 2} y={20} fontSize={10} textAnchor="middle" fill="var(--text)">
                {k === 1 ? '½' : k === 2 ? '⅙' : '1/12'}
              </text>
            ))}
          </svg>
          <div className="wgtout" aria-live="polite">
            <p>
              <Tex src={`${sigma(1, n, '\\dfrac{1}{k(k+1)}')}=${fractionLine}`} />
            </p>
            <p>
              <Tex src={`=1-\\dfrac{1}{${n + 1}}=\\dfrac{${n}}{${n + 1}}`} />
            </p>
          </div>
        </>
      ) : (
        <div className="wgtout" aria-live="polite">
          <p>
            <Tex src={`${sigma(1, n, '\\left[(k+1)^3-k^3\\right]')}=${cubesLine}=${n + 1}^3-1=${left}`} />
          </p>
          <p>{tc(L('Expanding each term gives 3k² + 3k + 1, so the same number is', 'Menguraikan tiap suku memberi 3k² + 3k + 1, sehingga bilangan yang sama adalah'))}</p>
          <p>
            <Tex src={`3\\sum k^2+3\\cdot ${s1}+${n}=${left}`} />
          </p>
          <p>
            <Tex src={`\\sum k^2=\\dfrac{${left}-${3 * s1}-${n}}{3}=${powerSum(2, n)}`} />
          </p>
        </div>
      )}
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. the limit */

/** The numbers of pieces the slider offers. */
const SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 75, 100, 200, 500, 1000, 10000, 100000, 1000000]
const RULE_NAMES: Record<PointRule, Loc> = { left: L('left ends', 'ujung kiri'), mid: L('midpoints', 'titik tengah'), right: L('right ends', 'ujung kanan') }
const TOLS = [0.1, 0.01, 0.001, 0.000001]

export function SgLimit() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [key, setKey] = useState<LimitKey>('parabola')
  const [rule, setRule] = useState<PointRule>('right')
  const [i, setI] = useState(7)
  const [tol, setTol] = useState(0.001)
  const c = LIMITS[key]
  const n = SIZES[i]
  const value = equalSum(c, n, rule)
  const shown = range(1, 40).map((m) => equalSum(c, m, rule))
  const lo = Math.min(c.limit, ...shown.slice(1))
  const hi = Math.max(c.limit, ...shown.slice(1))
  const pad = Math.max((hi - lo) * 0.12, 0.2)
  const X = (m: number) => 40 + ((m - 1) / 39) * 306
  const Y = (v: number) => 150 - ((v - (lo - pad)) / (hi - lo + 2 * pad)) * 138
  const inside = (v: number) => v >= lo - pad && v <= hi + pad
  const need = termsFor(c, rule, tol)
  const count = (m: number) => groupNumber(m, lang)
  return (
    <Frame name="sglimit">
      <Chips label={L('function', 'fungsi')} value={key} onChange={setKey} options={LIMIT_KEYS.map((k) => ({ key: k, label: <Tex src={LIMITS[k].tex} /> }))} />
      <Chips label={L('where the height is taken', 'tempat tinggi diambil')} value={rule} onChange={setRule} options={(['left', 'mid', 'right'] as PointRule[]).map((k) => ({ key: k, label: <>{tc(RULE_NAMES[k])}</> }))} />
      <div className="amctl">
        <Slider label={L('number of pieces n', 'banyak bagian n')} at={(q) => SIZES[q]} value={i} min={0} max={SIZES.length - 1} onChange={setI} shown={count(n)} />
      </div>
      <svg
        viewBox="0 0 360 172"
        role="img"
        aria-label={tc(L(`The sums for n from 1 to 40 approach the limit ${txt(c.limit, '.')}. With n = ${n} the sum is ${txt(value, '.', 6)}.`, `Jumlah untuk n dari 1 sampai 40 mendekati limit ${txt(c.limit, ',')}. Untuk n = ${n} jumlahnya ${txt(value, ',', 6)}.`))}
        style={SVG_STYLE}
      >
        <line x1={40} y1={156} x2={350} y2={156} stroke="var(--text)" />
        <line x1={40} y1={8} x2={40} y2={156} stroke="var(--text)" />
        <line x1={40} y1={Y(c.limit)} x2={350} y2={Y(c.limit)} stroke="var(--fig-c)" strokeWidth={2} strokeDasharray="6 4" />
        <text x={36} y={Y(c.limit) + 3} fontSize={10} textAnchor="end" fill="var(--text)">
          {txt(c.limit, sep)}
        </text>
        {shown.map((v, k) => inside(v) && <circle key={k} cx={X(k + 1)} cy={Y(v)} r={k + 1 === n ? 5 : 2.6} fill={k + 1 === n ? 'var(--fig-result)' : 'var(--fig-a)'} />)}
        {[1, 10, 20, 30, 40].map((m) => (
          <text key={m} x={X(m)} y={168} fontSize={10} textAnchor="middle" fill="var(--fig-muted)">
            {m}
          </text>
        ))}
        <text x={356} y={150} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
          n
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('right-end sum on', 'jumlah ujung kanan pada'))} <Tex src={`${c.span}:\\quad R_n=${c.rightTex}`} />
        </p>
        <p>
          {tc(L('sum with n =', 'jumlah untuk n ='))} {count(n)}: <b>{txt(value, sep, 9)}</b>
        </p>
        <p>
          <Tex src={`\\lim_{n\\to\\infty}=${c.limitTex}`} />, {tc(L('distance from the limit', 'jarak dari limit'))}: <b>{txt(Math.abs(value - c.limit), sep, 9)}</b>
        </p>
      </div>
      <Chips label={L('accuracy wanted', 'ketelitian yang diinginkan')} value={tol} onChange={setTol} options={TOLS.map((t) => ({ key: t, label: <>{num(t, sep, 6)}</> }))} />
      <div className="wgtout" aria-live="polite">
        <p>
          {tc(L('smallest n that comes that close', 'n terkecil yang sedekat itu'))}: <b>{need === null ? '—' : count(need)}</b>
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 6. Riemann sums on a partition */

const PARTITIONS: { key: PartitionKey; label: Loc }[] = [
  { key: 'equal', label: L('equal widths', 'lebar sama') },
  { key: 'squares', label: L('squared points', 'titik kuadrat') },
  { key: 'random', label: L('random cuts', 'potongan acak') },
  { key: 'stuck', label: L('one piece never cut', 'satu bagian tak dipotong') },
]
const SAMPLES: { key: SampleRule; label: Loc }[] = [
  { key: 'left', label: L('left ends', 'ujung kiri') },
  { key: 'mid', label: L('midpoints', 'titik tengah') },
  { key: 'right', label: L('right ends', 'ujung kanan') },
  { key: 'random', label: L('random points', 'titik acak') },
]

export function SgRiemann() {
  const { tc } = useI18n()
  const sep = useSep()
  const [fk, setFk] = useState<FuncKey>('dip')
  const [pk, setPk] = useState<PartitionKey>('equal')
  const [rule, setRule] = useState<SampleRule>('mid')
  const [n, setN] = useState(6)
  const [seed, setSeed] = useState(1)
  const fn = FUNCS[fk]
  const P = partition(pk, fn.a, fn.b, n, seed)
  const list = pieces(fn.f, P, rule, seed)
  const S = riemann(list)
  const wide = norm(P)
  const X = (x: number) => 32 + ((x - fn.a) / (fn.b - fn.a)) * 312
  const Y = (y: number) => 188 - ((y - fn.lo) / (fn.hi - fn.lo)) * 178
  const curve = range(0, 120)
    .map((i) => {
      const x = i === 120 ? fn.b : fn.a + ((fn.b - fn.a) * i) / 120
      return `${X(x).toFixed(1)},${Y(fn.f(x)).toFixed(1)}`
    })
    .join(' ')
  const yTicks = fk === 'dip' ? [-4, -2, 2, 4] : [0.5, 1]
  const xTicks = fk === 'dip' ? [1, 2, 3] : [0.5, 1]
  return (
    <Frame name="sgriemann">
      <Chips label={L('function', 'fungsi')} value={fk} onChange={setFk} options={FUNC_KEYS.map((k) => ({ key: k, label: <Tex src={FUNCS[k].tex} /> }))} />
      <Chips label={L('partition', 'partisi')} value={pk} onChange={setPk} options={PARTITIONS.map((o) => ({ key: o.key, label: <>{tc(o.label)}</> }))} />
      <Chips label={L('sample points', 'titik sampel')} value={rule} onChange={setRule} options={SAMPLES.map((o) => ({ key: o.key, label: <>{tc(o.label)}</> }))} />
      <div className="amctl">
        <Slider label={L('number of cuts n', 'banyak bagian n')} value={n} min={1} max={60} onChange={setN} />
        <button type="button" className="chip" onClick={() => setSeed((s) => s + 1)}>
          {tc(L('new random choice', 'acak lagi'))}
        </button>
      </div>
      <svg
        viewBox="0 0 360 198"
        role="img"
        aria-label={tc(
          L(
            `A Riemann sum with ${list.length} pieces. The widest piece is ${txt(wide, '.')} wide and the sum is ${txt(S, '.')}.`,
            `Jumlah Riemann dengan ${list.length} bagian. Bagian terlebar selebar ${txt(wide, ',')} dan jumlahnya ${txt(S, ',')}.`,
          ),
        )}
        style={SVG_STYLE}
      >
        {list.map((q, i) => (
          <rect key={i} x={X(q.x0)} y={Y(Math.max(q.h, 0))} width={Math.max(0.4, X(q.x1) - X(q.x0))} height={Math.abs(Y(q.h) - Y(0))} fill={q.h < 0 ? 'var(--fig-c)' : 'var(--fig-a)'} fillOpacity={0.32} stroke={q.h < 0 ? 'var(--fig-c)' : 'var(--fig-a)'} strokeWidth={list.length > 30 ? 0.5 : 1.1} />
        ))}
        {yTicks.map((v) => (
          <text key={v} x={27} y={Y(v) + 3} fontSize={10} textAnchor="end" fill="var(--fig-muted)">
            {txt(v, sep)}
          </text>
        ))}
        <line x1={X(fn.a)} y1={Y(0)} x2={352} y2={Y(0)} stroke="var(--text)" />
        <line x1={32} y1={8} x2={32} y2={190} stroke="var(--text)" />
        <polyline points={curve} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        {xTicks.map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={Y(0) - 3} x2={X(v)} y2={Y(0) + 3} stroke="var(--text)" />
            <text x={X(v) - 6} y={Y(0) + 13} fontSize={10} textAnchor="middle" fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">
              {txt(v, sep)}
            </text>
          </g>
        ))}
        {list.length <= 30 && list.map((q, i) => <circle key={i} cx={X(q.c)} cy={Y(q.h)} r={2.8} fill="var(--fig-result)" />)}
      </svg>
      <div className="wgtout" aria-live="polite">
        {widths(P).length <= 6 && (
          <p>
            <Tex src={`\\Delta x_k:\\ ${widths(P).map((w) => num(w, sep, 3)).join(';\\ ')}`} />
          </p>
        )}
        <p>
          {tc(L('norm (widest piece)', 'norma (bagian terlebar)'))} <Tex src={`\\|P\\|`} />: <b>{txt(wide, sep)}</b>
        </p>
        <p>
          <Tex src={`S_P=\\sum f(c_k)\\,\\Delta x_k`} /> = <b>{txt(S, sep, 6)}</b>
        </p>
        <p>
          {tc(L('value the sums approach when the norm goes to zero', 'nilai yang didekati bila norma menuju nol'))}: <Tex src={fn.limitTex} />
        </p>
      </div>
    </Frame>
  )
}
