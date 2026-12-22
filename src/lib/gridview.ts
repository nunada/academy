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

export interface BoardFit {
  /** the side of a cell, the space between cells and the space around them, in pixels */
  cell: number
  gap: number
  edge: number
  /** the width of the counts left of the rows, and the height of the counts above the columns */
  side: number
  head: number
}

/** The sizes of a Tic-Tac-Logic board (the cells, and the counts of X and O above the columns and left of the rows) in a box `width` pixels wide, in a window `height`
 *  pixels tall. A cell is 26 to 60 pixels. Where cells of 26 do not fit side by side (ten or twelve on a small phone) the spaces and the counts shrink first, and then the
 *  cells as far as the width asks: the board is never wider than its box. A short window does not make cells smaller than 26: the page scrolls instead. */
export function fitBoard(width: number, height: number, cols: number, rows: number): BoardFit {
  const usual = Math.max(cols, rows) > 8 ? 3 : 4
  // beside the cells there is the column of counts, so there are as many spaces across as cells
  const across = (gap: number, edge: number, side: number): number => Math.floor((width - 2 * edge - side - gap * cols) / cols)
  const tight = across(usual, 8, 20) < 26
  const gap = tight ? 2 : usual
  const edge = tight ? 4 : 8
  const side = tight ? 12 : 20
  const head = tight ? 24 : 34
  const byW = across(gap, edge, side)
  const byH = Math.floor((Math.max(320, height - 300) - 2 * edge - head - gap * rows) / rows)
  return { cell: Math.max(Math.min(26, byW), Math.min(60, byW, byH)), gap, edge, side, head }
}

/** The same for a Sumplete board: the numbers beside the rows and above the columns are two lines each (the number, and what the digits add up to now), so the column on the left
 *  is wider and the row on top is taller. */
export function fitSumBoard(width: number, height: number, cols: number, rows: number): BoardFit {
  const usual = Math.max(cols, rows) > 8 ? 3 : 4
  const across = (gap: number, edge: number, side: number): number => Math.floor((width - 2 * edge - side - gap * cols) / cols)
  const tight = across(usual, 8, 36) < 26
  const gap = tight ? 2 : usual
  const edge = tight ? 4 : 8
  const side = tight ? 28 : 36
  const head = tight ? 34 : 40
  const byW = across(gap, edge, side)
  const byH = Math.floor((Math.max(320, height - 300) - 2 * edge - head - gap * rows) / rows)
  return { cell: Math.max(Math.min(26, byW), Math.min(60, byW, byH)), gap, edge, side, head }
}

export interface NonoFit extends BoardFit {
  /** the size of the numbers of the lines, in pixels */
  font: number
}

/** The cells of a Nonogram line come in groups, with a thicker line between two groups to count by: groups of 5, 4 or 3 cells when the line splits into equal groups (6 is 3+3,
 *  8 is 4+4, 10 is 5+5, 12 is 4+4+4, 15 is 5+5+5). A line of 5 cells or fewer, or one that does not split evenly (7), has no thicker line: a group of 5 and a group of 2 would read as
 *  a mistake. The answer is the size of a group, or 0 for no thicker line. */
export function nonoGroup(n: number): number {
  if (n <= 5) return 0
  for (const g of [5, 4, 3]) if (n % g === 0) return g
  return 0
}
/** how many thicker lines cross a line of n cells */
export const nonoSeps = (n: number): number => {
  const g = nonoGroup(n)
  return g ? n / g - 1 : 0
}
/** the width of a thicker line, in pixels: it stands in a narrow track of its own, between two cells, with the usual gap on both sides (so it never lies on a cell's border) */
export const NONO_SEP = 3

/** The sizes of a Nonogram board, whose rows and columns have numbers of their own: `rowEm` is the width, in em, of the longest list of numbers beside a row, and `colCount` how many
 *  numbers the longest list above a column has (they are stacked). The numbers are drawn as large as 14 pixels and shrink to 10 before the cells do; a cell is 20 to 52 pixels.
 *  The thicker lines between the groups of cells (see nonoGroup) take their room first. */
export function fitNonoBoard(width: number, height: number, cols: number, rows: number, rowEm: number, colCount: number): NonoFit {
  const gap = 2
  const edge = width < 400 ? 4 : 8
  const sepX = nonoSeps(cols) * (NONO_SEP + gap)
  const sepY = nonoSeps(rows) * (NONO_SEP + gap)
  let font = 14
  let side = 0
  let head = 0
  let byW = 0
  for (; font >= 10; font--) {
    side = Math.ceil(rowEm * font) + 8
    head = Math.ceil(colCount * font * 1.2) + 8
    byW = Math.floor((width - 2 * edge - side - gap * cols - sepX) / cols)
    if (byW >= 24) break
  }
  font = Math.max(10, font)
  const byH = Math.floor((Math.max(320, height - 280) - 2 * edge - head - gap * rows - sepY) / rows)
  return { cell: Math.max(Math.min(20, byW), Math.min(52, byW, byH)), gap, edge, side, head, font }
}

/** The name of a size as it is shown: a square has its dimensions in its name already; a rectangle gets them here, in the order it is drawn (columns × rows). */
export function tierName(t: { w: number; h: number; name: Loc }, wide: boolean): Loc {
  if (t.w === t.h) return t.name
  const v = gridView(t.w, t.h, wide)
  return { en: `${t.name.en}, ${v.cols}×${v.rows}`, id: `${t.name.id}, ${v.cols}×${v.rows}` }
}
