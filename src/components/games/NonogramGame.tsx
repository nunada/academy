import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../../i18n'
import { sfx } from '../../lib/sound'
import { NONO_SEP, fitNonoBoard, gridView, nonoGroup, tierName } from '../../lib/gridview'
import { useWideScreen } from '../../lib/useWideScreen'
import { ALL_PUZZLES, PUZZLE_IDS, TIER_LIST, type NgLevel, type NgTier } from '../../content/nonogram'
import { Clock, LevelTime, SaveNote, PauseArea, Solved, RestartConfirm, levelSpoken, resultOf, type Result } from './PuzzleExtras'
import { usePuzzleProgress, type SaveState } from '../../lib/usePuzzleProgress'
import { usePlayClock } from '../../lib/useStopwatch'
import { clearSave, locatePuzzle, readPuzzleSave, savedPuzzleId, usePuzzleSave } from '../../lib/gamesave'
import { BLANK, CROSS, FILL, analyze, colLine, deduce, nextMark, parsePuzzle, rowLine, type Mark } from '../../lib/nonogram'

type T = (en: string, id: string) => string

const MOVE_KEYS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
/** how wide a list of numbers is, in em: the digits, and a space between two numbers */
const clueEm = (clue: number[]): number => clue.reduce((a, n) => a + String(n).length * 0.62, 0) + Math.max(0, clue.length - 1) * 0.6 + 0.2

/* ------------------------------------------------------------------------------------------------ one puzzle */

function Board({ data, tier, index, hasNext, onExit, onNext, onSolved, best, save }: { data: NgLevel; tier: NgTier; index: number; hasNext: boolean; onExit: () => void; onNext: () => void; onSolved: (time: number | null) => void; best: number | null; save: SaveState }) {
  const { lang, tc } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const puzzle = useMemo(() => parsePuzzle(data.id, data.rows), [data])
  const { w, h } = puzzle
  const saved = useMemo(() => readPuzzleSave('nonogram', data.id, { marks: w * h }), [data.id])  // eslint-disable-line react-hooks/exhaustive-deps
  const marks = useRef<Mark[]>(saved ? (saved.parts.marks as Mark[]) : new Array<Mark>(w * h).fill(BLANK))
  const history = useRef<Mark[][]>([])
  const [, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)
  const [cur, setCur] = useState(0)
  const [flash, setFlash] = useState<number | null>(null)
  const [note, setNote] = useState<{ n: number; text: string; info: boolean } | null>(null)
  // the sizes of the cells and of the numbers, fitted to the page (see fitNonoBoard)
  const [fit, setFit] = useState({ cell: 32, gap: 2, edge: 8, side: 50, head: 50, font: 14 })
  const wide = useWideScreen()
  // what is drawn: the puzzle as it is stored, or on its side. The marks, the hints and the rules stay in the puzzle's own cells
  const view = useMemo(() => gridView(w, h, wide), [w, h, wide])
  const { cols, rows } = view
  const wrapRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const paint = useRef<{ from: Mark; to: Mark } | null>(null)
  const said = useRef(0)
  const reported = useRef(false)
  // the time: counted while the puzzle is not solved; a solve with a hint is a solve, but its time is not a record
  const hinted = useRef(saved?.hinted ?? false)
  const [result, setResult] = useState<Result | null>(null)

  const analysis = analyze(puzzle, marks.current)
  const won = analysis.solved
  const clock = usePlayClock(won, saved ? { elapsed: saved.elapsed } : undefined)
  usePuzzleSave('nonogram', data.id, { clock, won, hinted, parts: () => ({ marks: marks.current }) })
  /** start (the board is shown), pause (it is covered) or resume; afterwards the keys go to the board again */
  const togglePause = () => {
    clock.toggle()
    window.setTimeout(() => wrapRef.current?.focus({ preventScroll: true }), 0)
  }

  // the rows and the columns as they are drawn, and the line of the puzzle each one is (a row of the puzzle is a column of the screen when it lies on its side)
  const acrossLine = (r: number): number[] => Array.from({ length: cols }, (_, c) => view.cellAt(r * cols + c))
  const downLine = (c: number): number[] => Array.from({ length: rows }, (_, r) => view.cellAt(r * cols + c))
  const lineOf = (cells: number[]): number => (Math.floor(cells[0] / w) === Math.floor(cells[1] / w) ? rowLine(puzzle, cells[0]) : colLine(puzzle, cells[0]))
  const sideClues = Array.from({ length: rows }, (_, r) => lineOf(acrossLine(r)))
  const topClues = Array.from({ length: cols }, (_, c) => lineOf(downLine(c)))
  const clueOfLine = (li: number): number[] => (li < h ? puzzle.rowClues[li] : puzzle.colClues[li - h])
  const rowEm = Math.max(...sideClues.map((li) => clueEm(clueOfLine(li))))
  const colCount = Math.max(...topClues.map((li) => clueOfLine(li).length))
  // the cells come in equal groups, with a thicker line between two groups (8 is 4+4, 10 is 5+5, 12 is 4+4+4; see nonoGroup). Each thicker line has a narrow track of its own in the grid,
  // so it never lies on a cell's border; the tracks are counted from 1, the numbers take the first one
  const gx = nonoGroup(cols)
  const gy = nonoGroup(rows)
  const colTrack = (c: number): number => 2 + c + (gx ? Math.floor(c / gx) : 0)
  const rowTrack = (r: number): number => 2 + r + (gy ? Math.floor(r / gy) : 0)
  const tracks = (n: number, g: number): string => Array.from({ length: n }, (_, i) => `${fit.cell}px${g && (i + 1) % g === 0 && i + 1 < n ? ` ${NONO_SEP}px` : ''}`).join(' ')

  // a note that is not info is a problem; 'good' is info that the board is right so far
  const say = (text: string, kind: boolean | 'good' = false) => {
    const info = kind !== false
    said.current += 1
    setNote({ n: said.current, text, info })
    sfx(kind === 'good' ? 'good' : info ? 'tap' : 'bad')
  }
  useEffect(() => {
    if (!note) return
    const n = note.n
    const id = window.setTimeout(() => setNote((x) => (x && x.n === n ? null : x)), 5000)
    return () => window.clearTimeout(id)
  }, [note])
  useEffect(() => {
    if (flash === null) return
    const id = window.setTimeout(() => setFlash(null), 3500)
    return () => window.clearTimeout(id)
  }, [flash])

  // the size of a cell: as large as the width of the page (and the height of the window) allows
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const run = () => {
      const width = el.getBoundingClientRect().width
      if (width === 0) return
      setFit(fitNonoBoard(width, window.innerHeight, cols, rows, rowEm, colCount))
    }
    run()
    const ro = new ResizeObserver(run)
    ro.observe(el)
    window.addEventListener('resize', run)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', run)
    }
  }, [cols, rows, rowEm, colCount])
  useEffect(() => {
    wrapRef.current?.focus({ preventScroll: true })
  }, [data.id])
  useEffect(() => {
    if (won && !reported.current) {
      reported.current = true
      const r = resultOf(clock.watch.elapsed(), hinted.current, best)
      setResult(r)
      sfx('win')
      onSolved(r.counted)
    }
    if (won) resultRef.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  })

  const edit = (changes: [number, Mark][]) => {
    sfx('tap')
    marks.current = marks.current.map((m, i) => {
      const c = changes.find(([j]) => j === i)
      return c ? c[1] : m
    })
    setFlash(null)
    setNote(null)
    bump()
  }
  const remember = () => {
    history.current.push(marks.current.slice())
  }
  const press = (i: number) => {
    if (won) return
    remember()
    const to = nextMark(marks.current[i])
    paint.current = { from: marks.current[i], to }
    edit([[i, to]])
  }
  const put = (i: number, m: Mark) => {
    if (won || marks.current[i] === m) return
    remember()
    edit([[i, m]])
  }
  const cellAt = (e: { clientX: number; clientY: number }): number | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]')
    return el ? Number(el.getAttribute('data-i')) : null
  }
  const down = (e: ReactPointerEvent) => {
    const i = cellAt(e)
    if (i === null) return
    e.preventDefault()
    // a touch gives the element the pointer implicitly: let go of it, so that dragging reaches the other cells (a pointer that is not active, as in some test tools, is not an error)
    try {
      ;(e.target as Element).releasePointerCapture?.(e.pointerId)
    } catch {
      /* nothing to let go of */
    }
    setCur(i)
    press(i)
  }
  const move = (e: ReactPointerEvent) => {
    const p = paint.current
    if (!p || won) return
    const i = cellAt(e)
    if (i === null || marks.current[i] !== p.from) return
    edit([[i, p.to]])
  }
  const up = () => {
    paint.current = null
  }

  const doUndo = () => {
    const last = history.current.pop()
    if (!last) return
    sfx('remove')
    marks.current = last
    reported.current = false
    setFlash(null)
    setNote(null)
    bump()
  }
  const [asking, setAsking] = useState(false)
  const askReset = () => {
    if (won) doReset()
    else setAsking(true)
  }
  const doReset = () => {
    // a restart is a new attempt: the clock goes back to 0, and there is nothing of the old board to undo back into
    // (a hint that was taken stays taken until the puzzle is solved)
    history.current = []
    clock.reset()
    if (won) {
      hinted.current = false
      setResult(null)
    }
    marks.current = new Array<Mark>(w * h).fill(BLANK)
    reported.current = false
    setFlash(null)
    setNote(null)
    bump()
    wrapRef.current?.focus({ preventScroll: true })
  }
  const doCheck = () => {
    if (won) return
    const a = analyze(puzzle, marks.current)
    if (a.lines.some((l) => l.status === 'bad')) say(t('A row or a column can not show its numbers with the cells that are marked.', 'Sebuah baris atau kolom tidak mungkin menunjukkan angkanya dengan petak yang sudah ditandai.'))
    else {
      const open = a.lines.filter((l) => l.status !== 'ok').length
      say(t(`Nothing is wrong so far. ${open} ${open === 1 ? 'line does' : 'lines do'} not show its numbers yet.`, `Sejauh ini tidak ada yang salah. ${open} garis belum menunjukkan angkanya.`), 'good')
    }
  }
  const doHint = () => {
    if (won) return
    hinted.current = true
    const m = marks.current
    // a mark that is not right
    for (let i = 0; i < m.length; i++)
      if (m[i] !== BLANK && m[i] === (puzzle.solution[i] === FILL ? CROSS : FILL)) {
        setFlash(i)
        setCur(i)
        say(t('This mark is not right.', 'Tanda ini belum benar.'), true)
        return
      }
    // a cell that one row or one column decides
    const d = deduce(puzzle, m)
    if (d.ok && d.cells.length > 0) {
      const f = d.cells[0]
      setFlash(f.cell)
      setCur(f.cell)
      // a row of the puzzle is a column of the screen when the puzzle lies on its side
      const onScreenRow = (f.line < h) !== view.turned
      say(onScreenRow ? t('The numbers of this row decide this cell.', 'Angka baris ini menentukan petak ini.') : t('The numbers of this column decide this cell.', 'Angka kolom ini menentukan petak ini.'), true)
      return
    }
    const open = m.findIndex((v) => v === BLANK)
    if (open >= 0) {
      setFlash(open)
      setCur(open)
      say(t('Try this cell.', 'Coba petak ini.'), true)
    }
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if ((e.key === 'p' || e.key === 'P') && !won) {
      e.preventDefault()
      togglePause()
      return
    }
    if (clock.covered) return
    const dir = MOVE_KEYS[e.key]
    if (dir) {
      e.preventDefault()
      // the arrows move on the screen
      const at = view.screenOf(cur)
      const x = Math.max(0, Math.min(cols - 1, (at % cols) + dir[0]))
      const y = Math.max(0, Math.min(rows - 1, Math.floor(at / cols) + dir[1]))
      setCur(view.cellAt(y * cols + x))
      return
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      press(cur)
      paint.current = null
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault()
      put(cur, FILL)
    } else if (e.key === 'x' || e.key === 'X') {
      e.preventDefault()
      put(cur, CROSS)
    } else if (e.key === 'Delete' || e.key === 'c' || e.key === 'C') {
      e.preventDefault()
      put(cur, BLANK)
    } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
      e.preventDefault()
      doUndo()
    } else if (e.key === 'r' || e.key === 'R') askReset()
    else if (e.key === 'h' || e.key === 'H') doHint()
  }

  const markName = (i: number): string => (marks.current[i] === FILL ? t('filled', 'terisi') : marks.current[i] === CROSS ? t('crossed', 'disilang') : t('empty', 'kosong'))
  const curRow = Math.floor(view.screenOf(cur) / cols)
  const curCol = view.screenOf(cur) % cols
  const spoken = (li: number): string => `${clueOfLine(li).join(' ') || '0'}`
  const announcement = `${t('Row', 'Baris')} ${curRow + 1}, ${t('column', 'kolom')} ${curCol + 1}: ${markName(cur)}. ${t('Row numbers', 'Angka baris')}: ${spoken(sideClues[curRow])}. ${t('Column numbers', 'Angka kolom')}: ${spoken(topClues[curCol])}.`
  /** the numbers of a line: dimmed when the line shows them, a ring when it can not (a mistake) */
  // (the class names start with ng: `row` is a class of the whole site, and would lay the numbers out in its own way)
  const clueBox = (li: number, where: 'ngcol' | 'ngrow', key: string, place: CSSProperties) => {
    const l = analysis.lines[li]
    const state = l.status === 'bad' ? ' ngbad' : l.status === 'ok' ? ' ngok' : ''
    const clue = clueOfLine(li)
    return (
      <div key={key} className={`ngclue ${where}${state}`} style={place} aria-hidden="true">
        {(clue.length ? clue : [0]).map((n, k) => (
          <b key={k}>{n}</b>
        ))}
      </div>
    )
  }
  const cellBox = (i: number, k: number, r: number) => {
    const m = marks.current[i]
    const cls = ['ngc', m === FILL ? 'fill' : m === CROSS ? 'cross' : '', i === cur ? 'cur' : '', flash === i ? 'flash' : '', won ? 'won' : ''].filter(Boolean).join(' ')
    return (
      <div key={i} data-i={i} className={cls} style={{ gridColumn: colTrack(k), gridRow: rowTrack(r) }} aria-hidden="true">
        {m === CROSS ? '×' : ''}
      </div>
    )
  }
  const style = {
    gridTemplateColumns: `${fit.side}px ${tracks(cols, gx)}`,
    gridTemplateRows: `${fit.head}px ${tracks(rows, gy)}`,
    '--cell': `${fit.cell}px`,
    '--gap': `${fit.gap}px`,
    '--edge': `${fit.edge}px`,
    '--nf': `${fit.font}px`,
  } as CSSProperties
  const todo = analysis.lines.filter((l) => l.status !== 'ok').length

  return (
    <div className="ngplay">
      <div className="dmbar">
        <button type="button" className="btn ghost sm" onClick={onExit}>
          {t('All puzzles', 'Semua teka-teki')}
        </button>
        <span className="pill brand ngpill" title={`${tc(tierName(tier, wide))} · ${index + 1}`}>
          {/* a phone has no room for the name of the size beside the clock: it shows the size alone */}
          <span className="nglong">{tc(tierName(tier, wide))}</span>
          <span className="ngshort">
            {cols}×{rows}
          </span>{' '}
          · {index + 1}
        </span>
        <Clock clock={clock} best={best} onToggle={togglePause} />
      </div>

      {won && (
        <div className="dmresult win" ref={resultRef}>
          <span className="dmconfetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ left: `${4 + i * 7}%`, animationDelay: `${(i % 5) * 0.18}s` }} />
            ))}
          </span>
          <h3>🎉 {t('Solved!', 'Selesai!')}</h3>
          <Solved result={result} save={save} />
          <div className="chips">
            {hasNext ? (
              <button type="button" className="btn" onClick={onNext}>
                {t('Next puzzle', 'Teka-teki berikutnya')}
              </button>
            ) : null}
            <button type="button" className={hasNext ? 'btn ghost' : 'btn'} onClick={doReset}>
              {t('Play it again', 'Main lagi')}
            </button>
            <button type="button" className="btn ghost" onClick={onExit}>
              {t('All puzzles', 'Semua teka-teki')}
            </button>
          </div>
        </div>
      )}

      <p className="nggoal small muted">
        {t('Fill cells so that every row and every column shows its numbers: each number is a run of filled cells, in that order, with at least one empty cell between two runs.', 'Isi petak sehingga setiap baris dan kolom menunjukkan angkanya: setiap angka adalah satu barisan petak terisi, berurutan, dengan paling sedikit satu petak kosong di antara dua barisan.')}
      </p>

      {asking && !won && (
        <RestartConfirm
          onNo={() => setAsking(false)}
          onYes={() => {
            setAsking(false)
            doReset()
          }}
        />
      )}
      <PauseArea clock={clock} onToggle={togglePause}>
        <div className="ngboardbox" ref={boxRef}>
          <div
            className="ngboard"
            ref={wrapRef}
            tabIndex={0}
            role="application"
            aria-label={t(
              `The puzzle, ${cols} columns by ${rows} rows. Arrow keys move, Space or Enter changes a cell: filled, crossed, empty. F fills, X crosses, C clears, Z undoes, H gives a hint.`,
              `Teka-teki, ${cols} kolom kali ${rows} baris. Tombol panah berpindah, Spasi atau Enter mengubah petak: terisi, disilang, kosong. F mengisi, X menyilang, C menghapus tanda, Z membatalkan, H memberi petunjuk.`,
            )}
            style={style}
            onKeyDown={onKey}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            <div className="ngcorner" style={{ gridColumn: 1, gridRow: 1 }} aria-hidden="true" />
            {topClues.map((li, c) => clueBox(li, 'ngcol', `c${c}`, { gridColumn: colTrack(c), gridRow: 1 }))}
            {Array.from({ length: rows }, (_, r) => (
              <Fragment key={r}>
                {clueBox(sideClues[r], 'ngrow', `r${r}`, { gridColumn: 1, gridRow: rowTrack(r) })}
                {acrossLine(r).map((i, k) => cellBox(i, k, r))}
              </Fragment>
            ))}
            {/* the thicker lines between the groups of cells, each in its own track: across the rows of cells, and along the columns of cells */}
            {Array.from({ length: gx ? cols / gx - 1 : 0 }, (_, k) => (
              <div key={`sx${k}`} className="ngsep" style={{ gridColumn: colTrack((k + 1) * gx) - 1, gridRow: '2 / -1' }} aria-hidden="true" />
            ))}
            {Array.from({ length: gy ? rows / gy - 1 : 0 }, (_, k) => (
              <div key={`sy${k}`} className="ngsep" style={{ gridRow: rowTrack((k + 1) * gy) - 1, gridColumn: '2 / -1' }} aria-hidden="true" />
            ))}
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announcement} {note?.text ?? ''}
        </p>
        <p className={`ngnote${note ? ` on${note.info ? ' info' : ''}` : ''}`} aria-hidden="true">
          {note?.text ?? ' '}
        </p>

        <div className="ngcontrols">
          <span className="small muted">{t(`Lines that do not show their numbers yet: ${todo}`, `Garis yang belum menunjukkan angkanya: ${todo}`)}</span>
          <div className="chips">
            <button type="button" className="btn soft sm" onClick={doUndo} disabled={history.current.length === 0}>
              {t('Undo', 'Undo')} <span className="small muted">Z</span>
            </button>
            <button type="button" className="btn soft sm" onClick={askReset}>
              {t('Restart', 'Ulang')} <span className="small muted">R</span>
            </button>
            <button type="button" className="btn soft sm" onClick={doCheck} disabled={won}>
              {t('Check', 'Periksa')}
            </button>
            <button type="button" className="btn soft sm" onClick={doHint} disabled={won}>
              {t('Hint', 'Petunjuk')} <span className="small muted">H</span>
            </button>
          </div>
        </div>
        <p className="small muted nghelp">
          {t(
            'Press a cell to fill it, press again to cross it (a cell you know is empty), again to clear it. You can drag across cells. The numbers beside a row and above a column are the runs of filled cells in it; they fade when the line shows them, and get a ring when the marks of the line can not be completed. A thicker line splits a large board into equal groups of 3, 4 or 5 cells, to count by.',
            'Tekan sebuah petak untuk mengisinya, tekan lagi untuk menyilangnya (petak yang kamu tahu kosong), lagi untuk menghapus tanda. Kamu bisa menggeser melintasi petak. Angka di samping baris dan di atas kolom adalah barisan petak terisi di dalamnya; angka memudar saat garisnya sudah menunjukkannya, dan diberi lingkaran bila tanda pada garis itu tidak mungkin dilengkapi. Garis yang lebih tebal membagi papan besar menjadi kelompok 3, 4, atau 5 petak yang sama besar, untuk membantu menghitung.',
          )}
        </p>
      </PauseArea>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ the game */

export default function NonogramGame() {
  const { tc, lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const { records, record, save } = usePuzzleProgress('nonogram', 'nunada.nonogram.v1', PUZZLE_IDS)
  const [stage, setStage] = useState<{ k: 'menu' } | { k: 'play'; tier: number; index: number }>(() => {
    const at = locatePuzzle(TIER_LIST, savedPuzzleId('nonogram'))
    return at ? { k: 'play', ...at } : { k: 'menu' }
  })
  const topRef = useRef<HTMLElement>(null)
  const wide = useWideScreen()

  useEffect(() => {
    if (stage.k === 'play') topRef.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [stage])

  const solvedCount = PUZZLE_IDS.filter((id) => id in records).length

  if (stage.k === 'play') {
    const tier = TIER_LIST[stage.tier]
    const data = tier.levels[stage.index]
    const hasNext = stage.index + 1 < tier.levels.length
    return (
      <section className={`dmgame nggame${wide && tier.w !== tier.h ? ' wide' : ''}`} ref={topRef} aria-label="Nonograms">
        <Board
          key={data.id}
          data={data}
          tier={tier}
          index={stage.index}
          hasNext={hasNext}
          onExit={() => {
            clearSave('nonogram')
            setStage({ k: 'menu' })
          }}
          onNext={() => setStage({ k: 'play', tier: stage.tier, index: stage.index + 1 })}
          onSolved={(time) => record(data.id, time)}
          best={records[data.id] ?? null}
          save={save}
        />
      </section>
    )
  }

  return (
    <section className="dmgame nggame" ref={topRef} aria-label="Nonograms">
      <p className="muted">
        {t(`${TIER_LIST.length} sizes, ${ALL_PUZZLES.length} puzzles.`, `${TIER_LIST.length} ukuran, ${ALL_PUZZLES.length} teka-teki.`)} {solvedCount > 0 ? t(`${solvedCount} solved.`, `${solvedCount} selesai.`) : ''}
      </p>
      {TIER_LIST.map((tier, ti) => {
        const done = tier.levels.filter((l) => l.id in records).length
        return (
          <div key={tier.id} className="ngtier">
            <h2 className="dmh">
              {tc(tierName(tier, wide))} <span className="small muted">{done}/{tier.levels.length}</span>
            </h2>
            <p className="small muted">{tc(tier.subtitle)}</p>
            <div className="nglevels" role="group" aria-label={tc(tierName(tier, wide))}>
              {tier.levels.map((l, li) => {
                const p = l.id in records
                return (
                  <button key={l.id} type="button" className={`nglevel${p ? ' done' : ''}`} onClick={() => setStage({ k: 'play', tier: ti, index: li })} aria-label={`${li + 1}${levelSpoken(records, l.id, lang)}`}>
                    <b>{li + 1}</b>
                    <LevelTime records={records} id={l.id} />
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
      <SaveNote save={save} />
    </section>
  )
}
