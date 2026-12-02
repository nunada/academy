/** Sumplete, as a pure engine (no screen in it).
 *
 *  A grid holds a digit from 1 to 9 in every cell, and every row and every column has a number beside it. Cross out some of the digits so that the digits left in every row add up
 *  to that row's number, and the digits left in every column add up to that column's number. A good puzzle has one way to do it, found by reasoning, never by guessing.
 *
 *  Here: the puzzle and its answer (`parsePuzzle`), what a player has marked (`Mark`), the rules checked on it (`analyze`), a solver that counts answers (`solvePuzzle`:
 *  the generator and the checker use it) and the deductions that follow from what is marked (`deduce`: what the hint uses). */

export const BLANK = 0
export const DEL = 1
export const KEEP = 2
/** what is on a cell: nothing yet, crossed out, or circled (a digit the player is sure of; it counts, like a digit with no mark) */
export type Mark = 0 | 1 | 2

export interface Puzzle {
  id: string
  w: number
  h: number
  /** the digits, row by row */
  nums: number[]
  /** the number beside each row, and the number above each column */
  rowSum: number[]
  colSum: number[]
  /** the answer: DEL or KEEP on every cell */
  solution: Mark[]
}

/** `rows`: the digits, a row each (a string of 1-9). `sol`: the answer, a row each, of K (keep the digit) and D (cross it out). The numbers beside the lines come from the answer. */
export function parsePuzzle(id: string, rows: readonly string[], sol: readonly string[]): Puzzle {
  const h = rows.length
  if (h < 2 || sol.length !== h) throw new Error(`${id}: ${h} rows of digits and ${sol.length} rows of answer`)
  const w = rows[0].length
  if (w < 2) throw new Error(`${id}: ${w} columns`)
  const nums: number[] = []
  const solution: Mark[] = []
  const rowSum = new Array<number>(h).fill(0)
  const colSum = new Array<number>(w).fill(0)
  for (let y = 0; y < h; y++) {
    if (!/^[1-9]+$/.test(rows[y]) || rows[y].length !== w) throw new Error(`${id}: row ${y + 1} is not ${w} digits from 1 to 9`)
    if (!/^[KD]+$/.test(sol[y]) || sol[y].length !== w) throw new Error(`${id}: row ${y + 1} of the answer is not ${w} of K and D`)
    for (let x = 0; x < w; x++) {
      const v = Number(rows[y][x])
      const keep = sol[y][x] === 'K'
      nums.push(v)
      solution.push(keep ? KEEP : DEL)
      if (keep) {
        rowSum[y] += v
        colSum[x] += v
      }
    }
  }
  return { id, w, h, nums, rowSum, colSum, solution }
}

export interface Line {
  cells: number[]
  target: number
}
/** every row, then every column */
export function lines(p: Puzzle): Line[] {
  const out: Line[] = []
  for (let y = 0; y < p.h; y++) out.push({ cells: Array.from({ length: p.w }, (_, x) => y * p.w + x), target: p.rowSum[y] })
  for (let x = 0; x < p.w; x++) out.push({ cells: Array.from({ length: p.h }, (_, y) => y * p.w + x), target: p.colSum[x] })
  return out
}
/** the index in `lines` of the row and of the column of a cell */
export const rowLine = (p: Puzzle, cell: number): number => Math.floor(cell / p.w)
export const colLine = (p: Puzzle, cell: number): number => p.h + (cell % p.w)

/* ---------------------------------------------------------------------------------------------------- the rules, on what is marked */

export type LineStatus =
  /** the digits that are not crossed out add up to the number */
  | 'ok'
  /** the circled digits alone add up to more than the number: a mistake */
  | 'over'
  /** too much is crossed out: what is left is less than the number, and no digit can come back by itself: a mistake */
  | 'short'
  /** more to cross out */
  | 'open'

export interface LineInfo {
  target: number
  /** what the digits that are not crossed out add up to */
  sum: number
  /** what the circled digits add up to */
  kept: number
  status: LineStatus
}
export interface Analysis {
  lines: LineInfo[]
  /** every line adds up */
  solved: boolean
}

export function analyze(p: Puzzle, marks: readonly Mark[]): Analysis {
  const info: LineInfo[] = lines(p).map((l) => {
    let sum = 0
    let kept = 0
    for (const c of l.cells) {
      if (marks[c] !== DEL) sum += p.nums[c]
      if (marks[c] === KEEP) kept += p.nums[c]
    }
    const status: LineStatus = kept > l.target ? 'over' : sum < l.target ? 'short' : sum === l.target ? 'ok' : 'open'
    return { target: l.target, sum, kept, status }
  })
  return { lines: info, solved: info.every((l) => l.sum === l.target) }
}

/* ---------------------------------------------------------------------------------------------------- the solver */

/** -1 not decided, 0 crossed out, 1 kept */
type St = Int8Array

interface Forced {
  cell: number
  /** DEL or KEEP */
  mark: Mark
  /** the row or the column (an index of `lines`) whose number decided it, by itself */
  line: number
}

/** Deductions that are always right, until none is left: a digit that can not be kept (or can not be crossed out) in a line, without that line failing to reach its number. False
 *  when what is decided can not be completed. `trace` gets every cell that was decided, in order. */
function propagate(p: Puzzle, st: St, all: Line[], trace?: Forced[]): boolean {
  for (let guard = 0; guard < 100000; guard++) {
    let changed = false
    for (let li = 0; li < all.length; li++) {
      const line = all[li]
      let need = line.target
      const open: number[] = []
      for (const c of line.cells) {
        if (st[c] === 1) need -= p.nums[c]
        else if (st[c] === -1) open.push(c)
      }
      if (need < 0) return false
      if (open.length === 0) {
        if (need !== 0) return false
        continue
      }
      // ways[s]: in how many ways do the open digits make s (s up to need)
      const ways = new Array<number>(need + 1).fill(0)
      ways[0] = 1
      for (const c of open) for (let s = need; s >= p.nums[c]; s--) ways[s] += ways[s - p.nums[c]]
      if (ways[need] === 0) return false
      for (const c of open) {
        const v = p.nums[c]
        // the ways that do not use this digit: ways[s] = without[s] + without[s - v]
        const without = new Array<number>(need + 1).fill(0)
        for (let s = 0; s <= need; s++) without[s] = ways[s] - (s >= v ? without[s - v] : 0)
        const keepOk = need >= v && without[need - v] > 0
        const delOk = without[need] > 0
        if (!keepOk && !delOk) return false
        if (keepOk && delOk) continue
        st[c] = keepOk ? 1 : 0
        changed = true
        trace?.push({ cell: c, mark: keepOk ? KEEP : DEL, line: li })
        // the line is now decided differently: look at it again from the start
        break
      }
    }
    if (!changed) return true
  }
  return true
}

export interface SolveResult {
  /** how many answers were found, up to the limit */
  count: number
  /** the first answer found */
  solution: Mark[] | null
  /** how many positions the search looked at: 1 means the numbers alone decide everything, never a guess */
  nodes: number
  /** the search was stopped by the limit on positions before it was done */
  exhausted: boolean
}

export function solvePuzzle(p: Puzzle, limit = 2, maxNodes = 200_000): SolveResult {
  const res: SolveResult = { count: 0, solution: null, nodes: 0, exhausted: false }
  const all = lines(p)
  const search = (st: St): void => {
    if (res.count >= limit || res.exhausted) return
    res.nodes++
    if (res.nodes > maxNodes) {
      res.exhausted = true
      return
    }
    if (!propagate(p, st, all)) return
    // the line with the fewest digits still open, and its largest open digit
    let pick = -1
    let fewest = Infinity
    for (const line of all) {
      const open = line.cells.filter((c) => st[c] === -1)
      if (open.length > 0 && open.length < fewest) {
        fewest = open.length
        pick = open.reduce((a, b) => (p.nums[b] > p.nums[a] ? b : a))
      }
    }
    if (pick < 0) {
      res.count++
      if (!res.solution) res.solution = Array.from(st, (v) => (v === 1 ? KEEP : DEL) as Mark)
      return
    }
    for (const v of [1, 0]) {
      const next = st.slice()
      next[pick] = v
      search(next)
      if (res.count >= limit || res.exhausted) return
    }
  }
  search(new Int8Array(p.nums.length).fill(-1))
  return res
}

/** What follows from what is marked, by one row or one column at a time: the digits that are not marked but can only be kept, or only be crossed out. `ok` is false when what
 *  is marked can not be completed. The first one in `cells` is decided by its row or its column alone, whatever else is not known yet. */
export function deduce(p: Puzzle, marks: readonly Mark[]): { ok: boolean; cells: Forced[] } {
  const st = Int8Array.from(marks, (m) => (m === BLANK ? -1 : m === DEL ? 0 : 1))
  const cells: Forced[] = []
  if (!propagate(p, st, lines(p), cells)) return { ok: false, cells: [] }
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

/** The next mark when a cell is pressed: nothing, crossed out, circled, nothing again. */
export const nextMark = (m: Mark): Mark => (m === BLANK ? DEL : m === DEL ? KEEP : BLANK)
