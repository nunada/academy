/** Triangles over the network: 2 to 4 players in a room.
 *
 *  Nothing here knows about the web. A `Bus` carries a small message to every other player in the room (the real one is a Supabase Realtime channel,
 *  `trianglegamerealtime.ts`; the checker uses a fake one with a fake clock), so the whole protocol can be played by a script.
 *
 *  One browser is the referee, the *host*: the player who made the room. The host owns the game (`trianglegame.ts`), takes every player's line, refuses the
 *  ones the rules refuse, and tells everyone what the field looks like now (a `Snapshot`). Nothing in this game is hidden, so there is nothing to keep private.
 *
 *  It follows Math Domino's room: heartbeats tell who is still there; a player who says goodbye or goes silent has *stepped away* and can come back until the
 *  turn reaches the seat (then the player is out); a host not heard from for `LOST_MS` ends the game for everyone; a beat that is ahead of what a player has makes
 *  the player ask again. */

import { ABSENT_MS, BEAT_MS, JOIN_MS, LOST_MS, NAME_MAX, PING_MS, cleanName, newRoomCode, parseRoomCode, realClock, type Clock } from './dominonet'
import {
  DOTS,
  FIELD_H,
  FIELD_W,
  MAX_PLAYERS,
  MIN_PLAYERS,
  REFUSALS,
  act as playAct,
  isSize,
  newBoard,
  newGame,
  removePlayer,
  standings,
  type Board,
  type Game,
  type GameEvent,
  type Line,
  type Refusal,
  type SizeId,
  type Tri,
} from './trianglegame'

export { NAME_MAX, cleanName, newRoomCode, parseRoomCode, realClock }
export type { Clock }

/* ----------------------------------------------------------------------------------------------- messages */

export type NetEvent = { k: 'line'; id: string; a: number; b: number; closed: number } | { k: 'out'; id: string } | { k: 'away'; id: string } | { k: 'back'; id: string } | { k: 'over' }

export interface PlayerInfo {
  id: string
  name: string
  score: number
  /** left the game (missed the turn): out */
  gone: boolean
  /** stepped away: can still come back until the turn reaches the seat */
  away: boolean
}
export interface Snapshot {
  ver: number
  phase: 'lobby' | 'play' | 'over'
  host: string
  size: SizeId
  players: PlayerInfo[]
  /** whose turn it is, or null when no game is on */
  turn: string | null
  /** the dots, once a game is on */
  board: Board | null
  /** the lines and the triangles, by the number of the player's seat */
  lines: Line[]
  tris: Tri[]
  events: NetEvent[]
  /** at the end of a game: where each player stands */
  ranks: { id: string; rank: number; score: number }[] | null
}

export type DenyReason = 'full' | 'started' | 'out'
export type Msg =
  | { t: 'hello'; id: string; name: string }
  | { t: 'ping'; id: string }
  | { t: 'act'; id: string; a: number; b: number; n: number }
  | { t: 'bye'; id: string }
  | { t: 'probe' }
  | { t: 'snap'; s: Snapshot }
  | { t: 'beat'; host: string; ver: number }
  | { t: 'deny'; to: string; why: DenyReason }
  | { t: 'refuse'; to: string; why: Refusal; n: number }
  | { t: 'closed'; host: string }

/** Anything that carries a message to the others in the room, and hands the others' messages to a listener. The sender does not hear its own. */
export interface Bus {
  send(msg: Msg): void
  onMessage(fn: (msg: Msg) => void): () => void
  close(): void
}

/* ----------------------------------------------------------------------------------------------- what is accepted from the network */

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const isInt = (x: unknown, lo: number, hi: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= lo && x <= hi
const isStr = (x: unknown, max: number): x is string => typeof x === 'string' && x.length >= 1 && x.length <= max
const isId = (x: unknown): x is string => isStr(x, 24) && /^[A-Za-z0-9_-]+$/.test(x as string)
const MAX_DOTS = Math.max(...Object.values(DOTS))
const MAX_LINES = 3 * MAX_DOTS
const MAX_TRIS = 2 * MAX_DOTS

function parseList<T>(x: unknown, max: number, one: (y: unknown) => T | null): T[] | null {
  if (!Array.isArray(x) || x.length > max) return null
  const out: T[] = []
  for (const y of x) {
    const p = one(y)
    if (!p) return null
    out.push(p)
  }
  return out
}
function parseBoard(x: unknown): Board | null {
  if (!isObj(x) || x.w !== FIELD_W || x.h !== FIELD_H) return null
  const dots = parseList(x.dots, MAX_DOTS, (d) => (isObj(d) && isInt(d.x, 0, FIELD_W) && isInt(d.y, 0, FIELD_H) ? { x: d.x, y: d.y } : null))
  return dots && dots.length >= 3 ? { w: FIELD_W, h: FIELD_H, dots } : null
}
function parseEvent(x: unknown): NetEvent | null {
  if (!isObj(x)) return null
  switch (x.k) {
    case 'line':
      return isId(x.id) && isInt(x.a, 0, MAX_DOTS) && isInt(x.b, 0, MAX_DOTS) && isInt(x.closed, 0, 2) ? { k: 'line', id: x.id, a: x.a, b: x.b, closed: x.closed } : null
    case 'out':
    case 'away':
    case 'back':
      return isId(x.id) ? { k: x.k, id: x.id } : null
    case 'over':
      return { k: 'over' }
    default:
      return null
  }
}
export function parseSnapshot(x: unknown): Snapshot | null {
  if (!isObj(x) || !isInt(x.ver, 0, 1e9) || !isId(x.host) || !isSize(x.size)) return null
  if (x.phase !== 'lobby' && x.phase !== 'play' && x.phase !== 'over') return null
  const players = parseList(x.players, MAX_PLAYERS, (p) =>
    isObj(p) && isId(p.id) && isStr(p.name, NAME_MAX * 2) && isInt(p.score, 0, MAX_TRIS) && typeof p.gone === 'boolean' && typeof p.away === 'boolean' ? { id: p.id, name: p.name, score: p.score, gone: p.gone, away: p.away } : null,
  )
  const board = x.board === null ? null : parseBoard(x.board)
  const lines = parseList(x.lines, MAX_LINES, (l) => (isObj(l) && isInt(l.a, 0, MAX_DOTS) && isInt(l.b, 0, MAX_DOTS) && isInt(l.p, 0, MAX_PLAYERS - 1) && l.a < l.b ? { a: l.a, b: l.b, p: l.p } : null))
  const tris = parseList(x.tris, MAX_TRIS, (t) => (isObj(t) && isInt(t.a, 0, MAX_DOTS) && isInt(t.b, 0, MAX_DOTS) && isInt(t.c, 0, MAX_DOTS) && isInt(t.p, 0, MAX_PLAYERS - 1) ? { a: t.a, b: t.b, c: t.c, p: t.p } : null))
  const events = parseList(x.events, 8, parseEvent)
  const ranks =
    x.ranks === null ? null : parseList(x.ranks, MAX_PLAYERS, (r) => (isObj(r) && isId(r.id) && isInt(r.rank, 1, MAX_PLAYERS) && isInt(r.score, 0, MAX_TRIS) ? { id: r.id, rank: r.rank, score: r.score } : null))
  if (!players || (x.board !== null && !board) || !lines || !tris || !events || (x.ranks !== null && !ranks)) return null
  if (x.turn !== null && !isId(x.turn)) return null
  // every number a line or triangle names has to be a dot of the board
  if (board) {
    const n = board.dots.length
    if (lines.some((l) => l.b >= n) || tris.some((t) => t.a >= n || t.b >= n || t.c >= n)) return null
  } else if (lines.length || tris.length) return null
  if (lines.some((l) => l.p >= players.length) || tris.some((t) => t.p >= players.length)) return null
  return { ver: x.ver, phase: x.phase, host: x.host, size: x.size, players, turn: x.turn as string | null, board, lines, tris, events, ranks }
}
/** A message from the network, or null if it is not one. Nothing else gets into the sessions. */
export function parseMsg(x: unknown): Msg | null {
  if (!isObj(x)) return null
  switch (x.t) {
    case 'hello':
      return isId(x.id) && typeof x.name === 'string' && x.name.length <= 80 ? { t: 'hello', id: x.id, name: x.name } : null
    case 'ping':
    case 'bye':
      return isId(x.id) ? { t: x.t, id: x.id } : null
    case 'act':
      return isId(x.id) && isInt(x.a, 0, MAX_DOTS) && isInt(x.b, 0, MAX_DOTS) && isInt(x.n, 0, 1e9) ? { t: 'act', id: x.id, a: x.a, b: x.b, n: x.n } : null
    case 'probe':
      return { t: 'probe' }
    case 'snap': {
      const s = parseSnapshot(x.s)
      return s ? { t: 'snap', s } : null
    }
    case 'beat':
      return isId(x.host) && isInt(x.ver, 0, 1e9) ? { t: 'beat', host: x.host, ver: x.ver } : null
    case 'deny':
      return isId(x.to) && (x.why === 'full' || x.why === 'started' || x.why === 'out') ? { t: 'deny', to: x.to, why: x.why } : null
    case 'refuse':
      return isId(x.to) && REFUSALS.includes(x.why as Refusal) && isInt(x.n, 0, 1e9) ? { t: 'refuse', to: x.to, why: x.why as Refusal, n: x.n } : null
    case 'closed':
      return isId(x.host) ? { t: 'closed', host: x.host } : null
    default:
      return null
  }
}

/* ----------------------------------------------------------------------------------------------- snapshots */

export interface TableView {
  me: string
  isHost: boolean
  link: 'joining' | 'ok' | 'notfound' | 'full' | 'started' | 'out' | 'lost' | 'closed'
  snap: Snapshot | null
  /** the last line the referee refused, with a counter so the same reason can show twice */
  refusal: { n: number; why: Refusal } | null
  /** a line has been sent and the field has not changed yet */
  waiting: boolean
}

const netEvents = (events: GameEvent[], ids: string[]): NetEvent[] =>
  events.flatMap((e): NetEvent[] => {
    switch (e.k) {
      case 'line':
        return [{ k: 'line', id: ids[e.p], a: e.a, b: e.b, closed: e.closed }]
      case 'out':
        return [{ k: 'out', id: ids[e.p] }]
      case 'over':
        return [{ k: 'over' }]
      default:
        return []
    }
  })

/** The public picture of a game. `ids` and `names` are the players in seat order; with no game yet (a lobby) there is no board. */
export function snapshotOf(a: { ver: number; phase: Snapshot['phase']; host: string; size: SizeId; ids: string[]; names: string[]; game: Game | null; events: GameEvent[]; away?: boolean[]; extra?: NetEvent[] }): Snapshot {
  const g = a.game
  return {
    ver: a.ver,
    phase: a.phase,
    host: a.host,
    size: a.size,
    players: a.ids.map((id, p) => ({ id, name: a.names[p], score: g ? g.scores[p] : 0, gone: g ? g.gone[p] : false, away: Boolean(a.away?.[p]) && !(g && g.gone[p]) })),
    turn: g && g.status === 'play' ? a.ids[g.turn] : null,
    board: g ? g.board : null,
    lines: g ? g.lines : [],
    tris: g ? g.tris : [],
    events: [...netEvents(a.events, a.ids), ...(a.extra ?? [])],
    ranks: g && g.status === 'over' ? standings(g).map((s) => ({ id: a.ids[s.p], rank: s.rank, score: s.score })) : null,
  }
}

export interface Session {
  readonly me: string
  readonly isHost: boolean
  view(): TableView
  subscribe(fn: () => void): () => void
  /** draw a line between two dots */
  draw(a: number, b: number): void
  leave(): void
}

/* ----------------------------------------------------------------------------------------------- the host */

interface Member {
  id: string
  name: string
  seen: number
  /** stepped away during a game (said goodbye, or went silent) and not yet back */
  away: boolean
}

export class HostSession implements Session {
  readonly isHost = true
  private members: Member[]
  private game: Game | null = null
  private phase: Snapshot['phase'] = 'lobby'
  private ver = 0
  private events: GameEvent[] = []
  private extra: NetEvent[] = []
  private rounds = 0
  private listeners = new Set<() => void>()
  private cache: TableView
  private refusalN = 0
  private refusal: TableView['refusal'] = null
  private timer: unknown = null
  private off: () => void
  private closed = false
  size: SizeId

  constructor(
    readonly me: string,
    name: string,
    private bus: Bus,
    private clock: Clock,
    size: SizeId,
    private seed: () => number = () => Math.floor(Math.random() * 2 ** 31),
  ) {
    this.size = size
    this.members = [{ id: me, name: cleanName(name), seen: clock.now(), away: false }]
    this.cache = this.makeView()
    this.off = bus.onMessage((m) => this.onMessage(m))
    this.changed()
    this.schedule()
  }

  /* --- the table */
  private ids = (): string[] => this.members.map((m) => m.id)
  private snapshot(): Snapshot {
    return snapshotOf({ ver: this.ver, phase: this.phase, host: this.me, size: this.size, ids: this.ids(), names: this.members.map((m) => m.name), game: this.game, events: this.events, away: this.members.map((m) => m.away), extra: this.extra })
  }
  private makeView(): TableView {
    return { me: this.me, isHost: true, link: 'ok', snap: this.members ? this.snapshot() : null, refusal: this.refusal, waiting: false }
  }
  view(): TableView {
    return this.cache
  }
  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  /** Something changed: a new version, told to everyone. */
  private changed(): void {
    if (this.closed) return
    this.ver++
    this.cache = this.makeView()
    this.events = []
    this.extra = []
    this.bus.send({ t: 'snap', s: this.cache.snap as Snapshot })
    this.listeners.forEach((f) => f())
  }

  /* --- the room */
  /** Host only: change the size of the field (in the lobby). */
  configure(size: SizeId): void {
    if (this.phase !== 'lobby') return
    this.size = size
    this.changed()
  }
  canStart(): boolean {
    return this.phase === 'lobby' && this.members.length >= MIN_PLAYERS
  }
  start(): boolean {
    if (!this.canStart()) return false
    // who goes first changes from game to game
    this.game = newGame(newBoard(this.size, this.seed()), this.members.length, this.rounds++ % this.members.length)
    this.phase = 'play'
    this.changed()
    return true
  }
  /** Host only: back to the lobby after a game, with the players who are still here. */
  again(): void {
    if (this.phase !== 'over') return
    const game = this.game
    // those who are not here (out, or still away) are not in the next game
    this.members = this.members.filter((m, p) => !(game && game.gone[p]) && !m.away)
    this.game = null
    this.phase = 'lobby'
    this.changed()
  }
  private hello(id: string, name: string): void {
    const at = this.members.findIndex((m) => m.id === id)
    if (at >= 0) {
      if (this.game && this.game.gone[at]) {
        this.bus.send({ t: 'deny', to: id, why: 'out' })
        return
      }
      this.members[at].seen = this.clock.now()
      // back from a step away: everyone is told; otherwise the table is simply sent again
      if (!this.welcomeBack(this.members[at])) this.bus.send({ t: 'snap', s: this.cache.snap as Snapshot })
      return
    }
    if (this.phase !== 'lobby') {
      this.bus.send({ t: 'deny', to: id, why: 'started' })
      return
    }
    if (this.members.length >= MAX_PLAYERS) {
      this.bus.send({ t: 'deny', to: id, why: 'full' })
      return
    }
    let clean = cleanName(name)
    const taken = (n: string) => this.members.some((m) => m.name === n)
    for (let k = 2; taken(clean) && k < 20; k++) clean = `${cleanName(name).slice(0, NAME_MAX - 4)} ${k}`
    this.members.push({ id, name: clean, seen: this.clock.now(), away: false })
    this.changed()
  }
  private drop(id: string): void {
    const at = this.members.findIndex((m) => m.id === id)
    if (at <= 0) return
    if (this.phase === 'lobby') {
      this.members.splice(at, 1)
      this.changed()
    } else if (this.phase === 'play' && this.game && !this.game.gone[at] && !this.members[at].away) {
      // the seat is kept until the turn comes to the seat
      this.members[at].away = true
      this.extra.push({ k: 'away', id })
      this.sweep()
      this.changed()
    }
  }
  /** A player who is away when the turn comes to them has missed it: out of the game. */
  private sweep(): void {
    for (let k = 0; k <= this.members.length && this.game && this.phase === 'play'; k++) {
      const at = this.game.turn
      if (!this.members[at]?.away || this.game.gone[at]) return
      const r = removePlayer(this.game, at)
      this.game = r.g
      this.events.push(...r.events)
      if (this.game.status === 'over') this.phase = 'over'
    }
  }
  /** A player who was away is heard again: back in the seat, if the turn has not come and gone. Tells everyone; returns whether it did. */
  private welcomeBack(m: Member): boolean {
    const at = this.members.indexOf(m)
    if (!m.away || !this.game || this.game.gone[at]) return false
    m.away = false
    this.extra.push({ k: 'back', id: m.id })
    this.changed()
    return true
  }

  /* --- play */
  draw(a: number, b: number): void {
    this.apply(this.me, a, b)
  }
  private apply(id: string, a: number, b: number, n = 0): void {
    const at = this.members.findIndex((m) => m.id === id)
    const res = this.game && this.phase === 'play' && at >= 0 ? playAct(this.game, at, a, b) : null
    if (!res || !res.ok) {
      const why: Refusal = res ? res.reason : 'over'
      if (id === this.me) {
        this.refusal = { n: ++this.refusalN, why }
        this.cache = { ...this.makeView() }
        this.listeners.forEach((f) => f())
      } else this.bus.send({ t: 'refuse', to: id, why, n })
      return
    }
    this.game = res.g
    this.events.push(...res.events)
    if (res.g.status === 'over') this.phase = 'over'
    this.sweep()
    this.changed()
  }

  /* --- the network */
  private onMessage(m: Msg): void {
    if (this.closed) return
    switch (m.t) {
      case 'probe':
        this.bus.send({ t: 'beat', host: this.me, ver: this.ver })
        break
      case 'hello':
        if (m.id !== this.me) this.hello(m.id, m.name)
        break
      case 'ping':
      case 'act': {
        const mem = this.members.find((x) => x.id === m.id)
        if (mem) {
          mem.seen = this.clock.now()
          this.welcomeBack(mem)
        }
        if (m.t === 'act' && m.id !== this.me) this.apply(m.id, m.a, m.b, m.n)
        break
      }
      case 'bye':
        this.drop(m.id)
        break
      default:
        break
    }
  }
  private schedule(): void {
    this.timer = this.clock.setTimeout(() => {
      if (this.closed) return
      this.bus.send({ t: 'beat', host: this.me, ver: this.ver })
      const now = this.clock.now()
      for (const m of [...this.members]) if (m.id !== this.me && now - m.seen > ABSENT_MS) this.drop(m.id)
      this.schedule()
    }, BEAT_MS)
  }
  leave(): void {
    if (this.closed) return
    this.bus.send({ t: 'closed', host: this.me })
    this.closed = true
    this.clock.clearTimeout(this.timer)
    this.off()
    this.bus.close()
  }
}

/* ----------------------------------------------------------------------------------------------- a player */

export class ClientSession implements Session {
  readonly isHost = false
  private snap: Snapshot | null = null
  private link: TableView['link'] = 'joining'
  private heard: number
  private host: string | null = null
  private refusal: TableView['refusal'] = null
  private waiting = false
  private sentAt = 0
  private actN = 0
  private resyncAt = 0
  private timer: unknown = null
  private startedAt: number
  private listeners = new Set<() => void>()
  private cache: TableView
  private off: () => void
  private closed = false

  constructor(
    readonly me: string,
    private name: string,
    private bus: Bus,
    private clock: Clock,
  ) {
    this.heard = clock.now()
    this.startedAt = clock.now()
    this.cache = this.makeView()
    this.off = bus.onMessage((m) => this.onMessage(m))
    this.sayHello()
    this.tick()
  }

  private makeView(): TableView {
    // a request that was never answered must not leave the board dead
    const waiting = this.waiting && this.clock.now() - this.sentAt < 4000
    return { me: this.me, isHost: false, link: this.link, snap: this.snap, refusal: this.refusal, waiting }
  }
  view(): TableView {
    return this.cache
  }
  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  private changed(): void {
    this.cache = this.makeView()
    this.listeners.forEach((f) => f())
  }
  private sayHello(): void {
    this.bus.send({ t: 'hello', id: this.me, name: this.name })
  }
  draw(a: number, b: number): void {
    if (this.closed || this.link !== 'ok') return
    this.waiting = true
    this.sentAt = this.clock.now()
    this.bus.send({ t: 'act', id: this.me, a, b, n: ++this.actN })
    this.changed()
  }

  private onMessage(m: Msg): void {
    if (this.closed) return
    switch (m.t) {
      case 'snap': {
        const s = m.s
        if (this.host !== null && s.host !== this.host) return
        if (this.snap && s.ver < this.snap.ver) return
        this.host = s.host
        this.heard = this.clock.now()
        const me = s.players.find((p) => p.id === this.me)
        if (me && me.gone) this.link = 'out'
        else if (me) {
          if (this.link === 'notfound') this.tick()
          if (this.link !== 'closed' && this.link !== 'out') this.link = 'ok'
        } else if (this.link === 'ok') this.link = 'out'
        if (this.snap === null || s.ver > this.snap.ver) this.waiting = false
        this.snap = s
        this.changed()
        break
      }
      case 'beat':
        if (this.host !== null && m.host !== this.host) return
        this.heard = this.clock.now()
        if (this.link === 'lost') this.link = 'ok'
        // a beat ahead of what this player knows: something was missed, ask again (not more than once a second)
        if ((!this.snap || m.ver > this.snap.ver) && this.clock.now() - this.resyncAt > 1000) {
          this.resyncAt = this.clock.now()
          this.sayHello()
        }
        this.changed()
        break
      case 'deny':
        if (m.to === this.me) {
          this.link = m.why
          this.stop()
          this.changed()
        }
        break
      case 'refuse':
        if (m.to === this.me) {
          this.refusal = { n: m.n, why: m.why }
          this.waiting = false
          this.changed()
        }
        break
      case 'closed':
        if (this.host === null || m.host === this.host) {
          this.link = 'closed'
          this.changed()
        }
        break
      default:
        break
    }
  }
  private stop(): void {
    this.clock.clearTimeout(this.timer)
    this.timer = null
  }
  private tick(): void {
    this.timer = this.clock.setTimeout(() => {
      if (this.closed) return
      const now = this.clock.now()
      this.timer = null
      if (this.link === 'joining') {
        // not let in yet: ask again, and give up after a while
        if (now - this.startedAt > JOIN_MS) {
          this.link = 'notfound'
          this.changed()
          return
        }
        this.sayHello()
      } else {
        this.bus.send({ t: 'ping', id: this.me })
        if (this.link === 'ok' && now - this.heard > LOST_MS) {
          this.link = 'lost'
          this.changed()
        } else if (this.waiting && now - this.sentAt >= 4000) this.changed()
      }
      this.tick()
    }, this.link === 'joining' ? 1500 : PING_MS)
  }
  leave(): void {
    if (this.closed) return
    this.bus.send({ t: 'bye', id: this.me })
    this.closed = true
    this.stop()
    this.off()
    this.bus.close()
  }
}

/** Is a room with this code already hosted? Asks on the bus and listens for a beat for a moment. */
export function probeRoom(bus: Bus, clock: Clock, ms = 1500): Promise<boolean> {
  return new Promise((resolve) => {
    let found = false
    const off = bus.onMessage((m) => {
      if (m.t === 'beat' || m.t === 'snap' || m.t === 'closed') found = true
    })
    bus.send({ t: 'probe' })
    clock.setTimeout(() => {
      off()
      resolve(found)
    }, ms)
  })
}
