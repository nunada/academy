import type { Loc } from './types'
import { GENERATED } from './sumplete-levels'

/** The Sumplete puzzles, in six square sizes and three rectangles. The grids come from `sumplete-levels.ts`, which tools/sumplete-build.mjs writes from what tools/sumplete-generate.mjs made:
 *  every one has exactly one answer, and needs no guess, found by the solver of src/lib/sumplete.ts and checked again by tools/check-sumplete.mjs with a solver of its own. Here are only the names. */

const L = (en: string, id: string): Loc => ({ en, id })

export interface SpLevel {
  id: string
  /** the digits, a row each */
  rows: string[]
  /** the answer, a row each: K keeps the digit, D crosses it out */
  sol: string[]
}
export interface SpTier {
  id: string
  /** columns and rows as stored: a square, or a rectangle that stands upright (a wide screen draws it on its side, see lib/gridview.ts) */
  w: number
  h: number
  name: Loc
  subtitle: Loc
  levels: SpLevel[]
}

const TIERS: Omit<SpTier, 'levels'>[] = [
  { id: 's4', w: 4, h: 4, name: L('Tiny, 4×4', 'Mungil, 4×4'), subtitle: L('Learn the idea on a small grid.', 'Pelajari idenya di kotak kecil.') },
  { id: 's5', w: 5, h: 5, name: L('Small, 5×5', 'Kecil, 5×5'), subtitle: L('Big digits and small numbers decide a lot.', 'Angka besar dan jumlah kecil menentukan banyak hal.') },
  { id: 's6', w: 6, h: 6, name: L('Medium, 6×6', 'Sedang, 6×6'), subtitle: L('Rows and columns help each other.', 'Baris dan kolom saling membantu.') },
  { id: 's7', w: 7, h: 7, name: L('Large, 7×7', 'Besar, 7×7'), subtitle: L('Longer lines, more ways to reach a number.', 'Garis lebih panjang, lebih banyak cara mencapai sebuah angka.') },
  { id: 's8', w: 8, h: 8, name: L('Big, 8×8', 'Lebar, 8×8'), subtitle: L('Keep track of what is still to cross out.', 'Catat apa yang masih harus dicoret.') },
  { id: 's9', w: 9, h: 9, name: L('Huge, 9×9', 'Raksasa, 9×9'), subtitle: L('The big ones.', 'Yang besar.') },
  { id: 's4x6', w: 4, h: 6, name: L('Small rectangle', 'Persegi panjang kecil'), subtitle: L('Upright on a phone, on its side on a computer.', 'Tegak di HP, melebar di komputer.') },
  { id: 's6x9', w: 6, h: 9, name: L('Medium rectangle', 'Persegi panjang sedang'), subtitle: L('Rows and columns of different lengths.', 'Panjang baris dan kolom berbeda.') },
  { id: 's7x10', w: 7, h: 10, name: L('Large rectangle', 'Persegi panjang besar'), subtitle: L('The most cells of all.', 'Petak yang paling banyak.') },
]

export const TIER_LIST: SpTier[] = TIERS.map((t) => ({
  ...t,
  levels: (GENERATED[t.id] ?? []).map((g, i) => ({ id: `${t.id}-${String(i + 1).padStart(2, '0')}`, rows: g.rows, sol: g.sol })),
}))

export const ALL_PUZZLES: SpLevel[] = TIER_LIST.flatMap((t) => t.levels)
export const PUZZLE_IDS: string[] = ALL_PUZZLES.map((l) => l.id)
