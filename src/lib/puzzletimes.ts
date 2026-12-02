/** Which puzzles are solved and how fast, for Nurikabe, Hashi, Tic-Tac-Logic, Sudoku and Sum Sudoku, as pure functions (no screen, no storage in them).
 *
 *  A time is counted in tenths of a second. A puzzle that is solved has a record: its fastest time, or null where it was solved without a time that counts (a hint was used,
 *  or it was solved before times were kept). Putting two records of the same puzzle together keeps the faster time, so records from this browser and from an account can be
 *  joined in any order and as often as wanted. */

export const PUZZLE_GAMES = ['nurikabe', 'hashi', 'tic-tac-logic', 'sudoku', 'sum-sudoku', 'sumplete', 'nonogram'] as const
export type PuzzleGame = (typeof PUZZLE_GAMES)[number]
export const isPuzzleGame = (x: unknown): x is PuzzleGame => typeof x === 'string' && (PUZZLE_GAMES as readonly string[]).includes(x)

/** 24 hours in tenths of a second: the longest time kept (the database refuses a longer one) */
export const MAX_TIME = 864_000
/** what a puzzle's id looks like (the database checks the same) */
export const PUZZLE_ID = /^[a-z0-9][a-z0-9-]{0,39}$/

/** the solved puzzles, by id: the fastest time in tenths of a second, or null */
export type Records = Record<string, number | null>

export const isTime = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= MAX_TIME

/** the faster of two times; a time that is not there loses against one that is */
export function better(a: number | null | undefined, b: number | null | undefined): number | null {
  const x = isTime(a) ? a : null
  const y = isTime(b) ? b : null
  if (x === null) return y
  if (y === null) return x
  return Math.min(x, y)
}

/** all the records together: every puzzle solved in any of them, with its fastest time */
export function merge(...lists: Records[]): Records {
  const out: Records = {}
  for (const list of lists) for (const id of Object.keys(list)) out[id] = better(out[id], list[id])
  return out
}

const isObject = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x)

/** What was stored, or what the database answered, as records: an id that is none of the game's puzzles is dropped, and a time that is no time is no time. */
export function cleanRecords(raw: unknown, ids: readonly string[]): Records {
  const out: Records = {}
  if (!isObject(raw)) return out
  for (const id of ids) if (Object.prototype.hasOwnProperty.call(raw, id)) out[id] = isTime(raw[id]) ? (raw[id] as number) : null
  return out
}

/** The records as a browser keeps them: the list of solved ids (as it always was) and, apart from it, the times. A time counts only for a puzzle that is in the list. */
export function readRecords(solved: unknown, times: unknown, ids: readonly string[]): Records {
  const out: Records = {}
  if (!Array.isArray(solved)) return out
  const t = isObject(times) ? times : {}
  for (const id of solved) if (typeof id === 'string' && ids.includes(id)) out[id] = isTime(t[id]) ? (t[id] as number) : null
  return out
}

/** the times of the records, for storing beside the list of solved ids */
export function timesOf(records: Records): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [id, time] of Object.entries(records)) if (isTime(time)) out[id] = time
  return out
}

/** What of `local` an account that has `saved` does not have yet: a puzzle it does not know, or a faster time. */
export function without(local: Records, saved: Records): Records {
  const out: Records = {}
  for (const [id, time] of Object.entries(local)) {
    const known = Object.prototype.hasOwnProperty.call(saved, id)
    if (!known || better(saved[id], time) !== (isTime(saved[id]) ? saved[id] : null)) out[id] = time
  }
  return out
}

/** Is this time a new fastest one? A solve without a counted time never is; the first counted time always is. */
export const isNewBest = (time: number | null, before: number | null | undefined): boolean => isTime(time) && (!isTime(before) || time < before)

/** milliseconds on the clock as a time that can be kept */
export const toTenths = (ms: number): number => Math.min(MAX_TIME, Math.max(1, Math.floor((Number.isFinite(ms) ? ms : 0) / 100)))

const two = (n: number): string => String(n).padStart(2, '0')

/** a running clock: "0:07", "12:34", "1:02:03" */
export function formatClock(tenths: number): string {
  const s = Math.floor(Math.max(0, tenths) / 10)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return h > 0 ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`
}

/** a finished time, to the tenth, with the decimal mark of the language: "0:07.3" in English, "0:07,3" in Indonesian */
export const formatTime = (tenths: number, lang: string): string => `${formatClock(tenths)}${lang === 'id' ? ',' : '.'}${Math.floor(Math.max(0, tenths) % 10)}`
