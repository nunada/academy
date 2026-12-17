import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../../i18n'
import { sfx } from '../../lib/sound'
import { fitSumBoard, gridView, tierName } from '../../lib/gridview'
import { useWideScreen } from '../../lib/useWideScreen'
import { ALL_PUZZLES, PUZZLE_IDS, TIER_LIST, type SpLevel, type SpTier } from '../../content/sumplete'
import { Clock, LevelTime, SaveNote, PauseArea, Solved, RestartConfirm, levelSpoken, resultOf, type Result } from './PuzzleExtras'
import { usePuzzleProgress, type SaveState } from '../../lib/usePuzzleProgress'
import { usePlayClock } from '../../lib/useStopwatch'
import { clearSave, locatePuzzle, readPuzzleSave, savedPuzzleId, usePuzzleSave } from '../../lib/gamesave'
import { BLANK, DEL, KEEP, analyze, colLine, deduce, nextMark, parsePuzzle, rowLine, type Mark } from '../../lib/sumplete'

type T = (en: string, id: string) => string

const MOVE_KEYS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }

/* ------------------------------------------------------------------------------------------------ one puzzle */

function Board({ data, tier, index, hasNext, onExit, onNext, onSolved, best, save }: { data: SpLevel; tier: SpTier; index: number; hasNext: boolean; onExit: () => void; onNext: () => void; onSolved: (time: number | null) => void; best: number | null; save: SaveState }) {
  const { lang, tc } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const puzzle = useMemo(() => parsePuzzle(data.id, data.rows, data.sol), [data])
  const { w, h, nums } = puzzle
  const saved = useMemo(() => readPuzzleSave('sumplete', data.id, { marks: w * h }), [data.id])  // eslint-disable-line react-hooks/exhaustive-deps
  const marks = useRef<Mark[]>(saved ? (saved.parts.marks as Mark[]) : new Array<Mark>(w * h).fill(BLANK))
  const history = useRef<Mark[][]>([])
  const [, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)
  const [cur, setCur] = useState(0)
  const [flash, setFlash] = useState<number | null>(null)
  const [note, setNote] = useState<{ n: number; text: string; info: boolean } | null>(null)
  // the sizes of the cells and of the spaces, fitted to the page (see fitSumBoard)
  const [cell, setCell] = useState(48)
  const [gap, setGap] = useState(3)
  const [edge, setEdge] = useState(8)
  const [side, setSide] = useState(36)
  const [head, setHead] = useState(40)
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
  usePuzzleSave('sumplete', data.id, { clock, won, hinted, parts: () => ({ marks: marks.current }) })
  /** start (the board is shown), pause (it is covered) or resume; afterwards the keys go to the board again */
  const togglePause = () => {
    clock.toggle()
    window.setTimeout(() => wrapRef.current?.focus({ preventScroll: true }), 0)
  }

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
    const fit = () => {
      const width = el.getBoundingClientRect().width
      if (width === 0) return
      const f = fitSumBoard(width, window.innerHeight, cols, rows)
      setCell(f.cell)
      setGap(f.gap)
      setEdge(f.edge)
      setSide(f.side)
      setHead(f.head)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [cols, rows])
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
    // a touch gives the element the pointer implicitly: let go of it, so that dragging reaches the other digits (a pointer that is not active, as in some test tools, is not an error)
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
    if (a.lines.some((l) => l.status === 'over')) say(t('The circled digits in a row or a column already add up to more than its number.', 'Angka yang dilingkari di sebuah baris atau kolom sudah berjumlah lebih dari angkanya.'))
    else if (a.lines.some((l) => l.status === 'short')) say(t('Too much is crossed out in a row or a column: what is left adds up to less than its number.', 'Terlalu banyak yang dicoret di sebuah baris atau kolom: sisanya berjumlah kurang dari angkanya.'))
    else {
      const open = a.lines.filter((l) => l.sum !== l.target).length
      say(t(`Nothing is wrong so far. ${open} ${open === 1 ? 'line does' : 'lines do'} not add up yet.`, `Sejauh ini tidak ada yang salah. ${open} garis belum berjumlah sesuai.`), 'good')
    }
  }
  const doHint = () => {
    if (won) return
    hinted.current = true
    const m = marks.current
    // a mark that is not right
    for (let i = 0; i < m.length; i++)
      if (m[i] !== BLANK && m[i] === (puzzle.solution[i] === KEEP ? DEL : KEEP)) {
        setFlash(i)
        setCur(i)
        say(t('This mark is not right.', 'Tanda ini belum benar.'), true)
        return
      }
    // a digit that one row or one column decides
    const d = deduce(puzzle, m)
    if (d.ok && d.cells.length > 0) {
      const f = d.cells[0]
      setFlash(f.cell)
      setCur(f.cell)
      // a row of the puzzle is a column of the screen when the puzzle lies on its side
      const onScreenRow = (f.line < h) !== view.turned
      say(onScreenRow ? t('The number of this row decides this digit.', 'Angka baris ini menentukan angka ini.') : t('The number of this column decides this digit.', 'Angka kolom ini menentukan angka ini.'), true)
      return
    }
    const open = m.findIndex((v) => v === BLANK)
    if (open >= 0) {
      setFlash(open)
      setCur(open)
      say(t('Try this digit.', 'Coba angka ini.'), true)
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
    } else if (e.key === 'd' || e.key === 'D' || e.key === 'x' || e.key === 'X') {
      e.preventDefault()
      put(cur, DEL)
    } else if (e.key === 'k' || e.key === 'K' || e.key === 'o' || e.key === 'O') {
      e.preventDefault()
      put(cur, KEEP)
    } else if (e.key === 'Delete' || e.key === 'c' || e.key === 'C') {
      e.preventDefault()
      put(cur, BLANK)
    } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
      e.preventDefault()
      doUndo()
    } else if (e.key === 'r' || e.key === 'R') askReset()
    else if (e.key === 'h' || e.key === 'H') doHint()
  }

  const markName = (i: number): string => (marks.current[i] === DEL ? t('crossed out', 'dicoret') : marks.current[i] === KEEP ? t('circled', 'dilingkari') : t('not marked', 'belum ditandai'))
  // the rows and the columns as they are drawn, and the line of the puzzle each one is
  const acrossLine = (r: number): number[] => Array.from({ length: cols }, (_, c) => view.cellAt(r * cols + c))
  const downLine = (c: number): number[] => Array.from({ length: rows }, (_, r) => view.cellAt(r * cols + c))
  const lineOf = (cells: number[]): number => (Math.floor(cells[0] / w) === Math.floor(cells[1] / w) ? rowLine(puzzle, cells[0]) : colLine(puzzle, cells[0]))
  const curRow = Math.floor(view.screenOf(cur) / cols)
  const curCol = view.screenOf(cur) % cols
  const spoken = (cells: number[]): string => {
    const l = analysis.lines[lineOf(cells)]
    return `${t('number', 'angka')} ${l.target}, ${t('now', 'sekarang')} ${l.sum}`
  }
  const announcement = `${t('Row', 'Baris')} ${curRow + 1}, ${t('column', 'kolom')} ${curCol + 1}: ${nums[cur]}, ${markName(cur)}. ${t('This row', 'Baris ini')}: ${spoken(acrossLine(curRow))}. ${t('This column', 'Kolom ini')}: ${spoken(downLine(curCol))}.`
  /** the number of a line, and under it what its digits add up to now; a ring when it is a mistake (only the digits not crossed out count, and the circled ones must not be too many) */
  // (the class names start with sp: `row` is a class of the whole site, and would lay the two numbers side by side)
  const countBox = (cells: number[], where: 'spcol' | 'sprow', key: string) => {
    const l = analysis.lines[lineOf(cells)]
    const state = l.status === 'over' || l.status === 'short' ? ' spbad' : l.status === 'ok' ? ' spok' : ''
    return (
      <div key={key} className={`spcount ${where}${state}`} aria-hidden="true">
        <b>{l.target}</b>
        <i>{l.sum}</i>
      </div>
    )
  }
  const cellBox = (i: number) => {
    const m = marks.current[i]
    const cls = ['spc', m === DEL ? 'del' : m === KEEP ? 'keep' : '', i === cur ? 'cur' : '', flash === i ? 'flash' : '', won ? 'won' : ''].filter(Boolean).join(' ')
    return (
      <div key={i} data-i={i} className={cls} aria-hidden="true">
        {nums[i]}
      </div>
    )
  }
  const style = { '--cols': cols, '--cell': `${cell}px`, '--gap': `${gap}px`, '--edge': `${edge}px`, '--side': `${side}px`, '--head': `${head}px` } as CSSProperties
  const todo = analysis.lines.filter((l) => l.sum !== l.target).length

  return (
    <div className="spplay">
      <div className="dmbar">
        <button type="button" className="btn ghost sm" onClick={onExit}>
          {t('All puzzles', 'Semua teka-teki')}
        </button>
        <span className="pill brand">
          {tc(tierName(tier, wide))} · {index + 1}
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

      <p className="spgoal small muted">
        {t('Cross out digits so that the digits left in every row and every column add up to the number beside it.', 'Coret angka sehingga angka yang tersisa di setiap baris dan kolom berjumlah sama dengan angka di sampingnya.')}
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
        <div className="spboardbox" ref={boxRef}>
          <div
            className="spboard"
            ref={wrapRef}
            tabIndex={0}
            role="application"
            aria-label={t(
              `The puzzle, ${cols} columns by ${rows} rows. Arrow keys move, Space or Enter changes a digit: crossed out, circled, not marked. D crosses out, K circles, C clears, Z undoes, H gives a hint.`,
              `Teka-teki, ${cols} kolom kali ${rows} baris. Tombol panah berpindah, Spasi atau Enter mengubah angka: dicoret, dilingkari, belum ditandai. D mencoret, K melingkari, C menghapus tanda, Z membatalkan, H memberi petunjuk.`,
            )}
            style={style}
            onKeyDown={onKey}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            {/* the corner says which number is which */}
            <div className="spcount spkey" aria-hidden="true">
              <b>Σ</b>
              <i>{t('now', 'kini')}</i>
            </div>
            {Array.from({ length: cols }, (_, c) => countBox(downLine(c), 'spcol', `c${c}`))}
            {Array.from({ length: rows }, (_, r) => (
              <Fragment key={r}>
                {countBox(acrossLine(r), 'sprow', `r${r}`)}
                {acrossLine(r).map(cellBox)}
              </Fragment>
            ))}
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announcement} {note?.text ?? ''}
        </p>
        <p className={`spnote${note ? ` on${note.info ? ' info' : ''}` : ''}`} aria-hidden="true">
          {note?.text ?? ' '}
        </p>

        <div className="spcontrols">
          <span className="small muted">{t(`Lines that do not add up yet: ${todo}`, `Garis yang belum berjumlah sesuai: ${todo}`)}</span>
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
        <p className="small muted sphelp">
          {t(
            'Press a digit to cross it out, press again to circle it (a digit you are sure of), again to clear the mark. You can drag across digits. The big number beside a row or above a column is what its digits must add up to; the small one under it is what they add up to now, counting every digit that is not crossed out.',
            'Tekan sebuah angka untuk mencoretnya, tekan lagi untuk melingkarinya (angka yang kamu yakini), lagi untuk menghapus tanda. Kamu bisa menggeser melintasi angka. Angka besar di samping baris atau di atas kolom adalah jumlah yang harus dicapai; angka kecil di bawahnya adalah jumlahnya sekarang, dengan semua angka yang tidak dicoret.',
          )}
        </p>
      </PauseArea>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ the game */

export default function SumpleteGame() {
  const { tc, lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const { records, record, save } = usePuzzleProgress('sumplete', 'nunada.sumplete.v1', PUZZLE_IDS)
  const [stage, setStage] = useState<{ k: 'menu' } | { k: 'play'; tier: number; index: number }>(() => {
    const at = locatePuzzle(TIER_LIST, savedPuzzleId('sumplete'))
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
      <section className={`dmgame spgame${wide && tier.w !== tier.h ? ' wide' : ''}`} ref={topRef} aria-label="Sumplete">
        <Board
          key={data.id}
          data={data}
          tier={tier}
          index={stage.index}
          hasNext={hasNext}
          onExit={() => {
            clearSave('sumplete')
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
    <section className="dmgame spgame" ref={topRef} aria-label="Sumplete">
      <p className="muted">
        {t(`${TIER_LIST.length} sizes, ${ALL_PUZZLES.length} puzzles.`, `${TIER_LIST.length} ukuran, ${ALL_PUZZLES.length} teka-teki.`)} {solvedCount > 0 ? t(`${solvedCount} solved.`, `${solvedCount} selesai.`) : ''}
      </p>
      {TIER_LIST.map((tier, ti) => {
        const done = tier.levels.filter((l) => l.id in records).length
        return (
          <div key={tier.id} className="sptier">
            <h2 className="dmh">
              {tc(tierName(tier, wide))} <span className="small muted">{done}/{tier.levels.length}</span>
            </h2>
            <p className="small muted">{tc(tier.subtitle)}</p>
            <div className="splevels" role="group" aria-label={tc(tierName(tier, wide))}>
              {tier.levels.map((l, li) => {
                const p = l.id in records
                return (
                  <button key={l.id} type="button" className={`splevel${p ? ' done' : ''}`} onClick={() => setStage({ k: 'play', tier: ti, index: li })} aria-label={`${li + 1}${levelSpoken(records, l.id, lang)}`}>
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
