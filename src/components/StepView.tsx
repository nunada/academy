import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { parseFillTemplate, type FillNode } from '../lib/fillTemplate'
import type { Loc, Step } from '../content/types'
import { resolveBi } from '../content/types'
import { useI18n } from '../i18n'
import { pythonInteractiveAvailable, runPython, runPythonInteractive, runTests, splitStdin, type TestOutcome } from '../lib/python'
import { runWebTests, type WebOutcome } from '../lib/web'
import { runSql, runSqlTests, type SqlOutcome, type SqlResult } from '../lib/sql'
import { compileTs, runTsTests, type TsCompile, type TsOutcome } from '../lib/ts'
import { runCppInteractive, runCppTests, type TestOutcome as CppOutcome } from '../lib/cpp'
import { CodeBlock, CodeEditor, LivePreview, Output, Rich, RichBlock, Terminal, Tex, TexLines } from './ui'
import { MathBoard, MathInputNote, emptyValues, markTask } from './MathBoard'
import { evalAnswer, isRight } from '../lib/answer'
import { sameCode } from '../lib/codeblank'
import { FigureView } from './Figure'
// Three.js is heavy and only a handful of steps use it — load it only when one does.
const Solid3DView = lazy(() => import('./Solid3DView').then((m) => ({ default: m.Solid3DView })))
const Scene3DView = lazy(() => import('./Scene3DView').then((m) => ({ default: m.Scene3DView })))
import { ResultList, fromPython, fromWeb, fromSql, fromTs, fromCpp } from './results'
import { ResultTable } from './ResultTable'
import { CompileReport } from './CompileReport'
import { GamePreview } from './GamePreview'
import { BlocksBoard, ProgramView } from './BlocksBoard'
import { checkLevel, emptyProgram, type LevelReport, type Program } from '../lib/blocks'

interface Props {
  step: Step
  /** Already answered correctly — the step is now read-only. */
  solved: boolean
  onSolved: () => void
  onWrong: () => void
  /** True when the learner has no hearts left and is not in practice mode. */
  blocked: boolean
  /** A teacher previewing material, not playing it — every step gets a way
   *  to reveal its answer, with no hint required first. */
  isTeacher?: boolean
}

export default function StepView(props: Props) {
  switch (props.step.kind) {
    case 'concept':
      return <ConceptStep {...props} step={props.step} />
    case 'quiz':
      return <QuizStep {...props} step={props.step} />
    case 'multi':
      return <MultiStep {...props} step={props.step} />
    case 'judge':
      return <JudgeStep {...props} step={props.step} />
    case 'fill':
      return <FillStep {...props} step={props.step} />
    case 'order':
      return <OrderStep {...props} step={props.step} />
    case 'code':
      return <CodeStep {...props} step={props.step} />
    case 'web':
      return <WebStep {...props} step={props.step} />
    case 'sql':
      return <SqlStep {...props} step={props.step} />
    case 'ts':
      return <TsStep {...props} step={props.step} />
    case 'cpp':
      return <CppStep {...props} step={props.step} />
    case 'game':
      return <GameStep {...props} step={props.step} />
    case 'math':
      return <MathStep {...props} step={props.step} />
    case 'blocks':
      return <BlocksStep {...props} step={props.step} />
  }
}

/* ---------------------------------------------------------------- blocks */

function BlocksStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'blocks' }> }) {
  const { t, tc } = useI18n()
  const [program, setProgram] = useState<Program>(() => JSON.parse(JSON.stringify(step.starter ?? emptyProgram())) as Program)
  const [report, setReport] = useState<LevelReport | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  function check() {
    const r = checkLevel(step.level, program)
    setReport(r)
    if (r.ok) onSolved()
    else onWrong()
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>
      <BlocksBoard
        level={step.level}
        program={program}
        disabled={solved}
        report={report}
        onChange={(p) => {
          setProgram(p)
          // A verdict belongs to the program that earned it, not to the next one.
          setReport(null)
        }}
      />

      <div className="row" style={{ marginTop: 12 }}>
        {!solved && (
          <button className="btn sm" onClick={check} disabled={blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <ProgramView program={step.solution} level={step.level} />
          <button
            className="btn ghost sm"
            style={{ marginTop: 8 }}
            onClick={() => {
              setProgram(JSON.parse(JSON.stringify(step.solution)) as Program)
              setReport(null)
            }}
          >
            ↧ {tc({ en: 'Copy into the workspace', id: 'Salin ke ruang kerja' })}
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ math */

function MathStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'math' }> }) {
  const { t, tc, lang } = useI18n()
  const solution = step.solution && resolveBi(step.solution, lang)
  const [values, setValues] = useState<string[]>(() => emptyValues(step))
  const [marks, setMarks] = useState<boolean[] | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showWorking, setShowWorking] = useState(false)

  const right = marks !== null && marks.every(Boolean)

  function check() {
    const next = markTask(step, values)
    setMarks(next)
    if (next.every(Boolean)) onSolved()
    else onWrong()
  }

  return (
    <div className="card">
      <MathBoard
        task={step}
        values={values}
        marks={marks}
        disabled={solved}
        onChange={(v) => {
          setValues(v)
          // A verdict belongs to the answer that earned it, not to the next one.
          setMarks(null)
        }}
      />
      <MathInputNote formula={step.blanks.some((b) => 'formula' in b)} />

      <div className="row">
        {!solved && (
          <button className="btn sm" onClick={check} disabled={blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {solution && (hintsShown >= step.hints.length || isTeacher) && !solved && !showWorking && (
          <button className="btn ghost sm" onClick={() => setShowWorking(true)}>
            {t('showWorking')}
          </button>
        )}
      </div>

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showWorking && solution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showWorking')}</div>
          <TexLines lines={solution} />
        </div>
      )}

      {marks !== null && (
        <div className={right ? 'verdict ok' : 'verdict no'}>
          <b>{right ? t('correct') : t('notQuite')}</b>
          {right && <Rich text={tc(step.explain)} />}
        </div>
      )}
    </div>
  )
}

/* --------------------------------------------------------------- concept */

/** Most `code` fields are language-neutral, so only the ones with a comment
 *  or string literal worth translating carry a `Loc`. */
function codeText(code: string | Loc | undefined, tc: (loc: Loc) => string): string | undefined {
  return typeof code === 'object' ? tc(code) : code
}

function ConceptStep({ step, onSolved, solved }: Props & { step: Extract<Step, { kind: 'concept' }> }) {
  const { t, tc, lang } = useI18n()
  const code = codeText(step.code, tc)
  const output = step.output !== undefined ? resolveBi(step.output, lang) : undefined
  return (
    <div className="card">
      <h2>
        <Rich text={tc(step.title)} />
      </h2>
      <RichBlock text={tc(step.body)} />
      {step.figure && <FigureView figure={step.figure} />}
      {step.solid3d && (
        <Suspense fallback={<div className="fig3d" style={{ height: step.solid3d.height ?? 380 }} />}>
          <Solid3DView solid={step.solid3d} />
        </Suspense>
      )}
      {step.scene3d && (
        <Suspense fallback={<div className="fig3d scene3d" style={{ height: step.scene3d.height ?? 360 }} />}>
          <Scene3DView scene={step.scene3d} />
        </Suspense>
      )}
      {code && (
        <>
          <div className="io-label">{t('worked')}</div>
          <CodeBlock>{code}</CodeBlock>
        </>
      )}
      {step.preview && code && (
        <>
          <div className="io-label">{tc({ en: 'Preview', id: 'Pratinjau' })}</div>
          <LivePreview source={code} height={200} />
        </>
      )}
      {output && (
        <>
          <div className="io-label">{t('output')}</div>
          <Output text={output} />
        </>
      )}
      {!solved && (
        <button className="btn" style={{ marginTop: 14 }} onClick={onSolved}>
          {t('continueNext')}
        </button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ quiz */

/** The order options are shown in. Authors write the right answer wherever it
 *  reads best; without this it was nearly always the first one, which a
 *  learner finds out within a lesson. Fixed per step, so it does not jump
 *  around when the step re-renders. */
function optionOrder(count: number, seed: string): number[] {
  const order = Array.from({ length: count }, (_, i) => i)
  let h = 7
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  for (let i = order.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) & 0x7fffffff
    const j = (h >> 8) % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function QuizStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'quiz' }> }) {
  const { t, tc } = useI18n()
  const code = codeText(step.code, tc)
  const [picked, setPicked] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const order = useMemo(() => optionOrder(step.options.length, step.id + step.prompt.en), [step])

  const right = picked === step.answer

  function check() {
    if (picked === null) return
    setChecked(true)
    if (picked === step.answer) onSolved()
    else onWrong()
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>
      {code && <CodeBlock>{code}</CodeBlock>}
      {step.figure && <FigureView figure={step.figure} />}

      {order.map((i, shown) => {
        const o = step.options[i]
        // A wrong pick is marked wrong, but the correct option stays neutral —
        // revealing it would hand over the answer instead of letting the
        // learner reason their way to it on a retry.
        let cls = 'choice'
        if (checked && i === picked) cls += right ? ' right' : ' wrong'
        else if (!checked && picked === i) cls += ' picked'
        return (
          <button
            className={cls}
            key={i}
            disabled={checked && right}
            onClick={() => {
              setPicked(i)
              setChecked(false)
            }}
          >
            <span className="key">{String.fromCharCode(65 + shown)}</span>
            <span>
              <Rich text={tc(o)} />
            </span>
          </button>
        )
      })}

      {checked && (
        <div className={right ? 'verdict ok' : 'verdict no'}>
          <b>{right ? t('correct') : t('notQuite')}</b>
          {right ? (
            <Rich text={tc(step.explain)} />
          ) : (
            <span className="small muted">
              {step.hint ? <Rich text={tc(step.hint)} /> : t('tryAgainHint')}
            </span>
          )}
        </div>
      )}

      {!solved && (
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={check} disabled={picked === null || blocked}>
            {t('check')}
          </button>
          {isTeacher && !checked && (
            <button className="btn ghost sm" onClick={() => { setPicked(step.answer); setChecked(true) }}>
              {t('showSolution')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------- multi */

function MultiStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'multi' }> }) {
  const { t, tc } = useI18n()
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const order = useMemo(() => optionOrder(step.options.length, step.id + step.prompt.en), [step])

  const want = [...step.answer].sort((a, b) => a - b).join(',')
  const right = [...picked].sort((a, b) => a - b).join(',') === want

  function check() {
    if (picked.length === 0) return
    setChecked(true)
    if (right) onSolved()
    else onWrong()
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>
      {step.figure && <FigureView figure={step.figure} />}
      <p className="small muted">
        {tc({ en: 'Choose the correct answers. More than one answer is correct.', id: 'Pilihlah jawaban yang benar. Jawaban benar lebih dari satu.' })}
      </p>

      {order.map((i, shown) => {
        const on = picked.includes(i)
        let cls = 'choice'
        if (checked) cls += on ? (right ? ' right' : ' wrong') : ''
        else if (on) cls += ' picked'
        return (
          <button
            className={cls}
            key={i}
            disabled={checked && right}
            aria-pressed={on}
            onClick={() => {
              setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
              setChecked(false)
            }}
          >
            <span className="key">{on ? '✓' : String.fromCharCode(65 + shown)}</span>
            <span>
              <Rich text={tc(step.options[i])} />
            </span>
          </button>
        )
      })}

      {checked && (
        <div className={right ? 'verdict ok' : 'verdict no'}>
          <b>{right ? t('correct') : t('notQuite')}</b>
          {right ? (
            <Rich text={tc(step.explain)} />
          ) : (
            <span className="small muted">{step.hint ? <Rich text={tc(step.hint)} /> : t('tryAgainHint')}</span>
          )}
        </div>
      )}

      {!solved && (
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={check} disabled={picked.length === 0 || blocked}>
            {t('check')}
          </button>
          {isTeacher && !checked && (
            <button className="btn ghost sm" onClick={() => { setPicked([...step.answer]); setChecked(true) }}>
              {t('showSolution')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------- judge */

function JudgeStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'judge' }> }) {
  const { t, tc } = useI18n()
  const [marks, setMarks] = useState<(boolean | null)[]>(() => step.statements.map(() => null))
  const [checked, setChecked] = useState(false)

  const right = marks.every((m, i) => m === step.answer[i])

  function check() {
    if (marks.some((m) => m === null)) return
    setChecked(true)
    if (right) onSolved()
    else onWrong()
  }

  const label = (v: boolean) => tc(v ? { en: 'True', id: 'Benar' } : { en: 'False', id: 'Salah' })

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>
      {step.figure && <FigureView figure={step.figure} />}

      <div className="judge">
        {step.statements.map((s, i) => (
          <div className="judgerow" key={i}>
            <span className="judgetext">
              <Rich text={tc(s)} />
            </span>
            <span className="judgebtns" role="group">
              {[true, false].map((v) => {
                let cls = 'choice'
                if (marks[i] === v) cls += checked ? (right ? ' right' : '') : ' picked'
                return (
                  <button
                    className={cls}
                    key={String(v)}
                    disabled={checked && right}
                    aria-pressed={marks[i] === v}
                    onClick={() => {
                      setMarks((m) => m.map((x, k) => (k === i ? v : x)))
                      setChecked(false)
                    }}
                  >
                    {label(v)}
                  </button>
                )
              })}
            </span>
          </div>
        ))}
      </div>

      {checked && (
        <div className={right ? 'verdict ok' : 'verdict no'}>
          <b>{right ? t('correct') : t('notQuite')}</b>
          {right ? (
            <Rich text={tc(step.explain)} />
          ) : (
            <span className="small muted">{step.hint ? <Rich text={tc(step.hint)} /> : t('tryAgainHint')}</span>
          )}
        </div>
      )}

      {!solved && (
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={check} disabled={marks.some((m) => m === null) || blocked}>
            {t('check')}
          </button>
          {isTeacher && !checked && (
            <button className="btn ghost sm" onClick={() => { setMarks([...step.answer]); setChecked(true) }}>
              {t('showSolution')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ fill */

/** `4 - t^2`, `4-t²` and `4−t^2` are one expression typed three ways. */
const plainExpression = (s: string) =>
  s.replace(/\s+|\*(?!\*)/g, '').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3')
const sameExpression = (typed: string, want: string) => plainExpression(typed) === plainExpression(want)

function FillStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'fill' }> }) {
  const { t, tc, lang } = useI18n()
  const template = resolveBi(step.template, lang)
  const blanks = resolveBi(step.blanks, lang)
  const segments = useMemo(() => template.split('___'), [template])
  // A formula is cut up so that a blank inside a fraction is laid out as a
  // fraction with a box in it, not as two broken halves of one.
  const nodes = useMemo(() => (step.math ? parseFillTemplate(template) : null), [template, step.math])
  // A sentence is prose, not a program: set it in the page's own type so it
  // wraps, instead of one long monospaced line that has to be scrolled
  // sideways. Prose is one line with $inline maths$ in it, or one with none
  // of the punctuation a program is made of.
  const prose =
    !step.math &&
    (template.includes('$') ||
      (!template.includes('\n') && !/[(){}=<>#[\]"'`\\/*+]/.test(template) && template.trim().split(/\s+/).length >= 6))
  const [values, setValues] = useState<string[]>(() => blanks.map(() => ''))
  const [checked, setChecked] = useState(false)

  // A blank in a program is one piece of code. A blank in a formula is a
  // number, and `-0.8` and `-0,8` are the same number written in two
  // countries — so a mathematical blank is marked the way an answer box is.
  const right = values.every((v, i) => {
    const want = blanks[i]
    if (!step.math) return sameCode(v, want)
    const target = evalAnswer(want)
    if (target !== null) return isRight(v, target)
    // the constant of integration may be typed small
    return sameExpression(v, want) || (want === 'C' && v.trim() === 'c')
  })

  function check() {
    setChecked(true)
    if (right) onSolved()
    else onWrong()
  }

  const blankInput = (i: number) => (
    <input
      className="blank"
      value={values[i] ?? ''}
      disabled={solved}
      placeholder="?"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      aria-label={`blank ${i + 1}`}
      onChange={(e) => {
        const next = [...values]
        next[i] = e.target.value
        setValues(next)
        setChecked(false)
      }}
    />
  )

  const renderNodes = (list: FillNode[]): ReactNode =>
    list.map((n, k) =>
      n.t === 'tex' ? (
        <Tex key={k} src={n.src} />
      ) : n.t === 'blank' ? (
        <span key={k}>{blankInput(n.i)}</span>
      ) : (
        <span key={k} className="fracfill">
          <span className="num">{renderNodes(n.num)}</span>
          <span className="den">{renderNodes(n.den)}</span>
        </span>
      ),
    )

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>
      {step.figure && <FigureView figure={step.figure} />}
      {/* A formula belongs on the page as a formula, not in a code block. */}
      <div className={step.math || prose ? 'given mathfill' : undefined}>
        <pre className={step.math || prose ? 'plain' : 'code'}>
          {nodes
            ? renderNodes(nodes)
            : segments.map((seg, i) => (
                <span key={i}>
                  {prose ? <Rich text={seg} /> : seg}
                  {i < segments.length - 1 && blankInput(i)}
                </span>
              ))}
        </pre>
      </div>

      {checked && (
        <div className={right ? 'verdict ok' : 'verdict no'}>
          <b>{right ? t('correct') : t('notQuite')}</b>
          {right ? <Rich text={tc(step.explain)} /> : <span className="small muted">
              {step.hint ? <Rich text={tc(step.hint)} /> : t('tryAgainHint')}
            </span>}
        </div>
      )}

      {!solved && (
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={check} disabled={blocked || values.some((v) => !v.trim())}>
            {t('check')}
          </button>
          {isTeacher && !checked && (
            <button className="btn ghost sm" onClick={() => { setValues([...blanks]); setChecked(true) }}>
              {t('showSolution')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------- order */

/** Deterministic shuffle so the lines do not jump around on every render. */
function shuffled(lines: string[], seed: string): number[] {
  const order = lines.map((_, i) => i)
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  for (let i = order.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) & 0x7fffffff
    const j = h % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  // Never hand back the finished answer.
  if (order.every((v, i) => v === i) && order.length > 1) {
    ;[order[0], order[1]] = [order[1], order[0]]
  }
  return order
}

function OrderStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'order' }> }) {
  const { t, tc, lang } = useI18n()
  const lines = resolveBi(step.lines, lang)
  const [order, setOrder] = useState<number[]>(() => shuffled(lines, step.id))
  const [checked, setChecked] = useState(false)

  const right = order.every((v, i) => v === i)

  function move(from: number, dir: -1 | 1) {
    const to = from + dir
    if (to < 0 || to >= order.length) return
    const next = [...order]
    ;[next[from], next[to]] = [next[to], next[from]]
    setOrder(next)
    setChecked(false)
  }

  function check() {
    setChecked(true)
    if (right) onSolved()
    else onWrong()
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>
      {step.figure && <FigureView figure={step.figure} />}
      <p className="small muted">{t('dragToOrder')}</p>

      {order.map((lineIndex, pos) => (
        <div className={step.math ? 'orderline math' : 'orderline'} key={lineIndex}>
          <span>{step.math ? <Tex src={lines[lineIndex]} /> : lines[lineIndex] === '' ? ' ' : lines[lineIndex]}</span>
          <span className="grip">
            <button onClick={() => move(pos, -1)} disabled={pos === 0 || solved} aria-label={t('moveUp')}>
              ↑
            </button>
            <button
              onClick={() => move(pos, 1)}
              disabled={pos === order.length - 1 || solved}
              aria-label={t('moveDown')}
            >
              ↓
            </button>
          </span>
        </div>
      ))}

      {checked && (
        <div className={right ? 'verdict ok' : 'verdict no'}>
          <b>{right ? t('correct') : t('notQuite')}</b>
          {right ? (
            <Rich text={tc(step.explain)} />
          ) : (
            <span className="small muted">
              {step.hint ? <Rich text={tc(step.hint)} /> : t('tryAgainHint')}
            </span>
          )}
        </div>
      )}

      {!solved && (
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={check} disabled={blocked}>
            {t('check')}
          </button>
          {isTeacher && !checked && (
            <button
              className="btn ghost sm"
              onClick={() => { setOrder(lines.map((_, i) => i)); setChecked(true) }}
            >
              {t('showSolution')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ code */

function CodeStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'code' }> }) {
  const { t, tc, lang } = useI18n()
  const starter = resolveBi(step.starter, lang)
  const tests = resolveBi(step.tests, lang)
  const solution = resolveBi(step.solution, lang)
  const [code, setCode] = useState(starter)
  const [stdin, setStdin] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadingPy, setLoadingPy] = useState(false)
  const [outcomes, setOutcomes] = useState<TestOutcome[] | null>(null)
  const [runOut, setRunOut] = useState<{ text: string; error: boolean } | null>(null)
  const [termText, setTermText] = useState<string | null>(null)
  const [termError, setTermError] = useState(false)
  const [waitingSubmit, setWaitingSubmit] = useState<((value: string) => void) | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const allPass = outcomes !== null && outcomes.every((o) => o.passed)

  async function doRun() {
    setBusy(true)
    setOutcomes(null)

    if (!pythonInteractiveAvailable) {
      setLoadingPy(true)
      try {
        const res = await runPython(code, splitStdin(stdin))
        setRunOut({ text: res.error ? `${res.stdout}${res.error}` : res.stdout || '(tidak ada output)', error: Boolean(res.error) })
      } finally {
        setLoadingPy(false)
        setBusy(false)
      }
      return
    }

    setLoadingPy(true)
    setTermText('')
    setTermError(false)
    setWaitingSubmit(null)
    try {
      const res = await runPythonInteractive(code, {
        onChunk: (text) => {
          setLoadingPy(false)
          setTermText((t) => (t ?? '') + text)
        },
        onWaitingForInput: (submit) => {
          setLoadingPy(false)
          setWaitingSubmit(() => submit)
        },
      })
      setWaitingSubmit(null)
      if (res.error) {
        setTermError(true)
        setTermText((t) => (t ?? '') + res.error)
      }
    } finally {
      setLoadingPy(false)
      setBusy(false)
    }
  }

  function submitInput(value: string) {
    if (!waitingSubmit) return
    setTermText((t) => (t ?? '') + value + '\n')
    setWaitingSubmit(null)
    waitingSubmit(value)
  }

  async function doCheck() {
    setBusy(true)
    setLoadingPy(true)
    try {
      const res = await runTests(code, tests)
      setOutcomes(res)
      setRunOut(null)
      setTermText(null)
      setWaitingSubmit(null)
      if (res.every((o) => o.passed)) onSolved()
      else onWrong()
    } finally {
      setLoadingPy(false)
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>

      <CodeEditor value={code} onChange={setCode} disabled={solved} />

      {!pythonInteractiveAvailable && (
        <label className="field" style={{ marginTop: 6 }}>
          <span className="small">{t('stdinLabel')}</span>
          <textarea rows={2} value={stdin} onChange={(e) => setStdin(e.target.value)} disabled={solved} spellCheck={false} />
        </label>
      )}

      <div className="row">
        <button className="btn soft sm" onClick={() => void doRun()} disabled={busy}>
          ▶ {t('runCode')}
        </button>
        {!solved && (
          <button className="btn sm" onClick={() => void doCheck()} disabled={busy || blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {busy && loadingPy && (
        <p className="small muted" style={{ marginTop: 10 }}>
          🐍 {t('loadingPython')} <span className="muted">{t('loadingPythonNote')}</span>
        </p>
      )}

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <CodeBlock>{solution}</CodeBlock>
          <button className="btn ghost sm" onClick={() => setCode(solution)}>
            ↧ {tc({ en: 'Copy into the editor', id: 'Salin ke editor' })}
          </button>
        </div>
      )}

      {pythonInteractiveAvailable
        ? termText !== null && (
            <div style={{ marginTop: 12 }}>
              <div className="io-label">{t('output')}</div>
              <Terminal text={termText} error={termError} onSubmit={waitingSubmit ? submitInput : undefined} />
            </div>
          )
        : runOut && (
            <div style={{ marginTop: 12 }}>
              <div className="io-label">{t('output')}</div>
              <Output text={runOut.text} error={runOut.error} />
            </div>
          )}

      {outcomes && (
        <>
          <div className={allPass ? 'verdict ok' : 'verdict no'} style={{ marginTop: 12 }}>
            <b>{allPass ? t('allTestsPass') : t('someTestsFail')}</b>
          </div>
          <ResultList rows={fromPython(outcomes)} />
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------- web */

function WebStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'web' }> }) {
  const { t, tc, lang } = useI18n()
  const starter = resolveBi(step.starter, lang)
  const tests = resolveBi(step.tests, lang)
  const solution = resolveBi(step.solution, lang)
  const html = step.html !== undefined ? resolveBi(step.html, lang) : undefined
  const [code, setCode] = useState(starter)
  const [busy, setBusy] = useState(false)
  const [outcomes, setOutcomes] = useState<WebOutcome[] | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const allPass = outcomes !== null && outcomes.every((o) => o.passed)

  // Fixed markup means the learner writes against a page rather than authoring
  // one: CSS by default, JavaScript when the step says so.
  const isReact = step.react === true
  const isJs = step.js === true || isReact
  const isCss = html !== undefined && !isJs
  const editorLabel = isReact ? 'JSX' : isJs ? 'JavaScript' : isCss ? 'CSS' : 'HTML'
  // A logic-only exercise has no page to show; LivePreview renders its console instead.
  const consoleOnly = isJs && !isReact && (html === undefined || html.trim() === '')

  async function doCheck() {
    setBusy(true)
    try {
      const res = await runWebTests(code, tests, html, step.js, step.react)
      setOutcomes(res)
      if (res.every((o) => o.passed)) onSolved()
      else onWrong()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>

      {html !== undefined && html.trim() !== '' && (
        <details style={{ marginBottom: 12 }}>
          <summary className="io-label" style={{ cursor: 'pointer' }}>
            {tc({ en: 'The markup (already written for you)', id: 'Markup-nya (sudah disediakan)' })}
          </summary>
          <CodeBlock>{html}</CodeBlock>
        </details>
      )}

      <div className="split">
        <div>
          <div className="io-label">{editorLabel}</div>
          <CodeEditor value={code} onChange={setCode} disabled={solved} />
        </div>
        <div>
          {!consoleOnly && <div className="io-label">{tc({ en: 'Preview', id: 'Pratinjau' })}</div>}
          <LivePreview source={code} html={html} js={step.js} react={step.react} />
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        {!solved && (
          <button className="btn sm" onClick={() => void doCheck()} disabled={busy || blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <CodeBlock>{solution}</CodeBlock>
          <button className="btn ghost sm" onClick={() => setCode(solution)}>
            ↧ {tc({ en: 'Copy into the editor', id: 'Salin ke editor' })}
          </button>
        </div>
      )}

      {outcomes && (
        <>
          <div className={allPass ? 'verdict ok' : 'verdict no'} style={{ marginTop: 12 }}>
            <b>{allPass ? t('allTestsPass') : t('someTestsFail')}</b>
          </div>
          <ResultList rows={fromWeb(outcomes)} />
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------- sql */

function SqlStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'sql' }> }) {
  const { t, tc, lang } = useI18n()
  const schema = resolveBi(step.schema, lang)
  const starter = resolveBi(step.starter, lang)
  const tests = resolveBi(step.tests, lang)
  const solution = resolveBi(step.solution, lang)
  const [code, setCode] = useState(starter)
  const [busy, setBusy] = useState(false)
  const [outcomes, setOutcomes] = useState<SqlOutcome[] | null>(null)
  const [result, setResult] = useState<SqlResult | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const allPass = outcomes !== null && outcomes.every((o) => o.passed)

  async function doRun() {
    setBusy(true)
    try {
      setResult(await runSql(schema, code))
      setOutcomes(null)
    } finally {
      setBusy(false)
    }
  }

  async function doCheck() {
    setBusy(true)
    try {
      const res = await runSqlTests(schema, code, tests)
      setOutcomes(res)
      setResult(null)
      if (res.every((o) => o.passed)) onSolved()
      else onWrong()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>

      <details style={{ marginBottom: 12 }}>
        <summary className="io-label" style={{ cursor: 'pointer' }}>
          {tc({ en: 'The tables (already set up)', id: 'Tabelnya (sudah disiapkan)' })}
        </summary>
        <CodeBlock>{schema}</CodeBlock>
      </details>

      <div className="io-label">SQL</div>
      <CodeEditor value={code} onChange={setCode} disabled={solved} rows={9} />

      <div className="row">
        <button className="btn soft sm" onClick={() => void doRun()} disabled={busy}>
          ▶ {t('runCode')}
        </button>
        {!solved && (
          <button className="btn sm" onClick={() => void doCheck()} disabled={busy || blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <CodeBlock>{solution}</CodeBlock>
          <button className="btn ghost sm" onClick={() => setCode(solution)}>
            ↧ {tc({ en: 'Copy into the editor', id: 'Salin ke editor' })}
          </button>
        </div>
      )}

      {result && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{tc({ en: 'Result', id: 'Hasil' })}</div>
          <ResultTable result={result} />
        </div>
      )}

      {outcomes && (
        <>
          <div className={allPass ? 'verdict ok' : 'verdict no'} style={{ marginTop: 12 }}>
            <b>{allPass ? t('allTestsPass') : t('someTestsFail')}</b>
          </div>
          <ResultList rows={fromSql(outcomes)} />
        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------- ts */

function TsStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'ts' }> }) {
  const { t, tc, lang } = useI18n()
  const starter = resolveBi(step.starter, lang)
  const tests = resolveBi(step.tests, lang)
  const solution = resolveBi(step.solution, lang)
  const [code, setCode] = useState(starter)
  const [busy, setBusy] = useState(false)
  const [outcomes, setOutcomes] = useState<TsOutcome[] | null>(null)
  const [compiled, setCompiled] = useState<TsCompile | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const allPass = outcomes !== null && outcomes.every((o) => o.passed)

  async function doRun() {
    setBusy(true)
    try {
      setCompiled(await compileTs(code))
      setOutcomes(null)
    } finally {
      setBusy(false)
    }
  }

  async function doCheck() {
    setBusy(true)
    try {
      const res = await runTsTests(code, tests)
      setOutcomes(res)
      setCompiled(null)
      if (res.every((o) => o.passed)) onSolved()
      else onWrong()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>

      <div className="io-label">TypeScript</div>
      <CodeEditor value={code} onChange={setCode} disabled={solved} rows={12} />

      <div className="row">
        <button className="btn soft sm" onClick={() => void doRun()} disabled={busy}>
          ▶ {t('runCode')}
        </button>
        {!solved && (
          <button className="btn sm" onClick={() => void doCheck()} disabled={busy || blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {busy && (
        <p className="small muted" style={{ marginTop: 8 }}>
          🧩 {tc({ en: 'Loading the TypeScript compiler…', id: 'Memuat kompiler TypeScript…' })}
        </p>
      )}

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <CodeBlock>{solution}</CodeBlock>
          <button className="btn ghost sm" onClick={() => setCode(solution)}>
            ↧ {tc({ en: 'Copy into the editor', id: 'Salin ke editor' })}
          </button>
        </div>
      )}

      {compiled && <CompileReport result={compiled} />}

      {outcomes && (
        <>
          <div className={allPass ? 'verdict ok' : 'verdict no'} style={{ marginTop: 12 }}>
            <b>{allPass ? t('allTestsPass') : t('someTestsFail')}</b>
          </div>
          <ResultList rows={fromTs(outcomes)} />
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------- cpp */

function CppStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'cpp' }> }) {
  const { t, tc, lang } = useI18n()
  const starter = resolveBi(step.starter, lang)
  const tests = resolveBi(step.tests, lang)
  const solution = resolveBi(step.solution, lang)
  const [code, setCode] = useState(starter)
  const [busy, setBusy] = useState(false)
  const [outcomes, setOutcomes] = useState<CppOutcome[] | null>(null)
  const [termText, setTermText] = useState<string | null>(null)
  const [termError, setTermError] = useState(false)
  const [waitingSubmit, setWaitingSubmit] = useState<((value: string) => void) | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const allPass = outcomes !== null && outcomes.every((o) => o.passed)

  async function doRun() {
    setBusy(true)
    setOutcomes(null)
    setTermText('')
    setTermError(false)
    setWaitingSubmit(null)
    try {
      const res = await runCppInteractive(code, {
        onChunk: (text) => setTermText((t) => (t ?? '') + text),
        onWaitingForInput: (submit) => setWaitingSubmit(() => submit),
      })
      setWaitingSubmit(null)
      if (res.error) {
        setTermError(true)
        setTermText((t) => (t ?? '') + res.error)
      }
    } finally {
      setBusy(false)
    }
  }

  function submitInput(value: string) {
    if (!waitingSubmit) return
    setTermText((t) => (t ?? '') + value + '\n')
    setWaitingSubmit(null)
    waitingSubmit(value)
  }

  async function doCheck() {
    setBusy(true)
    try {
      const res = await runCppTests(code, tests)
      setOutcomes(res)
      setTermText(null)
      setWaitingSubmit(null)
      if (res.every((o) => o.passed)) onSolved()
      else onWrong()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>

      <CodeEditor value={code} onChange={setCode} disabled={solved} />

      <div className="row">
        <button className="btn soft sm" onClick={() => void doRun()} disabled={busy}>
          ▶ {t('runCode')}
        </button>
        {!solved && (
          <button className="btn sm" onClick={() => void doCheck()} disabled={busy || blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {busy && (
        <p className="small muted" style={{ marginTop: 10 }}>
          🔧 {tc({ en: 'Loading the C++ interpreter…', id: 'Memuat interpreter C++…' })}
        </p>
      )}

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <CodeBlock>{solution}</CodeBlock>
          <button className="btn ghost sm" onClick={() => setCode(solution)}>
            ↧ {tc({ en: 'Copy into the editor', id: 'Salin ke editor' })}
          </button>
        </div>
      )}

      {termText !== null && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('output')}</div>
          <Terminal text={termText} error={termError} onSubmit={waitingSubmit ? submitInput : undefined} />
        </div>
      )}

      {outcomes && (
        <>
          <div className={allPass ? 'verdict ok' : 'verdict no'} style={{ marginTop: 12 }}>
            <b>{allPass ? t('allTestsPass') : t('someTestsFail')}</b>
          </div>
          <ResultList rows={fromCpp(outcomes)} />
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ game */

function GameStep({ step, solved, onSolved, onWrong, blocked, isTeacher }: Props & { step: Extract<Step, { kind: 'game' }> }) {
  const { t, tc } = useI18n()
  const [code, setCode] = useState(step.starter)
  const [busy, setBusy] = useState(false)
  const [outcomes, setOutcomes] = useState<TestOutcome[] | null>(null)
  const [runNonce, setRunNonce] = useState(0)
  const [hintsShown, setHintsShown] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const allPass = outcomes !== null && outcomes.every((o) => o.passed)

  async function doCheck() {
    setBusy(true)
    try {
      // Stop the loop first: the checks and the game share one interpreter.
      setRunNonce(0)
      const res = await runTests(code, step.tests)
      setOutcomes(res)
      if (res.every((o) => o.passed)) onSolved()
      else onWrong()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <Rich text={tc(step.prompt)} />
      </h3>

      <div className="split">
        <div>
          <div className="io-label">Python</div>
          <CodeEditor value={code} onChange={setCode} disabled={solved} rows={18} />
        </div>
        <div>
          <div className="io-label">{tc({ en: 'The game', id: 'Gamenya' })}</div>
          <GamePreview code={code} runNonce={runNonce} />
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn soft sm" onClick={() => setRunNonce((n) => n + 1)} disabled={busy}>
          ▶ {t('runCode')}
        </button>
        {!solved && (
          <button className="btn sm" onClick={() => void doCheck()} disabled={busy || blocked}>
            {t('check')}
          </button>
        )}
        {step.hints.length > 0 && hintsShown < step.hints.length && !solved && (
          <button className="btn ghost sm" onClick={() => setHintsShown((n) => n + 1)}>
            💡 {t('hint')} ({hintsShown}/{step.hints.length})
          </button>
        )}
        {(hintsShown >= step.hints.length || isTeacher) && !solved && !showSolution && (
          <button className="btn ghost sm" onClick={() => setShowSolution(true)}>
            {t('showSolution')}
          </button>
        )}
      </div>

      {step.hints.slice(0, hintsShown).map((h, i) => (
        <div className="banner" key={i} style={{ marginTop: 10, marginBottom: 0 }}>
          <span>💡</span>
          <span>
            <Rich text={tc(h)} />
          </span>
        </div>
      ))}

      {showSolution && (
        <div style={{ marginTop: 12 }}>
          <div className="io-label">{t('showSolution')}</div>
          <CodeBlock>{step.solution}</CodeBlock>
          <button className="btn ghost sm" onClick={() => setCode(step.solution)}>
            ↧ {tc({ en: 'Copy into the editor', id: 'Salin ke editor' })}
          </button>
        </div>
      )}

      {outcomes && (
        <>
          <div className={allPass ? 'verdict ok' : 'verdict no'} style={{ marginTop: 12 }}>
            <b>{allPass ? t('allTestsPass') : t('someTestsFail')}</b>
          </div>
          <ResultList rows={fromPython(outcomes)} />
        </>
      )}
    </div>
  )
}
