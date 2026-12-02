/** The two pieces the mathematics courses stand on have no runtime to check
 *  them the way Pyodide checks a Python lesson: `tex.ts` turns the authored
 *  LaTeX into MathML, and `answer.ts` decides whether what a learner typed is
 *  the number — or the function — the author meant. Both are pure functions,
 *  so they get a script.
 *
 *  A wrong marker is the worse of the two failures — it fails a learner who
 *  was right — so the marking cases are the ones to add to when something
 *  surprising turns up.
 *
 *  Run: npm run check:math
 */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'

const ROOT = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nunada-math-'))
const q = (p) => path.join(ROOT, p).replace(/\\/g, '/')

/** Every course worked on paper rather than run — add one here the day it
 *  starts writing formulas, so the sweep below actually covers it. */
const MATH_COURSES = [
  'vektor',
  'fungsi',
  'limit',
  'turunan',
  'aplikasi-turunan',
  'turunan-teknik-sipil',
  'integral',
  'teknik-integrasi',
  'aplikasi-integral',
  'integral-transenden',
  'barisan-deret',
  'parametrik-polar',
  'tka-sd-matematika',
  'tka-smp-matematika',
  'tka-sma-matematika',
  'tka-sma-matematika-lanjut',
]
const toIdent = (c) => c.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())

const entry = path.join(tmp, 'entry.ts')
fs.writeFileSync(
  entry,
  [
    `export { tex } from '${q('src/lib/tex.ts')}'`,
    `export { braceNumberCommas } from '${q('src/lib/numbercomma.ts')}'`,
    `export { evalAnswer, isRight, isSameFormula } from '${q('src/lib/answer.ts')}'`,
    ...MATH_COURSES.map((c) => `export { modules as ${toIdent(c)} } from '${q(`src/content/${c}/index.ts`)}'`),
  ].join('\n'),
)
const bundle = path.join(tmp, 'bundle.mjs')
await build({ entryPoints: [entry], bundle: true, format: 'esm', outfile: bundle, logLevel: 'error' })
const mathMod = await import('file://' + bundle)
const { tex, evalAnswer, isRight, isSameFormula } = mathMod

const problems = []
const fail = (m) => problems.push(m)

/** What the learner typed -> the number it means. */
const reads = (input, want) => {
  const got = evalAnswer(input)
  if (got === null || Math.abs(got - want) > 1e-9) {
    fail(`evalAnswer(${JSON.stringify(input)}) = ${got}, want ${want}`)
  }
}
const rejects = (input) => {
  const got = evalAnswer(input)
  if (got !== null) fail(`evalAnswer(${JSON.stringify(input)}) = ${got}, want null`)
}
const marks = (input, answer, want, tol) => {
  const got = isRight(input, answer, tol)
  if (got !== want) fail(`isRight(${JSON.stringify(input)}, ${answer}) = ${got}, want ${want}`)
}
/** The rendered MathML must contain each fragment, and must not have given up
 *  on a command and printed it as text. */
const renders = (src, ...fragments) => {
  const out = tex(src)
  for (const f of fragments) {
    if (!out.includes(f)) fail(`tex(${JSON.stringify(src)}) is missing ${f}\n    ${out}`)
  }
  if (out.includes('<mtext>\\')) fail(`tex(${JSON.stringify(src)}) left a command unrendered\n    ${out}`)
}

/* ------------------------------------------------------- reading a number */

reads('3.74', 3.74)
reads('1,5', 1.5) // the decimal mark written here
reads('-7/2', -3.5)
reads('sqrt(14)', Math.sqrt(14))
reads('akar(50)', Math.sqrt(50))
reads('2√3', 2 * Math.sqrt(3))
reads('5*sqrt(2)/2', (5 * Math.sqrt(2)) / 2)
reads('pi/4', Math.PI / 4)
reads('2(3+4)', 14)
reads('-2^2', -4) // the sign binds looser than the exponent
reads('|-6|', 6)
reads('  12  ', 12)
reads('SQRT(9)', 3) // case does not matter
reads('ln(20)/ln(3)', Math.log(20) / Math.log(3))
reads('e^2', Math.E * Math.E)
reads('log(1000)', 3) // a bare log is base ten
rejects('sin(30)') // degrees or radians? the course uses both, so neither is offered

rejects('')
rejects('   ')
rejects('abc')
rejects('2 3') // two numbers is not one answer
rejects('3/')
rejects('(1+2')
rejects('(3,4)') // a whole vector: every box holds one scalar

/* -------------------------------------------------------------- marking it */

marks('3.74', Math.sqrt(14), true) // rounded to two places
marks('3.7', Math.sqrt(14), false) // rounded to one is not close enough
marks('sqrt(14)', Math.sqrt(14), true) // the exact form lands dead on
marks('0.29', 2 / 7, true) // two places, on an answer the relative test alone would fail
marks('2/7', 2 / 7, true)
marks('0.3', 2 / 7, false) // one place is a different number
marks('0.1', 0, false) // a wrong answer near zero is still wrong
marks('-5', -5, true)
marks('2090500', 2090500, true)
marks('2090050', 2090500, false) // a whole-number answer is exact, not within half a percent
marks('12441', 12504, false)
marks('161', 160, false)
marks('12.000', 12000, true) // thousands written with a dot, as in Indonesia
marks('1.250.000', 1250000, true)
marks('12.500,5', 12500.5, true)
marks('3.142', 3.142, true) // still a decimal when the decimal is the answer
marks('12.000', 12, true) // and still twelve when twelve is the answer
marks('12.000', 13000, false)
marks('5', -5, false) // a sign error is an error
marks('41.4', 41.409622, true)
marks('40', 41.409622, false)
marks('3.1', Math.PI, true, 0.05) // an author-set tolerance is honoured
marks('3.1', Math.PI, false, 0.01)

/* ------------------------------------------------------ marking a formula */

const same = (typed, formula, want, spec = {}) => {
  const got = isSameFormula(typed, { formula, ...spec })
  if (got !== want) fail(`isSameFormula(${JSON.stringify(typed)}, ${JSON.stringify(formula)}) = ${got}, want ${want}`)
}

// The whole point: one function, spelled several ways, all accepted.
same('(x-3)/2', '(x-3)/2', true)
same('x/2 - 1.5', '(x-3)/2', true)
same('0.5x - 3/2', '(x-3)/2', true)
same('f(x) = (x-3)/2', '(x-3)/2', true) // an answer written as a whole equation
same('y=(x-3)/2', '(x-3)/2', true)

same('(x-3)*2', '(x-3)/2', false)
same('(x+3)/2', '(x-3)/2', false)
same('x/2', '(x-3)/2', false)
same('2', '(x-3)/2', false) // a constant is not a line
same('', '(x-3)/2', false)
same('sqrt(', '(x-3)/2', false)

same('x^2+4', 'x^2+4', true)
same('x*x+4', 'x^2+4', true)
same('sqrt(x+1)', 'sqrt(x+1)', true, { domain: [0, 6] })
// Same values on the sampled stretch, different function off it — the domain
// is the author's promise about where the question is being asked.
same('sqrt(x-3)', 'sqrt(x-3)', true, { domain: [3.5, 9] })
same('sqrt(3-x)', 'sqrt(x-3)', false, { domain: [3.5, 9] })

// A formula sampled where it is not defined can never be marked right, which
// is the mistake the curriculum sweep exists to catch.
same('sqrt(x-3)', 'sqrt(x-3)', false)

/* ------------------------------------------------------------ rendering it */

renders('\\vec{a} = 3\\hat{i} - 4\\hat{j}', '<mover accent="true">', '→', '^')
renders('|\\vec{a}| = \\sqrt{a_1^2 + a_2^2}', '<msqrt>', '<msubsup>')
renders('\\cos\\theta = \\frac{x}{y}', '<mi>cos</mi>', '<mi>θ</mi>', '<mfrac>')
renders('\\begin{vmatrix} 1 & 2 \\\\ 3 & 4 \\end{vmatrix}', '<mtable', '<mtr>', '<mtd>', '|')
renders('\\begin{pmatrix} 1 \\\\ -2 \\\\ 5 \\end{pmatrix}', '<mtable', '(', ')')
renders('\\left(\\frac{1}{2}\\right)^{-3}', 'fence="true"', '<msup>')
renders('\\text{luas} = \\tfrac{1}{2}', '<mtext>luas</mtext>', '<mfrac>')
renders('41{,}4^\\circ', '<msup>', '∘')
renders('\\sqrt[3]{27}', '<mroot>')
renders('^\\circ', '<msup>', '∘') // a bare degree sign, set beside an answer box
renders('\\text{comp}_{\\vec{b}}\\,\\vec{a}', '<msub>', '<mtext>comp</mtext>')
renders('\\vec{u}\\times\\vec{v}\\cdot\\hat{n}', '×', '⋅')
renders('f\\big(b(x - h)\\big)', 'fence="true"') // manual sizing: ignored, not dropped
renders('\\begin{array} a & b \\\\ c & d \\end{array}', '<mtable', '<mtr>')
renders('y = a^x \\text{ dan } \\ln x', '<msup>', '<mi>ln</mi>')

// A number keeps its digits together, or MathML spaces it like a product.
if (!tex('12.5').includes('<mn>12.5</mn>')) fail('tex("12.5") split the number up')

// A decimal comma is written `{,}` in the Indonesian text. As an operator of its own it was drawn with a space after it ("0, 45"), so it is part of the
// number; a comma that separates the items of a list stays one. The percent sign and the point of a repeating decimal get no space either.
{
  const tight = (m) => `<mo lspace="0em" rspace="0em">${m}</mo>`
  const comma = '<mo>,</mo>'
  const minus = '<mo>−</mo>'
  const minusSign = tight('−')
  const body = (src) => tex(src).replace(/^<math[^>]*>|<\/math>$/g, '').replace(/^<mrow>(.*)<\/mrow>$/, '$1')
  const n = (x) => `<mn>${x}</mn>`
  const open = '<mo form="prefix" stretchy="false">(</mo>'
  const close = '<mo form="postfix" stretchy="false">)</mo>'
  const bar = (x) => `<mrow class="mbar">${n(x)}</mrow>`
  for (const [src, want] of [
    ['0{,}45', n('0,45')],
    ['0,45', n('0') + comma + n('45')],
    ['1{,}000{,}000', n('1,000,000')],
    ['21.921{,}50', n('21.921,50')],
    ['1{,}234.5', n('1,234.5')],
    ['(2{,}5,3)', open + n('2,5') + comma + n('3') + close],
    ['(2{,}5, 3{,}5)', open + n('2,5') + comma + n('3,5') + close],
    // a plain comma separates the items of a list, written with a space after it or not
    ['0,1,2', n('0') + comma + n('1') + comma + n('2')],
    ['-1,0', minusSign + n('1') + comma + n('0')],
    ['(5,2)', open + n('5') + comma + n('2') + close],
    ['1.5,2.5', n('1.5') + comma + n('2.5')],
    ['1.2.3', n('1.2') + '<mo>.</mo>' + n('3')],
    ['3.', n('3') + '<mo>.</mo>'],
    ['2{,}5^2', `<msup>${n('2,5')}${n('2')}</msup>`],
    ['0.\\overline{3}', n('0.') + bar('3')],
    ['0{,}\\overline{3}', n('0,') + bar('3')],
    ['0{,}1\\overline{6}', n('0,1') + bar('6')],
    // the bar covers its whole block (a border, see .mbar in styles.css); \bar stays a short accent over one letter
    ['0{,}000\\overline{11}', n('0,000') + bar('11')],
    ['\\overline{142857}', bar('142857')],
    ['\\bar{x}', '<mover accent="true"><mi>x</mi><mo stretchy="true">‾</mo></mover>'],
    ['x{,}y', '<mi>x</mi>' + tight(',') + '<mi>y</mi>'],
    ['145\\%-0{,}55', n('145') + tight('%') + minus + n('0,55')],
    ['\\{1\\}', '<mo>{</mo>' + n('1') + '<mo>}</mo>'],
  ])
    if (body(src) !== want) fail(`tex(${JSON.stringify(src)}) = ${body(src)}, want ${want}`)
}

// The keyboard's hyphen is drawn as the minus sign. A sign (at the start of a term) sits against its number; between two terms it is an operation, with its space.
{
  const body = (src) => tex(src).replace(/<\/?(math|mrow)[^>]*>/g, '')
  const signs = (src) => (body(src).match(/<mo lspace="0em" rspace="0em">[−+±∓]<\/mo>/g) ?? []).length
  for (const [src, want] of [
    ['-3', 1], ['x=-3', 1], ['(-3)+(-5)', 2], ['4 \\times -2', 1], ['(-1, -2)', 2], ['\\{-2,-1\\}', 2], ['|-4| - 1', 1], ['a = \\pm 3', 1], ['5 + (+3)', 1],
    ['x \\le -2', 1], ['x = \\quad -2', 1], ['2^{-3}', 1], ['\\frac{-1}{2}', 1], ['\\left(-2\\right)', 1], ['\\begin{aligned} x &= -3 \\end{aligned}', 1], ['a - -b', 1],
    ['5-3', 0], ['a + b - c', 0], ['x^2 - 4x', 0], ['(a+b) - c', 0], ['|x| - 1', 0], ['\\sqrt{2} - 1', 0], ['\\frac{1}{2} + 1', 0], ['n! - 1', 0], ['50\\% - 1', 0], ['\\begin{pmatrix} 1 & 2 - 1 \\end{pmatrix}', 0],
  ]) {
    if (signs(src) !== want) fail(`tex(${JSON.stringify(src)}) has ${signs(src)} signs against their number, want ${want}: ${body(src)}`)
    if (body(src).includes('>-<')) fail(`tex(${JSON.stringify(src)}) drew a hyphen for a minus: ${body(src)}`)
  }
  if (!tex('\\text{x-y}').includes('x-y')) fail('a hyphen inside \\text stays a hyphen')
}

// The widgets of the articles format numbers the reader's way: their commas are braced before the formula is drawn, lists and words are left alone.
{
  for (const [lang, src, want] of [
    ['id', 'x=0,25', 'x=0{,}25'],
    ['id', '-1,5\\cdot(2,75)', '-1{,}5\\cdot(2{,}75)'],
    ['id', '(0,5,\\ 1,25)', '(0{,}5,\\ 1{,}25)'],
    ['id', '1.234,5', '1.234{,}5'],
    ['id', '0,\\overline{3}', '0,\\overline{3}'],
    ['id', '2{,}5,3', '2{,}5,3'],
    ['id', '1,2,3', '1,2,3'],
    ['id', '(1,\\ 2)', '(1,\\ 2)'],
    ['id', '\\text{kira-kira 1,5}+1,5', '\\text{kira-kira 1,5}+1{,}5'],
    ['en', '1,000,000+12,500', '1{,}000{,}000+12{,}500'],
    ['en', '(5,2)', '(5,2)'],
    ['en', '1,2,3', '1,2,3'],
    ['en', '0.25', '0.25'],
  ]) {
    const got = mathMod.braceNumberCommas(src, lang)
    if (got !== want) fail(`braceNumberCommas(${JSON.stringify(src)}, ${lang}) = ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)
  }
}

// An un-braced macro argument is exactly one token, per TeX itself —
// `\tfrac12` is `\tfrac{1}{2}`, not `\tfrac{12}{}` with the digits merged
// and the denominator lost. Widely used as shorthand across the curriculum.
{
  const out = tex('\\tfrac12')
  if (!/<mfrac><mn>1<\/mn><mn>2<\/mn><\/mfrac>/.test(out)) {
    fail(`tex("\\\\tfrac12") = ${out}, want a two-term mfrac of 1 over 2`)
  }
}

/* ------------------------------------------- every formula the courses write

   The cases above check the renderer against what it was built for. This
   checks the other direction: that nothing the curriculum actually writes
   falls outside it. An unsupported command comes out as literal text, which
   is visible on the page but easy to miss in a lesson nobody has opened yet.

   Prose is scanned for $...$ and $$...$$; the LaTeX-only fields are rendered
   whole. Add a course to `CURRICULA` when it starts writing formulas. */

/** The function names `expr.ts` offers a plotted curve. */
const MATH_NAMES = {
  sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1,
  exp: 1, ln: 1, log: 1, log2: 1, sqrt: 1, akar: 1, abs: 1, floor: 1, ceil: 1,
  round: 1, sign: 1,
}

const CURRICULA = Object.fromEntries(MATH_COURSES.map((c) => [c, mathMod[toIdent(c)]]))
let formulas = 0
let figures = 0

/** Render one piece of LaTeX and complain if a command survived unrendered. A field written per language is `{ en, id }`: both are drawn. */
function sweep(src, where) {
  if (typeof src !== 'string') {
    for (const f of bareDecimals(`$${src.en}$`, `$${src.id}$`)) fail(`${where}: write the decimal comma as {,} in "${f}"`)
    sweep(src.en, where)
    sweep(src.id, where)
    return
  }
  formulas++
  const out = tex(src)
  const stuck = /<mtext>(\\[A-Za-z]+)<\/mtext>/.exec(out)
  if (stuck) fail(`${where}: tex does not know ${stuck[1]}\n    in: ${src}`)
}

/** Indonesian formulas that write a decimal with a plain comma, which separates a list: the English side writes the same number with a point, and has no such
 *  list itself. The comma of a number is braced, `0{,}5`. */
function bareDecimals(en, id) {
  const maths = (s) => [...s.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)].map((m) => m[1] ?? m[2])
  const english = maths(en).join(' ; ')
  return maths(id).filter((f) =>
    [...f.matchAll(/(?<![\d.,]|\{,\})(\d+),(\d+)(?![\d,])/g)].some(([run, a, b]) => !english.includes(run) && new RegExp(String.raw`(?<![\d.])${a}\.${b}(?!\d)`).test(english)),
  )
}

/** Both halves of a Loc, scanned for the maths embedded in the prose. */
function sweepProse(loc, where) {
  if (!loc) return
  if (typeof loc.en === 'string' && typeof loc.id === 'string') {
    for (const f of bareDecimals(loc.en, loc.id)) fail(`${where}: write the decimal comma as {,} in "${f}"`)
  }
  for (const text of [loc.en, loc.id]) {
    if (typeof text !== 'string') continue
    for (const m of text.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)) {
      sweep(m[1] ?? m[2], where)
    }
  }
}

/** A figure is data, and the two ways it can be wrong are both mechanical: it
 *  can name a vector that does not exist, or hand a plane figure a point in
 *  space. Both draw something — silently and wrongly — so both are checked. */
function sweepFigure(fig, where) {
  if (!fig) return
  figures++
  sweepProse(fig.caption, `${where} caption`)
  const named = new Set(Object.keys(fig.vars ?? {}))

  const walkVec = (ref, at) => {
    if (Array.isArray(ref)) {
      if (ref.length !== fig.dim) {
        fail(`${where} ${at}: a ${ref.length}-vector in a ${fig.dim}D figure — [${ref}]`)
      }
      return
    }
    if ('of' in ref) {
      if (!named.has(ref.of)) fail(`${where} ${at}: no vector named "${ref.of}"`)
      return
    }
    if ('sum' in ref) return ref.sum.forEach((r) => walkVec(r, at))
    if ('diff' in ref) return ref.diff.forEach((r) => walkVec(r, at))
    if ('scale' in ref) return walkVec(ref.v, at)
    if ('cross' in ref) return ref.cross.forEach((r) => walkVec(r, at))
    if ('unit' in ref) return walkVec(ref.unit, at)
    if ('proj' in ref) return ref.proj.forEach((r) => walkVec(r, at))
  }
  const walkNum = (ref, at) => {
    for (const v of Object.values(ref)) {
      if (Array.isArray(v) && v.length && (Array.isArray(v[0]) || typeof v[0] === 'object')) {
        v.forEach((r) => walkVec(r, at))
      } else if (Array.isArray(v) && v.every((x) => typeof x === 'number')) {
        walkVec(v, at)
      } else {
        walkVec(v, at)
      }
    }
  }

  const sliders = new Set((fig.params ?? []).map((p) => p.name))
  /** A curve or a rule may be written as an expression in x and the sliders.
   *  A name it does not have is a silently blank drawing, so it is checked. */
  const walkExpr = (src, at) => {
    if (typeof src !== 'string') return
    // Matches `expr.ts`'s own identifier rule — a letter followed by letters
    // or digits — so a slider like "x0" or "y0" is read as one name, not
    // split into a bare letter plus a digit it then can't find.
    for (const name of src.toLowerCase().match(/[a-zπ][a-z0-9π]*/g) ?? []) {
      const known =
        name === 'x' || name === 'pi' || name === 'e' || sliders.has(name) || name in MATH_NAMES
      if (!known) fail(`${where} ${at}: "${name}" is neither a slider nor a function`)
    }
  }

  fig.items.forEach((item, i) => {
    const at = `item ${i + 1} (${item.t})`
    switch (item.t) {
      case 'vec':
      case 'seg':
      case 'angle':
      case 'right':
        for (const key of ['from', 'to', 'at']) if (item[key] !== undefined) walkVec(item[key], at)
        break
      case 'point':
        walkVec(item.at, at)
        break
      case 'poly':
        item.pts.forEach((p) => walkVec(p, at))
        break
      case 'box':
        for (const key of ['a', 'b', 'c']) walkVec(item[key], at)
        break
      case 'curve':
        walkExpr(item.f, at)
        if (fig.dim !== 2) fail(`${where} ${at}: a curve belongs to a plane figure`)
        break
      case 'hline':
        walkExpr(item.y, at)
        break
      case 'vline':
        walkExpr(item.x, at)
        break
      case 'dot':
        walkExpr(item.x, at)
        walkExpr(item.y, at)
        break
    }
    if (item.drag && !named.has(item.drag)) fail(`${where} ${at}: drags "${item.drag}", which is not a vector`)
    if (item.drag && fig.dim !== 2) fail(`${where} ${at}: only a plane figure can be dragged by the head`)
  })

  for (const r of fig.readouts ?? []) {
    if (r.v) walkVec(r.v, `readout "${r.label}"`)
    if (r.n) walkNum(r.n, `readout "${r.label}"`)
  }

  for (const v of Object.values(fig.vars ?? {})) {
    if (v.length !== fig.dim) fail(`${where}: a starting vector has ${v.length} components, not ${fig.dim}`)
  }
}

/** The parts of a task that are not also fields of the step it may be. The
 *  prompt and the figure are swept by whoever owns the task, so that a `math`
 *  step is not counted twice over. */
function sweepTask(task, where) {
  if (task.given) sweep(task.given, `${where} given`)
  // `solution` is `Bi<string[]>` — either a plain array, or `{en, id}` each
  // holding one. Sweep whichever lines are actually there.
  const solutionLines = Array.isArray(task.solution) ? task.solution : [...(task.solution?.en ?? []), ...(task.solution?.id ?? [])]
  for (const line of solutionLines) sweep(line, `${where} solution`)
  task.blanks.forEach((b, i) => {
    const at = `${where} blank ${i + 1}`
    if (b.label) sweep(b.label, `${at} label`)
    if (b.after) sweep(b.after, `${at} after`)

    if ('formula' in b) {
      // The strongest check available, and the cheapest: mark the author's own
      // answer against itself. It fails when the formula does not parse, when
      // it uses a name the evaluator has not got, and — the one worth having —
      // when the sampling domain is somewhere the formula is undefined, which
      // would silently make every learner answer wrong.
      if (!isSameFormula(b.formula, b)) {
        fail(`${at}: the answer "${b.formula}" does not mark itself correct — check the domain`)
      }
      // A domain the author gave but got backwards samples nothing.
      if (b.domain && !(b.domain[0] < b.domain[1])) {
        fail(`${at}: domain [${b.domain}] is empty or reversed`)
      }
    } else if (typeof b.answer !== 'number' || !Number.isFinite(b.answer)) {
      fail(`${at}: answer is not a finite number`)
    }
  })
}

for (const [courseId, modules] of Object.entries(CURRICULA)) {
  for (const m of modules) {
    for (const s of m.submodules) {
      for (const l of s.lessons) {
        for (const step of l.steps) {
          const where = `${courseId}/${l.id}/${step.id}`
          sweepProse(step.title, where)
          sweepProse(step.body, where)
          sweepFigure(step.figure, `${where} figure`)
          sweepProse(step.prompt, where)
          sweepProse(step.explain, where)
          for (const o of step.options ?? []) sweepProse(o, where)
          for (const h of step.hints ?? []) sweepProse(h, where)
          if (step.math && step.template) {
            // `template` is `Bi<string>` — either a plain string, or `{en, id}`.
            const templates = typeof step.template === 'string' ? [step.template] : [step.template.en, step.template.id]
            for (const t of templates) for (const seg of t.split('___')) if (seg.trim()) sweep(seg, `${where} template`)
          }
          if (step.math && step.lines) {
            // `lines` is `Bi<string[]>` — either a plain array, or `{en, id}` each holding one.
            const lineSet = Array.isArray(step.lines) ? step.lines : [...(step.lines.en ?? []), ...(step.lines.id ?? [])]
            for (const line of lineSet) sweep(line, `${where} line`)
          }
          if (step.kind === 'math') sweepTask(step, where)
        }
      }

      const p = s.project
      if (p.runtime !== 'math') continue
      sweepProse(p.title, p.id)
      sweepProse(p.brief, p.id)
      for (const r of p.requirements) sweepProse(r, p.id)
      for (const h of p.hints) sweepProse(h, p.id)
      p.tasks.forEach((task, i) => {
        const at = `${p.id} part ${i + 1}`
        sweepProse(task.prompt, at)
        sweepFigure(task.figure, `${at} figure`)
        sweepTask(task, at)
      })
    }
  }
}

fs.rmSync(tmp, { recursive: true, force: true })

if (problems.length) {
  console.error('math check failed:\n' + problems.map((m) => '  · ' + m).join('\n'))
  process.exit(1)
}
console.log(
  `math check ok — number parsing, marking, and ${formulas} formulas plus ${figures} figures from the curriculum all check out`,
)
