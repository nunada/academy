import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../app/store'
import { useI18n } from '../i18n'
import type { Loc } from '../content/types'
import { GAMES } from '../content/games'
import * as nurikabe from '../content/nurikabe'
import * as hashi from '../content/hashi'
import * as tictaclogic from '../content/tictaclogic'
import * as sudoku from '../content/sudoku'
import * as sumsudoku from '../content/sumsudoku'
import * as sumplete from '../content/sumplete'
import * as nonogram from '../content/nonogram'
import { getBackend } from '../lib/backends'
import type { PuzzleRank } from '../lib/db'
import { gamePath } from '../lib/gameSeo'
import { tierName } from '../lib/gridview'
import { PUZZLE_GAMES, formatTime, type PuzzleGame } from '../lib/puzzletimes'
import { usePuzzleProgress } from '../lib/usePuzzleProgress'
import { useWideScreen } from '../lib/useWideScreen'

/** The board of fastest times on the leaderboard page: pick a game and a size, and see the fastest accounts of each of its puzzles, and your own place. */

interface Size {
  id: string
  /** the name of the size, as it is shown on this screen */
  name: (wide: boolean) => Loc
  puzzles: string[]
}
interface Book {
  name: string
  /** where the game keeps this browser's progress (the same key the game uses) */
  key: string
  ids: string[]
  sizes: Size[]
}

const grids = (tiers: { id: string; w: number; h: number; name: Loc; levels: { id: string }[] }[]): Size[] => tiers.map((t) => ({ id: t.id, name: (wide) => tierName(t, wide), puzzles: t.levels.map((l) => l.id) }))
const plain = (tiers: { id: string; name: Loc; levels: { id: string }[] }[]): Size[] => tiers.map((t) => ({ id: t.id, name: () => t.name, puzzles: t.levels.map((l) => l.id) }))

const BOOKS: Record<PuzzleGame, Book> = {
  nurikabe: { name: 'Nurikabe', key: 'nunada.nurikabe.v1', ids: nurikabe.PUZZLE_IDS, sizes: grids(nurikabe.TIER_LIST) },
  hashi: { name: 'Hashi', key: 'nunada.hashi.v1', ids: hashi.PUZZLE_IDS, sizes: grids(hashi.TIER_LIST) },
  'tic-tac-logic': { name: 'Tic-Tac-Logic', key: 'nunada.tictaclogic.v1', ids: tictaclogic.PUZZLE_IDS, sizes: grids(tictaclogic.TIER_LIST) },
  sudoku: { name: 'Sudoku', key: 'nunada.sudoku.v1', ids: sudoku.PUZZLE_IDS, sizes: plain(sudoku.TIER_LIST) },
  'sum-sudoku': { name: 'Sum Sudoku', key: 'nunada.sumsudoku.v1', ids: sumsudoku.PUZZLE_IDS, sizes: plain(sumsudoku.TIER_LIST) },
  sumplete: { name: 'Sumplete', key: 'nunada.sumplete.v1', ids: sumplete.PUZZLE_IDS, sizes: grids(sumplete.TIER_LIST) },
  nonogram: { name: 'Nonograms', key: 'nunada.nonogram.v1', ids: nonogram.PUZZLE_IDS, sizes: grids(nonogram.TIER_LIST) },
}

const MEDALS = ['🥇', '🥈', '🥉']
/** how many are shown for each puzzle (the viewer's own line comes on top of these) */
const TOP = 3

function Times({ game, size }: { game: PuzzleGame; size: Size }) {
  const { lang } = useI18n()
  const { user } = useStore()
  const t = (en: string, id: string) => (lang === 'id' ? id : en)
  const book = BOOKS[game]
  // what this browser has not sent to the account yet goes first, so that the viewer's own times are on the board
  const { save } = usePuzzleProgress(game, book.key, book.ids)
  const sent = save === 'saved' || save === 'unsaved'
  const [rows, setRows] = useState<PuzzleRank[] | null | undefined>(undefined)

  useEffect(() => {
    if (!sent) return
    let alive = true
    setRows(undefined)
    void getBackend()
      .puzzleLeaderboard(game, size.puzzles, TOP)
      .then((r) => alive && setRows(r))
    return () => {
      alive = false
    }
  }, [game, size, sent])

  if (rows === undefined) return <p className="muted">{t('Loading…', 'Memuat…')}</p>
  if (rows === null) return <div className="card center muted">{t('The fastest times cannot be shown right now. Try again later.', 'Waktu tercepat belum bisa ditampilkan. Coba lagi nanti.')}</div>

  const game_ = GAMES.find((g) => g.id === game)
  return (
    <div className="pzranks">
      <p className="small muted">
        {t(`The ${TOP} fastest times on each puzzle, and your own place.`, `${TOP} waktu tercepat di tiap teka-teki, dan peringkatmu sendiri.`)}{' '}
        {game_ ? <Link to={gamePath(lang, game_)}>{t(`Play ${book.name}`, `Mainkan ${book.name}`)}</Link> : null}
      </p>
      {size.puzzles.map((id, i) => {
        const list = rows.filter((r) => r.puzzle === id)
        return (
          <section key={id} className="pzrank" aria-label={t(`Puzzle ${i + 1}`, `Teka-teki ${i + 1}`)}>
            <h2>{t(`Puzzle ${i + 1}`, `Teka-teki ${i + 1}`)}</h2>
            {list.length === 0 ? (
              <p className="small muted">{t('No time yet.', 'Belum ada waktu.')}</p>
            ) : (
              <div className="lb">
                {list.map((r) => {
                  const me = r.user_id === user?.id
                  return (
                    <div key={r.user_id} className={`lbrow${me ? ' me' : ''}${r.place <= 3 ? ` top${r.place}` : ''}`}>
                      <span className="pos">{r.place <= 3 ? MEDALS[r.place - 1] : r.place}</span>
                      <span className="who">
                        <b>
                          {r.has_profile ? <Link to={`/u/${r.user_id}`}>{r.display_name}</Link> : r.display_name}
                          {me && (
                            <span className="pill brand" style={{ marginLeft: 8 }}>
                              {t('you', 'kamu')}
                            </span>
                          )}
                        </b>
                        <span className="small muted">@{r.username}</span>
                      </span>
                      <span className="val">⏱ {formatTime(r.time, lang)}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

export default function PuzzleTimes() {
  const { tc, lang } = useI18n()
  const wide = useWideScreen()
  const [game, setGame] = useState<PuzzleGame>('nurikabe')
  const [sizeAt, setSizeAt] = useState(0)
  const sizes = BOOKS[game].sizes
  const size = sizes[Math.min(sizeAt, sizes.length - 1)]
  return (
    <>
      <div className="chips" role="group" aria-label={lang === 'id' ? 'Permainan' : 'Game'}>
        {PUZZLE_GAMES.map((g) => (
          <button
            key={g}
            type="button"
            className={`chip${g === game ? ' on' : ''}`}
            aria-pressed={g === game}
            onClick={() => {
              setGame(g)
              setSizeAt(0)
            }}
          >
            {BOOKS[g].name}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label={lang === 'id' ? 'Ukuran' : 'Size'}>
        {sizes.map((s, i) => (
          <button key={s.id} type="button" className={`chip${s === size ? ' on' : ''}`} aria-pressed={s === size} onClick={() => setSizeAt(i)}>
            {tc(s.name(wide))}
          </button>
        ))}
      </div>
      {/* a part of its own for each game: the progress it keeps belongs to that game alone */}
      <Times key={game} game={game} size={size} />
    </>
  )
}
