import { useCallback, useEffect, useRef, type MutableRefObject } from 'react'
import type { PlayClock } from './useStopwatch'

/** The game that is being played, kept in this browser, so that a phone that turns its screen off, a tab the browser throws away, or an app that is closed does not lose it.
 *  One save per game, under `nunada.save.<game>`; it is dropped when the game is won or left, and after two weeks. Nothing here is sent anywhere. */

const PREFIX = 'nunada.save.'
const MAX_AGE = 14 * 24 * 3600 * 1000

interface Envelope {
  v: 1
  at: number
  data: unknown
}

/** the numbers of the exact games are BigInt, which JSON cannot hold: they are written as `{"$big":"123"}` */
const replacer = (_: string, v: unknown): unknown => (typeof v === 'bigint' ? { $big: v.toString() } : v)
const reviver = (_: string, v: unknown): unknown => {
  if (v && typeof v === 'object' && '$big' in v && typeof (v as { $big: unknown }).$big === 'string' && Object.keys(v).length === 1) {
    try {
      return BigInt((v as { $big: string }).$big)
    } catch {
      return null
    }
  }
  return v
}

export function readSave(game: string): unknown | null {
  try {
    const raw = localStorage.getItem(PREFIX + game)
    if (!raw) return null
    const e = JSON.parse(raw, reviver) as Partial<Envelope> | null
    if (!e || e.v !== 1 || typeof e.at !== 'number' || Date.now() - e.at > MAX_AGE || e.at > Date.now() + 60_000) return null
    return e.data ?? null
  } catch {
    return null
  }
}

export function writeSave(game: string, data: unknown): void {
  try {
    localStorage.setItem(PREFIX + game, JSON.stringify({ v: 1, at: Date.now(), data } satisfies Envelope, replacer))
  } catch {
    // a full or blocked store: the game just is not kept
  }
}

export function clearSave(game: string): void {
  try {
    localStorage.removeItem(PREFIX + game)
  } catch {
    // nothing to remove
  }
}

/** Keeps a save up to date while the player is in a game: after every move (call `touch`), when the page is hidden and when it goes away. */
export function useSaveOnLeave(write: () => void): void {
  const latest = useRef(write)
  latest.current = write
  useEffect(() => {
    const now = () => latest.current()
    const hidden = () => document.visibilityState === 'hidden' && now()
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', now)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', now)
    }
  }, [])
}

/* ------------------------------------------------------------------------------------------------ the board puzzles */

/** What the puzzles with a clock and a board keep: which puzzle, the time, whether a hint was used, and the board as lists of whole numbers. */
export interface PuzzleSave {
  id: string
  elapsed: number
  hinted: boolean
  parts: Record<string, number[]>
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= -1 && v < 4096

/** The puzzle that was being played, if there is a save. */
export function savedPuzzleId(game: string): string | null {
  const d = readSave(game) as Partial<PuzzleSave> | null
  return d && typeof d.id === 'string' ? d.id : null
}

/** The save of this puzzle, or null when it is of another one or does not fit: `shape` gives the length of every list, and `accept` may look at the lists once more. */
export function readPuzzleSave(game: string, id: string, shape: Record<string, number>, accept?: (parts: Record<string, number[]>) => boolean): PuzzleSave | null {
  const d = readSave(game) as Partial<PuzzleSave> | null
  if (!d || d.id !== id || typeof d.elapsed !== 'number' || !(d.elapsed >= 0) || !d.parts || typeof d.parts !== 'object') return null
  const parts: Record<string, number[]> = {}
  for (const [name, n] of Object.entries(shape)) {
    const list = (d.parts as Record<string, unknown>)[name]
    if (!Array.isArray(list) || list.length !== n || !list.every(isCount)) return null
    parts[name] = list as number[]
  }
  if (accept && !accept(parts)) return null
  return { id, elapsed: d.elapsed, hinted: d.hinted === true, parts }
}

/** Where a saved puzzle stands in the tiers of a game, for opening the game on it again. */
export function locatePuzzle(tiers: { levels: { id: string }[] }[], id: string | null): { tier: number; index: number } | null {
  if (!id) return null
  for (let tier = 0; tier < tiers.length; tier++) {
    const index = tiers[tier].levels.findIndex((l) => l.id === id)
    if (index >= 0) return { tier, index }
  }
  return null
}

/** Called by the board of a puzzle on every render: it writes the save once the clock has started, and drops it when the puzzle is won. */
export function usePuzzleSave(game: string, id: string, o: { clock: PlayClock; won: boolean; hinted: MutableRefObject<boolean>; parts: () => Record<string, number[]> }): void {
  const latest = useRef(o)
  latest.current = o
  const write = useCallback(() => {
    const { clock, won, hinted, parts } = latest.current
    if (won) return clearSave(game)
    // a puzzle not yet started is not kept, unless it is the saved one begun again: then the old board and time must go
    if (clock.state === 'ready' && savedPuzzleId(game) !== id) return
    writeSave(game, { id, elapsed: Math.round(clock.watch.elapsed()), hinted: hinted.current, parts: parts() } satisfies PuzzleSave)
  }, [game, id])
  useEffect(write)
  useSaveOnLeave(write)
}

/* ------------------------------------------------------------------------------------------------ the other games */

/** For a game whose whole state can be written down: `snapshot()` gives what to keep, or null when there is nothing to keep (no move yet, or the game is over). It runs after every
 *  render, when the page is hidden and when it goes away. */
export function useSnapshotSave(game: string, snapshot: () => unknown | null): void {
  const latest = useRef(snapshot)
  latest.current = snapshot
  const write = useCallback(() => {
    const d = latest.current()
    if (d === null) clearSave(game)
    else writeSave(game, d)
  }, [game])
  useEffect(write)
  useSaveOnLeave(write)
}

export const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
export const isInt = (v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
export const isIntList = (v: unknown, length: number, min = 0, max = Number.MAX_SAFE_INTEGER): v is number[] => Array.isArray(v) && v.length === length && v.every((x) => isInt(x, min, max))
