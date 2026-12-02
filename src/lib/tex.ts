/** A very small LaTeX renderer, for the mathematics courses.
 *
 *  It reads the subset of TeX the curriculum actually writes — fractions,
 *  roots, scripts, arrows over letters, matrices, and about eighty symbols —
 *  and emits MathML, which every browser this app targets now lays out
 *  natively. KaTeX would render more, but it is a 280 KB script plus a
 *  megabyte of fonts, and the catalogue comment two files over is right that
 *  this app counts its kilobytes.
 *
 *  The input is authored here, not typed by a learner, so an unsupported
 *  command is a bug in the content rather than something to survive: it comes
 *  out as literal text, which is loud enough to spot on the page.
 */

/* ------------------------------------------------------------------ table */

const GREEK: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ',
  tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', ell: 'ℓ',
}

const OPERATOR: Record<string, string> = {
  cdot: '⋅', times: '×', div: '÷', pm: '±', mp: '∓', ast: '∗',
  neq: '≠', ne: '≠', leq: '≤', le: '≤', geq: '≥', ge: '≥',
  approx: '≈', equiv: '≡', cong: '≅', sim: '∼', propto: '∝',
  to: '→', rightarrow: '→', longrightarrow: '⟶', Rightarrow: '⇒',
  leftrightarrow: '↔', Leftrightarrow: '⇔', iff: '⟺', mapsto: '↦',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩',
  emptyset: '∅', forall: '∀', exists: '∃', therefore: '∴', because: '∵',
  perp: '⊥', parallel: '∥', nparallel: '∦', angle: '∠', triangle: '△',
  circ: '∘', degree: '°', infty: '∞', partial: '∂', nabla: '∇',
  mid: '∣', oplus: '⊕', ll: '≪', gg: '≫', ldots: '…', cdots: '⋯', dots: '…', vdots: '⋮',
  langle: '⟨', rangle: '⟩', lVert: '‖', rVert: '‖', vert: '|', Vert: '‖',
  lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
  sum: '∑', prod: '∏', int: '∫', checkmark: '✓',
  // Propositional logic — the connectives a mathematical-logic course needs
  // that no other course has: negation, conjunction, disjunction, entailment.
  neg: '¬', lnot: '¬', land: '∧', wedge: '∧', lor: '∨', vee: '∨', veebar: '⊻',
  models: '⊨', top: '⊤', bot: '⊥',
}

/** `\mathbb{X}` — the blackboard-bold letters the number sets are written with. */
const DOUBLE_STRUCK: Record<string, string> = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ', P: 'ℙ' }

/** Multi-letter names that must stay upright: `\cos` is a name, not c·o·s. */
const NAMES = new Set([
  'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'arcsin', 'arccos', 'arctan', 'arccot', 'arcsec', 'arccsc',
  'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp', 'lim', 'max', 'min', 'det',
  'dim', 'ker', 'gcd', 'deg', 'proj', 'comp', 'span', 'rank',
])

/** Spacing commands, all of which render as one thin gap. */
const SPACING = new Set([',', ':', ';', '!', ' ', 'quad', 'qquad', 'thinspace'])

const MATRIX_FENCE: Record<string, [string, string]> = {
  pmatrix: ['(', ')'],
  bmatrix: ['[', ']'],
  vmatrix: ['|', '|'],
  Vmatrix: ['‖', '‖'],
  matrix: ['', ''],
  cases: ['{', ''],
  aligned: ['', ''],
  array: ['', ''],
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/* -------------------------------------------------------------- tokenizer */

/** A backslash command, or one character. Whitespace survives as its own
 *  token because `\text{...}` needs it; maths mode drops it. */
function tokenize(src: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (c === '\\') {
      const word = /^[A-Za-z]+/.exec(src.slice(i + 1))
      if (word) {
        out.push('\\' + word[0])
        i += 1 + word[0].length
      } else {
        out.push('\\' + (src[i + 1] ?? ''))
        i += 2
      }
      continue
    }
    out.push(c)
    i += 1
  }
  return out
}

/* ----------------------------------------------------------------- parser */

interface P {
  toks: string[]
  i: number
}

const peek = (p: P): string | undefined => p.toks[p.i]

function skipSpace(p: P): void {
  while (p.toks[p.i] === ' ' || p.toks[p.i] === '\n' || p.toks[p.i] === '\t') p.i++
}

/** Wrap a run of fragments so a parent element gets exactly one child. */
const row = (parts: string[]): string =>
  parts.length === 1 ? parts[0] : `<mrow>${parts.join('')}</mrow>`

const THIN = '<mspace width="0.17em"></mspace>'

/** A thin gap on both sides of a function name (`\sin`, `\cos`, `\lim`, ...) so that `2x \sin x` does not run together.
 *  None before an opening bracket, where the name applies to what follows (`\sin(x)`), and none beside a spacing
 *  command the author already wrote. */
const isName = (t: string | undefined): boolean => t !== undefined && t.startsWith('\\') && NAMES.has(t.slice(1))
const isSpace = (t: string | undefined): boolean => t !== undefined && t.startsWith('\\') && SPACING.has(t.slice(1))
const isOpen = (t: string | undefined): boolean => t === '(' || t === '[' || t === '\\left' || t === '\\bigl' || t === '\\Bigl'

const SIGNS = new Set(['-', '+', '\\pm', '\\mp'])
const BARS = new Set(['|', '\\|', '\\vert', '\\Vert', '\\lvert', '\\lVert'])
/** After one of these a term starts, so a `+` or `−` there is the sign of a number (`x = −3`, `(−1, −2)`), not an operation between two terms. */
const BEFORE_TERM = new Set([
  ...SIGNS, '=', '<', '>', '(', '[', ',', ';', ':', '*', '/', '\\{',
  ...['cdot', 'times', 'div', 'ast', 'neq', 'ne', 'leq', 'le', 'geq', 'ge', 'approx', 'equiv', 'cong', 'sim', 'propto', 'll', 'gg', 'to', 'rightarrow', 'longrightarrow', 'Rightarrow', 'leftrightarrow', 'Leftrightarrow', 'iff', 'mapsto', 'in', 'mid', 'langle', 'lfloor', 'lceil'].map((n) => '\\' + n),
])

/** One atom of a run that is read from left to right: a list, or a cell of a matrix. `run.wantsTerm` says whether a term is still to come. */
function parseInRun(p: P, run: { wantsTerm: boolean }): string {
  const t = p.toks[p.i]
  const sign = run.wantsTerm && SIGNS.has(t)
  // a space the author wrote changes nothing about what follows; an opening bar leaves a term to come, a closing one does not
  if (!isSpace(t) && !(BARS.has(t) && run.wantsTerm)) run.wantsTerm = BEFORE_TERM.has(t)
  const atom = parseScripted(p)
  // a sign sits against its number
  return sign ? atom.replace('<mo>', '<mo lspace="0em" rspace="0em">') : atom
}

/** Everything up to — but not consuming — a token the caller stops at. */
function parseList(p: P, stop: (t: string) => boolean): string {
  const parts: string[] = []
  let afterName = false
  let lastWasSpace = false
  const run = { wantsTerm: true }
  for (;;) {
    skipSpace(p)
    const t = peek(p)
    if (t === undefined || stop(t)) break
    if (afterName && !isOpen(t) && !isSpace(t) && t !== '^' && t !== '_') parts.push(THIN)
    afterName = false
    const name = isName(t)
    if (name && parts.length > 0 && !lastWasSpace) parts.push(THIN)
    const atom = parseInRun(p, run)
    if (atom) {
      parts.push(atom)
      lastWasSpace = isSpace(t)
    }
    afterName = name
  }
  return parts.length === 0 ? '<mrow></mrow>' : row(parts)
}

/** One atom plus any `^` / `_` hanging off it. */
function parseScripted(p: P): string {
  let base = parseAtom(p)
  for (;;) {
    skipSpace(p)
    const t = peek(p)
    if (t === '^') {
      p.i++
      const sup = parseAtom(p)
      skipSpace(p)
      if (peek(p) === '_') {
        p.i++
        base = `<msubsup>${base}${parseAtom(p)}${sup}</msubsup>`
      } else {
        base = `<msup>${base}${sup}</msup>`
      }
    } else if (t === '_') {
      p.i++
      const sub = parseAtom(p)
      skipSpace(p)
      if (peek(p) === '^') {
        p.i++
        base = `<msubsup>${base}${sub}${parseAtom(p)}</msubsup>`
      } else {
        base = `<msub>${base}${sub}</msub>`
      }
    } else {
      return base
    }
  }
}

/** The group after `{`, or the single token standing in for it. */
function parseGroup(p: P): string {
  skipSpace(p)
  if (peek(p) === '{') {
    p.i++
    const inner = parseList(p, (t) => t === '}')
    if (peek(p) === '}') p.i++
    return inner
  }
  // TeX's own rule for an un-braced argument: exactly one token, not a run
  // of digits — `\frac12` is `\frac{1}{2}`, never `\frac{12}{}`.
  return parseAtom(p, true)
}

/** The literal characters of `{...}`, for `\text`, where TeX is not maths. */
function parseRaw(p: P): string {
  skipSpace(p)
  if (peek(p) !== '{') return p.toks[p.i++] ?? ''
  p.i++
  let depth = 1
  let out = ''
  while (p.i < p.toks.length) {
    const t = p.toks[p.i++]
    if (t === '{') depth++
    else if (t === '}') {
      depth--
      if (depth === 0) break
    }
    out += t
  }
  return out
}

const accent = (inner: string, mark: string): string =>
  `<mover accent="true">${inner}<mo stretchy="false">${mark}</mo></mover>`

function parseMatrix(p: P, env: string): string {
  const rows: string[][] = [['']]
  let run = { wantsTerm: true }
  for (;;) {
    skipSpace(p)
    const t = peek(p)
    if (t === undefined) break
    if (t === '\\end') {
      p.i++
      parseRaw(p)
      break
    }
    if (t === '&') {
      p.i++
      rows[rows.length - 1].push('')
      // `x &= -3`: what ends the cell before still says whether a sign comes next
      continue
    }
    if (t === '\\\\') {
      p.i++
      rows.push([''])
      run = { wantsTerm: true }
      continue
    }
    const last = rows[rows.length - 1]
    last[last.length - 1] += parseInRun(p, run)
  }

  const body = rows
    .filter((r) => r.some((c) => c !== ''))
    .map((r) => `<mtr>${r.map((c) => `<mtd>${c || '<mrow></mrow>'}</mtd>`).join('')}</mtr>`)
    .join('')

  const [open, close] = MATRIX_FENCE[env] ?? ['', '']
  const table = `<mtable columnspacing="0.55em" rowspacing="0.25em">${body}</mtable>`
  if (!open && !close) return table
  return `<mrow>${open ? `<mo stretchy="true">${esc(open)}</mo>` : ''}${table}${
    close ? `<mo stretchy="true">${esc(close)}</mo>` : ''
  }</mrow>`
}

/** A delimiter after `\left` / `\right`. `.` means "no bracket at all". */
function fence(tok: string, open: boolean): string {
  if (tok === '' || tok === '.') return ''
  const ch = tok.startsWith('\\') ? (OPERATOR[tok.slice(1)] ?? tok.slice(1)) : tok
  return `<mo stretchy="true" fence="true" form="${open ? 'prefix' : 'postfix'}">${esc(ch)}</mo>`
}

function parseCommand(p: P, cmd: string): string {
  const name = cmd.slice(1)

  if (name in GREEK) return `<mi>${GREEK[name]}</mi>`
  if (NAMES.has(name)) return `<mi>${name}</mi>`
  if (SPACING.has(name)) return '<mspace width="0.22em"></mspace>'

  // Modular arithmetic: `a mod n` and `a \equiv b \pmod n`.
  if (name === 'bmod') return '<mspace width="0.3em"></mspace><mi>mod</mi><mspace width="0.3em"></mspace>'
  if (name === 'pmod') return `<mspace width="0.6em"></mspace><mo>(</mo><mi>mod</mi><mspace width="0.3em"></mspace>${parseAtom(p)}<mo>)</mo>`

  switch (name) {
    case 'frac':
    case 'dfrac':
    case 'tfrac':
      return `<mfrac>${parseGroup(p)}${parseGroup(p)}</mfrac>`
    case 'sqrt': {
      skipSpace(p)
      if (peek(p) === '[') {
        p.i++
        const index = parseList(p, (t) => t === ']')
        if (peek(p) === ']') p.i++
        return `<mroot>${parseGroup(p)}${index}</mroot>`
      }
      return `<msqrt>${parseGroup(p)}</msqrt>`
    }
    case 'vec':
      return accent(parseGroup(p), '→')
    case 'hat':
      return accent(parseGroup(p), '^')
    case 'dot':
      return accent(parseGroup(p), '˙')
    case 'bar':
      return `<mover accent="true">${parseGroup(p)}<mo stretchy="true">‾</mo></mover>`
    // The line over a repeating block or a segment is a border (`.mbar` in styles.css), as wide as what it covers: the common
    // math fonts have no glyph that stretches sideways, so an `<mo>` there stayed one character short.
    case 'overline':
      return `<mrow class="mbar">${parseGroup(p)}</mrow>`
    case 'mathbf':
    case 'boldsymbol':
      return `<mstyle mathvariant="bold">${parseGroup(p)}</mstyle>`
    case 'mathrm':
    case 'operatorname':
      return `<mi>${esc(parseRaw(p))}</mi>`
    case 'mathbb': {
      // The number sets: \mathbb{R} is ℝ. Any other letter stays a plain
      // letter rather than inventing a glyph the font may not have.
      const letter = parseRaw(p)
      return `<mi mathvariant="normal">${esc(DOUBLE_STRUCK[letter] ?? letter)}</mi>`
    }
    case 'text':
    case 'textrm':
      return `<mtext>${esc(parseRaw(p)).replace(/ /g, ' ')}</mtext>`
    case 'left': {
      skipSpace(p)
      const open = p.toks[p.i++] ?? ''
      const inner = parseList(p, (t) => t === '\\right')
      let close = ''
      if (peek(p) === '\\right') {
        p.i++
        skipSpace(p)
        close = p.toks[p.i++] ?? ''
      }
      return `<mrow>${fence(open, true)}${inner}${fence(close, false)}</mrow>`
    }
    case 'right':
      return '' // only reachable when the content is unbalanced
    // The manual sizing commands. MathML sizes a bracket from what it
    // contains, so the size itself is ignored and only the delimiter is kept.
    case 'big':
    case 'Big':
    case 'bigg':
    case 'Bigg':
    case 'bigl':
    case 'bigr':
    case 'Bigl':
    case 'Bigr':
    case 'biggl':
    case 'biggr':
    case 'Biggl':
    case 'Biggr': {
      skipSpace(p)
      return fence(p.toks[p.i++] ?? '', !name.endsWith('r'))
    }
    case 'begin':
      return parseMatrix(p, parseRaw(p))
    case 'end':
      parseRaw(p)
      return ''
    case '\\':
      return '<mspace linebreak="newline"></mspace>'
  }

  if (name in OPERATOR) return `<mo>${esc(OPERATOR[name])}</mo>`

  // A percent sign sits against its number (145%), also in the middle of a sum, where a browser would space it like any operator.
  if (name === '%') return tight('%')

  // `\{`, `\}`, `\|`, `\_` and friends: the character itself.
  if (name.length === 1) {
    if (name === '|') return '<mo stretchy="true">‖</mo>'
    return /[0-9A-Za-z]/.test(name) ? `<mi>${esc(name)}</mi>` : `<mo>${esc(name)}</mo>`
  }

  return `<mtext>${esc(cmd)}</mtext>`
}

/** An operator with no space on either side. */
const tight = (mark: string): string => `<mo lspace="0em" rspace="0em">${mark}</mo>`

const isDigit = (t: string | undefined): boolean => t !== undefined && /^[0-9]$/.test(t)
const bracedComma = (p: P, i: number): boolean => p.toks[i] === '{' && p.toks[i + 1] === ',' && p.toks[i + 2] === '}'

/** The characters of the number that starts here. A braced comma `{,}` is always part of it (`0{,}45`, `1{,}000`, `0{,}\overline{3}`), and so is a point,
 *  once, when a digit follows (`12.5`) or just before the bar of a repeating decimal (`0.\overline{3}`). A plain comma never is: it separates the items
 *  of a list (`-1,0,1`, `(5,2)`), also where no space is written after it. */
function readNumber(p: P): string {
  let num = ''
  const digits = () => {
    while (isDigit(p.toks[p.i])) num += p.toks[p.i++]
  }
  digits()
  let bare = false
  let braced = false
  for (;;) {
    const mark = p.toks[p.i]
    if (bracedComma(p, p.i)) {
      p.i += 3
      num += ','
      braced = true
      digits()
    } else if (!bare && mark === '.' && isDigit(p.toks[p.i + 1])) {
      num += p.toks[p.i++]
      bare = true
      digits()
    } else if (!bare && !braced && mark === '.' && p.toks[p.i + 1] === '\\overline') {
      num += p.toks[p.i++]
      return num
    } else {
      return num
    }
  }
}

/** `single` is set for an un-braced macro argument (a `\frac`, `\sqrt`,
 *  `\vec`, ... operand with no `{}`), which TeX limits to exactly one
 *  character — so a run of digits stops after the first, unlike an ordinary
 *  number appearing in the middle of an expression. */
function parseAtom(p: P, single = false): string {
  skipSpace(p)
  const t = p.toks[p.i]
  if (t === undefined) return ''

  if (t === '{') {
    // `{,}` is TeX's way of writing a comma that gets no space: a decimal comma, or the one between groups of thousands
    if (bracedComma(p, p.i)) {
      p.i += 3
      return tight(',')
    }
    p.i++
    const inner = parseList(p, (x) => x === '}')
    if (peek(p) === '}') p.i++
    return inner
  }
  if (t === '}') {
    p.i++
    return ''
  }
  // A script with nothing before it — `^\circ` written on its own, which is
  // how a degree sign is set beside an answer box. Hand back an empty base
  // without consuming, and let parseScripted attach the script to it.
  if (t === '^' || t === '_') return '<mrow></mrow>'
  if (t.startsWith('\\')) {
    p.i++
    return parseCommand(p, t)
  }

  // A number runs as far as its digits and its decimal mark go, so MathML
  // sees `12.5` as one <mn> rather than three atoms — except as a single
  // un-braced macro argument, which stops after this one digit.
  if (/[0-9]/.test(t)) {
    if (single) {
      p.i++
      return `<mn>${t}</mn>`
    }
    return `<mn>${readNumber(p)}</mn>`
  }

  p.i++
  if (/[A-Za-z]/.test(t)) return `<mi>${t}</mi>`
  if (t === "'") return '<mo>′</mo>'
  // the keyboard's hyphen is short; in a formula it is the minus sign
  if (t === '-') return '<mo>−</mo>'
  if (t === '(' || t === '[') return `<mo form="prefix" stretchy="false">${esc(t)}</mo>`
  if (t === ')' || t === ']') return `<mo form="postfix" stretchy="false">${esc(t)}</mo>`
  return `<mo>${esc(t)}</mo>`
}

/* ------------------------------------------------------------------- api */

const cache = new Map<string, string>()

/** LaTeX in, a `<math>` element as an HTML string out.
 *  Cached, because a step re-renders its formulas on every keystroke. */
export function tex(src: string, display = false): string {
  const key = (display ? 'B' : 'I') + src
  const hit = cache.get(key)
  if (hit !== undefined) return hit

  const p: P = { toks: tokenize(src), i: 0 }
  const out = `<math display="${display ? 'block' : 'inline'}">${parseList(p, () => false)}</math>`
  cache.set(key, out)
  return out
}
