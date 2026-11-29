import type { Loc } from './types'
import { GENERATED } from './nurikabe-levels'

/** The Nurikabe puzzles, in five square sizes and three rectangles. The grids come from `nurikabe-levels.ts`, which tools/nurikabe-build.mjs writes from what tools/nurikabe-generate.mjs made: every one has
 *  exactly one answer, found by the solver of src/lib/nurikabe.ts and checked again by tools/check-nurikabe.mjs with a solver of its own. Here are only the names. */

const L = (en: string, id: string): Loc => ({ en, id })

export interface NkLevel {
  id: string
  /** the numbers, a row each ("." where there is none) */
  rows: string[]
  /** the answer, a row each: "#" sea, "." land */
  sea: string[]
}
export interface NkTier {
  id: string
  /** columns and rows as stored: a square, or a rectangle that stands upright (a wide screen draws it on its side, see lib/gridview.ts) */
  w: number
  h: number
  name: Loc
  subtitle: Loc
  levels: NkLevel[]
}

const TIERS: Omit<NkTier, 'levels'>[] = [
  { id: 'n5', w: 5, h: 5, name: L('Tiny, 5×5', 'Mungil, 5×5'), subtitle: L('Learn the rules on a small grid.', 'Pelajari aturannya di kotak kecil.') },
  { id: 'n6', w: 6, h: 6, name: L('Small, 6×6', 'Kecil, 6×6'), subtitle: L('Islands begin to compete for room.', 'Pulau-pulau mulai berebut tempat.') },
  { id: 'n7', w: 7, h: 7, name: L('Medium, 7×7', 'Sedang, 7×7'), subtitle: L('The sea has to stay in one piece.', 'Laut harus tetap satu bagian.') },
  { id: 'n8', w: 8, h: 8, name: L('Large, 8×8', 'Besar, 8×8'), subtitle: L('Long chains of reasoning.', 'Rantai penalaran yang panjang.') },
  { id: 'n9', w: 9, h: 9, name: L('Huge, 9×9', 'Raksasa, 9×9'), subtitle: L('The big ones.', 'Yang besar.') },
  { id: 'n5x7', w: 5, h: 7, name: L('Small rectangle', 'Persegi panjang kecil'), subtitle: L('Upright on a phone, on its side on a computer.', 'Tegak di HP, melebar di komputer.') },
  { id: 'n6x9', w: 6, h: 9, name: L('Medium rectangle', 'Persegi panjang sedang'), subtitle: L('More room for the sea to be cut.', 'Lebih banyak tempat laut bisa terpotong.') },
  { id: 'n7x11', w: 7, h: 11, name: L('Large rectangle', 'Persegi panjang besar'), subtitle: L('The longest grids of all.', 'Kotak yang paling panjang.') },
]

export const TIER_LIST: NkTier[] = TIERS.map((t) => ({
  ...t,
  levels: (GENERATED[t.id] ?? []).map((g, i) => ({ id: `${t.id}-${String(i + 1).padStart(2, '0')}`, rows: g.rows, sea: g.sea })),
}))

export const ALL_PUZZLES: NkLevel[] = TIER_LIST.flatMap((t) => t.levels)
export const PUZZLE_IDS: string[] = ALL_PUZZLES.map((l) => l.id)
