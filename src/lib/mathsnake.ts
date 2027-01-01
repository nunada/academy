import type { Loc } from '../content/types'

/** Math Snake: a snake on a board, a question above it, and a few numbers on the board. One number is the answer. The snake that eats it grows and gets the next question; a wrong number,
 *  a wall (when the walls are on) or the snake's own body costs one of three lives.
 *
 *  Pure and seeded: the whole game is one plain object that JSON can hold, changed by `turn` and `tick`. The screen only draws it. */

export type Dir = 'up' | 'down' | 'left' | 'right'
export type Kind = 'add' | 'times' | 'divide' | 'integers' | 'powers' | 'parts'
export type Mode = Kind | 'mix'
export type Level = 1 | 2 | 3
export type Speed = 'slow' | 'normal' | 'fast'

export const KINDS: readonly Kind[] = ['add', 'times', 'divide', 'integers', 'powers', 'parts']
export const MODES: readonly Mode[] = [...KINDS, 'mix']
export const LEVELS: readonly Level[] = [1, 2, 3]
export const SPEEDS: readonly Speed[] = ['slow', 'normal', 'fast']

export const LIVES = 3
export const START_LENGTH = 3
/** cells a right answer adds */
export const GROWTH = 2
/** the snake stops growing here, so that there is always room for the numbers */
export const MAX_LENGTH = 40
/** a question does not come back before this many others */
export const RECENT = 5
/** a number on the board covers a square of this many cells a side, so that it can be read on a phone */
export const TILE = 2
/** cells a second at the start of a game */
export const PACE: Record<Speed, number> = { slow: 3, normal: 4.5, fast: 6.5 }
/** every `STEP_EVERY` right answers the snake moves a little faster, up to `MAX_BOOST` times the pace it began with */
export const STEP_EVERY = 5
export const BOOST = 0.05
export const MAX_BOOST = 1.5
/** wrong numbers beside the right one */
export const WRONG: Record<Level, number> = { 1: 3, 2: 3, 3: 4 }

export interface Question {
  /** names the question, to tell two questions apart */
  key: string
  tex: Loc
  answer: number
  wrong: number[]
  /** how to get there, shown after a wrong number: it never says the answer */
  hint: Loc
}
export interface Tile {
  /** the top left cell of the square */
  x: number
  y: number
  value: number
}
export type Cell = [number, number]

export interface Game {
  mode: Mode
  level: Level
  speed: Speed
  walls: boolean
  cols: number
  rows: number
  /** the cells of the snake, the head first */
  cells: Cell[]
  dir: Dir
  /** turns asked for and not made yet: at most two, one for each of the next steps */
  turns: Dir[]
  /** cells the snake still has to grow */
  grow: number
  tiles: Tile[]
  q: Question
  /** the last questions, which do not come back at once */
  recent: string[]
  score: number
  lives: number
  /** `wait`: the snake stands still until the player gives a direction (at the start, and after a mistake, so that there is time to read) */
  status: 'wait' | 'run' | 'over'
  /** the snake lies straight and has not moved: it may start in any direction, also backward */
  fresh: boolean
  /** questions answered wrong, for the list at the end */
  missed: { key: string; tex: Loc; answer: number }[]
  seed: number
}

export type GameEvent =
  | { type: 'eat'; q: Question }
  | { type: 'wrong'; q: Question; value: number }
  | { type: 'crash'; into: 'wall' | 'self' }
  | { type: 'over' }

/* -------------------------------------------------------------------------------------------- chance */

interface Dice {
  seed: number
}
/** a number from 0 up to 1 (mulberry32); the state is one whole number, kept in the game */
function roll(d: Dice): number {
  d.seed = (d.seed + 0x6d2b79f5) >>> 0
  let t = d.seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
/** a whole number from a to b, both included */
const int = (d: Dice, a: number, b: number): number => a + Math.floor(roll(d) * (b - a + 1))
const pick = <T>(d: Dice, list: readonly T[]): T => list[Math.floor(roll(d) * list.length)]
function shuffled<T>(d: Dice, list: readonly T[]): T[] {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(roll(d) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ----------------------------------------------------------------------------------------- questions */

const same = (tex: string): Loc => ({ en: tex, id: tex })
const L = (en: string, id: string): Loc => ({ en, id })
/** a negative number in brackets, as it is written after a sign */
const par = (n: number): string => (n < 0 ? `(${n})` : String(n))

/** a question before its wrong numbers are chosen: `slips` are the numbers that usual mistakes give */
interface Draft {
  key: string
  tex: Loc
  answer: number
  slips: number[]
  hint: Loc
}

const near = (n: number): number[] => [n - 1, n + 1, n - 2, n + 2]

function addition(d: Dice, level: Level): Draft {
  const plus = roll(d) < 0.5
  // a + b = c; a subtraction asks for c - b
  let a: number
  let b: number
  if (level === 1) {
    a = int(d, 2, 15)
    b = int(d, 2, Math.min(9, 20 - a))
  } else if (level === 2) {
    a = int(d, 12, 79)
    b = int(d, 11, 99 - a < 11 ? 11 : 99 - a)
  } else {
    a = int(d, 101, 799)
    b = int(d, 25, 199)
  }
  const c = a + b
  const tens = Math.floor(b / 10) * 10
  const units = b % 10
  const from = plus ? a : c
  const answer = plus ? c : a
  const op = plus ? '+' : '-'
  let hint: Loc
  if (b < 10) {
    hint = plus
      ? L(`Start at $${a}$ and count on $${b}$ more.`, `Mulai dari $${a}$, lalu maju $${b}$ langkah.`)
      : L(`What do you add to $${b}$ to reach $${c}$?`, `Ditambah berapa $${b}$ menjadi $${c}$?`)
  } else if (units === 0) {
    hint = plus ? L('Only the tens change; the ones stay the same.', 'Hanya puluhannya yang berubah; satuannya tetap.') : L('Take away the tens; the ones stay the same.', 'Kurangi puluhannya; satuannya tetap.')
  } else {
    const half = plus ? a + tens : c - tens
    hint = plus
      ? L(`In two steps: $${a}+${tens}=${half}$, then add $${units}$.`, `Dua langkah: $${a}+${tens}=${half}$, lalu tambah $${units}$.`)
      : L(`In two steps: $${c}-${tens}=${half}$, then take away $${units}$.`, `Dua langkah: $${c}-${tens}=${half}$, lalu kurangi $${units}$.`)
  }
  const far = level === 1 ? [] : [answer - 10, answer + 10, answer - 11, answer + 9]
  return { key: `${from}${op}${b}`, tex: same(`${from}${op}${b}`), answer, slips: [...near(answer), ...far, ...(level === 3 ? [answer - 100, answer + 100] : [])], hint }
}

function product(d: Dice, level: Level): Draft {
  let a: number
  let b: number
  if (level === 1) {
    a = int(d, 2, 5)
    b = int(d, 2, 10)
  } else if (level === 2) {
    a = int(d, 3, 10)
    b = int(d, 3, 10)
  } else {
    a = int(d, 11, 19)
    b = int(d, 3, 9)
  }
  const answer = a * b
  const hint =
    level === 3
      ? L(`Split $${a}$: $10\\times${b}=${10 * b}$ and $${a - 10}\\times${b}=${(a - 10) * b}$.`, `Pecah $${a}$: $10\\times${b}=${10 * b}$ dan $${a - 10}\\times${b}=${(a - 10) * b}$.`)
      : L(`$${a}\\times${b - 1}=${a * (b - 1)}$, then add one more $${a}$.`, `$${a}\\times${b - 1}=${a * (b - 1)}$, lalu tambah satu $${a}$ lagi.`)
  const turned = level !== 3 && roll(d) < 0.5
  const tex = turned ? `${b}\\times${a}` : `${a}\\times${b}`
  return { key: `${Math.min(a, b)}x${Math.max(a, b)}`, tex: same(tex), answer, slips: [a * (b - 1), a * (b + 1), (a - 1) * b, (a + 1) * b, a + b, answer - 10, answer + 10, answer + 1, answer - 1], hint }
}

function quotient(d: Dice, level: Level): Draft {
  let b: number
  let q: number
  if (level === 1) {
    b = int(d, 2, 5)
    q = int(d, 2, 10)
  } else if (level === 2) {
    b = int(d, 3, 10)
    q = int(d, 3, 10)
  } else {
    b = int(d, 3, 12)
    q = int(d, 11, 25)
  }
  const a = b * q
  const hint =
    level === 3
      ? L(`$${b}\\times10=${10 * b}$. How many more times does $${b}$ fit into $${a - 10 * b}$?`, `$${b}\\times10=${10 * b}$. Berapa kali lagi $${b}$ muat dalam $${a - 10 * b}$?`)
      : L(`Which number times $${b}$ gives $${a}$?`, `Bilangan berapa yang dikalikan $${b}$ menghasilkan $${a}$?`)
  return { key: `${a}:${b}`, tex: same(`${a}\\div${b}`), answer: q, slips: [...near(q), q + 3, q - 3, ...(level === 3 ? [q + 10, q - 10] : [b]), a - b], hint }
}

const SAME_SIGN = L('The signs are the same, so the answer is positive.', 'Tandanya sama, jadi hasilnya positif.')
const OTHER_SIGN = L('The signs are different, so the answer is negative.', 'Tandanya berbeda, jadi hasilnya negatif.')

function integers(d: Dice, level: Level): Draft {
  const what = level === 1 ? 'sum' : level === 2 ? pick(d, ['sum', 'sum', 'product'] as const) : pick(d, ['sum', 'product', 'quotient'] as const)
  const sign = (n: number): number => (roll(d) < 0.5 ? -n : n)
  if (what === 'product') {
    let a = sign(int(d, 2, level === 2 ? 9 : 12))
    const b = sign(int(d, 2, 9))
    if (a > 0 && b > 0) a = -a
    const c = a * b
    const size = Math.abs(a)
    return { key: `${a}x${b}`, tex: same(`${a}\\times${par(b)}`), answer: c, slips: [-c, a + b, a - b, c + size, c - size, -c + size, -c - size], hint: c > 0 ? SAME_SIGN : OTHER_SIGN }
  }
  if (what === 'quotient') {
    let b = sign(int(d, 2, 9))
    const c = sign(int(d, 2, 12))
    if (b > 0 && c > 0) b = -b
    const a = b * c
    return { key: `${a}:${b}`, tex: same(`${a}\\div${par(b)}`), answer: c, slips: [-c, c + 1, c - 1, -c + 1, -c - 1, a - b, a + b], hint: c > 0 ? SAME_SIGN : OTHER_SIGN }
  }
  const top = level === 1 ? 10 : level === 2 ? 20 : 60
  let a = sign(int(d, 1, top))
  let b = sign(int(d, 1, top))
  // at least one of them is negative, or the answer is
  if (a > 0 && b > 0) {
    if (roll(d) < 0.5) a = -a
    else b = -b
  }
  // a + b and a - b are never the two that are written alike twice, such as 3 + (-3)
  if (Math.abs(a) === Math.abs(b)) b += b > 0 ? 1 : -1
  const plus = roll(d) < 0.5
  const c = plus ? a + b : a - b
  const size = Math.abs(b)
  const op = plus ? '+' : '-'
  let hint: Loc
  if (b < 0) {
    hint = plus
      ? L(`Adding $${b}$ is the same as taking away $${size}$: $${a}-${size}$.`, `Menambah $${b}$ sama dengan mengurangi $${size}$: $${a}-${size}$.`)
      : L(`Taking away $${b}$ is the same as adding $${size}$: $${a}+${size}$.`, `Mengurangi $${b}$ sama dengan menambah $${size}$: $${a}+${size}$.`)
  } else {
    hint = plus
      ? L(`On the number line: start at $${a}$ and go $${size}$ steps to the right.`, `Pada garis bilangan: mulai dari $${a}$, lalu $${size}$ langkah ke kanan.`)
      : L(`On the number line: start at $${a}$ and go $${size}$ steps to the left.`, `Pada garis bilangan: mulai dari $${a}$, lalu $${size}$ langkah ke kiri.`)
  }
  return { key: `${a}${op}${b}`, tex: same(`${a}${op}${par(b)}`), answer: c, slips: [-c, a - b, a + b, -(a - b), -(a + b), c + 1, c - 1, c + 2, c - 2], hint }
}

function powers(d: Dice, level: Level): Draft {
  const what = level === 1 ? 'square' : level === 2 ? pick(d, ['square', 'root', 'root', 'cube'] as const) : pick(d, ['square', 'root', 'cube', 'cuberoot', 'two', 'zero'] as const)
  const list = (k: number, n: number): string => Array.from({ length: k }, () => n).join('\\times')
  if (what === 'square' || what === 'root') {
    const n = level === 1 ? int(d, 2, 10) : level === 2 ? int(d, 4, 15) : int(d, 11, 20)
    const s = n * n
    if (what === 'root')
      return {
        key: `r${s}`, tex: same(`\\sqrt{${s}}`), answer: n, slips: [...near(n), n + 3, n - 3, ...(s % 2 === 0 ? [s / 2] : []), 2 * n],
        hint: L(`Which positive number times itself gives $${s}$?`, `Bilangan positif berapa yang dikalikan dirinya sendiri menghasilkan $${s}$?`),
      }
    return {
      key: `${n}^2`, tex: same(`${n}^2`), answer: s, slips: [2 * n, (n - 1) ** 2, (n + 1) ** 2, n * (n + 1), n * (n - 1), s + 10, s - 10, s + 2],
      hint: L(`$${n}^2$ means $${list(2, n)}$, not $${n}\\times2$.`, `$${n}^2$ berarti $${list(2, n)}$, bukan $${n}\\times2$.`),
    }
  }
  if (what === 'cube' || what === 'cuberoot') {
    const n = level === 2 ? int(d, 2, 5) : int(d, 2, 10)
    const c = n ** 3
    if (what === 'cuberoot')
      return {
        key: `c${c}`, tex: same(`\\sqrt[3]{${c}}`), answer: n, slips: [...near(n), n + 3, n * n, 3 * n],
        hint: L(`Which number gives $${c}$ when you multiply three of it?`, `Bilangan berapa yang dikalikan tiga kali menghasilkan $${c}$?`),
      }
    return {
      key: `${n}^3`, tex: same(`${n}^3`), answer: c, slips: [3 * n, n * n, (n - 1) ** 3, (n + 1) ** 3, c + n, c - n, 2 * n * n],
      hint: L(`$${n}^3$ means $${list(3, n)}$: first $${n}\\times${n}=${n * n}$.`, `$${n}^3$ berarti $${list(3, n)}$: pertama $${n}\\times${n}=${n * n}$.`),
    }
  }
  if (what === 'two') {
    const k = int(d, 4, 10)
    return {
      key: `2^${k}`, tex: same(`2^{${k}}`), answer: 2 ** k, slips: [2 * k, 2 ** (k - 1), 2 ** (k + 1), k * k, 2 ** k + 2, 2 ** k - 2, 2 ** (k - 1) + 2 ** (k - 2)],
      hint: L(`$2^{${k - 1}}=${2 ** (k - 1)}$; one more factor of $2$ doubles it.`, `$2^{${k - 1}}=${2 ** (k - 1)}$; satu faktor $2$ lagi menggandakannya.`),
    }
  }
  const n = int(d, 2, 12)
  return {
    key: `${n}^0`, tex: same(`${n}^0`), answer: 1, slips: [0, n, 2, 10, n + 1, n - 1],
    hint: L(`Divide by $${n}$ each time the exponent goes down by one: $${n}^2=${n * n}$, $${n}^1=${n}$, and then?`, `Bagi dengan $${n}$ setiap kali pangkatnya turun satu: $${n}^2=${n * n}$, $${n}^1=${n}$, lalu?`),
  }
}

const UNIT: [number, number][] = [[1, 2], [1, 3], [1, 4], [1, 5]]
const SIMPLE: [number, number][] = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]
const HARD: [number, number][] = [[3, 8], [5, 8], [5, 6], [3, 7], [4, 9], [7, 10], [5, 12]]

function parts(d: Dice, level: Level): Draft {
  const of = (left: string, n: number): Loc => L(`${left}\\text{ of }${n}`, `${left}\\text{ dari }${n}`)
  if (roll(d) < 0.5) {
    const [p, q] = pick(d, level === 1 ? UNIT : level === 2 ? SIMPLE : HARD)
    const one = int(d, 2, level === 1 ? 10 : 9)
    const n = q * one
    const answer = p * one
    return {
      key: `${p}/${q}*${n}`, tex: of(`\\frac{${p}}{${q}}`, n), answer, slips: [one, n - answer, ...near(answer), answer + one, answer - one, n - q, q],
      hint:
        p === 1
          ? L(`Divide $${n}$ into $${q}$ equal parts and take one.`, `Bagi $${n}$ menjadi $${q}$ bagian yang sama, lalu ambil satu.`)
          : L(`One part is $${n}\\div${q}=${one}$; take $${p}$ of them.`, `Satu bagian adalah $${n}\\div${q}=${one}$; ambil $${p}$ bagian.`),
    }
  }
  const p = pick(d, level === 1 ? [10, 25, 50, 100] : level === 2 ? [5, 20, 30, 40, 75] : [15, 35, 45, 60, 125, 150])
  // a multiple that makes the answer, and what the hint works out, whole numbers
  const unit = p % 25 === 0 ? 4 : p % 10 === 0 ? 10 : 20
  const n = unit * int(d, 1, Math.floor((level === 1 ? 100 : 200) / unit))
  const answer = (p * n) / 100
  const q25 = n / 4
  const q10 = n / 10
  const hint: Loc =
    p === 10
      ? L(`$10\\%$ is one tenth: divide $${n}$ by $10$.`, `$10\\%$ adalah sepersepuluh: bagi $${n}$ dengan $10$.`)
      : p === 25
        ? L(`$25\\%$ is one quarter: divide $${n}$ by $4$.`, `$25\\%$ adalah seperempat: bagi $${n}$ dengan $4$.`)
        : p === 50
          ? L(`$50\\%$ is one half of $${n}$.`, `$50\\%$ adalah setengah dari $${n}$.`)
          : p === 100
            ? L('$100\\%$ is the whole amount.', '$100\\%$ adalah seluruhnya.')
            : p === 75
              ? L(`$25\\%$ of $${n}$ is $${q25}$; take three of them.`, `$25\\%$ dari $${n}$ adalah $${q25}$; ambil tiga kalinya.`)
              : p === 125
                ? L(`The whole is $${n}$; add $25\\%$ of it, $${q25}$.`, `Seluruhnya $${n}$; tambahkan $25\\%$-nya, yaitu $${q25}$.`)
                : p === 150
                  ? L(`The whole is $${n}$; add half of it.`, `Seluruhnya $${n}$; tambahkan setengahnya.`)
                  : p === 5
                    ? L(`$10\\%$ of $${n}$ is $${q10}$; take half of that.`, `$10\\%$ dari $${n}$ adalah $${q10}$; ambil setengahnya.`)
                    : p % 10 === 0
                      ? L(`$10\\%$ of $${n}$ is $${q10}$; you need $${p / 10}$ of them.`, `$10\\%$ dari $${n}$ adalah $${q10}$; kamu perlu $${p / 10}$ kalinya.`)
                      : L(`$10\\%$ of $${n}$ is $${q10}$ and $5\\%$ is $${q10 / 2}$.`, `$10\\%$ dari $${n}$ adalah $${q10}$ dan $5\\%$ adalah $${q10 / 2}$.`)
  return {
    key: `${p}%${n}`, tex: of(`${p}\\%`, n), answer, slips: [n - answer, ...near(answer), 2 * answer, ...(answer % 2 === 0 ? [answer / 2] : []), p, ...(n % 10 === 0 ? [q10] : []), answer + 10],
    hint,
  }
}

const MAKERS: Record<Kind, (d: Dice, level: Level) => Draft> = { add: addition, times: product, divide: quotient, integers, powers, parts }

/** A new question, not one of the `recent` ones, with its wrong numbers. */
export function makeQuestion(mode: Mode, level: Level, dice: Dice, recent: readonly string[] = []): Question {
  for (let tries = 0; ; tries++) {
    const kind = mode === 'mix' ? pick(dice, KINDS) : mode
    const q = MAKERS[kind](dice, level)
    if (tries < 200 && recent.includes(q.key)) continue
    // a question about natural numbers has no negative number among its answers: it would be wrong at a glance
    const fits = (n: number): boolean => Number.isInteger(n) && n !== q.answer && (kind === 'integers' || n >= (q.answer === 1 ? 0 : 1))
    // how many of them are smaller is a throw of the dice, so that the answer is as often the smallest or the largest number as one in the middle
    const slips = [...new Set(shuffled(dice, q.slips).filter(fits))]
    const below = int(dice, 0, WRONG[level])
    const side = (want: number, sign: 1 | -1): number[] => {
      const list = slips.filter((n) => (n - q.answer) * sign > 0).slice(0, want)
      for (let k = 1; list.length < want && fits(q.answer + sign * k); k++) if (!list.includes(q.answer + sign * k)) list.push(q.answer + sign * k)
      return list
    }
    const less = side(below, -1)
    const wrong = shuffled(dice, [...less, ...side(WRONG[level] - less.length, 1)])
    return { key: q.key, tex: q.tex, answer: q.answer, wrong, hint: q.hint }
  }
}

/* --------------------------------------------------------------------------------------------- board */

export const STEP: Record<Dir, Cell> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
export const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' }

/** how far two places are on an axis whose ends meet */
const around = (a: number, b: number, n: number): number => {
  const k = Math.abs(a - b) % n
  return Math.min(k, n - k)
}
export const covers = (t: Tile, x: number, y: number): boolean => x >= t.x && x < t.x + TILE && y >= t.y && y < t.y + TILE

/** the cells just ahead of the snake where no number is put, so that none is eaten by surprise */
export const CLEAR_AHEAD = 6
/** and how far from the head every number is */
export const CLEAR_ROUND = 3

/** Puts the numbers on the board: never on the snake, away from its head and its way, and with room between them to pass. The right one is put first, so it is always there. */
function place(g: Game, values: number[]): void {
  g.tiles = []
  const taken = new Set(g.cells.map(([x, y]) => y * g.cols + x))
  const [hx, hy] = g.cells[0]
  const [dx, dy] = STEP[g.dir]
  const ahead: Cell[] = Array.from({ length: CLEAR_AHEAD }, (_, i) => [(hx + dx * (i + 1) + g.cols * 9) % g.cols, (hy + dy * (i + 1) + g.rows * 9) % g.rows])
  const inside = (t: Tile, x: number, y: number) => covers(t, x, y)
  for (const value of values) {
    const free: Tile[] = []
    const good: Tile[] = []
    for (let y = 0; y + TILE <= g.rows; y++)
      for (let x = 0; x + TILE <= g.cols; x++) {
        const t = { x, y, value }
        let clear = true
        for (let j = 0; clear && j < TILE; j++) for (let i = 0; i < TILE; i++) if (taken.has((y + j) * g.cols + x + i)) clear = false
        if (!clear) continue
        // a cell of room between two numbers, across the edges too
        if (g.tiles.some((o) => around(o.x, x, g.cols) <= TILE && around(o.y, y, g.rows) <= TILE)) continue
        free.push(t)
        if (g.walls && (x === 0 || y === 0 || x + TILE === g.cols || y + TILE === g.rows)) continue
        let far = true
        for (let j = 0; far && j < TILE; j++) for (let i = 0; i < TILE; i++) if (Math.max(around(x + i, hx, g.cols), around(y + j, hy, g.rows)) < CLEAR_ROUND) far = false
        if (far && !ahead.some(([cx, cy]) => inside(t, cx, cy))) good.push(t)
      }
    const from = good.length ? good : free
    if (from.length) g.tiles.push(pick(g, from))
  }
}

const valuesOf = (g: Game): number[] => [g.q.answer, ...g.q.wrong]

function nextQuestion(g: Game): void {
  g.q = makeQuestion(g.mode, g.level, g, g.recent)
  g.recent = [...g.recent, g.q.key].slice(-RECENT)
  place(g, valuesOf(g))
}

/** the snake as it starts: short, straight, in the middle, facing right */
function lay(g: Game): void {
  const x = Math.floor(g.cols / 2)
  const y = Math.floor(g.rows / 2)
  g.cells = Array.from({ length: START_LENGTH }, (_, i): Cell => [x - i, y])
  g.dir = 'right'
  g.turns = []
  g.grow = 0
  g.fresh = true
  g.status = 'wait'
}

export interface Setup {
  mode: Mode
  level: Level
  speed: Speed
  walls: boolean
  cols: number
  rows: number
}
export const MIN_COLS = 14
export const MAX_COLS = 20
export const MIN_ROWS = 13
export const MAX_ROWS = 24

/** The board for the room there is, in pixels: 20 by 13 on a wide screen; 14 wide and as tall as fits on a phone held upright. */
export function boardFor(width: number, height: number): { cols: number; rows: number } {
  if (width >= height) return { cols: MAX_COLS, rows: MIN_ROWS }
  return { cols: MIN_COLS, rows: Math.max(14, Math.min(MAX_ROWS, Math.floor(height / (width / MIN_COLS)))) }
}

export function newGame(s: Setup, seed: number): Game {
  const g: Game = {
    mode: s.mode, level: s.level, speed: s.speed, walls: s.walls, cols: s.cols, rows: s.rows,
    cells: [], dir: 'right', turns: [], grow: 0, tiles: [], q: { key: '', tex: same(''), answer: 0, wrong: [], hint: same('') }, recent: [],
    score: 0, lives: LIVES, status: 'wait', fresh: true, missed: [], seed: seed >>> 0,
  }
  lay(g)
  nextQuestion(g)
  return g
}

/** milliseconds from one step to the next */
export const stepMs = (g: Pick<Game, 'speed' | 'score'>): number => 1000 / (PACE[g.speed] * Math.min(MAX_BOOST, 1 + BOOST * Math.floor(g.score / STEP_EVERY)))

/** The player asks for a direction. A standing snake starts moving; a moving one turns at its next step. False when nothing comes of it. */
export function turn(g: Game, dir: Dir): boolean {
  if (g.status === 'over') return false
  if (g.status === 'wait') {
    if (dir === OPPOSITE[g.dir]) {
      if (!g.fresh) return false
      g.cells.reverse()
      g.dir = dir
    }
    // a turn like any other, made at the next step: a second one that comes before it can not send the snake into its own neck
    g.turns = dir === g.dir ? [] : [dir]
    g.fresh = false
    g.status = 'run'
    return true
  }
  const last = g.turns[g.turns.length - 1] ?? g.dir
  if (dir === last || dir === OPPOSITE[last] || g.turns.length >= 2) return false
  g.turns.push(dir)
  return true
}

/** One step of the snake. */
export function tick(g: Game): GameEvent[] {
  if (g.status !== 'run') return []
  g.dir = g.turns.shift() ?? g.dir
  const [hx, hy] = g.cells[0]
  let x = hx + STEP[g.dir][0]
  let y = hy + STEP[g.dir][1]
  const outside = x < 0 || y < 0 || x >= g.cols || y >= g.rows
  // the last cell moves away in this step, unless the snake is growing
  const body = g.grow > 0 ? g.cells : g.cells.slice(0, -1)
  if (outside && !g.walls) {
    x = (x + g.cols) % g.cols
    y = (y + g.rows) % g.rows
  }
  if ((outside && g.walls) || body.some(([a, b]) => a === x && b === y)) {
    const events: GameEvent[] = [{ type: 'crash', into: outside && g.walls ? 'wall' : 'self' }]
    g.lives--
    if (g.lives === 0) {
      g.status = 'over'
      events.push({ type: 'over' })
    } else {
      const values = g.tiles.map((t) => t.value)
      lay(g)
      // the right one first: it must find a place
      place(g, [g.q.answer, ...values.filter((v) => v !== g.q.answer)])
    }
    return events
  }
  g.cells.unshift([x, y])
  if (g.grow > 0) g.grow--
  else g.cells.pop()

  const at = g.tiles.findIndex((t) => covers(t, x, y))
  if (at < 0) return []
  const q = g.q
  const { value } = g.tiles[at]
  if (value === q.answer) {
    g.score++
    g.grow = Math.min(g.grow + GROWTH, MAX_LENGTH - g.cells.length)
    nextQuestion(g)
    return [{ type: 'eat', q }]
  }
  const events: GameEvent[] = [{ type: 'wrong', q, value }]
  g.tiles.splice(at, 1)
  g.lives--
  if (!g.missed.some((m) => m.key === q.key)) g.missed.push({ key: q.key, tex: q.tex, answer: q.answer })
  g.turns = []
  if (g.lives === 0) {
    g.status = 'over'
    events.push({ type: 'over' })
  } else g.status = 'wait'
  return events
}

/* --------------------------------------------------------------------------------------------- saves */

const isInt = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const isText = (v: unknown): v is Loc => isObj(v) && [v.en, v.id].every((s) => typeof s === 'string' && s.length > 0 && s.length < 400)
const BIG = 100_000
const isValue = (v: unknown): v is number => isInt(v, -BIG, BIG)

/** The game that JSON kept, or null when it is not one: every part is looked at, because a save can be old or damaged. */
export function restore(v: unknown): Game | null {
  if (!isObj(v)) return null
  const g = v as unknown as Game
  if (!MODES.includes(g.mode) || !LEVELS.includes(g.level) || !SPEEDS.includes(g.speed) || typeof g.walls !== 'boolean' || typeof g.fresh !== 'boolean') return null
  if (!isInt(g.cols, MIN_COLS, MAX_COLS) || !isInt(g.rows, MIN_ROWS, MAX_ROWS) || !isInt(g.score, 0, BIG) || !isInt(g.lives, 1, LIVES) || !isInt(g.seed, 0, 2 ** 32 - 1)) return null
  if ((g.status !== 'wait' && g.status !== 'run') || !(g.dir in STEP) || !Array.isArray(g.turns) || g.turns.length > 2 || !g.turns.every((d) => typeof d === 'string' && d in STEP)) return null
  if (!Array.isArray(g.cells) || g.cells.length < START_LENGTH || g.cells.length > MAX_LENGTH || !isInt(g.grow, 0, MAX_LENGTH - g.cells.length)) return null
  if (!g.cells.every((c) => Array.isArray(c) && c.length === 2 && isInt(c[0], 0, g.cols - 1) && isInt(c[1], 0, g.rows - 1))) return null
  if (new Set(g.cells.map(([x, y]) => y * g.cols + x)).size !== g.cells.length) return null
  for (let i = 1; i < g.cells.length; i++) if (around(g.cells[i][0], g.cells[i - 1][0], g.cols) + around(g.cells[i][1], g.cells[i - 1][1], g.rows) !== 1) return null
  const q = g.q as unknown
  if (!isObj(q) || typeof q.key !== 'string' || !isText(q.tex) || !isText(q.hint) || !isValue(q.answer) || !Array.isArray(q.wrong) || !q.wrong.every(isValue)) return null
  if (!Array.isArray(g.tiles) || g.tiles.length > 5 || !g.tiles.every((t) => isObj(t) && isInt(t.x, 0, g.cols - TILE) && isInt(t.y, 0, g.rows - TILE) && isValue(t.value))) return null
  if (g.tiles.filter((t) => t.value === g.q.answer).length !== 1) return null
  if (!Array.isArray(g.recent) || g.recent.length > RECENT || !g.recent.every((k) => typeof k === 'string')) return null
  if (!Array.isArray(g.missed) || g.missed.length > LIVES || !g.missed.every((m) => isObj(m) && typeof m.key === 'string' && isText(m.tex) && isValue(m.answer))) return null
  return g
}
