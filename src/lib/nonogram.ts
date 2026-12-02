/** Nonograms, as a pure engine (no screen in it).
 *
 *  A grid has a list of numbers beside every row and above every column. Each number is the length of a run of filled cells in that line, in order, with at least one empty cell
 *  between two runs ("3 1" is three filled, a gap, one filled). Fill the cells so that every row and every column shows its numbers. A good puzzle has one answer, found by
 *  reasoning on one line at a time, never by guessing.
 *
 *  Here: the puzzle and its picture (`parsePuzzle`), what a player has marked (`Mark`), the rules checked on it (`analyze`), the one-line reasoning (`lineCan`), a solver that
 *  counts answers (`solvePuzzle`: the generator and the checker use it) and the deductions that follow from what is marked (`deduce`: what the hint uses). */

export const BLANK = 0
export const FILL = 1
export const CROSS = 2
/** what is on a cell: nothing yet, filled, or crossed (known to be empty) */
export type Mark = 0 | 1 | 2

export interface Puzzle {
  id: string
  w: number
  h: number
  /** the numbers of each row (top to bottom) and of each column (left to right); a line with nothing filled has no numbers */
  rowClues: number[][]
  colClues: number[][]
  /** the picture: FILL or CROSS on every cell */
  solution: Mark[]
}

/** the runs of filled cells in a line */
export function cluesOf(filled: readonly boolean[]): number[] {
  const out: number[] = []
  let run = 0
  for (const f of filled) {
    if (f) run++
    else if (run > 0) {
      out.push(run)
      run = 0
    }
  }
  if (run > 0) out.push(run)
  return out
}

/** `rows`: the picture, a row each, "#" filled and "." empty. The numbers come from the picture. */
export function parsePuzzle(id: string, rows: readonly string[]): Puzzle {
  const h = rows.length
  if (h < 2) throw new Error(`${id}: ${h} rows`)
  const w = rows[0].length
  if (w < 2) throw new Error(`${id}: ${w} columns`)
  const solution: Mark[] = []
  for (let y = 0; y < h; y++) {
    if (!/^[#.]+$/.test(rows[y]) || rows[y].length !== w) throw new Error(`${id}: row ${y + 1} is not ${w} of # and .`)
    for (let x = 0; x < w; x++) solution.push(rows[y][x] === '#' ? FILL : CROSS)
  }
  const rowClues = Array.from({ length: h }, (_, y) => cluesOf(Array.from({ length: w }, (_, x) => solution[y * w + x] === FILL)))
  const colClues = Array.from({ length: w }, (_, x) => cluesOf(Array.from({ length: h }, (_, y) => solution[y * w + x] === FILL)))
  return { id, w, h, rowClues, colClues, solution }
}

export interface Line {
  cells: number[]
  clue: number[]
}
/** every row, then every column */
export function lines(p: Puzzle): Line[] {
  const out: Line[] = []
  for (let y = 0; y < p.h; y++) out.push({ cells: Array.from({ length: p.w }, (_, x) => y * p.w + x), clue: p.rowClues[y] })
  for (let x = 0; x < p.w; x++) out.push({ cells: Array.from({ length: p.h }, (_, y) => y * p.w + x), clue: p.colClues[x] })
  return out
}
/** the index in `lines` of the row and of the column of a cell */
export const rowLine = (p: Puzzle, cell: number): number => Math.floor(cell / p.w)
export const colLine = (p: Puzzle, cell: number): number => p.h + (cell % p.w)

/* ---------------------------------------------------------------------------------------------------- one line */

/** What one line allows, given what is known of its cells (`s`: -1 not known, 0 empty, 1 filled) and its numbers: for every cell, can it be filled in some way that keeps the
 *  numbers and what is known, and can it be empty. Null when there is no way at all. */
export function lineCan(s: ArrayLike<number>, clue: readonly number[]): { canFill: boolean[]; canEmpty: boolean[] } | null {
  const n = s.length
  const k = clue.length
  /** the block of length L fits at i: inside the line, and no cell of it is known to be empty */
  const fits = (i: number, L: number): boolean => {
    if (i + L > n) return false
    for (let c = i; c < i + L; c++) if (s[c] === 0) return false
    return true
  }
  // back[i][j]: from a place where a block may start (cell i), with j blocks placed, the rest of the line can be completed
  const back: boolean[][] = Array.from({ length: n + 2 }, () => new Array<boolean>(k + 1).fill(false))
  back[n][k] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let j = 0; j <= k; j++) {
      let v = s[i] !== 1 && back[i + 1][j]
      if (!v && j < k) {
        const L = clue[j]
        if (fits(i, L)) v = i + L === n ? j + 1 === k : s[i + L] !== 1 && back[i + L + 1][j + 1]
      }
      back[i][j] = v
    }
  }
  if (!back[0][0]) return null
  const canFill = new Array<boolean>(n).fill(false)
  const canEmpty = new Array<boolean>(n).fill(false)
  // fore[i][j]: a place where a block may start (cell i - 1 is empty, or i is 0) can be reached with j blocks placed
  const fore: boolean[][] = Array.from({ length: n + 2 }, () => new Array<boolean>(k + 1).fill(false))
  fore[0][0] = true
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= k; j++) {
      if (!fore[i][j] || i === n) continue
      if (s[i] !== 1) {
        fore[i + 1][j] = true
        if (back[i + 1][j]) canEmpty[i] = true
      }
      if (j < k && fits(i, clue[j])) {
        const end = i + clue[j]
        if (end === n) {
          if (j + 1 === k) for (let c = i; c < end; c++) canFill[c] = true
        } else if (s[end] !== 1) {
          fore[end + 1][j + 1] = true
          if (back[end + 1][j + 1]) {
            for (let c = i; c < end; c++) canFill[c] = true
            canEmpty[end] = true
          }
        }
      }
    }
  }
  return { canFill, canEmpty }
}

/* ---------------------------------------------------------------------------------------------------- the rules, on what is marked */

export type LineStatus =
  /** the filled cells make exactly the numbers of the line */
  | 'ok'
  /** no way to complete the line keeps what is marked: a mistake */
  | 'bad'
  /** not yet */
  | 'open'

export interface LineInfo {
  clue: number[]
  /** how many cells are filled in it now, and how many the numbers ask for */
  filled: number
  needed: number
  status: LineStatus
}
export interface Analysis {
  lines: LineInfo[]
  /** every line shows exactly its numbers */
  solved: boolean
}

export function analyze(p: Puzzle, marks: readonly Mark[]): Analysis {
  const info: LineInfo[] = lines(p).map((l) => {
    const filled = l.cells.filter((c) => marks[c] === FILL).length
    const needed = l.clue.reduce((a, b) => a + b, 0)
    const same = (() => {
      const got = cluesOf(l.cells.map((c) => marks[c] === FILL))
      return got.length === l.clue.length && got.every((v, i) => v === l.clue[i])
    })()
    let status: LineStatus
    if (same) status = 'ok'
    else status = lineCan(l.cells.map((c) => (marks[c] === FILL ? 1 : marks[c] === CROSS ? 0 : -1)), l.clue) === null ? 'bad' : 'open'
    return { clue: l.clue, filled, needed, status }
  })
  return { lines: info, solved: info.every((l) => l.status === 'ok') }
}

/* ---------------------------------------------------------------------------------------------------- the solver */

/** -1 not decided, 0 empty, 1 filled */
type St = Int8Array

export interface Forced {
  cell: number
  /** FILL or CROSS */
  mark: Mark
  /** the row or the column (an index of `lines`) that decided it, by itself */
  line: number
}

/** Reasoning on one line at a time, until nothing more follows. Returns how many rounds (a round looks at every line) changed something, or false when what is decided can not be
 *  completed. `trace` gets every cell that was decided, in order. */
function propagate(st: St, all: Line[], trace?: Forced[]): number | false {
  let rounds = 0
  for (let guard = 0; guard < 100000; guard++) {
    let changed = false
    for (let li = 0; li < all.length; li++) {
      const line = all[li]
      const can = lineCan(line.cells.map((c) => st[c]), line.clue)
      if (!can) return false
      for (let k = 0; k < line.cells.length; k++) {
        const c = line.cells[k]
        if (st[c] !== -1) continue
        if (can.canFill[k] && !can.canEmpty[k]) {
          st[c] = 1
          changed = true
          trace?.push({ cell: c, mark: FILL, line: li })
        } else if (can.canEmpty[k] && !can.canFill[k]) {
          st[c] = 0
          changed = true
          trace?.push({ cell: c, mark: CROSS, line: li })
        }
      }
    }
    if (!changed) return rounds
    rounds++
  }
  return rounds
}

export interface SolveResult {
  /** how many answers were found, up to the limit */
  count: number
  /** the first answer found */
  solution: Mark[] | null
  /** how many positions the search looked at: 1 means one line at a time decides everything, never a guess */
  nodes: number
  /** how many rounds of looking at every line it took (at the start, before any guess): the more, the longer the chain of reasoning */
  rounds: number
  /** the search was stopped by the limit on positions before it was done */
  exhausted: boolean
}

export function solvePuzzle(p: Puzzle, limit = 2, maxNodes = 200_000): SolveResult {
  const res: SolveResult = { count: 0, solution: null, nodes: 0, rounds: 0, exhausted: false }
  const all = lines(p)
  const search = (st: St): void => {
    if (res.count >= limit || res.exhausted) return
    res.nodes++
    if (res.nodes > maxNodes) {
      res.exhausted = true
      return
    }
    const r = propagate(st, all)
    if (r === false) return
    if (res.nodes === 1) res.rounds = r
    const pick = st.indexOf(-1)
    if (pick < 0) {
      res.count++
      if (!res.solution) res.solution = Array.from(st, (v) => (v === 1 ? FILL : CROSS) as Mark)
      return
    }
    for (const v of [1, 0]) {
      const next = st.slice()
      next[pick] = v
      search(next)
      if (res.count >= limit || res.exhausted) return
    }
  }
  search(new Int8Array(p.w * p.h).fill(-1))
  return res
}

/** What follows from what is marked, by one row or one column at a time: the cells that are not marked but must be filled, or must be empty. `ok` is false when what is marked
 *  can not be completed. The first one in `cells` is decided by its row or its column alone, whatever else is not known yet. */
export function deduce(p: Puzzle, marks: readonly Mark[]): { ok: boolean; cells: Forced[] } {
  const st = Int8Array.from(marks, (m) => (m === BLANK ? -1 : m === CROSS ? 0 : 1))
  const cells: Forced[] = []
  if (propagate(st, lines(p), cells) === false) return { ok: false, cells: [] }
  return { ok: true, cells }
}

/* ---------------------------------------------------------------------------------------------------- progress */

/** The puzzles that are solved. A puzzle is solved or not: nothing is counted. */
export type Progress = Record<string, true>

/** What was stored (a list of ids): anything that is not the id of a puzzle is dropped. */
export function parseProgress(raw: unknown, ids: readonly string[]): Progress {
  const out: Progress = {}
  if (!Array.isArray(raw)) return out
  for (const id of raw) if (typeof id === 'string' && ids.includes(id)) out[id] = true
  return out
}

/** The next mark when a cell is pressed: nothing, filled, crossed, nothing again. */
export const nextMark = (m: Mark): Mark => (m === BLANK ? FILL : m === FILL ? CROSS : BLANK)
