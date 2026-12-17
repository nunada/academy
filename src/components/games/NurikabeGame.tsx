import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../../i18n'
import { sfx } from '../../lib/sound'
import { gridView, tierName } from '../../lib/gridview'
import { useWideScreen } from '../../lib/useWideScreen'
import { ALL_PUZZLES, PUZZLE_IDS, TIER_LIST, type NkLevel, type NkTier } from '../../content/nurikabe'
import { Clock, LevelTime, SaveNote, PauseArea, Solved, RestartConfirm, levelSpoken, resultOf, type Result } from './PuzzleExtras'
import { usePuzzleProgress, type SaveState } from '../../lib/usePuzzleProgress'
import { usePlayClock } from '../../lib/useStopwatch'
import { clearSave, locatePuzzle, readPuzzleSave, savedPuzzleId, usePuzzleSave } from '../../lib/gamesave'
import { BLANK, DOT, SEA, analyze, deduce, emptyMarks, nextMark, parsePuzzle, type ConflictKind, type Mark } from '../../lib/nurikabe'

type T = (en: string, id: string) => string

/* ------------------------------------------------------------------------------------------------ words */

const CONFLICT_TEXT: Record<ConflictKind, [string, string]> = {
  pool: ['A block of sea 2×2 is not allowed.', 'Blok laut 2×2 tidak boleh ada.'],
  'too-big': ['An island has more cells than its number.', 'Sebuah pulau punya lebih banyak petak daripada angkanya.'],
  'two-clues': ['Two numbers are joined in one island.', 'Dua angka tergabung dalam satu pulau.'],
  'too-small': ['An island cannot reach its number any more: there is not enough room.', 'Sebuah pulau tidak bisa mencapai angkanya lagi: tempatnya tidak cukup.'],
  'no-clue': ['A dot belongs to no number any more.', 'Sebuah titik tidak termasuk ke angka mana pun lagi.'],
  split: ['The sea is cut into pieces that cannot be joined.', 'Laut terpotong menjadi bagian-bagian yang tidak bisa disambung.'],
}
/** shown while playing, without pressing Check: the mistakes that no later move can undo by itself */
const LIVE: ConflictKind[] = ['pool', 'too-big', 'two-clues']
const ORDER: ConflictKind[] = ['pool', 'two-clues', 'too-big', 'too-small', 'no-clue', 'split']

const MOVE_KEYS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }

/* ------------------------------------------------------------------------------------------------ one puzzle */

function Board({ data, tier, index, hasNext, onExit, onNext, onSolved, best, save }: { data: NkLevel; tier: NkTier; index: number; hasNext: boolean; onExit: () => void; onNext: () => void; onSolved: (time: number | null) => void; best: number | null; save: SaveState }) {
  const { lang, tc } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const puzzle = useMemo(() => parsePuzzle(data.id, data.rows, data.sea), [data])
  const { w, h, clue } = puzzle
  const saved = useMemo(() => readPuzzleSave('nurikabe', data.id, { marks: emptyMarks(puzzle).length }), [data.id])  // eslint-disable-line react-hooks/exhaustive-deps
  const marks = useRef<Mark[]>(saved ? (saved.parts.marks as Mark[]) : emptyMarks(puzzle))
  const history = useRef<Mark[][]>([])
  const [, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)
  const [cur, setCur] = useState(0)
  const [checked, setChecked] = useState(false)
  const [flash, setFlash] = useState<number | null>(null)
  const [note, setNote] = useState<{ n: number; text: string; info: boolean } | null>(null)
  const [cell, setCell] = useState(48)
  const wide = useWideScreen()
  // what is drawn: the puzzle as it is stored, or on its side. The marks, the hints and the rules stay in the puzzle's own cells
  const view = useMemo(() => gridView(w, h, wide), [w, h, wide])
  const { cols, rows } = view
  const gap = Math.max(cols, rows) > 8 ? 3 : 4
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
  usePuzzleSave('nurikabe', data.id, { clock, won, hinted, parts: () => ({ marks: marks.current }) })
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
      const byW = (width - 16 - gap * (cols - 1)) / cols
      const byH = (Math.max(320, window.innerHeight - 300) - 16 - gap * (rows - 1)) / rows
      setCell(Math.max(28, Math.min(64, Math.floor(Math.min(byW, byH)))))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [cols, rows, gap])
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
    setChecked(false)
    setFlash(null)
    setNote(null)
    bump()
  }
  const remember = () => {
    history.current.push(marks.current.slice())
  }
  const press = (i: number) => {
    if (won || clue[i] > 0) return
    remember()
    const to = nextMark(marks.current[i])
    paint.current = { from: marks.current[i], to }
    edit([[i, to]])
  }
  const cellAt = (e: { clientX: number; clientY: number }): number | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]')
    return el ? Number(el.getAttribute('data-i')) : null
  }
  const down = (e: ReactPointerEvent) => {
    const i = cellAt(e)
    if (i === null) return
    e.preventDefault()
    ;(e.target as Element).releasePointerCapture?.(e.pointerId)
    setCur(i)
    press(i)
  }
  const move = (e: ReactPointerEvent) => {
    const p = paint.current
    if (!p || won) return
    const i = cellAt(e)
    if (i === null || clue[i] > 0 || marks.current[i] !== p.from) return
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
    setChecked(false)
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
    marks.current = emptyMarks(puzzle)
    reported.current = false
    setChecked(false)
    setFlash(null)
    setNote(null)
    bump()
    wrapRef.current?.focus({ preventScroll: true })
  }
  const doCheck = () => {
    if (won) return
    setChecked(true)
    const a = analyze(puzzle, marks.current)
    const first = ORDER.find((k) => a.conflicts.some((c) => c.kind === k))
    if (first) say(t(...CONFLICT_TEXT[first]))
    else say(t('Nothing is wrong so far. Keep going.', 'Sejauh ini tidak ada yang salah. Teruskan.'), 'good')
  }
  const doHint = () => {
    if (won) return
    hinted.current = true
    const m = marks.current
    // a mark that is not right
    for (let i = 0; i < m.length; i++)
      if (clue[i] === 0 && m[i] !== BLANK && (m[i] === SEA) !== puzzle.solution[i]) {
        setFlash(i)
        setCur(i)
        say(t('This mark is not right.', 'Tanda ini belum benar.'), true)
        return
      }
    // a cell that the rules decide
    const d = deduce(puzzle, m)
    if (d.ok && d.cells.length > 0) {
      setFlash(d.cells[0].i)
      setCur(d.cells[0].i)
      say(t('The rules decide this cell. Look at what is around it.', 'Aturan menentukan petak ini. Lihat apa yang ada di sekitarnya.'), true)
      return
    }
    const open = m.findIndex((v, i) => v === BLANK && clue[i] === 0)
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
    } else if ((e.key === 'b' || e.key === 'B' || e.key === 'x' || e.key === 'X') && !won && clue[cur] === 0) {
      e.preventDefault()
      remember()
      edit([[cur, SEA]])
    } else if ((e.key === '.' || e.key === 'l' || e.key === 'L') && !won && clue[cur] === 0) {
      e.preventDefault()
      remember()
      edit([[cur, DOT]])
    } else if ((e.key === 'Delete' || e.key === 'c' || e.key === 'C') && !won && clue[cur] === 0) {
      e.preventDefault()
      remember()
      edit([[cur, BLANK]])
    } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
      e.preventDefault()
      doUndo()
    } else if (e.key === 'r' || e.key === 'R') askReset()
    else if (e.key === 'h' || e.key === 'H') doHint()
  }

  // what is marked wrong: always the mistakes that no later move can undo by itself, and everything after Check
  const bad = new Set<number>()
  for (const c of analysis.conflicts) if (checked || LIVE.includes(c.kind)) for (const i of c.cells) bad.add(i)

  const markName = (i: number): string => (clue[i] > 0 ? t(`number ${clue[i]}`, `angka ${clue[i]}`) : marks.current[i] === SEA ? t('sea', 'laut') : marks.current[i] === DOT ? t('land, dotted', 'darat, bertitik') : t('empty', 'kosong'))
  const announcement = `${t('Row', 'Baris')} ${Math.floor(view.screenOf(cur) / cols) + 1}, ${t('column', 'kolom')} ${(view.screenOf(cur) % cols) + 1}: ${markName(cur)}.`
  const style = { '--cols': cols, '--cell': `${cell}px`, '--gap': `${gap}px` } as CSSProperties
  const seaCount = marks.current.filter((m, i) => m === SEA && clue[i] === 0).length

  return (
    <div className="nkplay">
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

      <p className="nkgoal small muted">
        {t('Shade the sea so that every island has one number and that many cells, the sea is one piece, and no 2×2 block is all sea.', 'Warnai laut sehingga tiap pulau punya satu angka dan sebanyak itu petaknya, laut satu bagian, dan tidak ada blok 2×2 yang semuanya laut.')}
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
        <div className="nkboardbox" ref={boxRef}>
          <div
            className="nkboard"
            ref={wrapRef}
            tabIndex={0}
            role="application"
            aria-label={t(
              `The puzzle, ${cols} columns by ${rows} rows. Arrow keys move, Space or Enter changes a cell: sea, dot, empty. Z undoes, H gives a hint.`,
              `Teka-teki, ${cols} kolom kali ${rows} baris. Tombol panah berpindah, Spasi atau Enter mengubah petak: laut, titik, kosong. Z membatalkan, H memberi petunjuk.`,
            )}
            style={style}
            onKeyDown={onKey}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            {Array.from({ length: cols * rows }, (_, s) => {
              const i = view.cellAt(s)
              const m = marks.current[i]
              const cls = ['nkc', clue[i] > 0 ? 'clue' : m === SEA ? 'sea' : m === DOT ? 'dot' : '', bad.has(i) ? 'bad' : '', i === cur ? 'cur' : '', flash === i ? 'flash' : '', won ? 'won' : ''].filter(Boolean).join(' ')
              return (
                <div key={i} data-i={i} className={cls} aria-hidden="true">
                  {clue[i] > 0 ? clue[i] : ''}
                </div>
              )
            })}
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announcement} {note?.text ?? ''}
        </p>
        <p className={`nknote${note ? ` on${note.info ? ' info' : ''}` : ''}`} aria-hidden="true">
          {note?.text ?? ' '}
        </p>

        <div className="nkcontrols">
          <span className="small muted">{t(`Sea: ${seaCount}`, `Laut: ${seaCount}`)}</span>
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
        <p className="small muted nkhelp">{t('Press a cell to shade it as sea, press again for a dot (this one is land), again to clear it. You can drag across cells.', 'Tekan sebuah petak untuk mewarnainya sebagai laut, tekan lagi untuk titik (ini daratan), lagi untuk menghapus. Kamu bisa menggeser melintasi petak.')}</p>
      </PauseArea>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ the game */

export default function NurikabeGame() {
  const { tc, lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const { records, record, save } = usePuzzleProgress('nurikabe', 'nunada.nurikabe.v1', PUZZLE_IDS)
  const [stage, setStage] = useState<{ k: 'menu' } | { k: 'play'; tier: number; index: number }>(() => {
    const at = locatePuzzle(TIER_LIST, savedPuzzleId('nurikabe'))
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
      <section className={`dmgame nkgame${wide && tier.w !== tier.h ? ' wide' : ''}`} ref={topRef} aria-label="Nurikabe">
        <Board
          key={data.id}
          data={data}
          tier={tier}
          index={stage.index}
          hasNext={hasNext}
          onExit={() => {
            clearSave('nurikabe')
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
    <section className="dmgame nkgame" ref={topRef} aria-label="Nurikabe">
      <p className="muted">
        {t(`${TIER_LIST.length} sizes, ${ALL_PUZZLES.length} puzzles.`, `${TIER_LIST.length} ukuran, ${ALL_PUZZLES.length} teka-teki.`)} {solvedCount > 0 ? t(`${solvedCount} solved.`, `${solvedCount} selesai.`) : ''}
      </p>
      {TIER_LIST.map((tier, ti) => {
        const done = tier.levels.filter((l) => l.id in records).length
        return (
          <div key={tier.id} className="nktier">
            <h2 className="dmh">
              {tc(tierName(tier, wide))} <span className="small muted">{done}/{tier.levels.length}</span>
            </h2>
            <p className="small muted">{tc(tier.subtitle)}</p>
            <div className="nklevels" role="group" aria-label={tc(tierName(tier, wide))}>
              {tier.levels.map((l, li) => {
                const p = l.id in records
                return (
                  <button key={l.id} type="button" className={`nklevel${p ? ' done' : ''}`} onClick={() => setStage({ k: 'play', tier: ti, index: li })} aria-label={`${li + 1}${levelSpoken(records, l.id, lang)}`}>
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
