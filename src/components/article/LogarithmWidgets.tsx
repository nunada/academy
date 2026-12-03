import { useState } from 'react'
import { useI18n } from '../../i18n'
import {
  ACIDS,
  QUAKES,
  RULES,
  SOUNDS,
  amplitudeRatio,
  checkRule,
  digitInfo,
  energyRatio,
  firstDigits,
  hydrogen,
  intensityRatio,
  logOf,
  parseNumber,
  perfectPower,
  q,
  qPow,
  qTex,
  slide,
  type Base,
  type Q,
  type RuleId,
} from '../../lib/logarithm'
import { Rich } from '../ui'
import { Frame, L, Tex, useSep } from './widgetKit'

/* ------------------------------------------------------------------------ number helpers */

/** A number with `digits` decimals and the reader's decimal mark. */
function fx(x: number, sep: string, digits = 4): string {
  if (!Number.isFinite(x)) return '–'
  const s = (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x).toFixed(digits)
  return (sep === ',' ? s.replace('.', ',') : s).replace(/^-/, '−')
}
/** The same for TeX: the decimal comma as {,} and an ASCII minus. */
const tn = (x: number, sep: string, digits = 4): string => fx(x, sep, digits).replace('−', '-').replace(',', '{,}')
/** A whole number in running text, with a true minus sign. */
const minus = (k: number): string => String(k).replace('-', '−')
/** A whole number with thousands separators in the reader's style. */
const whole = (x: number | bigint, sep: string): string => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep === ',' ? '.' : ',')
/** Thousands separators for TeX: a thin space in both languages, as in the article (a dot is typeset as punctuation,
 *  with space after it, and a dot is the English decimal point). */
const wholeTex = (x: number | bigint, _sep: string): string => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')
/** A large or small positive number as a TeX power of ten when it needs one: 2{,}51\cdot10^{2}. */
function sci(x: number, sep: string, digits = 3): string {
  if (x >= 0.01 && x < 1e6) return x >= 1000 ? wholeTex(Math.round(x), sep) : tn(x, sep, x >= 100 ? 0 : x >= 10 ? 1 : digits)
  const e = Math.floor(Math.log10(x))
  const m = x / 10 ** e
  return `${tn(m, sep, 2)}\\cdot10^{${e}}`
}

/* ------------------------------------------------------------------------ 1. what a logarithm is */

const BASES: { key: string; base: Base; tex: string }[] = [
  { key: '2', base: { kind: 'q', q: q(2n) }, tex: '2' },
  { key: '10', base: { kind: 'q', q: q(10n) }, tex: '10' },
  { key: 'e', base: { kind: 'e' }, tex: 'e' },
  { key: '1/2', base: { kind: 'q', q: q(1n, 2n) }, tex: '\\frac{1}{2}' },
]
const X_PRESETS: { en: string; id: string; tex: [string, string] }[] = [
  { en: '8', id: '8', tex: ['8', '8'] },
  { en: '1000', id: '1000', tex: ['1000', '1000'] },
  { en: '1/8', id: '1/8', tex: ['\\frac{1}{8}', '\\frac{1}{8}'] },
  { en: '10', id: '10', tex: ['10', '10'] },
  { en: '0.001', id: '0,001', tex: ['0.001', '0{,}001'] },
  { en: '4', id: '4', tex: ['4', '4'] },
]

/** b^k as TeX, with brackets around a fraction or a negative base. */
const powTex = (b: Q, k: string) => (b.d === 1n && b.n > 0n ? `${b.n}^{${k}}` : `\\left(${qTex(b)}\\right)^{${k}}`)

export function LogDefine() {
  const { tc } = useI18n()
  const sep = useSep()
  const [bk, setBk] = useState('2')
  const [custom, setCustom] = useState('3')
  const [xs, setXs] = useState('8')
  const cb = parseNumber(custom)
  const base: Base | null = bk === 'other' ? (cb ? { kind: 'q', q: cb } : null) : BASES.find((b) => b.key === bk)!.base
  const x = parseNumber(xs)
  const r = base && x ? logOf(base, x) : null
  const bTex = base?.kind === 'e' ? 'e' : base ? qTex(base.q) : ''
  const logTex = base?.kind === 'e' ? '\\ln' : `\\log_{${bTex}}`
  const xTex = x ? qTex(x) : ''
  const xNum = x ? Number(x.n) / Number(x.d) : NaN
  // the graph: y = log_b x, its mirror y = b^x, and the line y = x, on a square window
  const W = 240
  const lo = -3
  const hi = 9
  const P = (u: number, v: number) => [((u - lo) / (hi - lo)) * W, W - ((v - lo) / (hi - lo)) * W]
  const bNum = base ? (base.kind === 'e' ? Math.E : Number(base.q.n) / Number(base.q.d)) : NaN
  const okBase = Number.isFinite(bNum) && bNum > 0 && bNum !== 1
  const curve = (f: (t: number) => [number, number]) => {
    let d = ''
    let pen = false
    for (let i = 0; i <= 600; i++) {
      const [u, v] = f(i)
      const inside = Number.isFinite(u) && Number.isFinite(v) && u >= lo - 1 && u <= hi + 1 && v >= lo - 1 && v <= hi + 1
      if (!inside) {
        pen = false
        continue
      }
      const [px, py] = P(u, v)
      d += `${pen ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`
      pen = true
    }
    return d
  }
  // sample x along a log spacing so the steep part near 0 is drawn smoothly
  const logCurve = okBase ? curve((i) => {
    const t = 10 ** (-4 + (i / 600) * 5.2)
    return [t, Math.log(t) / Math.log(bNum)]
  }) : ''
  const expCurve = okBase ? curve((i) => {
    const t = 10 ** (-4 + (i / 600) * 5.2)
    return [Math.log(t) / Math.log(bNum), t]
  }) : ''
  const show = r && r.status === 'ok' && xNum <= hi && r.value >= lo && r.value <= hi
  return (
    <Frame name="lgdef">
      <div className="chips" role="group" aria-label={tc(L('base', 'basis'))}>
        <span className="lbl">{tc(L('base', 'basis'))}</span>
        {BASES.map((b) => (
          <button key={b.key} type="button" className={`chip${bk === b.key ? ' on' : ''}`} aria-pressed={bk === b.key} onClick={() => setBk(b.key)}>
            <Tex src={b.tex} />
          </button>
        ))}
        <button type="button" className={`chip${bk === 'other' ? ' on' : ''}`} aria-pressed={bk === 'other'} onClick={() => setBk('other')}>
          {tc(L('other', 'lainnya'))}
        </button>
      </div>
      <div className="amctl">
        {bk === 'other' && (
          <label className="lbl">
            {tc(L('base', 'basis'))}{' '}
            <input type="text" inputMode="decimal" value={custom} onChange={(e) => setCustom(e.target.value)} aria-label={tc(L('the base, a positive number other than 1', 'basis, bilangan positif selain 1'))} style={{ width: '6em' }} />
          </label>
        )}
        <label className="lbl">
          {tc(L('number', 'bilangan'))}{' '}
          <input type="text" inputMode="decimal" value={xs} onChange={(e) => setXs(e.target.value)} aria-label={tc(L('the number whose logarithm is wanted: a whole number, a decimal, a fraction like 1/8 or a power like 2^10', 'bilangan yang dicari logaritmanya: bilangan bulat, desimal, pecahan seperti 1/8, atau pangkat seperti 2^10'))} style={{ width: '8em' }} />
        </label>
      </div>
      <div className="chips">
        {X_PRESETS.map((p) => {
          const v = sep === ',' ? p.id : p.en
          return (
            <button key={p.en} type="button" className={`chip${xs === v ? ' on' : ''}`} aria-pressed={xs === v} onClick={() => setXs(v)}>
              <Tex src={p.tex[sep === ',' ? 1 : 0]} />
            </button>
          )
        })}
      </div>
      <div className="wgtout" aria-live="polite">
        {!base && <p>{tc(L('Type the base as a number, for example 3, 0.5 or 1/3.', 'Ketik basisnya sebagai bilangan, misalnya 3, 0,5, atau 1/3.'))}</p>}
        {base && !x && <p>{tc(L('Type the number as a whole number, a decimal, a fraction such as 1/8 or a power such as 2^10.', 'Ketik bilangannya sebagai bilangan bulat, desimal, pecahan seperti 1/8, atau pangkat seperti 2^10.'))}</p>}
        {r?.status === 'base' && <p>{tc(L('The base must be positive and not 1: the powers of 1 are all 1, and the powers of a negative number jump between signs.', 'Basis harus positif dan bukan 1: semua pangkat dari 1 adalah 1, dan pangkat bilangan negatif berganti-ganti tanda.'))}</p>}
        {r?.status === 'arg' && <p>{tc(L('Only positive numbers have a logarithm: every power of a positive base is positive, so none gives zero or a negative number.', 'Hanya bilangan positif yang punya logaritma: setiap pangkat dari basis positif bernilai positif, jadi tidak ada yang memberi nol atau bilangan negatif.'))}</p>}
        {r?.status === 'ok' && base && x && (
          <>
            {r.exact ? (
              <>
                <p className="okline">
                  <Tex src={`${logTex}${base.kind === 'e' ? '\\,' : ''}${xTex}=${qTex(r.exact)}`} />
                </p>
                <p>
                  {tc(L('because', 'karena'))}{' '}
                  <Tex src={`${base.kind === 'e' ? 'e^{0}' : powTex(base.q, qTex(r.exact))}=${xTex}`} />
                </p>
                {r.exact.d !== 1n && base.kind === 'q' && (() => {
                  // a fractional exponent p/r: the r-th root of the base, then the p-th power
                  const { s: root0, u } = perfectPower(base.q)
                  const root = qPow(root0, u / Number(r.exact.d))
                  return (
                    <p>
                      <Tex src={`\\sqrt[${r.exact.d}]{${bTex}}=${qTex(root)}`} />
                      {tc(L(' and ', ' dan '))}
                      <Tex src={`${powTex(root, `${r.exact.n}`)}=${xTex}`} />
                    </p>
                  )
                })()}
              </>
            ) : (
              <>
                <p className="okline">
                  <Tex src={`${logTex}${base.kind === 'e' ? '\\,' : ''}${xTex}\\approx${tn(r.value, sep)}`} />
                </p>
                {base.kind === 'q' && r.k !== null && (
                  <>
                    <p>
                      <Tex
                        src={
                          r.value >= r.k && Number(base.q.n) > Number(base.q.d)
                            ? `${powTex(base.q, `${r.k}`)}=${qTex(qPow(base.q, r.k))}<${xTex}<${qTex(qPow(base.q, r.k + 1))}=${powTex(base.q, `${r.k + 1}`)}`
                            : `${powTex(base.q, `${r.k + 1}`)}=${qTex(qPow(base.q, r.k + 1))}<${xTex}<${qTex(qPow(base.q, r.k))}=${powTex(base.q, `${r.k}`)}`
                        }
                      />
                    </p>
                    <p>
                      {tc(L(`so the logarithm lies between ${minus(r.k)} and ${minus(r.k + 1)}: no whole or fractional power of the base gives exactly this number.`, `jadi logaritmanya di antara ${minus(r.k)} dan ${minus(r.k + 1)}: tidak ada pangkat bulat atau pecahan dari basis yang tepat memberi bilangan ini.`))}
                    </p>
                  </>
                )}
                <p>
                  <Tex
                    src={
                      base.kind === 'e'
                        ? `e^{${tn(r.value, sep)}}\\approx${tn(xNum, sep, xNum < 1 ? 4 : 2)}`
                        : `${logTex}${xTex}=\\frac{\\ln ${xTex}}{\\ln ${bTex}}=\\frac{${tn(Math.log(xNum), sep)}}{${tn(Math.log(bNum), sep)}}`
                    }
                  />
                </p>
              </>
            )}
          </>
        )}
      </div>
      {okBase && (
        <svg viewBox={`-6 -6 ${W + 12} ${W + 12}`} role="img" aria-label={tc(L(`The graph of y = log of x to base ${base?.kind === 'e' ? 'e' : bNum}, the mirror image of y = base to the x in the line y = x.`, `Grafik y = log x basis ${base?.kind === 'e' ? 'e' : fx(bNum, sep, 3)}, bayangan cermin y = basis pangkat x terhadap garis y = x.`))} style={{ width: '100%', maxWidth: 300, display: 'block', margin: '8px auto' }}>
          <rect x={0} y={0} width={W} height={W} fill="var(--brand)" fillOpacity={0.05} stroke="var(--border)" />
          {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((g) => (
            <g key={g}>
              <line x1={P(g, lo)[0]} y1={0} x2={P(g, lo)[0]} y2={W} stroke="var(--border)" strokeWidth={g === 0 ? 1.4 : 0.5} />
              <line x1={0} y1={P(lo, g)[1]} x2={W} y2={P(lo, g)[1]} stroke="var(--border)" strokeWidth={g === 0 ? 1.4 : 0.5} />
            </g>
          ))}
          {[1, 2, 4, 8].map((g) => (
            <text key={g} x={P(g, 0)[0]} y={P(g, 0)[1] + 12} textAnchor="middle" fontSize={9} fill="var(--fig-muted)">
              {g}
            </text>
          ))}
          <line x1={P(lo, lo)[0]} y1={P(lo, lo)[1]} x2={P(hi, hi)[0]} y2={P(hi, hi)[1]} stroke="var(--fig-muted)" strokeDasharray="2 3" />
          <path d={expCurve} fill="none" stroke="var(--fig-c)" strokeWidth={2} strokeDasharray="6 4" />
          <path d={logCurve} fill="none" stroke="var(--fig-a)" strokeWidth={3} />
          {show && <circle cx={P(xNum, r!.value)[0]} cy={P(xNum, r!.value)[1]} r={5} fill="var(--text)" />}
          <text x={P(hi, 0)[0] - 4} y={P(hi, 0)[1] - 5} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--fig-a)">
            {base?.kind === 'e' ? 'y = ln x' : `y = log x`}
          </text>
        </svg>
      )}
      {okBase && (
        <p className="small" style={{ textAlign: 'center' }}>
          <span style={{ color: 'var(--fig-a)', fontWeight: 700 }}>{tc(L('logarithm', 'logaritma'))}</span> · <span style={{ color: 'var(--fig-c)', fontWeight: 700 }}><Rich text={tc(L('power of the base, its mirror in $y=x$', 'pangkat basis, cerminannya terhadap $y=x$'))} /></span>
        </p>
      )}
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 2. the rules, and the false ones */

/** Both sides of a rule with the numbers put in, as TeX. */
function filled(id: RuleId, a: string, m: string, n: string): [string, string] {
  const lg = (b: string, x: string) => `\\log_{${b}}${/^[\d{},.]+$/.test(x) ? x : `\\left(${x}\\right)`}`
  switch (id) {
    case 'product':
      return [lg(a, `${m}\\cdot ${n}`), `${lg(a, m)}+${lg(a, n)}`]
    case 'quotient':
      return [`\\log_{${a}}\\frac{${m}}{${n}}`, `${lg(a, m)}-${lg(a, n)}`]
    case 'power':
      return [lg(a, `${m}^{${n}}`), `${n}${lg(a, m)}`]
    case 'base':
      return [lg(a, m), `\\frac{${lg(n, m)}}{${lg(n, a)}}`]
    case 'swap':
      return [lg(a, m), `\\frac{1}{${lg(m, a)}}`]
    case 'inverse':
      return [`${a}^{${lg(a, m)}}`, m]
    case 'chain':
      return [`${lg(a, m)}\\cdot${lg(m, n)}`, lg(a, n)]
    case 'sum':
      return [lg(a, `${m}+${n}`), `${lg(a, m)}+${lg(a, n)}`]
    case 'ratio':
      return [`\\frac{${lg(a, m)}}{${lg(a, n)}}`, `${lg(a, m)}-${lg(a, n)}`]
    case 'square':
      return [`\\left(${lg(a, m)}\\right)^{${n}}`, `${n}${lg(a, m)}`]
  }
}

const WHY: Record<RuleId, [string, string]> = {
  product: [String.raw`Write $m=a^p$ and $n=a^q$. Then $mn=a^{p+q}$: exponents add when powers multiply.`, String.raw`Tulis $m=a^p$ dan $n=a^q$. Maka $mn=a^{p+q}$: pangkat dijumlahkan ketika perpangkatan dikalikan.`],
  quotient: [String.raw`With $m=a^p$ and $n=a^q$, $\frac mn=a^{p-q}$: exponents subtract when powers divide.`, String.raw`Dengan $m=a^p$ dan $n=a^q$, $\frac mn=a^{p-q}$: pangkat dikurangkan ketika perpangkatan dibagi.`],
  power: [String.raw`With $m=a^p$, $m^n=a^{pn}$: a power of a power multiplies the exponents.`, String.raw`Dengan $m=a^p$, $m^n=a^{pn}$: pangkat dari pangkat mengalikan eksponennya.`],
  base: [String.raw`With $p=\log_a m$, $m=a^p$; take $\log_n$ of both sides: $\log_n m=p\log_n a$.`, String.raw`Dengan $p=\log_a m$, $m=a^p$; ambil $\log_n$ kedua ruas: $\log_n m=p\log_n a$.`],
  swap: [String.raw`The change of base with the new base $m$: the top is $\log_m m=1$.`, String.raw`Ganti basis dengan basis baru $m$: pembilangnya $\log_m m=1$.`],
  inverse: [String.raw`$\log_a m$ is by definition the exponent that turns $a$ into $m$.`, String.raw`$\log_a m$ menurut definisinya adalah pangkat yang mengubah $a$ menjadi $m$.`],
  chain: [String.raw`Change both to base $a$: $\log_a m\cdot\frac{\log_a n}{\log_a m}=\log_a n$.`, String.raw`Ubah keduanya ke basis $a$: $\log_a m\cdot\frac{\log_a n}{\log_a m}=\log_a n$.`],
  sum: ['False in general: the logarithm turns products into sums, not sums into sums.', 'Salah secara umum: logaritma mengubah perkalian menjadi penjumlahan, bukan penjumlahan menjadi penjumlahan.'],
  ratio: [String.raw`False in general: a quotient of logarithms is a change of base, $\log_n m$, not a difference.`, String.raw`Salah secara umum: hasil bagi dua logaritma adalah ganti basis, $\log_n m$, bukan selisih.`],
  square: [String.raw`False in general: the exponent comes down only from inside the logarithm, $\log_a\left(m^n\right)=n\log_a m$.`, String.raw`Salah secara umum: pangkat hanya turun dari dalam logaritma, $\log_a\left(m^n\right)=n\log_a m$.`],
}

export function LogRules() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [id, setId] = useState<RuleId>('product')
  const [a, setA] = useState(2)
  const [m, setM] = useState(8)
  const [n, setN] = useState(4)
  const rule = RULES.find((r) => r.id === id)!
  const c = checkRule(id, a, m, n)
  const num = (v: number) => {
    const t = String(Math.round(v * 1000) / 1000)
    return sep === ',' ? t.replace('.', '{,}') : t
  }
  const [lt, rt] = filled(id, num(a), num(m), num(n))
  // "= 5" for a side that is a whole number up to rounding, "≈ 3,3219" otherwise
  const value = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? `=${tn(Math.round(v), sep, 0)}` : `\\approx${tn(v, sep)}`)
  const field = (label: string, v: number, set: (x: number) => void, aria: string) => (
    <label className="lbl">
      {label}{' '}
      <input type="number" step="any" value={v} onChange={(e) => set(Number(e.target.value))} aria-label={aria} style={{ width: '5.5em' }} />
    </label>
  )
  const chip = (r: (typeof RULES)[number]) => (
    <button key={r.id} type="button" className={`chip${id === r.id ? ' on' : ''}`} aria-pressed={id === r.id} onClick={() => setId(r.id)}>
      {lang === 'id' ? r.idn : r.en}
    </button>
  )
  const lucky = !rule.valid && c.ok && c.equal
  return (
    <Frame name="lgrules">
      <p className="small">{tc(L('Rules', 'Aturan'))}</p>
      <div className="chips">{RULES.filter((r) => r.valid).map(chip)}</div>
      <p className="small">{tc(L('Traps (false rules)', 'Jebakan (aturan keliru)'))}</p>
      <div className="chips">{RULES.filter((r) => !r.valid).map(chip)}</div>
      <div className="amctl">
        {field('a', a, setA, tc(L('the base a', 'basis a')))}
        {field('m', m, setM, 'm')}
        {field('n', n, setN, 'n')}
      </div>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`${rule.lhs}${rule.valid ? '=' : '\\ne'}${rule.rhs}`} />
          {!rule.valid && <span className="small"> {tc(L('(in general)', '(secara umum)'))}</span>}
        </p>
        {!c.ok && (
          <p>
            {c.problem === 'base'
              ? tc(L('The base a must be positive and not 1.', 'Basis a harus positif dan bukan 1.'))
              : c.problem === 'm'
                ? tc(L(`m must be positive${id === 'swap' || id === 'chain' ? ' and not 1, because it is also a base here' : ''}.`, `m harus positif${id === 'swap' || id === 'chain' ? ' dan bukan 1, karena di sini m juga menjadi basis' : ''}.`))
                : tc(L(`n must be positive${id === 'base' || id === 'ratio' ? ' and not 1' : ''}.`, `n harus positif${id === 'base' || id === 'ratio' ? ' dan bukan 1' : ''}.`))}
          </p>
        )}
        {c.ok && (
          <>
            <p>
              <Tex src={`${lt}${value(c.lhs)}`} />
            </p>
            <p>
              <Tex src={`${rt}${value(c.rhs)}`} />
            </p>
            {c.equal ? (
              <p className="okline">{lucky ? tc(L('Equal here, but only by luck: try other numbers.', 'Di sini kebetulan sama: coba bilangan lain.')) : tc(L('The two sides are equal.', 'Kedua ruas sama.'))}</p>
            ) : (
              <p style={{ color: 'var(--fig-c)', fontWeight: 700 }}>{tc(L('The two sides are not equal: this rule is false.', 'Kedua ruas tidak sama: aturan ini keliru.'))}</p>
            )}
            {lucky && id === 'sum' && <p className="small"><Rich text={tc(L('It happens exactly when $m+n=mn$, as for $m=n=2$ or $m=3$, $n=1.5$.', 'Ini terjadi tepat ketika $m+n=mn$, seperti $m=n=2$ atau $m=3$, $n=1{,}5$.'))} /></p>}
          </>
        )}
        <p className="small">
          <Rich text={tc(L(...WHY[id]))} />
        </p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 3. how many digits */

const DIGIT_PRESETS: [number, number][] = [
  [2, 64],
  [2, 100],
  [3, 100],
  [2, 136279841],
  [9, 387420489],
]

export function LogDigits() {
  const { tc } = useI18n()
  const sep = useSep()
  const [b, setB] = useState(2)
  const [e, setE] = useState(100)
  const okB = Number.isInteger(b) && b >= 2 && b <= 1000
  const okE = Number.isInteger(e) && e >= 1 && e <= 1e10
  const d = okB && okE ? digitInfo(BigInt(b), e) : null
  const lb = Math.log10(b)
  const frac = d ? d.log10 - Math.floor(d.log10) : 0
  // decimals of 10^frac: four, fewer when the exponent is so large that a double no longer knows them
  const leadPlaces = d ? Math.min(4, d.sig - 1) : 4
  const powerOf10 = okB && Number.isInteger(lb)
  // a positive number with four decimals and its whole part grouped in thousands
  const grouped = (x: number) => {
    const [ip, fp] = x.toFixed(4).split('.')
    return `${wholeTex(BigInt(ip), sep)}${sep === ',' ? '{,}' : '.'}${fp}`
  }
  const fd = okB && !powerOf10 ? firstDigits(BigInt(b), 1000) : null
  const BW = 300
  const BH = 120
  const top = fd ? Math.max(...fd.counts.map((c) => c / 1000), ...fd.benford) : 1
  return (
    <Frame name="lgdigits">
      <div className="chips">
        {DIGIT_PRESETS.map(([pb, pe]) => (
          <button key={`${pb}^${pe}`} type="button" className={`chip${b === pb && e === pe ? ' on' : ''}`} aria-pressed={b === pb && e === pe} onClick={() => (setB(pb), setE(pe))}>
            <Tex src={`${pb}^{${wholeTex(pe, sep)}}`} />
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl">
          {tc(L('base', 'basis'))}{' '}
          <input type="number" min={2} max={1000} step={1} value={b} onChange={(ev) => setB(Number(ev.target.value))} aria-label={tc(L('the base, a whole number from 2 to 1000', 'basis, bilangan bulat dari 2 sampai 1000'))} style={{ width: '5em' }} />
        </label>
        <label className="lbl">
          {tc(L('exponent', 'pangkat'))}{' '}
          <input type="number" min={1} max={1e10} step={1} value={e} onChange={(ev) => setE(Number(ev.target.value))} aria-label={tc(L('the exponent, a whole number from 1 to ten billion', 'pangkat, bilangan bulat dari 1 sampai sepuluh miliar'))} style={{ width: '8em' }} />
        </label>
      </div>
      <div className="wgtout" aria-live="polite">
        {!d && <p>{tc(L('Use a whole base from 2 to 1000 and a whole exponent from 1 to ten billion.', 'Pakai basis bulat dari 2 sampai 1000 dan pangkat bulat dari 1 sampai sepuluh miliar.'))}</p>}
        {d && (
          <>
            {/* one step per line: with exponents in the billions a single line would not fit a phone */}
            <p>
              <Tex src={`\\log_{10}\\left(${b}^{${wholeTex(e, sep)}}\\right)`} />
              <br />
              <Tex src={`=${wholeTex(e, sep)}\\cdot\\log_{10}${b}`} />
              <br />
              <Tex src={`\\approx${grouped(d.log10)}`} />
            </p>
            <p className="okline">
              {tc(L('number of digits', 'banyak digit'))}
              <br />
              <Tex src={`\\lfloor${grouped(d.log10)}\\rfloor+1`} />
              <br />
              <Tex src={`=${wholeTex(d.digits, sep)}`} />
            </p>
            {!powerOf10 && (
              <p>
                {tc(L('first digits', 'digit-digit awal'))} <Tex src={`10^{${tn(frac, sep, 4)}}\\approx${tn(10 ** frac, sep, leadPlaces)}`} />, {tc(L('so', 'jadi'))}
                <br />
                <Tex src={`${b}^{${wholeTex(e, sep)}}\\approx${tn(10 ** frac, sep, leadPlaces)}\\cdot10^{${wholeTex(Math.floor(d.log10), sep)}}`} />
              </p>
            )}
            {d.exact ? (
              <p className="small">
                {d.digits <= 40
                  ? tc(L(`Built exactly: ${(BigInt(b) ** BigInt(e)).toString()}, ${d.digits} digits.`, `Dihitung tepat: ${(BigInt(b) ** BigInt(e)).toString()}, ${d.digits} digit.`))
                  : tc(L(`Built exactly: it starts ${d.lead}… and ends …${d.tail}, ${whole(d.digits, '.')} digits.`, `Dihitung tepat: diawali ${d.lead}… dan diakhiri …${d.tail}, ${whole(d.digits, ',')} digit.`))}
              </p>
            ) : (
              <p className="small">{tc(L('Too big to write out on this page: the logarithm counts the digits without building the number.', 'Terlalu besar untuk ditulis di halaman ini: logaritma menghitung digitnya tanpa membangun bilangannya.'))}</p>
            )}
            {d.risky && <p className="small">{tc(L('The fractional part is extremely close to a whole number, so a floating-point count could be off by one here.', 'Bagian pecahannya sangat dekat ke bilangan bulat, jadi hitungan floating point bisa meleset satu di sini.'))}</p>}
          </>
        )}
      </div>
      {fd && (
        <>
          <p className="small">
            <Rich
              text={tc(
                L(
                  `First digits of $${b}^1, ${b}^2, \\ldots, ${b}^{1000}$ (bars) against Benford's law $\\log_{10}\\left(1+\\frac1d\\right)$ (marks):`,
                  `Digit pertama $${b}^1, ${b}^2, \\ldots, ${b}^{1000}$ (batang) dibandingkan hukum Benford $\\log_{10}\\left(1+\\frac1d\\right)$ (tanda):`,
                ),
              )}
            />
          </p>
          <svg viewBox={`0 0 ${BW} ${BH + 18}`} role="img" aria-label={tc(L(`A bar chart of the first digits of the first thousand powers of ${b}; digit 1 leads ${fd.counts[0]} times, close to Benford's 30.1 percent.`, `Diagram batang digit pertama seribu pangkat pertama ${b}; digit 1 muncul ${fd.counts[0]} kali, dekat dengan 30,1 persen menurut Benford.`))} style={{ width: '100%', maxWidth: 380, display: 'block', margin: '4px auto' }}>
            {fd.counts.map((c, i) => {
              const w = BW / 9
              const h = (c / 1000 / top) * BH
              const hb = (fd.benford[i] / top) * BH
              return (
                <g key={i}>
                  <rect x={i * w + 4} y={BH - h} width={w - 8} height={h} fill="var(--fig-a)" fillOpacity={0.75} />
                  <line x1={i * w + 1} y1={BH - hb} x2={i * w + w - 1} y2={BH - hb} stroke="var(--fig-c)" strokeWidth={3} />
                  <text x={i * w + w / 2} y={BH + 14} textAnchor="middle" fontSize={11} fill="var(--text)">
                    {i + 1}
                  </text>
                </g>
              )
            })}
          </svg>
        </>
      )}
      {powerOf10 && <p className="small">{tc(L('Every power of this base starts with the digit 1.', 'Setiap pangkat basis ini diawali digit 1.'))}</p>}
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 4. logarithmic scales */

/** A horizontal scale with labeled marks and a pointer, values placed by position along [lo, hi]. */
function ScaleBar({ lo, hi, marks, value, unit }: { lo: number; hi: number; marks: { v: number; label: string }[]; value: number; unit: string }) {
  const step = hi - lo > 20 ? 10 : 1
  const W = 320
  const X = (v: number) => 10 + ((v - lo) / (hi - lo)) * (W - 20)
  return (
    <svg viewBox={`0 0 ${W} 92`} role="img" aria-label={`${unit} ${value}`} style={{ width: '100%', maxWidth: 460, display: 'block', margin: '6px auto' }}>
      <line x1={X(lo)} y1={46} x2={X(hi)} y2={46} stroke="var(--text)" strokeWidth={1.4} />
      {Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step).map((v) => (
        <line key={v} x1={X(v)} y1={42} x2={X(v)} y2={50} stroke="var(--text)" strokeWidth={1} />
      ))}
      {marks.map((m, i) => (
        <g key={m.label}>
          <line x1={X(m.v)} y1={i % 2 ? 50 : 30} x2={X(m.v)} y2={i % 2 ? 62 : 42} stroke="var(--fig-muted)" />
          <text x={X(m.v)} y={i % 2 ? 74 : 24} textAnchor={X(m.v) < 40 ? 'start' : X(m.v) > W - 40 ? 'end' : 'middle'} fontSize={9.5} fill="var(--fig-muted)">
            {m.label}
          </text>
        </g>
      ))}
      <path d={`M${X(value)},40 l-6,-10 h12 z`} fill="var(--fig-a)" />
      <text x={X(lo)} y={88} fontSize={9.5} fill="var(--text)">
        {lo}
      </text>
      <text x={X(hi)} y={88} textAnchor="end" fontSize={9.5} fill="var(--text)">
        {hi} {unit}
      </text>
    </svg>
  )
}

export function LogScale() {
  const { tc, lang } = useI18n()
  const sep = useSep()
  const [mode, setMode] = useState<'quake' | 'sound' | 'ph'>('quake')
  const [q1, setQ1] = useState(1)
  const [q2, setQ2] = useState(3)
  const [db, setDb] = useState(60)
  const [ph, setPh] = useState(5)
  const name = (x: { en: string; id: string }) => (lang === 'id' ? x.id : x.en)
  const A = QUAKES[q1]
  const B = QUAKES[q2]
  const [big, small] = A.m >= B.m ? [A, B] : [B, A]
  const er = energyRatio(small.m, big.m)
  const ar = amplitudeRatio(small.m, big.m)
  const side = 110
  const smallSide = side / Math.sqrt(er)
  const quakeSelect = (v: number, set: (i: number) => void, label: string) => (
    <label className="lbl">
      {label}{' '}
      <select value={v} onChange={(e) => set(Number(e.target.value))} aria-label={label}>
        {QUAKES.map((x, i) => (
          <option key={x.en} value={i}>
            {name(x)} (M {fx(x.m, sep, 1)})
          </option>
        ))}
      </select>
    </label>
  )
  const chip = (m: 'quake' | 'sound' | 'ph', en: string, id: string) => (
    <button type="button" className={`chip${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => setMode(m)}>
      {tc(L(en, id))}
    </button>
  )
  return (
    <Frame name="lgscale">
      <div className="chips">
        {chip('quake', 'Earthquakes', 'Gempa bumi')}
        {chip('sound', 'Sound', 'Suara')}
        {chip('ph', 'Acidity (pH)', 'Keasaman (pH)')}
      </div>
      {mode === 'quake' && (
        <>
          <div className="amctl">{quakeSelect(q1, setQ1, tc(L('first', 'pertama')))}</div>
          <div className="amctl">{quakeSelect(q2, setQ2, tc(L('second', 'kedua')))}</div>
          <ScaleBar lo={4} hi={10} value={big.m} unit="M" marks={[A, B].filter((x, i, s) => s.findIndex((y) => y.m === x.m) === i).map((x) => ({ v: x.m, label: name(x) }))} />
          <div className="wgtout" aria-live="polite">
            <p>
              <Tex src={`\\Delta M=${tn(big.m, sep, 1)}-${tn(small.m, sep, 1)}=${tn(big.m - small.m, sep, 1)}`} />
            </p>
            <p>
              {tc(L('shaking (seismograph amplitude)', 'guncangan (amplitudo seismograf)'))}: <Tex src={`10^{${tn(big.m - small.m, sep, 1)}}\\approx${sci(ar, sep)}`} /> {tc(L('times', 'kali'))}
            </p>
            <p className="okline">
              {tc(L('energy', 'energi'))}: <Tex src={`10^{${sep === ',' ? '1{,}5' : '1.5'}\\cdot${tn(big.m - small.m, sep, 1)}}\\approx${sci(er, sep)}`} /> {tc(L('times', 'kali'))}
            </p>
          </div>
          <svg viewBox="0 0 300 130" role="img" aria-label={tc(L(`Two squares with areas in the ratio of the energies: ${name(big)} against ${name(small)}.`, `Dua persegi dengan luas sebanding energinya: ${name(big)} terhadap ${name(small)}.`))} style={{ width: '100%', maxWidth: 360, display: 'block', margin: '4px auto' }}>
            <rect x={20} y={10} width={side} height={side} fill="var(--fig-a)" fillOpacity={0.7} />
            <text x={20 + side / 2} y={10 + side / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--surface)">
              {name(big)}
            </text>
            <rect x={170} y={10 + side - Math.max(smallSide, 0.6)} width={Math.max(smallSide, 0.6)} height={Math.max(smallSide, 0.6)} fill="var(--fig-c)" />
            <text x={170} y={10 + side - Math.max(smallSide, 0.6) - 6} fontSize={11} fontWeight={700} fill="var(--text)">
              {name(small)}
            </text>
          </svg>
          <p className="small">{tc(L('Each square’s area stands for the energy released. One step of magnitude is about 32 times the energy; two steps, 1000 times.', 'Luas tiap persegi mewakili energi yang dilepaskan. Satu tingkat magnitudo sekitar 32 kali energinya; dua tingkat, 1000 kali.'))}</p>
        </>
      )}
      {mode === 'sound' && (
        <>
          <div className="amctl">
            <label className="lbl slider">
              {tc(L('sound level', 'tingkat suara'))} = <b>{db}</b> dB
              <input type="range" min={0} max={140} step={1} value={db} onChange={(e) => setDb(Number(e.target.value))} aria-label={tc(L('sound level in decibels', 'tingkat suara dalam desibel'))} />
            </label>
          </div>
          <ScaleBar lo={0} hi={140} value={db} unit="dB" marks={SOUNDS.map((s) => ({ v: s.db, label: name(s) }))} />
          <div className="wgtout" aria-live="polite">
            <p className="okline">
              {tc(L('intensity', 'intensitas'))}: <Tex src={`I=10^{${db}/10}\\,I_0\\approx${sci(intensityRatio(db), sep)}\\,I_0`} />
            </p>
            <p className="small">
              <Rich text={tc(L('$I_0$ is the faintest sound a young ear hears. Every 10 dB more is 10 times the intensity, and 3 dB more is about double.', '$I_0$ adalah suara paling lemah yang terdengar telinga muda. Setiap tambah 10 dB berarti 10 kali intensitasnya, dan tambah 3 dB kira-kira dua kalinya.'))} />
            </p>
          </div>
        </>
      )}
      {mode === 'ph' && (
        <>
          <div className="amctl">
            <label className="lbl slider">
              pH = <b>{fx(ph, sep, 1)}</b>
              <input type="range" min={0} max={14} step={0.1} value={ph} onChange={(e) => setPh(Number(e.target.value))} aria-label="pH" />
            </label>
          </div>
          <ScaleBar lo={0} hi={14} value={ph} unit="pH" marks={ACIDS.map((s) => ({ v: s.ph, label: name(s) }))} />
          <div className="wgtout" aria-live="polite">
            <p className="okline">
              <Tex src={`[\\mathrm{H}^+]=10^{-${tn(ph, sep, 1)}}\\approx${sci(hydrogen(ph), sep)}`} /> mol/L
            </p>
            <p>
              {ph < 7
                ? tc(L(`That is ${fx(10 ** (7 - ph), sep, 7 - ph >= 1 ? 0 : 1)} times the hydrogen ions of pure water: acidic.`, `Itu ${fx(10 ** (7 - ph), sep, 7 - ph >= 1 ? 0 : 1)} kali ion hidrogen air murni: asam.`))
                : ph > 7
                  ? tc(L(`That is 1/${fx(10 ** (ph - 7), sep, ph - 7 >= 1 ? 0 : 1)} of the hydrogen ions of pure water: basic.`, `Itu 1/${fx(10 ** (ph - 7), sep, ph - 7 >= 1 ? 0 : 1)} dari ion hidrogen air murni: basa.`))
                  : tc(L('Neutral, like pure water at 25 °C.', 'Netral, seperti air murni pada 25 °C.'))}
            </p>
            <p className="small">{tc(L('One step down the pH scale means ten times as many hydrogen ions.', 'Turun satu tingkat pada skala pH berarti ion hidrogennya sepuluh kali lipat.'))}</p>
          </div>
        </>
      )}
    </Frame>
  )
}

/* ------------------------------------------------------------------------ 5. the slide rule */

export function SlideRule() {
  const { tc } = useI18n()
  const sep = useSep()
  const [a, setA] = useState(2)
  const [b, setB] = useState(3)
  const [op, setOp] = useState<'mul' | 'div'>('mul')
  const s = slide(a, b, op)
  const W = 330
  const L0 = 15
  const LEN = 300
  const X = (pos: number) => L0 + pos * LEN
  // the sliding C scale starts at the index that sits over a (multiplying) or under the answer (dividing)
  const shift = op === 'mul' ? s.posA - (s.index === 'right' ? 1 : 0) : s.posResult - (s.index === 'right' ? 1 : 0)
  const ticks: { v: number; major: boolean }[] = []
  for (let v = 1; v < 10 - 1e-9; v += v < 2 ? 0.1 : v < 5 ? 0.2 : 0.5) ticks.push({ v: Math.round(v * 10) / 10, major: Math.abs(v - Math.round(v)) < 1e-9 })
  ticks.push({ v: 10, major: true })
  const cursor = X(s.posResult)
  const fmt = (v: number) => {
    const t = String(Math.round(v * 100) / 100)
    return sep === ',' ? t.replace('.', ',') : t
  }
  return (
    <Frame name="lgslide">
      <div className="chips">
        <button type="button" className={`chip${op === 'mul' ? ' on' : ''}`} aria-pressed={op === 'mul'} onClick={() => setOp('mul')}>
          <Tex src="a\times b" />
        </button>
        <button type="button" className={`chip${op === 'div' ? ' on' : ''}`} aria-pressed={op === 'div'} onClick={() => setOp('div')}>
          <Tex src="a\div b" />
        </button>
      </div>
      <div className="amctl">
        <label className="lbl slider">
          a = <b>{fmt(a)}</b>
          <input type="range" min={1} max={9.9} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} aria-label="a" />
        </label>
        <label className="lbl slider">
          b = <b>{fmt(b)}</b>
          <input type="range" min={1} max={9.9} step={0.05} value={b} onChange={(e) => setB(Number(e.target.value))} aria-label="b" />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} 132`} role="img" aria-label={tc(L(`A slide rule: the sliding C scale is moved so that ${op === 'mul' ? `its index sits over ${fmt(a)} on the D scale; under ${fmt(b)} on C the D scale reads ${fmt(s.reading)}` : `${fmt(b)} on it sits over ${fmt(a)} on the D scale; under its index the D scale reads ${fmt(s.reading)}`}.`, `Mistar hitung: skala C digeser sehingga ${op === 'mul' ? `indeksnya di atas ${fmt(a)} pada skala D; di bawah ${fmt(b)} pada C skala D terbaca ${fmt(s.reading)}` : `${fmt(b)} padanya di atas ${fmt(a)} pada skala D; di bawah indeksnya skala D terbaca ${fmt(s.reading)}`}.`))} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '8px auto' }}>
        <defs>
          <clipPath id="lgslideclip">
            <rect x={0} y={0} width={W} height={132} />
          </clipPath>
        </defs>
        <rect x={L0 - 6} y={64} width={LEN + 12} height={46} fill="var(--brand)" fillOpacity={0.08} stroke="var(--border)" />
        <g clipPath="url(#lgslideclip)">
          <rect x={X(shift) - 6} y={18} width={LEN + 12} height={46} fill="var(--fig-c)" fillOpacity={0.14} stroke="var(--fig-c)" />
          {ticks.map((t) => {
            const x = X(shift + Math.log10(t.v))
            return (
              <g key={`c${t.v}`}>
                <line x1={x} y1={64} x2={x} y2={64 - (t.major ? 14 : 7)} stroke="var(--text)" strokeWidth={t.major ? 1.2 : 0.6} />
                {t.major && (
                  <text x={x} y={40} textAnchor="middle" fontSize={10} fill="var(--text)">
                    {t.v}
                  </text>
                )}
              </g>
            )
          })}
        </g>
        {ticks.map((t) => {
          const x = X(Math.log10(t.v))
          return (
            <g key={`d${t.v}`}>
              <line x1={x} y1={64} x2={x} y2={64 + (t.major ? 14 : 7)} stroke="var(--text)" strokeWidth={t.major ? 1.2 : 0.6} />
              {t.major && (
                <text x={x} y={92} textAnchor="middle" fontSize={10} fill="var(--text)">
                  {t.v}
                </text>
              )}
            </g>
          )
        })}
        <text x={2} y={34} fontSize={10} fontWeight={700} fill="var(--fig-c)">
          C
        </text>
        <text x={2} y={104} fontSize={10} fontWeight={700} fill="var(--text)">
          D
        </text>
        <line x1={cursor} y1={8} x2={cursor} y2={118} stroke="var(--fig-a)" strokeWidth={2} />
        <text x={Math.min(W - 4, Math.max(4, cursor))} y={128} textAnchor={cursor > W - 40 ? 'end' : cursor < 40 ? 'start' : 'middle'} fontSize={10.5} fontWeight={700} fill="var(--fig-a)">
          {fmt(s.reading)}
        </text>
      </svg>
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`\\log${fmt(a).replace(',', '{,}')}${op === 'mul' ? '+' : '-'}\\log${fmt(b).replace(',', '{,}')}`} />
          <br />
          <Tex src={`=${tn(s.posA, sep)}${op === 'mul' ? '+' : '-'}${tn(s.posB, sep)}=${tn(op === 'mul' ? s.posA + s.posB : s.posA - s.posB, sep)}`} />
        </p>
        {s.index === 'right' && (
          <p className="small">
            {op === 'mul'
              ? tc(L('The sum passes 1, so the answer runs off the end of the rule: use the right index (10) instead, which takes 1 off the logarithm, and multiply the reading by 10.', 'Jumlahnya melewati 1, sehingga jawabannya keluar dari ujung mistar: pakai indeks kanan (10), yang mengurangi logaritmanya dengan 1, lalu kalikan bacaannya dengan 10.'))
              : tc(L('The difference is below 0, so read at the right index (10) and divide the reading by 10.', 'Selisihnya di bawah 0, jadi baca pada indeks kanan (10) dan bagi bacaannya dengan 10.'))}
          </p>
        )}
        <p className="okline">
          <Tex src={`${fmt(a).replace(',', '{,}')}${op === 'mul' ? '\\times' : '\\div'}${fmt(b).replace(',', '{,}')}=${s.power === 0 ? '' : `${tn(s.reading, sep, 3)}${s.power > 0 ? '\\times10' : '\\div10'}=`}${tn(s.value, sep, 3)}`} />
        </p>
        <p className="small">{tc(L('A real slide rule is read to about three figures; the exact answer is shown here to check it.', 'Mistar hitung sungguhan dibaca sampai sekitar tiga angka; jawaban tepatnya ditampilkan di sini untuk memeriksanya.'))}</p>
      </div>
    </Frame>
  )
}
