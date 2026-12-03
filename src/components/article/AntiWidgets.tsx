import { useState } from 'react'
import { useI18n } from '../../i18n'
import { FALLS, FIELDS, GUESSES, STEP_PRESETS, antiTex, antiderivative, checkGuess, fall, particular, type AntiRule, type Refusal } from '../../lib/antideriv'
import { evalFloat, parseExpression, toTex, type Node } from '../../lib/chain'
import { exprTex } from '../../lib/exprtex'
import { Frame, L, useSep, Tex } from './widgetKit'
import { Plot } from './DerivativeWidgets'
import { show } from './TangentWidgets'

type Loc = { en: string; id: string }

/** a number to four significant digits, with the decimal separator of the page */
const four = (x: number, sep: string): string => show(Number((Math.abs(x) < 1e-12 ? 0 : x).toPrecision(4)), sep)
/** the same inside TeX: a minus sign TeX can read, and {,} for an Indonesian decimal comma */
const texNum = (x: number, sep: string): string => four(x, sep).replace('−', '-').replace(',', '{,}')
const read = (src: string): Node | null => {
  try {
    return parseExpression(src, { log: true, inv: true })
  } catch {
    return null
  }
}

const SYNTAX: Loc = {
  en: 'I could not read that. Use x, numbers, + - * /, powers such as x^3 or x^(2/3), sqrt(…), sin(…), cos(…), sec(…), e^(…), 2^x and ln(…), for example 3x^2 - 4cos(2x).',
  id: 'Saya tidak dapat membacanya. Pakai x, bilangan, + - * /, pangkat seperti x^3 atau x^(2/3), sqrt(…), sin(…), cos(…), sec(…), e^(…), 2^x, dan ln(…), misalnya 3x^2 - 4cos(2x).',
}

/* ------------------------------------------------------------------ term by term */

const RULES: Record<AntiRule, { name: Loc; tex: string }> = {
  constant: { name: { en: 'a constant', id: 'konstanta' }, tex: '\\int a\\,dx=ax' },
  power: { name: { en: 'power rule', id: 'aturan pangkat' }, tex: '\\int u^n\\,dx=\\frac{u^{n+1}}{k(n+1)}' },
  log: { name: { en: 'one over u', id: 'satu per u' }, tex: '\\int \\frac{1}{u}\\,dx=\\frac{\\ln|u|}{k}' },
  exp: { name: { en: 'exponential', id: 'eksponensial' }, tex: '\\int e^{u}\\,dx=\\frac{e^{u}}{k}' },
  base: { name: { en: 'another base', id: 'basis lain' }, tex: '\\int a^{u}\\,dx=\\frac{a^{u}}{k\\ln a}' },
  sin: { name: { en: 'sine', id: 'sinus' }, tex: '\\int \\sin u\\,dx=-\\frac{\\cos u}{k}' },
  cos: { name: { en: 'cosine', id: 'kosinus' }, tex: '\\int \\cos u\\,dx=\\frac{\\sin u}{k}' },
  sec2: { name: { en: 'secant squared', id: 'sekan kuadrat' }, tex: '\\int \\sec^2 u\\,dx=\\frac{\\tan u}{k}' },
  csc2: { name: { en: 'cosecant squared', id: 'kosekan kuadrat' }, tex: '\\int \\csc^2 u\\,dx=-\\frac{\\cot u}{k}' },
  sectan: { name: { en: 'secant times tangent', id: 'sekan kali tangen' }, tex: '\\int \\sec u\\tan u\\,dx=\\frac{\\sec u}{k}' },
  csccot: { name: { en: 'cosecant times cotangent', id: 'kosekan kali kotangen' }, tex: '\\int \\csc u\\cot u\\,dx=-\\frac{\\csc u}{k}' },
  arcsin: { name: { en: 'arcsine', id: 'arcsinus' }, tex: '\\int \\frac{dx}{\\sqrt{1-k^2x^2}}=\\frac{\\arcsin kx}{k}' },
  arctan: { name: { en: 'arctangent', id: 'arctangen' }, tex: '\\int \\frac{dx}{1+k^2x^2}=\\frac{\\arctan kx}{k}' },
  expand: { name: { en: 'multiply out, then powers', id: 'jabarkan, lalu pangkat' }, tex: '\\int x^{p}\\,dx=\\frac{x^{p+1}}{p+1}' },
}

const REFUSE: Record<Refusal, Loc> = {
  product: { en: 'is a product of two factors that both contain x. The table has no product rule backward: that is integration by parts, in Chapter 8. Check a guess with the widget below instead.', id: 'adalah hasil kali dua faktor yang sama-sama memuat x. Tabel tidak punya aturan perkalian terbalik: itu integral parsial, di Bab 8. Periksa sebuah tebakan dengan widget di bawah.' },
  composite: { en: 'is a function of a function whose inside is not kx + b. Undoing the chain rule needs a substitution, in Chapter 5; with a linear inside, the table divides by k.', id: 'adalah fungsi dari fungsi yang bagian dalamnya bukan kx + b. Membalik aturan rantai memerlukan substitusi, di Bab 5; dengan bagian dalam linear, tabel membagi dengan k.' },
  quotient: { en: 'is a quotient that is not in the table. Some quotients can be split (divide each term by a single power of x), others need methods of Chapter 8.', id: 'adalah hasil bagi yang tidak ada di tabel. Sebagian hasil bagi dapat dipecah (bagi setiap suku dengan satu pangkat x), yang lain memerlukan metode Bab 8.' },
  later: { en: 'has an antiderivative that is not in the table of this section (ln x, tan x, arcsin x, |x| come later in the book).', id: 'memiliki antiturunan yang tidak ada di tabel bagian ini (ln x, tan x, arcsin x, |x| dibahas kemudian di buku).' },
  variable: { en: 'has x in both the base and the exponent, which no formula of the table covers.', id: 'memiliki x di basis dan di pangkat sekaligus, yang tidak dicakup rumus mana pun di tabel.' },
  big: { en: 'has too many terms for this widget.', id: 'memiliki terlalu banyak suku untuk widget ini.' },
}

const kText = (k: { n: bigint; d: bigint }): string => (k.d === 1n ? `${k.n}` : `\\frac{${k.n}}{${k.d}}`)

export function AntiSteps() {
  const { tc } = useI18n()
  const [src, setSrc] = useState('3sqrt(x)+sin(2x)')
  const f = read(src)
  let body
  if (!f) body = <p className="noline">{tc(SYNTAX)}</p>
  else {
    const r = antiderivative(f)
    if (!r.ok)
      body = (
        <p>
          <Tex src={toTex(r.term)} /> {tc(REFUSE[r.reason])}
        </p>
      )
    else {
      const check = checkGuess(f, r.F)
      body = (
        <div className="wgtout" aria-live="polite">
          <div style={{ overflowX: 'auto' }}>
            <table className="rtable">
              <thead>
                <tr>
                  <th>{tc(L('term', 'suku'))}</th>
                  <th>{tc(L('formula', 'rumus'))}</th>
                  <th>{tc(L('antiderivative', 'antiturunan'))}</th>
                </tr>
              </thead>
              <tbody>
                {r.steps.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <Tex src={toTex(s.term)} />
                    </td>
                    <td>
                      {tc(RULES[s.rule].name)}
                      {s.k ? (
                        <>
                          {', '}
                          <Tex src={`k=${kText(s.k)}`} />
                        </>
                      ) : null}
                    </td>
                    <td>
                      <Tex src={antiTex(s.result)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <Tex src={`\\int f(x)\\,dx=${antiTex(r.F)}+C`} />
          </p>
          <p className={check.verdict === 'right' ? 'okline' : 'noline'}>
            {check.verdict === 'right'
              ? tc(L('Check: differentiating the answer gives back f(x), term by term.', 'Periksa: menurunkan jawabannya memberi kembali f(x), suku demi suku.'))
              : tc(L('The check by differentiation could not be made at enough points: f is defined at too few of them.', 'Pemeriksaan dengan menurunkan tidak dapat dilakukan di cukup banyak titik: f terdefinisi di terlalu sedikit titik.'))}
          </p>
          <p className="small">
            {tc(L('The formulas used:', 'Rumus yang dipakai:'))}{' '}
            {[...new Set(r.steps.map((s) => s.rule))].map((rule, i) => (
              <span key={rule}>
                {i > 0 ? '; ' : ''}
                <Tex src={RULES[rule].tex} />
              </span>
            ))}
            {r.steps.some((s) => s.k) ? ` ${tc(L('(u = kx + b, so the formula divides by k.)', '(u = kx + b, sehingga rumusnya membagi dengan k.)'))}` : ''}
          </p>
        </div>
      )
    }
  }
  return (
    <Frame name="antisteps">
      <div className="inrow">
        <label className="lbl" style={{ width: '100%' }}>
          f(x) = <input style={{ flex: '1 1 8em', minWidth: 0, width: 'auto' }} value={src} aria-label="f(x)" onChange={(e) => setSrc(e.target.value)} />
        </label>
      </div>
      <div className="chips">
        {STEP_PRESETS.map((p) => (
          <button key={p} className="chip ghost" onClick={() => setSrc(p)}>
            <Tex src={exprTex(p)} />
          </button>
        ))}
      </div>
      {body}
    </Frame>
  )
}

/* ------------------------------------------------------------------ right or wrong: check by differentiating */

export function AntiGuess() {
  const { tc } = useI18n()
  const sep = useSep()
  const [fSrc, setF] = useState(GUESSES[1].f)
  const [gSrc, setG] = useState(GUESSES[1].F)
  const f = read(fSrc)
  const F = read(gSrc)
  let body
  if (!f || !F) body = <p className="noline">{tc(SYNTAX)}</p>
  else {
    const c = checkGuess(f, F)
    const verdict =
      c.verdict === 'right' ? (
        <p className="okline">{tc(L('Right: F′(x) = f(x), so F(x) + C is the general antiderivative.', 'Benar: F′(x) = f(x), sehingga F(x) + C adalah antiturunan umum.'))}</p>
      ) : c.verdict === 'factor' ? (
        <p className="noline">
          {tc(L('Almost: F′ is', 'Hampir: F′ adalah'))} <b>{four(c.ratio ?? 1, sep)}</b> {tc(L('times f. Divide the guess by that number and it is right.', 'kali f. Bagi tebakan dengan bilangan itu dan jawabannya benar.'))}
        </p>
      ) : c.verdict === 'linear' ? (
        <p className="noline">
          {tc(L('Almost: F′ − f is the constant', 'Hampir: F′ − f adalah konstanta'))} <b>{four(c.gap ?? 0, sep)}</b>
          {tc(L('. Subtract that constant times x from the guess.', '. Kurangi tebakan dengan konstanta itu dikali x.'))}
        </p>
      ) : c.verdict === 'wrong' ? (
        <p className="noline">{tc(L('Wrong: F′(x) is not f(x). Compare the two and try again.', 'Salah: F′(x) bukan f(x). Bandingkan keduanya dan coba lagi.'))}</p>
      ) : (
        <p className="noline">{tc(L('F′ and f are defined at too few points to compare them.', 'F′ dan f terdefinisi di terlalu sedikit titik untuk dibandingkan.'))}</p>
      )
    body = (
      <div className="wgtout" aria-live="polite">
        <p>
          <Tex src={`f(x)=${toTex(f)}`} />
        </p>
        <p>
          <Tex src={`F'(x)=${c.verdict === 'right' ? toTex(f) : antiTex(c.dF)}`} />
        </p>
        {verdict}
        <p className="small">{tc(L('The widget differentiates your F with the rules of the derivative articles and compares F′ with f at many points.', 'Widget menurunkan F milikmu dengan aturan dari artikel turunan dan membandingkan F′ dengan f di banyak titik.'))}</p>
      </div>
    )
  }
  return (
    <Frame name="antiguess">
      <div className="inrow">
        <label className="lbl" style={{ width: '100%' }}>
          f(x) = <input style={{ flex: '1 1 8em', minWidth: 0, width: 'auto' }} value={fSrc} aria-label="f(x)" onChange={(e) => setF(e.target.value)} />
        </label>
        <label className="lbl" style={{ width: '100%' }}>
          F(x) = <input style={{ flex: '1 1 8em', minWidth: 0, width: 'auto' }} value={gSrc} aria-label="F(x)" onChange={(e) => setG(e.target.value)} />
        </label>
      </div>
      <div className="chips">
        {GUESSES.map((g) => (
          <button key={g.f + g.F} className="chip ghost" onClick={() => { setF(g.f); setG(g.F) }}>
            <Tex src={`\\int ${exprTex(g.f)}\\,dx=${exprTex(g.F)}\\ ?`} />
          </button>
        ))}
      </div>
      {body}
    </Frame>
  )
}

/* ------------------------------------------------------------------ a slope field and one solution through a point */

const PW = 440
const PH = 210

export function AntiField() {
  const { tc } = useI18n()
  const sep = useSep()
  const [i, setI] = useState(0)
  const p = FIELDS[i]
  const [x0, setX0] = useState(p.x0)
  const [y0, setY0] = useState(p.y0)
  const pick = (k: number) => {
    setI(k)
    setX0(FIELDS[k].x0)
    setY0(FIELDS[k].y0)
  }
  const f = read(p.src) as Node
  const [xa, xb] = p.xr
  const [ya, yb] = p.yr
  const sx = PW / (xb - xa)
  const sy = PH / (yb - ya)
  // the slope field: a short segment with slope f(x) at each point of a grid, the same length on the screen
  const segs: { x1: number; y1: number; x2: number; y2: number; cls: string }[] = []
  for (let a = 0; a <= 18; a++)
    for (let b = 0; b <= 9; b++) {
      const x = xa + ((xb - xa) * (a + 0.5)) / 19
      const y = ya + ((yb - ya) * (b + 0.5)) / 10
      const m = evalFloat(f, x)
      if (!Number.isFinite(m)) continue
      const len = 8 / Math.hypot(sx, sy * m)
      segs.push({ x1: x - len, y1: y - m * len, x2: x + len, y2: y + m * len, cls: 'antislope' })
    }
  const sol = particular(f, x0, y0)
  // a solution lives on the interval of the domain that holds x0
  const lo = Math.max(xa, ...p.breaks.filter((q) => q < x0))
  const hi = Math.min(xb, ...p.breaks.filter((q) => q > x0))
  const curve = sol.ok ? [{ f: (x: number) => (x > lo && x < hi ? evalFloat(sol.F, x) + sol.C : NaN), cls: 'tancurve sec' }] : []
  const Cx = sol.ok ? texNum(sol.C, sep) : ''
  const Ftex = sol.ok ? antiTex(sol.F) : ''
  return (
    <Frame name="antifield">
      <div className="chips">
        {FIELDS.map((q, k) => (
          <button key={q.src} className={`chip ${k === i ? 'on' : ''}`} onClick={() => pick(k)} aria-pressed={k === i}>
            <Tex src={`\\frac{dy}{dx}=${exprTex(q.src)}`} />
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          x₀ = <b>{four(x0, sep)}</b>
          <input type="range" min={xa} max={xb} step={(xb - xa) / 48} value={x0} aria-label="x0" onChange={(e) => setX0(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          y₀ = <b>{four(y0, sep)}</b>
          <input type="range" min={ya} max={yb} step={(yb - ya) / 40} value={y0} aria-label="y0" onChange={(e) => setY0(Number(e.target.value))} />
        </label>
      </div>
      <Plot
        xr={p.xr}
        yr={p.yr}
        segs={segs}
        curves={curve}
        vlines={p.breaks.map((x) => ({ x, cls: 'tannorm' }))}
        dots={[{ x: x0, y: y0, cls: 'tandot sec' }]}
        label={tc(L('The slope field of the differential equation and the one solution through the chosen point', 'Medan arah persamaan diferensial dan satu-satunya penyelesaian yang melalui titik yang dipilih'))}
      />
      <div className="wgtout" aria-live="polite">
        {sol.ok ? (
          <>
            <p>
              <Tex src={`y=${Ftex}+C`} />
            </p>
            <p>
              <Tex src={`C=y_0-F(x_0)=${texNum(y0, sep)}-\\left(${texNum(y0 - sol.C, sep)}\\right)=${Cx}`} />
            </p>
            <p className="okline">
              {tc(L('The solution through the point:', 'Penyelesaian yang melalui titik itu:'))} <Tex src={`y=${Ftex}${Math.abs(sol.C) < 1e-9 ? '' : `${sol.C > 0 ? '+' : ''}${Cx}`}`} />
            </p>
            {p.breaks.length > 0 && (
              <p className="small">{tc(L('f is not defined at the dashed line, so a solution lives on one side of it only: the side of the starting point.', 'f tidak terdefinisi di garis putus-putus, sehingga penyelesaian hanya hidup di satu sisinya: sisi titik awal.'))}</p>
            )}
          </>
        ) : (
          <p className="noline">{tc(L('The differential equation is not defined at this x₀. Move the point.', 'Persamaan diferensial tidak terdefinisi di x₀ ini. Geser titiknya.'))}</p>
        )}
        <p className="small">{tc(L('Each little segment has the slope dy/dx = f(x) that a solution must have at that point. Every solution follows them; the starting point picks one.', 'Setiap ruas kecil memiliki gradien dy/dx = f(x) yang harus dimiliki penyelesaian di titik itu. Setiap penyelesaian mengikutinya; titik awal memilih satu.'))}</p>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------ from acceleration to position */

const FALL_NAME: Record<string, Loc> = {
  balloon: { en: 'package from a rising balloon', id: 'paket dari balon yang naik' },
  drop: { en: 'stone dropped from rest', id: 'batu dijatuhkan dari diam' },
  throw: { en: 'ball thrown up from the ground', id: 'bola dilempar ke atas dari tanah' },
  moon: { en: 'the balloon on the Moon', id: 'balon di Bulan' },
}

export function AntiFall() {
  const { tc } = useI18n()
  const sep = useSep()
  const [id, setId] = useState('balloon')
  const preset = FALLS.find((q) => q.id === id) ?? FALLS[0]
  const [v0, setV0] = useState(preset.v0)
  const [h0, setH0] = useState(preset.h0)
  const [g, setG] = useState(preset.g)
  const [frac, setFrac] = useState(0.5)
  const pick = (k: string) => {
    const q = FALLS.find((r) => r.id === k) ?? FALLS[0]
    setId(k)
    setV0(q.v0)
    setH0(q.h0)
    setG(q.g)
    setFrac(0.5)
  }
  const m = fall(v0, h0, g)
  const t = m.tLand * frac
  const top = Math.max(m.sTop, h0, 1)
  return (
    <Frame name="antifall">
      <div className="chips">
        {FALLS.map((q) => (
          <button key={q.id} className={`chip ${id === q.id ? 'on' : ''}`} onClick={() => pick(q.id)} aria-pressed={id === q.id}>
            {tc(FALL_NAME[q.id])}
          </button>
        ))}
      </div>
      <div className="amctl">
        <label className="lbl slider">
          v₀ = <b>{four(v0, sep)}</b> m/s
          <input type="range" min={-10} max={20} step={0.1} value={v0} aria-label="v0" onChange={(e) => setV0(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          s₀ = <b>{four(h0, sep)}</b> m
          <input type="range" min={0} max={60} step={0.5} value={h0} aria-label="s0" onChange={(e) => setH0(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          g = <b>{four(g, sep)}</b> m/s²
          <input type="range" min={1} max={25} step={0.1} value={g} aria-label="g" onChange={(e) => setG(Number(e.target.value))} />
        </label>
        <label className="lbl slider">
          t = <b>{four(t, sep)}</b> s
          <input type="range" min={0} max={1} step={0.005} value={frac} aria-label="t" onChange={(e) => setFrac(Number(e.target.value))} />
        </label>
      </div>
      {m.tLand > 0 ? (
        <>
          <Plot
            xr={[0, m.tLand * 1.05]}
            yr={[-top * 0.08, top * 1.15]}
            curves={[{ f: (x: number) => (x <= m.tLand ? m.s(x) : NaN), cls: 'tancurve' }]}
            segs={[{ x1: t, y1: 0, x2: t, y2: m.s(t), cls: 'tannorm' }]}
            dots={[{ x: t, y: m.s(t), cls: 'tandot sec' }, ...(m.tTop > 0 ? [{ x: m.tTop, y: m.sTop }] : [])]}
            label={tc(L('The height s(t) against the time t, from the moment of release to the ground', 'Ketinggian s(t) terhadap waktu t, dari saat dilepas sampai tanah'))}
          />
          <div className="wgtout" aria-live="polite">
            <p>
              <Tex src={`\\frac{dv}{dt}=-${texNum(g, sep)},\\ v(0)=${texNum(v0, sep)}\\ \\Rightarrow\\ v(t)=${texNum(v0, sep)}-${texNum(g, sep)}t`} />
            </p>
            <p>
              <Tex src={`\\frac{ds}{dt}=v,\\ s(0)=${texNum(h0, sep)}\\ \\Rightarrow\\ s(t)=${texNum(h0, sep)}+${texNum(v0, sep)}t-${texNum(g / 2, sep)}t^2`.replace('+-', '-')} />
            </p>
            <p>
              {tc(L('At t =', 'Pada t ='))} {four(t, sep)} s: s = <b>{four(m.s(t), sep)}</b> m, v = <b>{four(m.v(t), sep)}</b> m/s.
            </p>
            {m.tTop > 0 && (
              <p>
                {tc(L('Highest point:', 'Titik tertinggi:'))} {four(m.sTop, sep)} m {tc(L('at', 'pada'))} t = {four(m.tTop, sep)} s ({tc(L('where v = 0', 'tempat v = 0'))}).
              </p>
            )}
            <p className="okline">
              {tc(L('It reaches the ground (s = 0) at', 'Benda mencapai tanah (s = 0) pada'))} t = <b>{four(m.tLand, sep)}</b> s, {tc(L('at', 'dengan kecepatan'))} {four(m.vLand, sep)} m/s.
            </p>
          </div>
        </>
      ) : (
        <p className="noline">{tc(L('Starting on the ground and moving down, it is on the ground at once. Give it a height or an upward speed.', 'Mulai di tanah dan bergerak turun, benda langsung di tanah. Beri ketinggian atau kecepatan ke atas.'))}</p>
      )}
    </Frame>
  )
}
