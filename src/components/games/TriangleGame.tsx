import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { useWideScreen } from '../../lib/useWideScreen'
import { showBelowHeader } from '../../lib/intoview'
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  SIZES,
  DOTS,
  STRENGTHS,
  act,
  choose,
  geoOf,
  isSize,
  isStrength,
  lastLineBy,
  legalMoves,
  makeRng,
  newBoard,
  newGame,
  remaining,
  whyNot,
  type Game,
  type GameEvent,
  type Refusal,
  type SizeId,
  type Strength,
} from '../../lib/trianglegame'
import { NAME_MAX, cleanName, parseRoomCode, snapshotOf, type HostSession, type Session, type Snapshot } from '../../lib/trianglegamenet'
import { hostRoom, joinRoom, onlineAvailable, randomId } from '../../lib/trianglegamerealtime'
import InviteCard from './InviteCard'
import { sfx, type Sfx } from '../../lib/sound'
import { clearSave, isInt, isRecord, readSave, useSnapshotSave } from '../../lib/gamesave'

type T = (en: string, id: string) => string

/* ------------------------------------------------------------------------------------------------ settings */

interface Settings {
  name: string
  size: SizeId
  strength: Strength
  /** players on one screen */
  locals: number
}
const SETTINGS_KEY = 'nunada.triangles.v1'
function readSettings(): Settings {
  const fresh: Settings = { name: '', size: 'medium', strength: 'medium', locals: 2 }
  try {
    const v = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null') as Partial<Settings> | null
    if (!v || typeof v !== 'object') return fresh
    return {
      name: typeof v.name === 'string' ? cleanName(v.name, '') : '',
      size: isSize(v.size) ? v.size : fresh.size,
      strength: isStrength(v.strength) ? v.strength : fresh.strength,
      locals: typeof v.locals === 'number' && Number.isInteger(v.locals) && v.locals >= MIN_PLAYERS && v.locals <= MAX_PLAYERS ? v.locals : fresh.locals,
    }
  } catch {
    return fresh
  }
}
function writeSettings(s: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
  } catch {
    /* a private window: the game works the same without remembered settings */
  }
}
/** The seat a player had in a room is remembered in this tab, so that a player who left or lost the page can rejoin the same seat (until the turn comes to it). */
const SEAT_KEY = 'nunada.triangles.seat'
function seatFor(code: string): string | undefined {
  try {
    const v = JSON.parse(sessionStorage.getItem(SEAT_KEY) ?? 'null') as { code?: unknown; id?: unknown } | null
    return v && v.code === code && typeof v.id === 'string' && /^[a-z0-9]{10}$/.test(v.id) ? v.id : undefined
  } catch {
    return undefined
  }
}
function rememberSeat(code: string, id: string): void {
  try {
    sessionStorage.setItem(SEAT_KEY, JSON.stringify({ code, id }))
  } catch {
    /* without it the player comes back as a new player, which is only possible in the lobby */
  }
}
const freshSeed = () => Math.floor(Math.random() * 2 ** 31)

interface SavedLocal {
  cfg: Settings
  vsComputer: boolean
  seed: number
  round: number
  game: Game
}
/** A game on this device that was on when the page went away. The dots are the ones the seed gives, and every line and triangle has to join dots that are there. */
function resumeLocal(): SavedLocal | null {
  const d = readSave('triangles')
  if (!isRecord(d) || !isRecord(d.cfg) || !isInt(d.seed, 0, 2 ** 31) || !isInt(d.round, 0, 10_000) || !isRecord(d.game)) return null
  const c = d.cfg
  if (!isSize(c.size) || !isStrength(c.strength) || typeof c.name !== 'string' || !isInt(c.locals, MIN_PLAYERS, MAX_PLAYERS)) return null
  try {
    const vs = d.vsComputer === true
    const players = vs ? 2 : c.locals
    const board = newBoard(c.size, d.seed)
    const g = d.game as unknown as Game
    const n = board.dots.length
    const dot = (v: unknown) => isInt(v, 0, n - 1)
    if (JSON.stringify(g.board) !== JSON.stringify(board) || g.players !== players || g.status !== 'play' || !isInt(g.turn, 0, players - 1)) return null
    if (!Array.isArray(g.lines) || !g.lines.every((l) => dot(l.a) && dot(l.b) && isInt(l.p, 0, players - 1))) return null
    if (!Array.isArray(g.tris) || !g.tris.every((l) => dot(l.a) && dot(l.b) && dot(l.c) && isInt(l.p, 0, players - 1))) return null
    if (!Array.isArray(g.scores) || g.scores.length !== players || !g.scores.every((s) => isInt(s, 0, 10_000)) || !Array.isArray(g.gone) || g.gone.length !== players) return null
    return { cfg: { name: c.name, size: c.size, strength: c.strength, locals: c.locals }, vsComputer: vs, seed: d.seed, round: d.round, game: g }
  } catch {
    return null
  }
}
const guestName = (lang: string) => `${lang === 'id' ? 'Pemain' : 'Player'} ${100 + Math.floor(Math.random() * 900)}`

/* ------------------------------------------------------------------------------------------------ words */

const SIZE_NAME: Record<SizeId, [string, string]> = { small: ['Small', 'Kecil'], medium: ['Medium', 'Sedang'], large: ['Large', 'Besar'] }
const STRENGTH_NAME: Record<Strength, [string, string]> = { easy: ['Easy', 'Mudah'], medium: ['Medium', 'Sedang'], hard: ['Hard', 'Sulit'] }
/** What each player is: a color AND a shape AND a number, so that the colors are not the only thing that tells them apart. Never red: red in the games is a mistake. */
const COLOR = ['var(--rh-blue)', 'var(--rh-gold)', 'var(--tg-green)', 'var(--nm-purple)']
const SHAPE = ['●', '■', '▲', '◆']
/** the drawn radius of a dot, by size: a field with more dots has less room, so smaller dots */
const DRAW_R: Record<SizeId, number> = { small: 14, medium: 11, large: 10 }
/** how near (in field units) the pointer has to be to a dot to be on it */
const HIT = 42

const mark = (name: string, mine: boolean, t: T): string => (mine && name.toLowerCase() !== t('you', 'kamu') ? ` (${t('you', 'kamu')})` : '')

function refusalText(why: Refusal, t: T): string {
  switch (why) {
    case 'crosses':
      return t('A line cannot cross another line.', 'Garis tidak boleh memotong garis lain.')
    case 'touches':
      return t('A line cannot pass through a dot.', 'Garis tidak boleh melewati sebuah titik.')
    case 'exists':
      return t('That line is already there.', 'Garis itu sudah ada.')
    case 'same':
      return t('Pick a second dot, a different one.', 'Pilih titik kedua, yang berbeda.')
    case 'turn':
      return t('It is not your turn.', 'Belum giliranmu.')
    case 'over':
      return t('The game is over.', 'Permainan sudah selesai.')
    default:
      return t('That line did not work.', 'Garis itu tidak bisa.')
  }
}

/* ------------------------------------------------------------------------------------------------ the game as the screen knows it */

/** The engine's game, rebuilt from what the table shows, so that the screen can ask the rules whether a line is allowed. */
function gameOf(snap: Snapshot): Game | null {
  if (!snap.board) return null
  const turn = snap.turn ? snap.players.findIndex((p) => p.id === snap.turn) : 0
  return {
    board: snap.board,
    players: snap.players.length,
    lines: snap.lines,
    tris: snap.tris,
    scores: snap.players.map((p) => p.score),
    gone: snap.players.map((p) => p.gone),
    turn: Math.max(0, turn),
    status: snap.phase === 'play' ? 'play' : 'over',
  }
}

const Pip = ({ p }: { p: number }) => (
  <span className="tgpip" style={{ color: COLOR[p] }} aria-hidden="true">
    {SHAPE[p]}
    <b>{p + 1}</b>
  </span>
)

/* ------------------------------------------------------------------------------------------------ the field */

interface FieldProps {
  game: Game
  size: SizeId
  /** the field lies on its side (on a narrow screen it stands upright) */
  turned: boolean
  /** may a line be drawn now (it is the player's turn) */
  canDraw: boolean
  onDraw: (a: number, b: number) => void
  onSay: (why: Refusal) => void
  /** when the selected dot changes (a hint line under the field) */
  onSelect: (dot: number | null) => void
  last: { a: number; b: number; p: number } | null
  label: string
}

const Field = memo(function Field({ game, size, turned, canDraw, onDraw, onSay, onSelect, last, label }: FieldProps) {
  const { lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const board = game.board
  const dots = board.dots
  const R = DRAW_R[size]
  const svgRef = useRef<SVGSVGElement>(null)
  const [from, setFrom] = useState<number | null>(null)
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const drag = useRef<{ startX: number; startY: number; moved: boolean; fresh: boolean } | null>(null)
  const [flash, setFlash] = useState<number | null>(null)
  const geo = useMemo(() => geoOf(board), [board])
  const W = turned ? board.h : board.w
  const H = turned ? board.w : board.h
  const at = useCallback((i: number) => (turned ? { x: dots[i].y, y: dots[i].x } : { x: dots[i].x, y: dots[i].y }), [turned, dots])

  // a dot that no line can start from any more is dimmed
  const spent = useMemo(() => {
    const live = new Set<number>()
    for (const [a, b] of legalMoves(game)) {
      live.add(a)
      live.add(b)
    }
    return dots.map((_, i) => !live.has(i))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.lines.length, board])
  const reach = useMemo(() => (from === null ? null : dots.map((_, j) => (j === from ? 'same' : whyNot(game, from, j)))), [from, game, dots])

  // what is no longer true when the turn passes or the game changes
  useEffect(() => {
    setFrom(null)
    setPointer(null)
    drag.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.lines.length, canDraw])
  useEffect(() => onSelect(from), [from, onSelect])
  useEffect(() => {
    if (flash === null) return
    const timer = window.setTimeout(() => setFlash(null), 1400)
    return () => window.clearTimeout(timer)
  }, [flash])

  const fieldPoint = (e: { clientX: number; clientY: number }): { x: number; y: number } | null => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return null
    const p = svg.createSVGPoint()
    p.x = e.clientX
    p.y = e.clientY
    const q = p.matrixTransform(m.inverse())
    return { x: q.x, y: q.y }
  }
  const dotAt = (p: { x: number; y: number }): number | null => {
    let best: number | null = null
    let bd = HIT
    for (let i = 0; i < dots.length; i++) {
      const s = at(i)
      const d = Math.hypot(s.x - p.x, s.y - p.y)
      if (d < bd) {
        bd = d
        best = i
      }
    }
    return best
  }

  // the pointer is kept while a line is dragged; a pointer that is already gone (or one made by a script) cannot be kept, and the game goes on without
  const capture = (id: number) => {
    try {
      svgRef.current?.setPointerCapture(id)
    } catch {
      /* nothing to keep */
    }
  }
  const release = (id: number) => {
    try {
      if (svgRef.current?.hasPointerCapture(id)) svgRef.current.releasePointerCapture(id)
    } catch {
      /* nothing to let go of */
    }
  }

  const attempt = (a: number, b: number) => {
    const why = whyNot(game, a, b)
    if (why) {
      if (why === 'crosses') {
        const e = geo.edgeOf[Math.min(a, b) * geo.n + Math.max(a, b)]
        const f = geo.crossing[e].find((x) => game.lines.some((l) => geo.edgeOf[l.a * geo.n + l.b] === x))
        if (f !== undefined) setFlash(f)
      }
      onSay(why)
      return
    }
    setFrom(null)
    setPointer(null)
    onDraw(Math.min(a, b), Math.max(a, b))
  }

  const down = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!canDraw) return
    const p = fieldPoint(e)
    if (!p) return
    const d = dotAt(p)
    if (from !== null) {
      // a dot is already chosen: another dot ends the line, the empty field lets it go, the same dot may start a drag (or a tap that lets it go)
      if (d === null) {
        setFrom(null)
        setPointer(null)
      } else if (d !== from) attempt(from, d)
      else {
        drag.current = { startX: p.x, startY: p.y, moved: false, fresh: false }
        capture(e.pointerId)
      }
      return
    }
    if (d === null) return
    setFrom(d)
    setPointer(p)
    drag.current = { startX: p.x, startY: p.y, moved: false, fresh: true }
    capture(e.pointerId)
  }
  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!canDraw || from === null) return
    const p = fieldPoint(e)
    if (!p) return
    setPointer(p)
    const d = drag.current
    if (d && !d.moved && Math.hypot(p.x - d.startX, p.y - d.startY) > 14) d.moved = true
  }
  const up = (e: ReactPointerEvent<SVGSVGElement>) => {
    const d = drag.current
    drag.current = null
    release(e.pointerId)
    if (!canDraw || from === null || !d) return
    const p = fieldPoint(e)
    const target = p ? dotAt(p) : null
    if (d.moved) {
      // a drag ends on a dot (a line), or is let go of in the empty field (nothing)
      if (target !== null && target !== from) attempt(from, target)
      else {
        setFrom(null)
        setPointer(null)
      }
    } else if (target === from && !d.fresh) {
      // a tap on the dot that was already chosen lets it go; the first tap keeps it chosen
      setFrom(null)
      setPointer(null)
    }
  }

  const key = (i: number) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Escape') {
      setFrom(null)
      setPointer(null)
      return
    }
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    if (!canDraw) return
    if (from === null) setFrom(i)
    else if (from === i) setFrom(null)
    else attempt(from, i)
  }

  const hover = pointer && from !== null ? dotAt(pointer) : null
  const hoverWhy = hover !== null && reach ? reach[hover] : null
  const toPoint = from !== null ? (hover !== null && hover !== from ? at(hover) : pointer) : null
  const p0 = from !== null ? at(from) : null
  const lastE = last ? geo.edgeOf[last.a * geo.n + last.b] : -1

  return (
    <svg
      ref={svgRef}
      className={`tgfield${canDraw ? ' live' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role="group"
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current = null
        setPointer(null)
      }}
    >
      {game.tris.map((tr) => {
        const a = at(tr.a)
        const b = at(tr.b)
        const c = at(tr.c)
        return (
          <g key={`${tr.a}-${tr.b}-${tr.c}`} className="tgtri" style={{ color: COLOR[tr.p] }} aria-hidden="true">
            <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}`} />
            <text x={(a.x + b.x + c.x) / 3} y={(a.y + b.y + c.y) / 3} dy="0.35em" textAnchor="middle">
              {tr.p + 1}
            </text>
          </g>
        )
      })}
      {game.lines.map((l) => {
        const e = geo.edgeOf[l.a * geo.n + l.b]
        const a = at(l.a)
        const b = at(l.b)
        return <line key={e} className={`tgline${e === lastE ? ' last' : ''}${e === flash ? ' flash' : ''}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} style={e === lastE && last ? { stroke: COLOR[last.p] } : undefined} aria-hidden="true" />
      })}
      {p0 && toPoint && <line className={`tgband${hoverWhy ? ' no' : ''}`} x1={p0.x} y1={p0.y} x2={toPoint.x} y2={toPoint.y} aria-hidden="true" />}
      {dots.map((_, i) => {
        const s = at(i)
        const state = from === i ? ' sel' : reach && from !== null ? (reach[i] === null ? ' can' : ' cannot') : spent[i] ? ' spent' : ''
        return (
          <g key={i} className={`tgdot${state}`} tabIndex={canDraw ? 0 : -1} role="button" aria-pressed={from === i} aria-label={t(`Dot ${i + 1}`, `Titik ${i + 1}`)} onKeyDown={key(i)}>
            <circle className="tgdothit" cx={s.x} cy={s.y} r={HIT * 0.8} />
            {reach && from !== null && reach[i] === null && <circle className="tghalo" cx={s.x} cy={s.y} r={R + 9} />}
            <circle className="tgdotc" cx={s.x} cy={s.y} r={from === i ? R + 3 : R} />
          </g>
        )
      })}
    </svg>
  )
})

/* ------------------------------------------------------------------------------------------------ the table */

interface TableProps {
  snap: Snapshot
  /** the id of the player who plays on this screen, or null when whoever's turn it is plays here (several players on one screen) */
  me: string | null
  waiting?: boolean
  refusal?: { n: number; why: Refusal } | null
  /** a line for the computer's turn */
  thinking?: boolean
  onDraw: (a: number, b: number) => void
  /** what to show under the result of a finished game */
  after?: ReactNode
}

function Table({ snap, me, waiting, refusal, thinking, onDraw, after }: TableProps) {
  const { lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const wide = useWideScreen()
  const [said, setSaid] = useState<{ n: number; why: Refusal } | null>(null)
  const [sel, setSel] = useState<number | null>(null)
  const lastVer = useRef(-1)
  const resultRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLDivElement>(null)
  const sayN = useRef(0)

  const game = useMemo(() => gameOf(snap), [snap])
  const who = me ?? snap.turn
  const nameOf = useCallback((id: string) => snap.players.find((p) => p.id === id)?.name ?? '?', [snap.players])
  const over = snap.phase === 'over'
  const myTurn = snap.phase === 'play' && snap.turn !== null && snap.turn === who
  const canDraw = myTurn && !waiting
  const seat = (id: string | null) => snap.players.findIndex((p) => p.id === id)

  // a new move clears an old refusal
  const lastLines = useRef(snap.lines.length)
  const lastScore = useRef(0)
  useEffect(() => {
    if (snap.ver === lastVer.current) return
    const first = lastVer.current === -1
    lastVer.current = snap.ver
    setSaid(null)
    // one sound for what just happened: the end, a triangle closed, a line drawn, this screen's turn coming
    const score = snap.players.reduce((s, p) => s + p.score, 0)
    const drawn = snap.lines.length > lastLines.current
    const closed = score > lastScore.current
    lastLines.current = snap.lines.length
    lastScore.current = score
    if (first) return
    const rank = me ? snap.ranks?.find((r) => r.id === me)?.rank : 1
    const by = snap.lines[snap.lines.length - 1]?.p
    const mineLine = drawn && (me === null || by === seat(me))
    const sound: Sfx | null =
      snap.phase === 'over' && snap.ranks
        ? rank === 1
          ? 'win'
          : 'lose'
        : closed
          ? 'good'
          : mineLine
            ? 'place'
            : me && snap.turn === me && drawn
              ? 'turn'
              : drawn
                ? 'tap'
                : null
    if (sound) sfx(sound)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.ver])
  // a refusal from the referee (online) is said like one from the screen
  useEffect(() => {
    if (refusal) setSaid(refusal)
  }, [refusal])
  useEffect(() => {
    if (said) sfx('bad')
  }, [said])
  useEffect(() => {
    if (!said) return
    const n = said.n
    const timer = window.setTimeout(() => setSaid((x) => (x && x.n === n ? null : x)), 4500)
    return () => window.clearTimeout(timer)
  }, [said])

  // a game that begins is what the window shows
  useEffect(() => {
    if (!over) showBelowHeader(tableRef.current?.closest('.tggame'))
  }, [over])
  useEffect(() => {
    if (over) resultRef.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [over])

  const lastLine = useMemo(() => {
    const l = snap.lines[snap.lines.length - 1]
    return l ? { a: l.a, b: l.b, p: l.p } : null
  }, [snap.lines])

  const onSay = useCallback((why: Refusal) => setSaid({ n: ++sayN.current + 1000000, why }), [])
  const onSelect = useCallback((d: number | null) => setSel(d), [])

  if (!game) return null
  const left = remaining(game)
  const ender = lastLineBy(game)
  const turnName = snap.turn ? nameOf(snap.turn) : ''
  const status = over
    ? ''
    : myTurn
      ? sel === null
        ? t('Your turn: drag a line from one dot to another, or tap two dots.', 'Giliranmu: seret garis dari satu titik ke titik lain, atau ketuk dua titik.')
        : t('Now tap the dot where the line ends. The ringed dots are the ones you can reach.', 'Sekarang ketuk titik tempat garis berakhir. Titik yang dilingkari bisa dijangkau.')
      : thinking
        ? t('The computer is thinking…', 'Komputer sedang berpikir…')
        : waiting
          ? t('Sending your line…', 'Mengirim garismu…')
          : t(`Waiting for ${turnName}…`, `Menunggu ${turnName}…`)
  const winners = snap.ranks ? snap.ranks.filter((r) => r.rank === 1) : []
  const mine = snap.ranks && me ? snap.ranks.find((r) => r.id === me) : undefined
  const headline = (() => {
    if (!over || !snap.ranks) return ''
    const top = winners[0]
    if (winners.length > 1) return t(`A tie: ${winners.map((w) => nameOf(w.id)).join(' and ')} with ${top.score} points each.`, `Seri: ${winners.map((w) => nameOf(w.id)).join(' dan ')} dengan ${top.score} poin masing-masing.`)
    if (me && top.id === me) return t(`You win with ${top.score} points!`, `Kamu menang dengan ${top.score} poin!`)
    return t(`${nameOf(top.id)} wins with ${top.score} points.`, `${nameOf(top.id)} menang dengan ${top.score} poin.`)
  })()
  const mineWon = Boolean(mine && mine.rank === 1 && winners.length === 1)

  return (
    <div className="tgtable" ref={tableRef}>
      <ul className="dmplayers" aria-label={t('Players and their points', 'Pemain dan poinnya')}>
        {snap.players.map((p, i) => (
          <li key={p.id} className={`dmplayer${snap.turn === p.id ? ' turn' : ''}${p.gone ? ' gone' : ''}${p.away && !p.gone ? ' away' : ''}`} aria-current={snap.turn === p.id ? 'true' : undefined}>
            <Pip p={i} />
            <span className="dmname">
              {p.name}
              {mark(p.name, p.id === me, t)}
            </span>
            <span className="dmcount tgscore" aria-label={t(`${p.score} points`, `${p.score} poin`)}>
              {p.score}
            </span>
            {p.gone && <span className="pill">{t('out', 'keluar')}</span>}
            {p.away && !p.gone && <span className="pill">{t('away', 'pergi')}</span>}
          </li>
        ))}
      </ul>

      <Field
        game={game}
        size={snap.size}
        turned={!wide}
        canDraw={canDraw}
        onDraw={onDraw}
        onSay={onSay}
        onSelect={onSelect}
        last={lastLine}
        label={t('The field of dots. Draw lines between dots to close triangles.', 'Bidang titik. Tarik garis di antara titik untuk menutup segitiga.')}
      />

      <p className="tgleft small muted">
        {t('Lines left', 'Garis tersisa')}: <b>{left.lines}</b> · {t('Triangles left', 'Segitiga tersisa')}: <b>{left.triangles}</b>
        <br />
        {ender === null ? t('The last line costs 1 point', 'Garis terakhir dikurangi 1 poin') : t(`Last line: ${snap.players[ender].name}, −1 point`, `Garis terakhir: ${snap.players[ender].name}, −1 poin`)}
      </p>
      <p className={`dmstatus${myTurn ? ' mine' : ''}`} role="status" aria-live="polite">
        {said ? <span className="dmrefusal">{refusalText(said.why, t)}</span> : status}
      </p>

      {over && snap.ranks && (
        <div className={`dmresult${mineWon ? ' win' : ''}`} ref={resultRef}>
          {mineWon && (
            <span className="dmconfetti" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ left: `${4 + i * 7}%`, animationDelay: `${(i % 5) * 0.18}s` }} />
              ))}
            </span>
          )}
          <h3>
            {mineWon ? '🎉 ' : ''}
            {headline}
          </h3>
          <ol className="dmranks">
            {[...snap.ranks]
              .sort((a, b) => a.rank - b.rank)
              .map((r) => {
                const p = snap.players.find((x) => x.id === r.id)
                return (
                  <li key={r.id} className={r.rank === 1 ? 'first' : ''}>
                    <span className="dmrank">{r.rank}</span>
                    <Pip p={seat(r.id)} />
                    <span className="dmname">
                      {p?.name ?? '?'}
                      {mark(p?.name ?? '', r.id === me, t)}
                    </span>
                    <span className="dmcount">{p?.gone ? t('left', 'keluar') : t(`${r.score} point${r.score === 1 ? '' : 's'}`, `${r.score} poin`)}</span>
                  </li>
                )
              })}
          </ol>
          {after}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ against the computer, and on one screen */

/** A game played on this screen: against the computer (player 1) or between 2 to 4 players who share the screen. */
function Local({ cfg, vsComputer, saved, onExit }: { cfg: Settings; vsComputer: boolean; saved?: SavedLocal; onExit: () => void }) {
  const { lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const players = vsComputer ? 2 : cfg.locals
  const [seed, setSeed] = useState(() => saved?.seed ?? freshSeed())
  const [round, setRound] = useState(saved?.round ?? 0)
  const [g, setG] = useState<Game>(() => saved?.game ?? newGame(newBoard(cfg.size, seed), players, 0))
  const gRef = useRef(g)
  const [ver, setVer] = useState(1)
  // kept while a game is on, so that a screen that goes off, or a page that is thrown away, does not end it
  useSnapshotSave('triangles', () => (g.status !== 'play' || g.lines.length === 0 ? null : { cfg, vsComputer, seed, round, game: g }))
  const [events, setEvents] = useState<GameEvent[]>([])
  const rng = useRef(makeRng(seed ^ 0x9e3779b9))

  const apply = useCallback((p: number, a: number, b: number) => {
    const r = act(gRef.current, p, a, b)
    if (!r.ok) return
    gRef.current = r.g
    setG(r.g)
    setEvents(r.events)
    setVer((v) => v + 1)
  }, [])

  // the computer draws after a short pause, so that the player can follow
  useEffect(() => {
    if (!vsComputer || g.status !== 'play' || g.turn !== 1) return
    const timer = window.setTimeout(() => {
      const mv = choose(gRef.current, cfg.strength, rng.current)
      if (mv) apply(1, mv[0], mv[1])
    }, ver === 1 ? 800 : 900)
    return () => window.clearTimeout(timer)
  }, [g, ver, apply, cfg.strength, vsComputer])

  const again = () => {
    const s = freshSeed()
    setSeed(s)
    const r = round + 1
    setRound(r)
    const ng = newGame(newBoard(cfg.size, s), players, r % players)
    gRef.current = ng
    rng.current = makeRng(s ^ 0x9e3779b9)
    setG(ng)
    setEvents([])
    setVer(1)
  }

  const ids = useMemo(() => Array.from({ length: players }, (_, i) => (vsComputer ? (i === 0 ? 'you' : 'cpu') : `p${i + 1}`)), [players, vsComputer])
  const names = useMemo(
    () => (vsComputer ? [t('You', 'Kamu'), t('Computer', 'Komputer')] : ids.map((_, i) => t(`Player ${i + 1}`, `Pemain ${i + 1}`))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ids, vsComputer, lang],
  )
  const snap = useMemo(
    () => snapshotOf({ ver, phase: g.status === 'over' ? 'over' : 'play', host: ids[0], size: cfg.size, ids, names, game: g, events }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [g, ver, events, cfg.size, ids, names],
  )
  return (
    <div>
      <div className="dmbar">
        <span className="pill brand">{t(`${DOTS[cfg.size]} dots`, `${DOTS[cfg.size]} titik`)}</span>
        {vsComputer ? (
          <span className="pill dmcpu">
            {t('Computer', 'Komputer')}: {STRENGTH_NAME[cfg.strength][lang === 'id' ? 1 : 0]}
          </span>
        ) : (
          <span className="pill">{t(`${players} players, one screen`, `${players} pemain, satu layar`)}</span>
        )}
        <button type="button" className="btn ghost sm" onClick={onExit}>
          {t('Menu', 'Menu')}
        </button>
      </div>
      <Table
        snap={snap}
        me={vsComputer ? 'you' : null}
        thinking={vsComputer && g.status === 'play' && g.turn === 1}
        onDraw={(a, b) => apply(g.turn, a, b)}
        after={
          <div className="chips">
            <button type="button" className="btn" onClick={again}>
              {t('Play again', 'Main lagi')}
            </button>
            <button type="button" className="btn ghost" onClick={onExit}>
              {t('Back to the menu', 'Kembali ke menu')}
            </button>
          </div>
        }
      />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ a room */

function SizePicker({ size, onChange, disabled }: { size: SizeId; onChange: (s: SizeId) => void; disabled?: boolean }) {
  const { lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  return (
    <div className="chips" role="group" aria-label={t('Size of the field', 'Ukuran bidang')}>
      <span className="small muted">{t('Field', 'Bidang')}</span>
      {SIZES.map((s) => (
        <button key={s} type="button" className={`chip${size === s ? ' on' : ''}`} aria-pressed={size === s} disabled={disabled} onClick={() => onChange(s)}>
          {SIZE_NAME[s][lang === 'id' ? 1 : 0]} · {t(`${DOTS[s]} dots`, `${DOTS[s]} titik`)}
        </button>
      ))}
    </div>
  )
}

function Room({ code, session, onExit }: { code: string; session: Session; onExit: () => void }) {
  const { lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const view = useSyncExternalStore(session.subscribe.bind(session), () => session.view())
  const [copied, setCopied] = useState(false)
  const host = session.isHost ? (session as HostSession) : null

  useEffect(() => {
    const bye = () => session.leave()
    window.addEventListener('pagehide', bye)
    return () => {
      window.removeEventListener('pagehide', bye)
      session.leave()
    }
  }, [session])

  const snap = view.snap
  const link = view.link
  const problem =
    link === 'notfound'
      ? t('No room with that code answered. Check the code, and that the host is still there.', 'Tidak ada ruangan dengan kode itu yang menjawab. Periksa kodenya, dan apakah tuan rumahnya masih ada.')
      : link === 'full'
        ? t(`The room is full (${MAX_PLAYERS} players).`, `Ruangannya penuh (${MAX_PLAYERS} pemain).`)
        : link === 'started'
          ? t('The game in that room has already started.', 'Permainan di ruangan itu sudah dimulai.')
          : link === 'out'
            ? t('You were away when your turn came, so you are out of this game.', 'Giliranmu tiba saat kamu tidak ada, jadi kamu keluar dari permainan ini.')
            : link === 'closed'
              ? t('The host left, so the room is closed.', 'Tuan rumah keluar, jadi ruangan ditutup.')
              : ''
  if (problem) {
    return (
      <div className="dmnotice" role="alert">
        <p>{problem}</p>
        <button type="button" className="btn" onClick={onExit}>
          {t('Back to the menu', 'Kembali ke menu')}
        </button>
      </div>
    )
  }
  if (!snap) {
    return (
      <p className="dmnotice" role="status">
        {t('Connecting to the room…', 'Menyambung ke ruangan…')}
      </p>
    )
  }

  const shareLink = `${window.location.origin}${window.location.pathname}?room=${code}`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* no clipboard: the code is on the screen */
    }
  }

  if (snap.phase === 'lobby') {
    const canStart = host?.canStart() ?? false
    return (
      <div className="dmlobby">
        <div className="dmcode">
          <span className="small muted">{t('Room code', 'Kode ruangan')}</span>
          <b aria-label={code.split('').join(' ')}>{code}</b>
          <button type="button" className="btn ghost sm" onClick={copy}>
            {copied ? t('Link copied', 'Link disalin') : t('Copy the link', 'Salin link')}
          </button>
        </div>
        {host ? (
          <p className="small muted">{t(`Friends join with this code or this link. ${MIN_PLAYERS} to ${MAX_PLAYERS} players.`, `Teman bergabung dengan kode atau link ini. ${MIN_PLAYERS} sampai ${MAX_PLAYERS} pemain.`)}</p>
        ) : (
          <p className="dmnotice" role="status">
            <b>{t('You are in!', 'Kamu sudah masuk!')}</b> {t('Wait here: the host will start the game, and it begins by itself on this screen.', 'Tunggu di sini: tuan rumah akan memulai permainan, dan permainan langsung muncul di layar ini.')}
          </p>
        )}
        <h3>
          {t('Players', 'Pemain')} ({snap.players.length}/{MAX_PLAYERS})
        </h3>
        <ul className="dmplayers lobby">
          {snap.players.map((p, i) => (
            <li key={p.id} className={`dmplayer${p.id === view.me ? ' me' : ''}`}>
              <Pip p={i} />
              <span className="dmname">
                {p.name}
                {mark(p.name, p.id === view.me, t)}
              </span>
              {p.id === snap.host && <span className="pill brand">{t('Host', 'Tuan rumah')}</span>}
            </li>
          ))}
        </ul>
        {host ? (
          <>
            <SizePicker size={snap.size} onChange={(s) => host.configure(s)} />
            <div className="chips">
              <button type="button" className="btn" disabled={!canStart} onClick={() => host.start()}>
                {t('Start the game', 'Mulai permainan')}
              </button>
              {!canStart && <span className="small muted">{t('Wait for at least one more player.', 'Tunggu sedikitnya satu pemain lagi.')}</span>}
            </div>
          </>
        ) : (
          <p>
            {t('You will play on a field of', 'Kamu akan bermain di bidang dengan')} <b>{t(`${DOTS[snap.size]} dots`, `${DOTS[snap.size]} titik`)}</b>.
          </p>
        )}
        <button type="button" className="btn ghost sm" onClick={onExit}>
          {t('Leave the room', 'Keluar dari ruangan')}
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="dmbar">
        <span className="pill brand">{t(`${DOTS[snap.size]} dots`, `${DOTS[snap.size]} titik`)}</span>
        <span className="pill">
          {t('Room', 'Ruangan')} {code}
        </span>
        <button type="button" className="btn ghost sm" onClick={onExit}>
          {t('Leave', 'Keluar')}
        </button>
        {!host && snap.phase === 'play' && <span className="small muted">{t(`Left by accident? Join again with code ${code} before your turn comes.`, `Keluar tidak sengaja? Gabung lagi dengan kode ${code} sebelum gilirannya tiba.`)}</span>}
      </div>
      {link === 'lost' && (
        <p className="dmnotice warn" role="alert">
          {t('The connection to the host is lost. Waiting for it to come back…', 'Sambungan ke tuan rumah terputus. Menunggu sambungan kembali…')}
        </p>
      )}
      <Table
        snap={snap}
        me={view.me}
        waiting={view.waiting}
        refusal={view.refusal}
        onDraw={(a, b) => session.draw(a, b)}
        after={
          host ? (
            <div className="chips">
              <button type="button" className="btn" onClick={() => host.again()}>
                {t('Play again with the same players', 'Main lagi dengan pemain yang sama')}
              </button>
              <button type="button" className="btn ghost" onClick={onExit}>
                {t('Close the room', 'Tutup ruangan')}
              </button>
            </div>
          ) : (
            <div className="chips">
              <span className="small muted">{t('Waiting for the host to start another game…', 'Menunggu tuan rumah memulai permainan lagi…')}</span>
              <button type="button" className="btn ghost sm" onClick={onExit}>
                {t('Leave', 'Keluar')}
              </button>
            </div>
          )
        }
      />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ the menu */

type Stage = { k: 'menu' } | { k: 'local'; cfg: Settings; vsComputer: boolean; saved?: SavedLocal } | { k: 'room'; code: string; session: Session }

export default function TriangleGame() {
  const { lang } = useI18n()
  const t: T = (en, id) => (lang === 'id' ? id : en)
  const [stage, setStage] = useState<Stage>(() => {
    const r = resumeLocal()
    return r ? { k: 'local', cfg: r.cfg, vsComputer: r.vsComputer, saved: r } : { k: 'menu' }
  })
  const [cfg, setCfg] = useState<Settings>(readSettings)
  const [code, setCode] = useState(() => {
    try {
      return (new URLSearchParams(window.location.search).get('room') ?? '').slice(0, 8).toUpperCase()
    } catch {
      return ''
    }
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const online = onlineAvailable()
  // a link with a room code in it (an invitation) opens a screen with nothing but the room, a name and one button; the rest of the menu is a small link away
  const [invited, setInvited] = useState(() => online && parseRoomCode(code) !== null)
  const title = t('Triangles', 'Triangles')

  // entering a game or a room from the menu shows that, not what was below the menu
  useEffect(() => {
    if (stage.k !== 'menu') showBelowHeader(document.querySelector('.tggame'))
  }, [stage.k])

  const update = (patch: Partial<Settings>) =>
    setCfg((c) => {
      const next = { ...c, ...patch }
      writeSettings(next)
      return next
    })
  const myName = () => cleanName(cfg.name, guestName(lang))
  const noServer = t('Could not reach the game server. Check your connection and try again.', 'Tidak bisa tersambung ke server permainan. Periksa koneksimu dan coba lagi.')

  const make = async () => {
    setBusy(true)
    setError('')
    try {
      const { code: c, session } = await hostRoom(myName(), cfg.size)
      setStage({ k: 'room', code: c, session })
    } catch {
      setError(noServer)
    } finally {
      setBusy(false)
    }
  }
  const join = async () => {
    setBusy(true)
    setError('')
    try {
      const parsed = parseRoomCode(code)
      const joined = await joinRoom(code, myName(), (parsed && seatFor(parsed)) || randomId())
      if (joined) {
        rememberSeat(joined.code, joined.session.me)
        setInvited(false)
      }
      if (!joined) setError(t('A room code has 4 letters and digits, like K7QF.', 'Kode ruangan terdiri dari 4 huruf dan angka, seperti K7QF.'))
      else setStage({ k: 'room', code: joined.code, session: joined.session })
    } catch {
      setError(noServer)
    } finally {
      setBusy(false)
    }
  }

  if (stage.k === 'local')
    return (
      <section className="tggame" aria-label={title}>
        <Local
          cfg={stage.cfg}
          vsComputer={stage.vsComputer}
          saved={stage.saved}
          onExit={() => {
            clearSave('triangles')
            setStage({ k: 'menu' })
          }}
        />
      </section>
    )
  if (stage.k === 'room')
    return (
      <section className="tggame" aria-label={title}>
        <Room code={stage.code} session={stage.session} onExit={() => setStage({ k: 'menu' })} />
      </section>
    )

  if (invited) {
    return (
      <section className="tggame" aria-label={title}>
        <InviteCard
          lang={lang}
          game={title}
          code={parseRoomCode(code) as string}
          name={cfg.name}
          placeholder={t('Your name', 'Namamu')}
          how={t('When it is your turn, drag a line from one dot to another, or tap two dots.', 'Saat giliranmu, seret garis dari satu titik ke titik lain, atau ketuk dua titik.')}
          busy={busy}
          error={error}
          onName={(name) => update({ name })}
          onJoin={() => void join()}
          onMore={() => setInvited(false)}
        />
      </section>
    )
  }

  return (
    <section className="tggame" aria-label={title}>
      <h2 className="dmh">{t('1. Choose the field', '1. Pilih bidangnya')}</h2>
      <SizePicker size={cfg.size} onChange={(size) => update({ size })} />
      <p className="small muted">{t('More dots, more triangles, and a longer game. Every field has three dots in one straight line.', 'Makin banyak titik, makin banyak segitiga, dan permainan makin panjang. Setiap bidang punya tiga titik yang segaris.')}</p>

      <div className="dmways">
        <div className="dmway">
          <h2 className="dmh">{t('2a. Play against the computer', '2a. Lawan komputer')}</h2>
          <div className="chips" role="group" aria-label={t('How strong the computer is', 'Seberapa kuat komputernya')}>
            <span className="small muted">{t('Computer', 'Komputer')}</span>
            {STRENGTHS.map((s) => (
              <button key={s} type="button" className={`chip${cfg.strength === s ? ' on' : ''}`} aria-pressed={cfg.strength === s} onClick={() => update({ strength: s })}>
                {STRENGTH_NAME[s][lang === 'id' ? 1 : 0]}
              </button>
            ))}
          </div>
          <button type="button" className="btn" onClick={() => setStage({ k: 'local', cfg, vsComputer: true })}>
            {t('Play', 'Main')}
          </button>
        </div>

        <div className="dmway">
          <h2 className="dmh">{t('2b. One screen, take turns', '2b. Satu layar, bergiliran')}</h2>
          <div className="chips" role="group" aria-label={t('Number of players', 'Banyak pemain')}>
            <span className="small muted">{t('Players', 'Pemain')}</span>
            {[2, 3, 4].map((n) => (
              <button key={n} type="button" className={`chip${cfg.locals === n ? ' on' : ''}`} aria-pressed={cfg.locals === n} onClick={() => update({ locals: n })}>
                {n}
              </button>
            ))}
          </div>
          <button type="button" className="btn" onClick={() => setStage({ k: 'local', cfg, vsComputer: false })}>
            {t('Play', 'Main')}
          </button>
        </div>

        <div className="dmway">
          <h2 className="dmh">{t(`2c. Play online, ${MIN_PLAYERS} to ${MAX_PLAYERS} players`, `2c. Main online, ${MIN_PLAYERS} sampai ${MAX_PLAYERS} pemain`)}</h2>
          {online ? (
            <>
              <label className="dmfield">
                <span className="small muted">{t('Your name', 'Namamu')}</span>
                <input type="text" value={cfg.name} maxLength={NAME_MAX} placeholder={t('Player', 'Pemain')} autoComplete="nickname" onChange={(e) => update({ name: e.target.value })} />
              </label>
              <div className="chips">
                <button type="button" className="btn" disabled={busy} onClick={make}>
                  {t('Make a room', 'Buat ruangan')}
                </button>
              </div>
              <label className="dmfield">
                <span className="small muted">{t('Or join with a code', 'Atau gabung dengan kode')}</span>
                <span className="dmjoin">
                  <input type="text" value={code} maxLength={8} placeholder="K7QF" inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={(e) => setCode(e.target.value.toUpperCase())} onKeyDown={(e) => e.key === 'Enter' && code && !busy && join()} />
                  <button type="button" className="btn soft" disabled={busy || !code} onClick={join}>
                    {t('Join', 'Gabung')}
                  </button>
                </span>
              </label>
              <p className="small muted">{t('Only the name you type is shared with the other players. Nothing is saved on a server.', 'Hanya nama yang kamu ketik yang dibagikan ke pemain lain. Tidak ada yang disimpan di server.')}</p>
            </>
          ) : (
            <p className="small muted">{t('Online play needs the website’s game server, which this copy does not have. The other two ways work everywhere.', 'Main online memerlukan server permainan situs ini, yang tidak ada di salinan ini. Dua cara lainnya bisa di mana saja.')}</p>
          )}
          {busy && (
            <p role="status" className="small muted">
              {t('Connecting…', 'Menyambung…')}
            </p>
          )}
          {error && (
            <p role="alert" className="dmerror">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
