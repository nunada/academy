import type { Loc } from './types'
import { GENERATED } from './nonogram-levels'

/** The Nonogram puzzles, in five square sizes and three rectangles. The pictures come from `nonogram-levels.ts`, which tools/nonogram-build.mjs writes from what tools/nonogram-generate.mjs made:
 *  every one has exactly one answer, and needs no guess, found by the solver of src/lib/nonogram.ts and checked again by tools/check-nonogram.mjs with a solver of its own. The numbers beside
 *  the rows and above the columns are worked out from the picture. Here are only the names. */

const L = (en: string, id: string): Loc => ({ en, id })

export interface NgLevel {
  id: string
  /** the picture, a row each: "#" filled, "." empty */
  rows: string[]
}
export interface NgTier {
  id: string
  /** columns and rows as stored: a square, or a rectangle that stands upright (a wide screen draws it on its side, see lib/gridview.ts) */
  w: number
  h: number
  name: Loc
  subtitle: Loc
  levels: NgLevel[]
}

const TIERS: Omit<NgTier, 'levels'>[] = [
  { id: 'n5', w: 5, h: 5, name: L('Tiny, 5×5', 'Mungil, 5×5'), subtitle: L('Learn what the numbers mean.', 'Pelajari arti angka-angkanya.') },
  { id: 'n6', w: 6, h: 6, name: L('Small, 6×6', 'Kecil, 6×6'), subtitle: L('Long runs fix their cells at once.', 'Barisan panjang langsung menentukan petaknya.') },
  { id: 'n8', w: 8, h: 8, name: L('Medium, 8×8', 'Sedang, 8×8'), subtitle: L('Rows and columns start to help each other.', 'Baris dan kolom mulai saling membantu.') },
  { id: 'n10', w: 10, h: 10, name: L('Large, 10×10', 'Besar, 10×10'), subtitle: L('Cross out what can not be filled.', 'Silang petak yang tidak mungkin diisi.') },
  { id: 'n12', w: 12, h: 12, name: L('Huge, 12×12', 'Raksasa, 12×12'), subtitle: L('The big ones.', 'Yang besar.') },
  { id: 'n5x8', w: 5, h: 8, name: L('Small rectangle', 'Persegi panjang kecil'), subtitle: L('Upright on a phone, on its side on a computer.', 'Tegak di HP, melebar di komputer.') },
  { id: 'n7x10', w: 7, h: 10, name: L('Medium rectangle', 'Persegi panjang sedang'), subtitle: L('Rows and columns of different lengths.', 'Panjang baris dan kolom berbeda.') },
  { id: 'n10x15', w: 10, h: 15, name: L('Large rectangle', 'Persegi panjang besar'), subtitle: L('The most cells of all.', 'Petak yang paling banyak.') },
]

export const TIER_LIST: NgTier[] = TIERS.map((t) => ({
  ...t,
  levels: (GENERATED[t.id] ?? []).map((g, i) => ({ id: `${t.id}-${String(i + 1).padStart(2, '0')}`, rows: g.rows })),
}))

export const ALL_PUZZLES: NgLevel[] = TIER_LIST.flatMap((t) => t.levels)
export const PUZZLE_IDS: string[] = ALL_PUZZLES.map((l) => l.id)
