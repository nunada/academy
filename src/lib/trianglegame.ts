/** The engine of Triangles: a pencil-and-paper game on a field of dots, as pure functions (nothing here knows about the screen or the network).
 *
 *  Players take turns to draw one straight line between two dots. A line may not cross another line, and may not pass through a dot it does not end in. A line
 *  that closes a triangle, three lines between three dots with no dot inside, scores it for the player who drew it (one line can close two). Once no line can be
 *  drawn any more, the player with the most points wins: one for each triangle, less one for the line that ends the game (`LAST_LINE`).
 *
 *  The dots lie on integers and every test of the geometry is an exact one (the sign of a cross product), except "does a line pass through a dot", which asks
 *  for a distance (a dot is drawn as a disc, and a line that cuts the disc touches it). Every board has exactly three dots in one straight line, so the long
 *  line from end to end passes through the middle dot and may not be drawn; no other line ever comes that close to a dot it does not end in (`newBoard`).
 *  That has a pleasant consequence the checker proves: with n dots, h of them on the outside (a dot in the middle of a straight side counts), every finished
 *  game has drawn exactly 3n - 3 - h lines and scored exactly 2n - 2 - h triangles (Euler's formula for a triangulation), however the players play. */

export type SizeId = 'small' | 'medium' | 'large'
export const SIZES: SizeId[] = ['small', 'medium', 'large']
export const DOTS: Record<SizeId, number> = { small: 9, medium: 12, large: 15 }
export const isSize = (x: unknown): x is SizeId => x === 'small' || x === 'medium' || x === 'large'

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 4
/** The field, in its own units. The screen scales it, and turns it on its side on a narrow one (see `turned`): the game does not know. */
export const FIELD_W = 1000
export const FIELD_H = 700
/** The radius of a dot, and how near a line may come to a dot it does not end in. */
export const DOT_R = 9
/** No two dots are nearer than this, per size. */
const MIN_GAP: Record<SizeId, number> = { small: 96, medium: 90, large: 84 }
/** The dots keep this far from the edge. */
const MARGIN = 46
/** The three dots in a row: the longest either of its two halves may be, in gaps (each half is at least one gap long). */
const ROW_REACH = 2.2
/** How far every dot lies from every segment between two other dots (a board is made so, the row of three apart), per size: larger than the dot, so no line ever touches one. The more dots,
 *  the less room there is to keep clear: these are about as much as a field of that many dots allows. */
const CLEAR: Record<SizeId, number> = { small: 26, medium: 17, large: 15 }

export interface Dot {
  x: number
  y: number
}
export interface Board {
  w: number
  h: number
  dots: Dot[]
}
export interface Line {
  a: number
  b: number
  /** the player who drew it */
  p: number
}
export interface Tri {
  a: number
  b: number
  c: number
  /** the player who closed it */
  p: number
}

/* ----------------------------------------------------------------------------------------------- geometry */

const cross = (o: Dot, a: Dot, b: Dot): number => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
const sign = (x: number): number => (x > 0 ? 1 : x < 0 ? -1 : 0)

/** The distance from p to the segment ab. */
function segDist(p: Dot, a: Dot, b: Dot): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len2 = dx * dx + dy * dy
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

/** Do the segments ab and cd cross (in a point that is inside both)? Segments that share a dot do not cross. */
function crosses(a: Dot, b: Dot, c: Dot, d: Dot): boolean {
  return sign(cross(a, b, c)) * sign(cross(a, b, d)) < 0 && sign(cross(c, d, a)) * sign(cross(c, d, b)) < 0
}

/** Is d strictly inside the triangle abc? */
function inside(a: Dot, b: Dot, c: Dot, d: Dot): boolean {
  const s1 = sign(cross(a, b, d))
  const s2 = sign(cross(b, c, d))
  const s3 = sign(cross(c, a, d))
  return s1 !== 0 && s1 === s2 && s2 === s3 && s1 === sign(cross(a, b, c))
}

/** The number of dots on the outside of the field, those on the edge of the convex hull (Andrew's monotone chain). A dot in the middle of a straight side counts:
 *  it has to be joined to both its neighbors along that side. */
export function hullSize(dots: Dot[]): number {
  const p = [...dots].sort((u, v) => u.x - v.x || u.y - v.y)
  if (p.length < 3) return p.length
  const half = (pts: Dot[]): Dot[] => {
    const h: Dot[] = []
    for (const q of pts) {
      while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) < 0) h.pop()
      h.push(q)
    }
    h.pop()
    return h
  }
  return half(p).length + half([...p].reverse()).length
}

/* ----------------------------------------------------------------------------------------------- what a board allows */

/** What follows from where the dots are. Every line is a pair of dots, numbered `edge`; `edgeOf[a * n + b]` finds it. */
export interface Geo {
  n: number
  /** the number of pairs of dots */
  m: number
  ea: number[]
  eb: number[]
  edgeOf: Int16Array
  /** a pair whose line would pass through another dot: never to be drawn */
  touch: Uint8Array
  /** the lines that cross this one (so cannot be drawn with it) */
  crossing: number[][]
  /** every empty triangle, as its three lines, and for each line the triangles it belongs to */
  tris: { a: number; b: number; c: number; e: [number, number, number] }[]
  triOf: number[][]
  hull: number
}

const geoCache = new Map<string, Geo>()
const boardKey = (b: Board): string => `${b.w}x${b.h}:${b.dots.map((d) => `${d.x},${d.y}`).join(';')}`

export function geoOf(board: Board): Geo {
  const key = boardKey(board)
  const hit = geoCache.get(key)
  if (hit) return hit
  const dots = board.dots
  const n = dots.length
  const edgeOf = new Int16Array(n * n).fill(-1)
  const ea: number[] = []
  const eb: number[] = []
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      edgeOf[a * n + b] = edgeOf[b * n + a] = ea.length
      ea.push(a)
      eb.push(b)
    }
  const m = ea.length
  const touch = new Uint8Array(m)
  for (let e = 0; e < m; e++) {
    for (let c = 0; c < n; c++) {
      if (c === ea[e] || c === eb[e]) continue
      if (segDist(dots[c], dots[ea[e]], dots[eb[e]]) <= DOT_R) {
        touch[e] = 1
        break
      }
    }
  }
  const crossing: number[][] = Array.from({ length: m }, () => [])
  for (let e = 0; e < m; e++) {
    if (touch[e]) continue
    for (let f = e + 1; f < m; f++) {
      if (touch[f]) continue
      if (crosses(dots[ea[e]], dots[eb[e]], dots[ea[f]], dots[eb[f]])) {
        crossing[e].push(f)
        crossing[f].push(e)
      }
    }
  }
  const tris: Geo['tris'] = []
  const triOf: number[][] = Array.from({ length: m }, () => [])
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++) {
        const e1 = edgeOf[a * n + b]
        const e2 = edgeOf[b * n + c]
        const e3 = edgeOf[a * n + c]
        if (touch[e1] || touch[e2] || touch[e3] || cross(dots[a], dots[b], dots[c]) === 0) continue
        let empty = true
        for (let d = 0; d < n && empty; d++) if (d !== a && d !== b && d !== c && inside(dots[a], dots[b], dots[c], dots[d])) empty = false
        if (!empty) continue
        const t = tris.length
        tris.push({ a, b, c, e: [e1, e2, e3] })
        triOf[e1].push(t)
        triOf[e2].push(t)
        triOf[e3].push(t)
      }
  const geo: Geo = { n, m, ea, eb, edgeOf, touch, crossing, tris, triOf, hull: hullSize(dots) }
  if (geoCache.size > 12) geoCache.delete(geoCache.keys().next().value as string)
  geoCache.set(key, geo)
  return geo
}

/** What a finished game on a board comes to: 3n - 3 - h lines and 2n - 2 - h triangles (h = dots on the outside). */
export const finalLines = (n: number, hull: number): number => 3 * n - 3 - hull
export const finalTriangles = (n: number, hull: number): number => 2 * n - 2 - hull

/* ----------------------------------------------------------------------------------------------- making a board */

/** A small seeded generator (mulberry32). */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Is p a place for one more dot? Not near another dot, and no dot (p included) within `clear` of a segment between two others. */
function fits(dots: Dot[], p: Dot, clear: number, gap: number): boolean {
  if (dots.some((d) => Math.hypot(d.x - p.x, d.y - p.y) < gap)) return false
  for (let i = 0; i < dots.length; i++)
    for (let j = i + 1; j < dots.length; j++) if (segDist(p, dots[i], dots[j]) < clear || segDist(dots[i], p, dots[j]) < clear || segDist(dots[j], p, dots[i]) < clear) return false
  return true
}

/** Three dots exactly on one straight line, in any direction: the middle one, and one on each side of it a whole number of the same small step away. */
function threeInARow(rand: () => number, gap: number): Dot[] {
  const fitsField = (d: Dot): boolean => d.x >= MARGIN && d.x < FIELD_W - MARGIN && d.y >= MARGIN && d.y < FIELD_H - MARGIN
  for (;;) {
    const angle = rand() * Math.PI
    const ux = Math.round(24 * Math.cos(angle))
    const uy = Math.round(24 * Math.sin(angle))
    const step = Math.hypot(ux, uy)
    const least = Math.ceil(gap / step)
    const most = Math.floor((ROW_REACH * gap) / step)
    const before = least + Math.floor(rand() * (most - least + 1))
    const after = least + Math.floor(rand() * (most - least + 1))
    const mx = MARGIN + Math.floor(rand() * (FIELD_W - 2 * MARGIN))
    const my = MARGIN + Math.floor(rand() * (FIELD_H - 2 * MARGIN))
    const row = [
      { x: mx - before * ux, y: my - before * uy },
      { x: mx, y: my },
      { x: mx + after * ux, y: my + after * uy },
    ]
    if (row.every(fitsField)) return row
  }
}

/** A field of dots. Three of them are in one straight line. The dots keep apart and clear of the edge, and apart from that row no dot lies near a line between
 *  two others: so every line but the long one of the row passes no other dot, and every game on a field ends with the same number of lines and triangles (see
 *  the top of the file). When no more dots fit, one of those placed after the row is taken away and the placing goes on. The same seed gives the same board. */
export function newBoard(size: SizeId, seed: number): Board {
  const want = DOTS[size]
  const clear = CLEAR[size]
  const gap = MIN_GAP[size]
  const rand = makeRng(seed)
  for (let round = 0; round < 30; round++) {
    const dots: Dot[] = threeInARow(rand, gap)
    const row = dots.length
    for (let step = 0; step < 6000 && dots.length < want; step++) {
      let placed = false
      for (let tries = 0; tries < 120 && !placed; tries++) {
        const p: Dot = { x: MARGIN + Math.floor(rand() * (FIELD_W - 2 * MARGIN)), y: MARGIN + Math.floor(rand() * (FIELD_H - 2 * MARGIN)) }
        if (fits(dots, p, clear, gap)) {
          dots.push(p)
          placed = true
        }
      }
      if (!placed && dots.length > row) dots.splice(row + Math.floor(rand() * (dots.length - row)), 1)
    }
    if (dots.length === want) return { w: FIELD_W, h: FIELD_H, dots }
  }
  throw new Error('no board')
}

/* ----------------------------------------------------------------------------------------------- the game */

/** What the line that ends the game costs the player who draws it. The number of lines of a field is fixed, so who draws the last one is settled by the dots and by
 *  who starts; that player gets about one triangle more than the others, and without this won 7 games in 10 between two equal players. With it, it is about half.
 *  A last line always closes a triangle or two, so it never scores less than nothing. */
export const LAST_LINE = 1

export interface Game {
  board: Board
  players: number
  lines: Line[]
  tris: Tri[]
  /** the points: a player's triangles, less `LAST_LINE` for the one whose line ended the game */
  scores: number[]
  /** a player who has left: skipped, and no longer a winner */
  gone: boolean[]
  turn: number
  status: 'play' | 'over'
}

export type Refusal = 'over' | 'turn' | 'bad' | 'same' | 'exists' | 'touches' | 'crosses'
export const REFUSALS: Refusal[] = ['over', 'turn', 'bad', 'same', 'exists', 'touches', 'crosses']

export type GameEvent =
  | { k: 'line'; p: number; a: number; b: number; closed: number }
  | { k: 'tri'; p: number; a: number; b: number; c: number }
  | { k: 'out'; p: number }
  | { k: 'over' }

export function newGame(board: Board, players: number, first = 0): Game {
  const g: Game = { board, players, lines: [], tris: [], scores: Array<number>(players).fill(0), gone: Array<boolean>(players).fill(false), turn: first % players, status: 'play' }
  return finish(g)
}

const lineSet = (g: Game, geo: Geo): Uint8Array => {
  const drawn = new Uint8Array(geo.m)
  for (const l of g.lines) drawn[geo.edgeOf[l.a * geo.n + l.b]] = 1
  return drawn
}

/** Why a line between dots a and b cannot be drawn now (not counting whose turn it is), or null if it can. */
export function whyNot(g: Game, a: number, b: number): Refusal | null {
  const n = g.board.dots.length
  if (g.status !== 'play') return 'over'
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= n || b >= n) return 'bad'
  if (a === b) return 'same'
  const geo = geoOf(g.board)
  const e = geo.edgeOf[a * n + b]
  const drawn = lineSet(g, geo)
  if (drawn[e]) return 'exists'
  if (geo.touch[e]) return 'touches'
  for (const f of geo.crossing[e]) if (drawn[f]) return 'crosses'
  return null
}

/** Every line that can be drawn now, as pairs of dots (the smaller number first). */
export function legalMoves(g: Game): [number, number][] {
  if (g.status !== 'play') return []
  const geo = geoOf(g.board)
  const drawn = lineSet(g, geo)
  const blocked = new Uint8Array(geo.m)
  for (let e = 0; e < geo.m; e++) if (drawn[e]) for (const f of geo.crossing[e]) blocked[f] = 1
  const out: [number, number][] = []
  for (let e = 0; e < geo.m; e++) if (!drawn[e] && !geo.touch[e] && !blocked[e]) out.push([geo.ea[e], geo.eb[e]])
  return out
}

const nextPlayer = (g: Game, from: number): number => {
  for (let k = 1; k <= g.players; k++) {
    const p = (from + k) % g.players
    if (!g.gone[p]) return p
  }
  return from
}

/** After a move: is the game over (no line can be drawn, or fewer than two players are left)? */
function finish(g: Game): Game {
  if (g.status === 'over') return g
  const active = g.gone.filter((x) => !x).length
  if (active < 2 || legalMoves(g).length === 0) return { ...g, status: 'over' }
  return g
}

export type ActResult = { ok: true; g: Game; events: GameEvent[] } | { ok: false; reason: Refusal }

/** Player p draws a line between dots a and b. Anything the rules refuse leaves the game as it was. */
export function act(g: Game, p: number, a: number, b: number): ActResult {
  if (g.status !== 'play') return { ok: false, reason: 'over' }
  if (p !== g.turn || g.gone[p]) return { ok: false, reason: 'turn' }
  const why = whyNot(g, a, b)
  if (why) return { ok: false, reason: why }
  const geo = geoOf(g.board)
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const e = geo.edgeOf[lo * geo.n + hi]
  const drawn = lineSet(g, geo)
  const events: GameEvent[] = []
  const tris = g.tris.slice()
  let closed = 0
  for (const t of geo.triOf[e]) {
    const tri = geo.tris[t]
    if (tri.e.every((f) => f === e || drawn[f])) {
      tris.push({ a: tri.a, b: tri.b, c: tri.c, p })
      closed++
    }
  }
  events.push({ k: 'line', p, a: lo, b: hi, closed })
  for (const t of tris.slice(g.tris.length)) events.push({ k: 'tri', p, a: t.a, b: t.b, c: t.c })
  const scores = g.scores.slice()
  scores[p] += closed
  let next: Game = { ...g, lines: [...g.lines, { a: lo, b: hi, p }], tris, scores, turn: nextPlayer(g, p) }
  next = finish(next)
  if (next.status === 'over') {
    if (closed > 0) scores[p] -= LAST_LINE
    events.push({ k: 'over' })
  }
  return { ok: true, g: next, events }
}

/** A player leaves: skipped from now on. With fewer than two left the game is over. */
export function removePlayer(g: Game, p: number): { g: Game; events: GameEvent[] } {
  if (g.status !== 'play' || g.gone[p]) return { g, events: [] }
  const gone = g.gone.slice()
  gone[p] = true
  let next: Game = { ...g, gone, turn: g.turn === p ? nextPlayer({ ...g, gone }, p) : g.turn }
  const events: GameEvent[] = [{ k: 'out', p }]
  next = finish(next)
  if (next.status === 'over') events.push({ k: 'over' })
  return { g: next, events }
}

/** Where each player stands, best first: those still in the game by their points (equal numbers share a rank), then those who left. */
export function standings(g: Game): { p: number; rank: number; score: number }[] {
  const order = Array.from({ length: g.players }, (_, p) => p).sort((x, y) => Number(g.gone[x]) - Number(g.gone[y]) || g.scores[y] - g.scores[x] || x - y)
  return order.map((p, i) => {
    const before = order.slice(0, i).find((q) => g.gone[q] === g.gone[p] && g.scores[q] === g.scores[p])
    return { p, rank: before === undefined ? i + 1 : order.indexOf(before) + 1, score: g.scores[p] }
  })
}

/** The player whose line ended the game, and so lost `LAST_LINE` for it; null while the game is on, and when it ended because players left. */
export function lastLineBy(g: Game): number | null {
  return g.status === 'over' && g.lines.length > 0 && remaining(g).lines === 0 ? g.lines[g.lines.length - 1].p : null
}

/** How many lines and triangles are still to come when every line can be drawn (the usual case): `finalLines`/`finalTriangles` minus what is there. */
export function remaining(g: Game): { lines: number; triangles: number } {
  const geo = geoOf(g.board)
  return { lines: Math.max(0, finalLines(geo.n, geo.hull) - g.lines.length), triangles: Math.max(0, finalTriangles(geo.n, geo.hull) - g.tris.length) }
}

/* ----------------------------------------------------------------------------------------------- the computer */

export type Strength = 'easy' | 'medium' | 'hard'
export const STRENGTHS: Strength[] = ['easy', 'medium', 'hard']
export const isStrength = (x: unknown): x is Strength => x === 'easy' || x === 'medium' || x === 'hard'

/** The game as a search sees it: lines drawn and undone one at a time, the number of drawn lines that cross each line kept up to date. */
class Search {
  readonly drawn: Uint8Array
  readonly blocked: Int16Array
  readonly seen: Uint8Array
  hash1 = 0
  hash2 = 0
  constructor(
    readonly geo: Geo,
    g: Game,
    private z1: Int32Array,
    private z2: Int32Array,
  ) {
    this.drawn = new Uint8Array(geo.m)
    this.blocked = new Int16Array(geo.m)
    this.seen = new Uint8Array(geo.tris.length)
    for (const l of g.lines) this.draw(geo.edgeOf[l.a * geo.n + l.b])
  }
  legal(e: number): boolean {
    return !this.drawn[e] && !this.geo.touch[e] && this.blocked[e] === 0
  }
  /** the triangles that drawing e would close */
  gain(e: number): number {
    let n = 0
    for (const t of this.geo.triOf[e]) if (this.seen[t] === 2) n++
    return n
  }
  draw(e: number): void {
    this.drawn[e] = 1
    for (const f of this.geo.crossing[e]) this.blocked[f]++
    for (const t of this.geo.triOf[e]) this.seen[t]++
    this.hash1 ^= this.z1[e]
    this.hash2 ^= this.z2[e]
  }
  undo(e: number): void {
    this.drawn[e] = 0
    for (const f of this.geo.crossing[e]) this.blocked[f]--
    for (const t of this.geo.triOf[e]) this.seen[t]--
    this.hash1 ^= this.z1[e]
    this.hash2 ^= this.z2[e]
  }
  moves(): number[] {
    const out: number[] = []
    for (let e = 0; e < this.geo.m; e++) if (this.legal(e)) out.push(e)
    return out
  }
  private memo = new Map<number, number>()
  private nodes = 0
  /** For each of the moves, what it is worth to the player making it against a best-playing opponent: (their triangles - the other's) from here to the end. Null if
   *  the search is bigger than `limit` positions. `LAST_LINE` is left out: whoever draws the last line, it is the same player after every move, so the best moves
   *  are the same. */
  solve(moves: number[], limit: number): Map<number, number> | null {
    this.memo.clear()
    this.nodes = 0
    const go = (): number => {
      const key = this.hash1 * 2097152 + (this.hash2 & 0x1fffff)
      const seen = this.memo.get(key)
      if (seen !== undefined) return seen
      if (++this.nodes > limit) throw new Error('budget')
      let best = -1e9
      let any = false
      for (let e = 0; e < this.geo.m; e++) {
        if (!this.legal(e)) continue
        any = true
        const gain = this.gain(e)
        this.draw(e)
        const v = gain - go()
        this.undo(e)
        if (v > best) best = v
      }
      const value = any ? best : 0
      this.memo.set(key, value)
      return value
    }
    const out = new Map<number, number>()
    try {
      for (const e of moves) {
        const gain = this.gain(e)
        this.draw(e)
        let v: number
        try {
          v = gain - go()
        } finally {
          this.undo(e)
        }
        out.set(e, v)
      }
      return out
    } catch {
      return null
    }
  }
}

const zobrist = (m: number, seed: number): Int32Array => {
  const r = makeRng(seed)
  return Int32Array.from({ length: m }, () => Math.floor(r() * 2 ** 32) | 0)
}
const ZCACHE = new Map<number, [Int32Array, Int32Array]>()
const zFor = (m: number): [Int32Array, Int32Array] => {
  let z = ZCACHE.get(m)
  if (!z) ZCACHE.set(m, (z = [zobrist(m, 0x1234567), zobrist(m, 0x7654321)]))
  return z
}

/** How many lines have to be left before the computer on its hardest plays the rest of the game out exactly. */
export const EXACT_LINES = 16
const EXACT_BUDGET = 300000

/** The line the player to move draws. Easy plays at random but often takes a triangle that is there; medium takes what it gains and does not give the other
 *  player a triangle when it can help it (one move ahead); hard does that too and, near the end, plays the rest of the game out exactly. Only two-player
 *  games are played for (the computer is one of two). Returns null if no line can be drawn. */
export function choose(g: Game, strength: Strength, rand: () => number): [number, number] | null {
  if (g.status !== 'play') return null
  const geo = geoOf(g.board)
  const [z1, z2] = zFor(geo.m)
  const s = new Search(geo, g, z1, z2)
  const moves = s.moves()
  if (moves.length === 0) return null
  const pick = (list: number[]): [number, number] => {
    const e = list[Math.floor(rand() * list.length)]
    return [geo.ea[e], geo.eb[e]]
  }
  if (strength === 'easy') {
    const scoring = moves.filter((e) => s.gain(e) > 0)
    return scoring.length && rand() < 0.65 ? pick(scoring) : pick(moves)
  }
  const score = (e: number): number => {
    const gain = s.gain(e)
    s.draw(e)
    let worst = 0
    for (let f = 0; f < geo.m; f++) if (s.legal(f)) worst = Math.max(worst, s.gain(f))
    s.undo(e)
    return gain - worst
  }
  if (strength === 'hard' && g.players === 2) {
    const left = Math.max(0, finalLines(geo.n, geo.hull) - g.lines.length)
    if (left <= EXACT_LINES) {
      const r = s.solve(moves, EXACT_BUDGET)
      if (r) {
        let best = -1e9
        let top: number[] = []
        for (const e of moves) {
          const v = r.get(e) as number
          if (v > best) {
            best = v
            top = [e]
          } else if (v === best) top.push(e)
        }
        return pick(top)
      }
    }
  }
  let best = -1e9
  let top: number[] = []
  for (const e of moves) {
    const v = score(e)
    if (v > best) {
      best = v
      top = [e]
    } else if (v === best) top.push(e)
  }
  return pick(top)
}
