import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../../i18n'
import type { Loc } from '../../content/types'
import { Rich, Tex } from '../ui'
import { texSpeech } from '../../lib/texspeech'
import { sfx } from '../../lib/sound'
import { useSwipe } from '../../lib/swipe'
import { readSave, useSnapshotSave } from '../../lib/gamesave'
import { LIVES, TILE, boardFor, newGame, restore, stepMs, tick, turn, type Cell, type Dir, type Game, type GameEvent, type Level, type Mode, type Speed } from '../../lib/mathsnake'

const L = (en: string, id: string): Loc => ({ en, id })

const MODE_LIST: { id: Mode; name: Loc; example: string }[] = [
  { id: 'add', name: L('Add and subtract', 'Tambah dan kurang'), example: '8+7' },
  { id: 'times', name: L('Multiply', 'Perkalian'), example: '7\\times8' },
  { id: 'divide', name: L('Divide', 'Pembagian'), example: '56\\div7' },
  { id: 'integers', name: L('Negative numbers', 'Bilangan negatif'), example: '-3+8' },
  { id: 'powers', name: L('Powers and roots', 'Pangkat dan akar'), example: '\\sqrt{49}' },
  { id: 'parts', name: L('Fractions and percents', 'Pecahan dan persen'), example: '25\\%' },
  { id: 'mix', name: L('Everything', 'Campuran'), example: '' },
]
const LEVEL_LIST: { id: Level; name: Loc }[] = [
  { id: 1, name: L('Easy', 'Mudah') },
  { id: 2, name: L('Medium', 'Sedang') },
  { id: 3, name: L('Hard', 'Sulit') },
]
const SPEED_LIST: { id: Speed; name: Loc }[] = [
  { id: 'slow', name: L('Slow', 'Lambat') },
  { id: 'normal', name: L('Normal', 'Normal') },
  { id: 'fast', name: L('Fast', 'Cepat') },
]
const KEYS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }

const bestKey = (mode: Mode, level: Level) => `nunada.mathsnake.best.${mode}.${level}`
function readBest(mode: Mode, level: Level): number {
  try {
    const n = Number(localStorage.getItem(bestKey(mode, level)))
    return Number.isInteger(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}
function writeBest(mode: Mode, level: Level, n: number) {
  try {
    localStorage.setItem(bestKey(mode, level), String(n))
  } catch {
    /* a private window: the game works the same without a saved best */
  }
}

const freshSeed = () => Math.floor(Math.random() * 2 ** 32)
const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

/* ------------------------------------------------------------------------------------- drawing */

/** one cell of the board is this many units of the drawing */
const U = 10

/** The snake as points in cells, the head first, `f` (0 to 1) of the way through the step it is making. A snake that goes off one edge and comes back at the other is
 *  followed past the edge, so the points run on without a jump; the drawing is then repeated a board further on. */
function snakePoints(g: Game, left: Cell | null, f: number): Cell[] {
  const wrap = (v: number, n: number) => (v > n / 2 ? v - n : v < -n / 2 ? v + n : v)
  const pts: Cell[] = [[g.cells[0][0], g.cells[0][1]]]
  const trail = left ? [...g.cells, left] : g.cells
  for (let i = 1; i < trail.length; i++) {
    const [px, py] = pts[i - 1]
    pts.push([px + wrap(trail[i][0] - trail[i - 1][0], g.cols), py + wrap(trail[i][1] - trail[i - 1][1], g.rows)])
  }
  if (f < 1 && pts.length > 1) {
    const [a, b] = [pts[0], pts[1]]
    pts[0] = [b[0] + (a[0] - b[0]) * f, b[1] + (a[1] - b[1]) * f]
    if (left) {
      const k = pts.length - 1
      const [end, before] = [pts[k], pts[k - 1]]
      pts[k] = [before[0] + (end[0] - before[0]) * (1 - f), before[1] + (end[1] - before[1]) * (1 - f)]
    }
  }
  if (f >= 1 && left) pts.pop()
  return pts
}

const at = (v: number) => Math.round((v + 0.5) * U * 100) / 100

function snakePath(pts: Cell[], cols: number, rows: number): string {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  let d = ''
  for (let i = Math.ceil((-1 - x1) / cols); i * cols + x0 <= cols; i++)
    for (let j = Math.ceil((-1 - y1) / rows); j * rows + y0 <= rows; j++) d += pts.map(([x, y], k) => `${k ? 'L' : 'M'}${at(x + i * cols)} ${at(y + j * rows)}`).join('')
  return d
}

const ANGLE: Record<Dir, number> = { right: 0, down: 90, left: 180, up: 270 }

/** a whole number with a real minus sign, for the squares on the board */
const shown = (n: number) => String(n).replace('-', '−')
const fontOf = (n: number) => [0, 12, 12, 8.8, 7, 5.8][Math.min(5, shown(n).length)]

type Phase = 'ready' | 'play' | 'paused' | 'over'
type Note = { kind: 'start' } | { kind: 'wrong'; value: number; tex: Loc; hint: Loc } | { kind: 'crash'; into: 'wall' | 'self' }

export default function MathSnakeGame() {
  const { lang, tc } = useI18n()
  const t = (en: string, id: string) => (lang === 'id' ? id : en)
  const [saved] = useState(() => restore(readSave('math-snake')))
  const [mode, setMode] = useState<Mode>(saved?.mode ?? 'times')
  const [level, setLevel] = useState<Level>(saved?.level ?? 1)
  const [speed, setSpeed] = useState<Speed>(saved?.speed ?? 'normal')
  const [walls, setWalls] = useState(saved?.walls ?? false)
  const [phase, setPhase] = useState<Phase>(saved ? 'paused' : 'ready')
  const [note, setNote] = useState<Note | null>({ kind: 'start' })
  /** the question just answered, shown solved for a moment */
  const [solved, setSolved] = useState<{ tex: Loc; answer: number; n: number } | null>(null)
  const [best, setBest] = useState(() => readBest(saved?.mode ?? 'times', saved?.level ?? 1))
  const [record, setRecord] = useState(false)
  const [say, setSay] = useState('')
  const [cell, setCell] = useState(24)
  const [full, setFull] = useState(false)
  const [, setDraws] = useState(0)

  const game = useRef<Game>(saved ?? newGame({ mode: 'times', level: 1, speed: 'normal', walls: false, cols: 20, rows: 13 }, 1))
  const phaseNow = useRef(phase)
  phaseNow.current = phase
  /** the cell the tail has just left, for a smooth end of the snake */
  const left = useRef<Cell | null>(null)
  const since = useRef(0)
  /** the best score when this game began */
  const bestBefore = useRef(best)

  const rootRef = useRef<HTMLElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const headRefs = useRef<(SVGGElement | null)[]>([])
  const g = game.current

  useSnapshotSave('math-snake', () => ((phaseNow.current === 'play' || phaseNow.current === 'paused') && game.current.status !== 'over' ? game.current : null))

  const paint = useCallback(() => {
    const s = game.current
    const f = s.status === 'run' ? Math.min(1, since.current / stepMs(s)) : 1
    const pts = snakePoints(s, left.current, f)
    const d = snakePath(pts, s.cols, s.rows)
    pathRefs.current.forEach((p) => p?.setAttribute('d', d))
    const [hx, hy] = pts[0]
    // a head that is crossing an edge is drawn on both sides of the board
    const ox = hx < 0 ? s.cols : hx > s.cols - 1 ? -s.cols : 0
    const oy = hy < 0 ? s.rows : hy > s.rows - 1 ? -s.rows : 0
    headRefs.current.forEach((h, i) => h?.setAttribute('transform', `translate(${at(hx + i * ox)} ${at(hy + i * oy)}) rotate(${ANGLE[s.dir]})`))
  }, [])
  useLayoutEffect(paint)

  /* the size of the board: as large as the room allows */
  const fit = useCallback(() => {
    const box = boxRef.current
    if (!box) return
    const screen = box.closest<HTMLElement>('.gamescreenbody')
    setFull(screen !== null)
    const top = screen ? box.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop : 0
    const room = screen ? screen.clientHeight - top - 16 : Math.min(window.innerHeight - 210, 620)
    const { cols, rows } = game.current
    setCell(Math.max(12, Math.floor(Math.min((box.clientWidth - 6) / cols, (room - 6) / rows) * 4) / 4))
  }, [])
  const playing = phase !== 'ready'
  useLayoutEffect(() => {
    if (!playing) return
    fit()
    const ro = new ResizeObserver(fit)
    if (boxRef.current) ro.observe(boxRef.current)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [playing, fit])

  const begin = () => {
    const root = rootRef.current!
    const screen = root.closest<HTMLElement>('.gamescreenbody')
    // what is above the board on a phone: the line of lives and the question
    const size = screen ? (screen.clientWidth >= screen.clientHeight ? { w: 2, h: 1 } : { w: screen.clientWidth - 26, h: screen.clientHeight - 150 }) : root.clientWidth < 480 ? { w: 1, h: 1.15 } : { w: 2, h: 1 }
    game.current = newGame({ mode, level, speed, walls, ...boardFor(size.w, size.h) }, freshSeed())
    left.current = null
    since.current = 0
    setNote({ kind: 'start' })
    setSolved(null)
    setRecord(false)
    bestBefore.current = readBest(mode, level)
    setBest(bestBefore.current)
    setSay(`${t('The question is', 'Soalnya')} ${texSpeech(game.current.q.tex[lang], lang)}`)
    setPhase('play')
    screen?.scrollTo(0, 0)
  }
  useEffect(() => {
    if (phase !== 'play') return
    stageRef.current?.focus({ preventScroll: true })
    // in the page, the question and the whole board come into view
    const root = rootRef.current
    if (root && !root.closest('.gamescreen')) root.scrollIntoView({ block: 'start' })
  }, [phase])

  const go = (dir: Dir): boolean => {
    if (phaseNow.current !== 'play') return false
    const s = game.current
    const stood = s.status === 'wait'
    if (!turn(s, dir)) return false
    if (stood) {
      left.current = null
      // the first step comes at once
      since.current = stepMs(s)
      setNote(null)
    }
    return true
  }

  const handle = (events: GameEvent[]) => {
    const s = game.current
    for (const e of events) {
      if (e.type === 'eat') {
        sfx('good')
        setSolved({ tex: e.q.tex, answer: e.q.answer, n: s.score })
        setSay(`${t('Right. The next question is', 'Benar. Soal berikutnya')} ${texSpeech(s.q.tex[lang], lang)}`)
        if (s.score > readBest(s.mode, s.level)) {
          // the first game of all sets no record worth a word
          if (bestBefore.current > 0) setRecord(true)
          writeBest(s.mode, s.level, s.score)
          setBest(s.score)
        }
      } else if (e.type === 'wrong') {
        setSolved(null)
        setNote({ kind: 'wrong', value: e.value, tex: e.q.tex, hint: e.q.hint })
        setSay(`${shown(e.value)} ${t('is not the answer.', 'bukan jawabannya.')} ${s.lives} ${t('lives left.', 'nyawa tersisa.')}`)
      } else if (e.type === 'crash') {
        setSolved(null)
        setNote({ kind: 'crash', into: e.into })
        setSay(`${t('The snake crashed.', 'Ularnya menabrak.')} ${s.lives} ${t('lives left.', 'nyawa tersisa.')}`)
      } else {
        setNote(null)
        setPhase('over')
      }
    }
    if (s.status === 'over') sfx('lose')
    else if (events.some((e) => e.type === 'wrong' || e.type === 'crash')) sfx('bad')
    setDraws((n) => n + 1)
  }
  const handleNow = useRef(handle)
  handleNow.current = handle

  // the clock of the game
  useEffect(() => {
    if (phase !== 'play') return
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const s = game.current
      if (s.status === 'run') {
        // a frame that comes very late does not make the snake leap
        since.current += Math.min(now - last, 120)
        while (s.status === 'run' && since.current >= stepMs(s)) {
          since.current -= stepMs(s)
          const tail = s.cells[s.cells.length - 1]
          const long = s.cells.length
          const events = tick(s)
          left.current = s.status === 'run' && s.cells.length === long ? tail : null
          if (events.length) handleNow.current(events)
        }
        paint()
      }
      last = now
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [phase, paint])

  // a page nobody is looking at is a paused game
  useEffect(() => {
    const onHide = () => document.hidden && setPhase((p) => (p === 'play' ? 'paused' : p))
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  // while a game is on the keys work wherever the focus is, except where something is typed
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (phase !== 'play' && phase !== 'paused')) return
    const el = e.target instanceof Element ? e.target : null
    if (el?.closest('input, textarea, select, [contenteditable]')) return
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    const dir = KEYS[key]
    if (dir && phase === 'play') {
      e.preventDefault()
      go(dir)
    } else if (key === 'p' || key === 'Escape' || (key === ' ' && !el?.closest('button, a, summary'))) {
      e.preventDefault()
      setPhase(phase === 'play' ? 'paused' : 'play')
    }
  }
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  // a finger steers from anywhere on the full screen, and from the board when the game sits in the page; it may keep turning without being lifted
  useSwipe(
    () => rootRef.current?.closest<HTMLElement>('.gamescreen') ?? rootRef.current,
    go,
    (target) => phaseNow.current !== 'play' || (!target.closest('.gamescreen') && !target.closest('.snstage')),
    true,
  )
  // a mouse or a pen: the snake turns toward the place that is pressed
  const press = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || phase !== 'play' || (e.target as Element).closest('button')) return
    const svg = stageRef.current?.querySelector('svg')
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const dx = ((e.clientX - r.left) / r.width) * g.cols - g.cells[0][0] - 0.5
    const dy = ((e.clientY - r.top) / r.height) * g.rows - g.cells[0][1] - 0.5
    const across: Dir = dx > 0 ? 'right' : 'left'
    const down: Dir = dy > 0 ? 'down' : 'up'
    const order = Math.abs(dx) > Math.abs(dy) ? [across, down] : [down, across]
    for (const dir of order) if (go(dir)) break
  }

  const touch = full || coarse()
  const how = touch ? t('Swipe to move on.', 'Geser jari untuk lanjut.') : t('Press an arrow key to move on.', 'Tekan tombol panah untuk lanjut.')

  const group = <T extends string | number>(name: string, list: { id: T; name: Loc; example?: string }[], value: T, set: (v: T) => void) => (
    <div className="snset">
      <span className="small muted">{name}</span>
      <div className="chips" role="group" aria-label={name}>
        {list.map((o) => (
          <button key={o.id} type="button" className={`chip ${value === o.id ? 'on' : ''}`} aria-pressed={value === o.id} onClick={() => set(o.id)}>
            {tc(o.name)}
            {o.example ? (
              <span className="sneg">
                <Tex src={o.example} />
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  )

  if (phase === 'ready') {
    const top = readBest(mode, level)
    return (
      <section ref={rootRef} className="sngame" aria-label={t('Math Snake', 'Ular Matematika')}>
        <div className="snmenu">
          {group(t('Questions', 'Soal'), MODE_LIST, mode, setMode)}
          {group(t('Level', 'Tingkat'), LEVEL_LIST, level, setLevel)}
          {group(t('Speed', 'Kecepatan'), SPEED_LIST, speed, setSpeed)}
          <div className="snset">
            <span className="small muted">{t('Edges', 'Tepi papan')}</span>
            <div className="chips" role="group" aria-label={t('Edges', 'Tepi papan')}>
              <button type="button" className={`chip ${walls ? '' : 'on'}`} aria-pressed={!walls} onClick={() => setWalls(false)}>
                {t('Pass through', 'Tembus')}
              </button>
              <button type="button" className={`chip ${walls ? 'on' : ''}`} aria-pressed={walls} onClick={() => setWalls(true)}>
                {t('Walls', 'Dinding')}
              </button>
            </div>
          </div>
          <div className="snstart">
            <button type="button" className="btn" onClick={begin}>
              {t('Start', 'Mulai')}
            </button>
            {top > 0 && (
              <span className="pill good">
                {t('Best', 'Terbaik')} {top}
              </span>
            )}
          </div>
          <ul className="small muted snrules">
            <li>{t('Eat the number that answers the question. The snake grows, and the next question comes.', 'Makan bilangan yang menjawab soal. Ularnya memanjang, lalu soal berikutnya datang.')}</li>
            <li>{touch ? t('Swipe anywhere to steer. You can keep turning without lifting your finger.', 'Geser jari di mana saja untuk berbelok. Kamu bisa terus berbelok tanpa mengangkat jari.') : t('Steer with the arrow keys or W A S D, or click the board. Space pauses.', 'Kemudikan dengan tombol panah atau W A S D, atau klik papannya. Spasi menjeda.')}</li>
            <li>{t('A wrong number, or running into your own body, costs one of three lives.', 'Bilangan yang salah, atau menabrak badan sendiri, mengurangi satu dari tiga nyawa.')}</li>
          </ul>
        </div>
      </section>
    )
  }

  const W = g.cols * U
  const H = g.rows * U
  // the card stands at the end of the board that has fewer numbers under it, and never on the head
  const under = (from: number, to: number) => g.tiles.filter((o) => o.y < to && o.y + TILE > from).length + (g.cells[0][1] >= from && g.cells[0][1] < to ? 9 : 0)
  const [lowCost, highCost] = [under(g.rows - 5, g.rows), under(0, 5)]
  const low = lowCost === highCost ? g.cells[0][1] < g.rows / 2 : lowCost < highCost
  return (
    <section ref={rootRef} className={`sngame snplay${full ? ' full' : ''}`} aria-label={t('Math Snake', 'Ular Matematika')}>
      <div className="snhud">
        <span className="pill" aria-label={`${g.lives} ${t('lives', 'nyawa')}`}>
          {'❤️'.repeat(g.lives)}
          {'🤍'.repeat(LIVES - g.lives)}
        </span>
        <span className="pill brand">
          {t('Right', 'Benar')} {g.score}
        </span>
        {best > 0 && (
          <span className="pill good">
            {t('Best', 'Terbaik')} {best}
          </span>
        )}
        <button type="button" className="btn ghost sm snpause" disabled={phase === 'over'} onClick={() => setPhase(phase === 'play' ? 'paused' : 'play')} aria-label={phase === 'play' ? t('Pause', 'Jeda') : t('Resume', 'Lanjut')}>
          {phase === 'play' ? '⏸' : '▶'}
        </button>
      </div>

      <div className="snask">
        <div className="snq">
          <Tex src={`${g.q.tex[lang]}=?`} />
        </div>
        <div className={`snsolved${solved ? ' on' : ''}`}>
          {solved && (
            <span key={solved.n}>
              ✓ <Tex src={`${solved.tex[lang]}=${solved.answer}`} />
            </span>
          )}
        </div>
      </div>

      <div className="snbox" ref={boxRef}>
        <div
          className={`snstage${g.walls ? ' walled' : ''}`}
          ref={stageRef}
          tabIndex={0}
          role="application"
          aria-label={t('The board. Steer the snake to the answer with the arrow keys; Space pauses.', 'Papan. Arahkan ular ke jawabannya dengan tombol panah; Spasi menjeda.')}
          style={{ width: g.cols * cell + 6, height: g.rows * cell + 6 }}
          onPointerDown={press}
        >
          <svg viewBox={`0 0 ${W} ${H}`} width={g.cols * cell} height={g.rows * cell} aria-hidden="true">
            <defs>
              <pattern id="sngrid" width={2 * U} height={2 * U} patternUnits="userSpaceOnUse">
                <rect width={U} height={U} className="snsq" />
                <rect x={U} y={U} width={U} height={U} className="snsq" />
              </pattern>
            </defs>
            <rect width={W} height={H} fill="url(#sngrid)" />
            {g.tiles.map((o) => (
              <g key={`${g.q.key} ${o.value} ${o.x} ${o.y}`} className="sntile">
                <rect x={o.x * U + 0.7} y={o.y * U + 0.7} width={TILE * U - 1.4} height={TILE * U - 1.4} rx="4" />
                <text x={(o.x + 1) * U} y={(o.y + 1) * U} fontSize={fontOf(o.value)} dy="0.36em">
                  {shown(o.value)}
                </text>
              </g>
            ))}
            {['snbody', 'snback'].map((name, i) => (
              <path key={name} className={name} ref={(el) => { pathRefs.current[i] = el }} />
            ))}
            {[0, 1].map((i) => (
              <g key={i} className="snhead" ref={(el) => { headRefs.current[i] = el }}>
                <path className="sntongue" d="M5 0 H8.2 M8.2 0 L9.6 -1.2 M8.2 0 L9.6 1.2" />
                <ellipse rx="5.6" ry="5" />
                <circle cx="1.8" cy="-2.3" r="1.5" className="snwhite" />
                <circle cx="1.8" cy="2.3" r="1.5" className="snwhite" />
                <circle cx="2.3" cy="-2.3" r="0.8" className="sneye" />
                <circle cx="2.3" cy="2.3" r="0.8" className="sneye" />
              </g>
            ))}
          </svg>

          {phase === 'play' && note && g.status === 'wait' && (
            <div className={`sncard ${low ? 'low' : 'high'}${note.kind === 'start' ? '' : ' slip'}`}>
              {note.kind === 'start' ? (
                <p>{touch ? t('Swipe in any direction to start.', 'Geser ke arah mana saja untuk mulai.') : t('Press an arrow key or W A S D to start.', 'Tekan tombol panah atau W A S D untuk mulai.')}</p>
              ) : note.kind === 'wrong' ? (
                <>
                  <p>
                    <b>
                      <Tex src={`${note.tex[lang]}\\ne${note.value}`} />
                    </b>
                  </p>
                  <p>
                    <Rich text={tc(note.hint)} />
                  </p>
                  <p className="small muted">{how}</p>
                </>
              ) : (
                <>
                  <p>
                    <b>{note.into === 'wall' ? t('Your snake hit the wall.', 'Ularmu menabrak dinding.') : t('Your snake ran into itself.', 'Ularmu menabrak badannya sendiri.')}</b>
                  </p>
                  <p>{t('It is short again; the question is the same.', 'Ularnya pendek lagi; soalnya tetap sama.')}</p>
                  <p className="small muted">{how}</p>
                </>
              )}
            </div>
          )}

          {phase === 'paused' && (
            <div className="snveil">
              <div className="sncard mid">
                <h3>{t('Paused', 'Jeda')}</h3>
                <div className="snbtns">
                  <button type="button" className="btn" onClick={() => setPhase('play')}>
                    {t('Resume', 'Lanjut')}
                  </button>
                  <button type="button" className="btn ghost" onClick={begin}>
                    {t('Start over', 'Mulai ulang')}
                  </button>
                  <button type="button" className="btn ghost" onClick={() => setPhase('ready')}>
                    {t('Change questions', 'Ganti soal')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'over' && (
            <div className="snveil">
              <div className="sncard mid" role="status">
                <h3>{t('Game over', 'Permainan selesai')}</h3>
                <p>
                  {g.score === 1 ? t('1 right answer', '1 jawaban benar') : t(`${g.score} right answers`, `${g.score} jawaban benar`)}
                  {record ? ` · ${t('a new best!', 'rekor baru!')}` : ''}
                </p>
                {g.missed.length > 0 && (
                  <>
                    <p className="small muted">{t('To remember:', 'Untuk diingat:')}</p>
                    <ul className="snmissed">
                      {g.missed.map((m) => (
                        <li key={m.key}>
                          <Tex src={`${m.tex[lang]}=${m.answer}`} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <div className="snbtns">
                  <button type="button" className="btn" onClick={begin}>
                    {t('Play again', 'Main lagi')}
                  </button>
                  <button type="button" className="btn ghost" onClick={() => setPhase('ready')}>
                    {t('Change questions', 'Ganti soal')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {say}
      </div>
    </section>
  )
}
