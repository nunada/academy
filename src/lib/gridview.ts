/** How a grid puzzle stands on the screen (Nurikabe, Hashi, Tic-Tac-Logic), as pure functions.
 *
 *  A rectangular puzzle is stored upright (more rows than columns). A narrow screen shows it as it is stored; a wide one shows it lying on its side: turned over its diagonal, so that
 *  the column x, row y of the puzzle is drawn in column y, row x. Cells that touch keep touching and rows become columns, and the rules of the three games treat rows and columns alike,
 *  so it is the same puzzle with the same one answer. What a player has built is kept in the puzzle's own cells, so turning the screen in the middle of a puzzle loses nothing. */
import type { Loc } from '../content/types'

/** from this width on, a rectangle lies on its side (a phone held upright is narrower, a phone held sideways, a tablet and a computer are wider) */
export const WIDE_QUERY = '(min-width: 641px)'

export interface GridView {
  /** the columns and the rows as drawn */
  cols: number
  rows: number
  /** is the puzzle drawn on its side */
  turned: boolean
  /** the place on the screen of a place in the puzzle, and the other way round (turning over the diagonal is its own inverse) */
  toScreen: (x: number, y: number) => { x: number; y: number }
  /** the cell of the puzzle (row by row) that is drawn at a place of the screen (row by row) */
  cellAt: (screen: number) => number
  /** where on the screen (row by row) a cell of the puzzle is drawn */
  screenOf: (cell: number) => number
}

export function gridView(w: number, h: number, wide: boolean): GridView {
  // only a rectangle that stands upright is turned: a square looks the same either way
  const turned = wide && h > w
  const cols = turned ? h : w
  const rows = turned ? w : h
  const toScreen = (x: number, y: number) => (turned ? { x: y, y: x } : { x, y })
  const cellAt = (screen: number): number => {
    const p = toScreen(screen % cols, Math.floor(screen / cols))
    return p.y * w + p.x
  }
  const screenOf = (cell: number): number => {
    const p = toScreen(cell % w, Math.floor(cell / w))
    return p.y * cols + p.x
  }
  return { cols, rows, turned, toScreen, cellAt, screenOf }
}

/** The name of a size as it is shown: a square has its dimensions in its name already; a rectangle gets them here, in the order it is drawn (columns × rows). */
export function tierName(t: { w: number; h: number; name: Loc }, wide: boolean): Loc {
  if (t.w === t.h) return t.name
  const v = gridView(t.w, t.h, wide)
  return { en: `${t.name.en}, ${v.cols}×${v.rows}`, id: `${t.name.id}, ${v.cols}×${v.rows}` }
}
