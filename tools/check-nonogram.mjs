/** Checks src/lib/nonogram.ts (the engine of Nonograms), the puzzles of src/content/nonogram-levels.ts and the way the game is wired into the site.
 *
 *  Nonograms: numbers beside every row and above every column give the runs of filled cells of that line; fill the grid so that every line shows its numbers.
 *
 *   - the reasoning on one line (`lineCan`: which cells can be filled and which can be empty, given what is known) against a list of every way a line can be filled, on thousands of
 *     random lines with random knowledge, including lines with no way at all;
 *   - a second solver, written here and not sharing the engine's idea (the engine reasons one line at a time and branches; this one lists every way a row can be filled and fits the
 *     rows one under the other, keeping the runs of every column in step), must find exactly one answer for every puzzle, the stored picture; and a plain count of all 2^n pictures
 *     (n up to 20) must agree with both solvers on thousands of random small boards, including boards that have no answer and boards that have many;
 *   - "no guess": the engine solves every puzzle with `nodes` 1, a second implementation of the same rounds of reasoning (every line listed, in the same order) takes as many rounds as the
 *     engine says, and following the engine's hints (the first cell `deduce` names, marked as it says) solves every puzzle too; each cell it names is decided by the line it says, by itself;
 *   - the rules on what a player marked, rewritten here and compared on random marks: filled and needed cells of a line, its status (shows its numbers, can not be completed, not yet) and "solved";
 *   - the puzzles: eight sizes of eight, ids the database takes, upright rectangles, every line has a filled cell, no two puzzles the same, a size climbs;
 *   - the wiring: the game's entry in content/games.ts, the page, the cover, the scripts, the colors (red only for a mistake), the words.
 *
 *  Run: npm run check:nonogram   Exit 1 on any failure. NG_FAST=1 runs a smaller set, NG_LIB=<dir> reads the engine from <dir>/src/lib (for the mutation tests). */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.NG_FAST === '1'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nonogram-'))
const LIB = process.env.NG_LIB ?? ROOT
async function load(entry, name, root = ROOT) {
  const out = path.join(tmp, name)
  await build({ entryPoints: [path.join(root, entry)], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' })
  return import(pathToFileURL(out).href)
}
const E = await load('src/lib/nonogram.ts', 'engine.mjs', LIB)
const C = await load('src/content/nonogram.ts', 'content.mjs')
const G = await load('src/lib/gridview.ts', 'gridview.mjs')

let bad = 0
let checks = 0
const flag = (msg) => {
  bad++
  if (bad <= 40) console.log(msg)
}
const ok = (cond, msg) => {
  checks++
  if (!cond) flag(msg)
  return cond
}
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n')

let seed = 20261204
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (n) => Math.floor(rand() * n)

/* ----------------------------------------------------------------------------------------------- the references */

/** the runs of a list of booleans (written here again, not taken from the engine) */
const runsOf = (bits) => {
  const out = []
  let n = 0
  for (const b of [...bits, false]) {
    if (b) n++
    else if (n) {
      out.push(n)
      n = 0
    }
  }
  return out
}
const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i])
/** does the run structure of the low n bits of m equal `clue` (no list is built) */
function maskShows(m, n, clue) {
  let k = 0
  let run = 0
  for (let i = 0; i <= n; i++) {
    if (i < n && m & (1 << i)) run++
    else if (run > 0) {
      if (k >= clue.length || clue[k] !== run) return false
      k++
      run = 0
    }
  }
  return k === clue.length
}
/** every way to fill a line of n cells (as masks, bit i is cell i) that shows `clue` and agrees with `known` (-1 not known, 0 empty, 1 filled) */
function everyWay(n, clue, known) {
  let must = 0
  let mustNot = 0
  known.forEach((k, i) => {
    if (k === 1) must |= 1 << i
    else if (k === 0) mustNot |= 1 << i
  })
  const ways = []
  for (let m = 0; m < 1 << n; m++) {
    if ((m & must) !== must || (m & mustNot) !== 0) continue
    if (maskShows(m, n, clue)) ways.push(m)
  }
  return ways
}
/** all the pictures (as arrays of rows of booleans) that show the numbers, up to `limit`: the rows are listed and fitted one under the other, the columns kept in step */
function refSolve(w, h, rowClues, colClues, limit = 2) {
  const arrangements = rowClues.map((clue) => {
    const out = []
    const place = (at, j, bits) => {
      if (j === clue.length) {
        out.push(bits.concat(new Array(w - bits.length).fill(false)))
        return
      }
      for (let start = at; start + clue[j] <= w; start++) {
        const b = bits.concat(new Array(start - bits.length).fill(false), new Array(clue[j]).fill(true))
        if (j + 1 < clue.length) place(start + clue[j] + 1, j + 1, b.concat([false]))
        else place(start + clue[j], j + 1, b)
      }
    }
    place(0, 0, [])
    return out
  })
  const found = []
  const idx = new Array(w).fill(0)
  const open = new Array(w).fill(0)
  const picked = []
  const go = (y) => {
    if (found.length >= limit) return
    if (y === h) {
      if (colClues.every((c, x) => (open[x] > 0 ? idx[x] + 1 === c.length && open[x] === c[idx[x]] : idx[x] === c.length))) found.push(picked.slice())
      return
    }
    for (const row of arrangements[y]) {
      const saveIdx = idx.slice()
      const saveOpen = open.slice()
      let fine = true
      for (let x = 0; x < w && fine; x++) {
        const c = colClues[x]
        if (row[x]) {
          open[x]++
          if (idx[x] >= c.length || open[x] > c[idx[x]]) fine = false
        } else if (open[x] > 0) {
          if (open[x] !== c[idx[x]]) fine = false
          idx[x]++
          open[x] = 0
        }
        if (!fine) break
        // what is left of the column must still fit in the rows that are left
        const rem = h - y - 1
        let need = 0
        if (open[x] > 0) {
          need = c[idx[x]] - open[x]
          for (let j = idx[x] + 1; j < c.length; j++) need += 1 + c[j]
        } else if (idx[x] < c.length) {
          for (let j = idx[x]; j < c.length; j++) need += c[j] + (j > idx[x] ? 1 : 0)
        }
        if (need > rem) fine = false
      }
      if (fine) {
        picked.push(row)
        go(y + 1)
        picked.pop()
      }
      for (let x = 0; x < w; x++) {
        idx[x] = saveIdx[x]
        open[x] = saveOpen[x]
      }
      if (found.length >= limit) return
    }
  }
  go(0)
  return found
}
/** how many pictures of w x h show these numbers, by trying all of them (w * h at most 20) */
function refBrute(w, h, rowClues, colClues) {
  let count = 0
  const rowMask = (m, y) => (m >> (y * w)) & ((1 << w) - 1)
  for (let m = 0; m < 1 << (w * h); m++) {
    let fine = true
    for (let y = 0; y < h && fine; y++) fine = maskShows(rowMask(m, y), w, rowClues[y])
    for (let x = 0; x < w && fine; x++) {
      let col = 0
      for (let y = 0; y < h; y++) if (m & (1 << (y * w + x))) col |= 1 << y
      fine = maskShows(col, h, colClues[x])
    }
    if (fine) count++
  }
  return count
}
/** the rounds of reasoning, written again with the lines listed in full: a round looks at every line, rows then columns, and what a line decides is known to the lines after it */
function refRounds(p) {
  const st = new Array(p.w * p.h).fill(-1)
  const all = []
  for (let y = 0; y < p.h; y++) all.push({ cells: Array.from({ length: p.w }, (_, x) => y * p.w + x), clue: p.rowClues[y] })
  for (let x = 0; x < p.w; x++) all.push({ cells: Array.from({ length: p.h }, (_, y) => y * p.w + x), clue: p.colClues[x] })
  let rounds = 0
  for (;;) {
    let changed = false
    for (const line of all) {
      const ways = everyWay(line.cells.length, line.clue, line.cells.map((c) => st[c]))
      if (ways.length === 0) return -1
      line.cells.forEach((c, i) => {
        if (st[c] !== -1) return
        const some = ways.some((m) => m & (1 << i))
        const none = ways.some((m) => !(m & (1 << i)))
        if (some && !none) {
          st[c] = 1
          changed = true
        } else if (!some && none) {
          st[c] = 0
          changed = true
        }
      })
    }
    if (!changed) return st.includes(-1) ? -2 : rounds
    rounds++
  }
}
const randomPicture = (w, h, d) => Array.from({ length: h }, () => Array.from({ length: w }, () => (rand() < d ? '#' : '.')).join(''))

/* ----------------------------------------------------------------------------------------------- one line */

{
  const rounds = FAST ? 1500 : 12000
  let withoutWay = 0
  let withWay = 0
  for (let r = 0; r < rounds; r++) {
    const n = 1 + int(11)
    const picture = Array.from({ length: n }, () => rand() < 0.5)
    // numbers of a real line, or sometimes of a line that is not
    let clue = runsOf(picture)
    if (rand() < 0.2) clue = Array.from({ length: int(4) }, () => 1 + int(4))
    // what is known: some cells of the real line, or some random cells
    const known = picture.map((b) => (rand() < 0.35 ? (b ? 1 : 0) : -1))
    if (rand() < 0.2) known[int(n)] = int(2)
    const ways = everyWay(n, clue, known)
    const got = E.lineCan(known, clue)
    if (ways.length === 0) {
      withoutWay++
      ok(got === null, `line ${n} ${JSON.stringify(clue)} ${known}: no way, but the engine found one`)
    } else {
      withWay++
      const canFill = Array.from({ length: n }, (_, i) => ways.some((m) => m & (1 << i)))
      const canEmpty = Array.from({ length: n }, (_, i) => ways.some((m) => !(m & (1 << i))))
      ok(got !== null && sameList(got.canFill.map(Number), canFill.map(Number)) && sameList(got.canEmpty.map(Number), canEmpty.map(Number)), `line ${n} ${JSON.stringify(clue)} ${known}: the engine says ${JSON.stringify(got)}, the list of ways ${JSON.stringify({ canFill, canEmpty })}`)
    }
  }
  ok(withoutWay > 200 && withWay > 200, `lines with no way and with ways (${withoutWay}, ${withWay})`)
  // hand-made lines
  const f = (known, clue) => E.lineCan(known, clue)
  const mustFill = (r) => r.canFill.map((v, i) => Number(v && !r.canEmpty[i]))
  const mustEmpty = (r) => r.canFill.map((v, i) => Number(!v && r.canEmpty[i]))
  ok(sameList(mustFill(f(new Array(10).fill(-1), [7])), [0, 0, 0, 1, 1, 1, 1, 0, 0, 0]), 'a 7 in a line of 10 fixes the middle four cells')
  ok(sameList(mustFill(f(new Array(5).fill(-1), [2, 2])), [1, 1, 0, 1, 1]) && sameList(mustEmpty(f(new Array(5).fill(-1), [2, 2])), [0, 0, 1, 0, 0]), '2 2 in a line of 5 has one way')
  ok(sameList(f(new Array(4).fill(-1), []).canEmpty.map(Number), [1, 1, 1, 1]) && f(new Array(4).fill(-1), []).canFill.every((v) => !v), 'a line with no number is empty')
  ok(f([1, -1, -1], []) === null && f([-1, -1, -1], [4]) === null, 'too many cells filled and a run too long for the line have no way')
  ok(f([1, 1, -1, -1, -1], [3, 1]).canFill.slice(0, 3).every(Boolean) && f([1, 1, -1, -1, -1], [3, 1]).canEmpty[3] === true, 'a run that is started goes on')
}

/* ----------------------------------------------------------------------------------------------- parsing and the whole puzzle */

for (const [rows, why] of [
  [['#.', '.#'], null],
  [['#.', '.x'], 'a letter that is not # or .'],
  [['#.', '.'], 'a short row'],
  [['#.'], 'one row'],
  [['#', '#'], 'one column'],
]) {
  let threw = false
  try {
    E.parsePuzzle('x', rows)
  } catch {
    threw = true
  }
  ok(threw === (why !== null), `parsePuzzle: ${why ?? 'a good puzzle'} ${why ? 'is refused' : 'is taken'}`)
}
{
  const p = E.parsePuzzle('x', ['##.#', '.###', '#...'])
  ok(p.w === 4 && p.h === 3 && JSON.stringify(p.rowClues) === '[[2,1],[3],[1]]' && JSON.stringify(p.colClues) === '[[1,1],[2],[1],[2]]', 'the numbers come from the picture')
  ok(E.rowLine(p, 5) === 1 && E.colLine(p, 5) === 3 + 1 && E.lines(p).length === 7, 'the line of a row and of a column of a cell')
  ok(sameList(E.cluesOf([true, true, false, true]), [2, 1]) && E.cluesOf([false, false]).length === 0, 'cluesOf')
}

// the two solvers and the plain count, on random small boards, some with numbers that are not those of a picture
{
  const rounds = FAST ? 500 : 3000
  let none = 0
  let one = 0
  let many = 0
  for (let r = 0; r < rounds; r++) {
    const w = 2 + int(4)
    const h = 2 + int(Math.floor(20 / w) - 1)
    const rows = randomPicture(w, h, 0.3 + rand() * 0.5)
    const p = E.parsePuzzle('x', rows)
    const rowClues = p.rowClues.map((c) => c.slice())
    const colClues = p.colClues.map((c) => c.slice())
    // sometimes change a list of numbers: no answer, or other answers than the planned one
    if (rand() < 0.3) rowClues[int(h)] = Array.from({ length: int(3) }, () => 1 + int(w))
    if (rand() < 0.2) colClues[int(w)] = Array.from({ length: int(3) }, () => 1 + int(h))
    const q = { ...p, rowClues, colClues }
    const brute = refBrute(w, h, rowClues, colClues)
    const ref = refSolve(w, h, rowClues, colClues, 1e9).length
    const eng = E.solvePuzzle(q, 1e9, 1e9)
    ok(brute === ref, `${rows.join('/')}: the plain count ${brute} and the second solver ${ref} differ`)
    ok(eng.count === brute && !eng.exhausted, `${rows.join('/')} ${JSON.stringify(rowClues)}${JSON.stringify(colClues)}: the engine counts ${eng.count} answers, the plain count ${brute}`)
    if (eng.solution) ok(refSolve(w, h, rowClues, colClues, 1e9).some((pic) => pic.every((row, y) => row.every((b, x) => b === (eng.solution[y * w + x] === E.FILL)))), "the engine's solution is one of the answers")
    if (brute === 0) none++
    else if (brute === 1) one++
    else many++
  }
  ok(none > 20 && one > 20 && many > 20, `the random boards have no answer, one answer and many answers (${none}, ${one}, ${many})`)
  // a 3x3 with one cell in every line: the six permutations
  const p = E.parsePuzzle('x', ['#..', '.#.', '..#'])
  ok(E.solvePuzzle(p, 1e9).count === 6 && E.solvePuzzle(p, 2).count === 2 && E.solvePuzzle(p, 3).count === 3, 'a board with many answers counts them, and the limit stops the count')
  const cut = E.solvePuzzle(p, 1e9, 3)
  ok(cut.exhausted && cut.nodes === 4, 'the limit on positions says so, and stops the search just after it')
}

// the puzzles of the game
{
  ok(C.TIER_LIST.length === 8 && C.TIER_LIST.every((t) => t.levels.length === 8), 'eight sizes of eight puzzles')
  ok(C.TIER_LIST.map((t) => `${t.w}x${t.h}`).join() === '5x5,6x6,8x8,10x10,12x12,5x8,7x10,10x15', 'the sizes')
  ok(C.TIER_LIST.every((t) => t.h >= t.w), 'a rectangle is stored upright')
  ok(C.ALL_PUZZLES.length === 64 && new Set(C.PUZZLE_IDS).size === 64 && C.PUZZLE_IDS.every((id) => /^[a-z0-9][a-z0-9-]{0,39}$/.test(id)), '64 puzzles with ids that the database takes')
  const seen = new Set()
  for (const t of C.TIER_LIST) {
    let before = -1
    for (const l of t.levels) {
      const name = l.id
      const p = E.parsePuzzle(l.id, l.rows)
      ok(p.w === t.w && p.h === t.h, `${name}: ${p.w}x${p.h} in a ${t.w}x${t.h} size`)
      ok(!seen.has(l.rows.join('|')), `${name}: the same picture as another puzzle`)
      seen.add(l.rows.join('|'))
      ok([...p.rowClues, ...p.colClues].every((c) => c.length > 0), `${name}: a line with nothing filled`)
      const filled = p.solution.filter((m) => m === E.FILL).length
      ok(filled >= t.w * t.h * 0.3 && filled <= t.w * t.h * 0.8, `${name}: ${filled} of ${t.w * t.h} cells filled`)
      // one answer, by the second solver, and it is the stored picture
      const answers = refSolve(p.w, p.h, p.rowClues, p.colClues, 2)
      ok(answers.length === 1, `${name}: the second solver finds ${answers.length} answers`)
      if (answers.length === 1) ok(answers[0].every((row, y) => row.every((b, x) => b === (p.solution[y * p.w + x] === E.FILL))), `${name}: the answer of the second solver is not the stored picture`)
      // and the engine, with no guess
      const r = E.solvePuzzle(p, 2, 500)
      ok(r.count === 1 && !r.exhausted && r.nodes === 1, `${name}: the engine counts ${r.count} answers in ${r.nodes} positions`)
      ok(r.solution && r.solution.every((m, i) => m === p.solution[i]), `${name}: the engine's answer is not the stored picture`)
      // the rounds of reasoning, counted again, and a size climbs
      const rounds = refRounds(p)
      ok(rounds === r.rounds, `${name}: ${r.rounds} rounds by the engine, ${rounds} by the second count`)
      const numbers = p.rowClues.reduce((a, c) => a + c.length, 0) + p.colClues.reduce((a, c) => a + c.length, 0)
      const hard = Math.round((rounds + numbers / (p.w * p.h * 2)) * 1000) / 1000
      ok(hard >= before, `${name}: easier than the puzzle before it (${hard} < ${before})`)
      before = hard
    }
  }
}

// the rules on what a player marked, rewritten here
{
  const rounds = FAST ? 300 : 2000
  for (let r = 0; r < rounds; r++) {
    const w = 2 + int(5)
    const h = 2 + int(5)
    const rows = randomPicture(w, h, 0.5)
    const p = E.parsePuzzle('x', rows)
    const marks = Array.from({ length: w * h }, () => [E.BLANK, E.FILL, E.CROSS][int(3)])
    if (rand() < 0.4) for (let i = 0; i < marks.length; i++) marks[i] = rand() < 0.75 ? p.solution[i] : marks[i]
    const a = E.analyze(p, marks)
    let allOk = true
    for (let li = 0; li < w + h; li++) {
      const row = li < h
      const cells = row ? Array.from({ length: w }, (_, x) => li * w + x) : Array.from({ length: h }, (_, y) => y * w + (li - h))
      const clue = row ? p.rowClues[li] : p.colClues[li - h]
      const filled = cells.filter((c) => marks[c] === E.FILL).length
      const same = sameList(runsOf(cells.map((c) => marks[c] === E.FILL)), clue)
      const known = cells.map((c) => (marks[c] === E.FILL ? 1 : marks[c] === E.CROSS ? 0 : -1))
      const want = same ? 'ok' : everyWay(cells.length, clue, known).length === 0 ? 'bad' : 'open'
      const got = a.lines[li]
      ok(got.status === want && got.filled === filled && got.needed === clue.reduce((x, y) => x + y, 0) && sameList(got.clue, clue), `line ${li}: ${JSON.stringify(got)} but status ${want}, filled ${filled}`)
      if (!same) allOk = false
    }
    ok(a.solved === allOk, 'solved when every line shows its numbers')
  }
  const p = E.parsePuzzle('x', ['##.', '.#.', '.##'])
  ok(E.analyze(p, p.solution).solved, 'the picture solves it')
  ok(E.analyze(p, p.solution.map((m) => (m === E.CROSS ? E.BLANK : m))).solved, 'crosses are not needed')
  ok(!E.analyze(p, new Array(9).fill(E.BLANK)).solved, 'an empty board is not solved')
  ok(E.nextMark(E.BLANK) === E.FILL && E.nextMark(E.FILL) === E.CROSS && E.nextMark(E.CROSS) === E.BLANK, 'a press goes round: filled, crossed, clear')
  const pr = E.parseProgress(['a', 'b', 5, null, 'a'], ['a', 'c'])
  ok(Object.keys(pr).join() === 'a' && pr.a === true && Object.keys(E.parseProgress('x', ['a'])).length === 0 && Object.keys(E.parseProgress('a', ['a'])).length === 0 && Object.keys(E.parseProgress({ a: 1 }, ['a'])).length === 0, 'progress keeps only ids of puzzles')
}

// the hints: what is named is decided by its line alone, and following them solves every puzzle with no guess
{
  const puzzles = C.ALL_PUZZLES.map((l) => E.parsePuzzle(l.id, l.rows))
  for (const p of puzzles) {
    let marks = new Array(p.w * p.h).fill(E.BLANK)
    let steps = 0
    while (marks.includes(E.BLANK) && steps++ < 1000) {
      const d = E.deduce(p, marks)
      if (!ok(d.ok && d.cells.length > 0, `${p.id}: no hint with ${marks.filter((m) => m === E.BLANK).length} cells open`)) break
      const f = d.cells[0]
      const li = f.line
      const row = li < p.h
      const cells = row ? Array.from({ length: p.w }, (_, x) => li * p.w + x) : Array.from({ length: p.h }, (_, y) => y * p.w + (li - p.h))
      const clue = row ? p.rowClues[li] : p.colClues[li - p.h]
      const ways = everyWay(cells.length, clue, cells.map((c) => (marks[c] === E.FILL ? 1 : marks[c] === E.CROSS ? 0 : -1)))
      const at = cells.indexOf(f.cell)
      ok(at >= 0 && ways.length > 0 && ways.every((m) => !!(m & (1 << at)) === (f.mark === E.FILL)), `${p.id}: the hint says cell ${f.cell} is ${f.mark} by line ${li}, but that line allows otherwise`)
      ok(f.mark === p.solution[f.cell], `${p.id}: the hint is wrong about cell ${f.cell}`)
      marks = marks.map((m, i) => (i === f.cell ? f.mark : m))
    }
    ok(!marks.includes(E.BLANK) && E.analyze(p, marks).solved, `${p.id}: following the hints does not solve it`)
  }
  for (const p of puzzles.slice(0, FAST ? 16 : 64)) {
    for (let r = 0; r < 10; r++) {
      const marks = p.solution.map((m) => (rand() < 0.4 ? m : E.BLANK))
      const d = E.deduce(p, marks)
      ok(d.ok && d.cells.every((f) => f.mark === p.solution[f.cell] && marks[f.cell] === E.BLANK), `${p.id}: a cell named from a right board is wrong`)
    }
  }
  // a board that can not be completed
  const p = E.parsePuzzle('x', ['#.', '.#'])
  const d = E.deduce(p, [E.FILL, E.FILL, E.BLANK, E.BLANK])
  ok(!d.ok && d.cells.length === 0, 'a board that cannot be completed is said so')
}

// the fit of a board to the page
{
  for (const [w, h, rowEm, colCount] of [[5, 5, 2, 2], [12, 12, 4.5, 5], [10, 15, 4.5, 6], [15, 10, 5, 4]]) {
    // a rectangle is only drawn on its side (more columns than rows) on a wide screen
    for (const width of w > h ? [640, 900] : [300, 347, 420, 640, 900]) {
      const f = G.fitNonoBoard(width, 800, w, h, rowEm, colCount)
      const total = 2 * f.edge + f.side + f.gap * w + f.cell * w + G.nonoSeps(w) * (G.NONO_SEP + f.gap)
      ok(f.cell >= 16 && f.cell <= 52 && f.font >= 10 && f.font <= 14, `fit ${w}x${h} at ${width}: cell ${f.cell}, font ${f.font}`)
      // the board is never wider than its box, unless the cells are already at their smallest
      ok(total <= width || f.cell <= 20, `fit ${w}x${h} at ${width}: the board is ${total} wide`)
      ok(f.side >= Math.ceil(rowEm * f.font) && f.head >= Math.ceil(colCount * f.font * 1.2), `fit ${w}x${h} at ${width}: the numbers have room`)
    }
  }
  ok(G.fitNonoBoard(347, 800, 12, 12, 4.5, 5).cell >= 20, 'twelve columns on a phone keep cells of at least 20 pixels')
  // the wider spaces split a line into equal groups, and a short line or one that does not split evenly has none
  const groups = { 5: 0, 6: 3, 7: 0, 8: 4, 10: 5, 12: 4, 15: 5 }
  for (const [n, g] of Object.entries(groups)) ok(G.nonoGroup(Number(n)) === g, `a line of ${n} cells is in groups of ${g || 'none'}`)
  for (const t of C.TIER_LIST)
    for (const n of [t.w, t.h]) {
      const g = G.nonoGroup(n)
      ok(g === 0 || (n % g === 0 && g >= 3 && g <= 5), `the groups of a line of ${n} are equal`)
    }
}

/* ----------------------------------------------------------------------------------------------- the wiring and the words */

const games = read('src/content/games.ts')
const at = games.indexOf("id: 'nonogram'")
ok(at > 0, 'the game has its entry in content/games.ts')
const next = games.indexOf("\n  {\n    id: '", at + 10)
const entry = at > 0 ? games.slice(at, next > 0 ? next : games.length) : ''
ok(/slug: \{ en: 'nonograms', id: 'nonogram' \}/.test(entry), 'its address')
ok(/64 puzzles/.test(entry) && /64 teka-teki/.test(entry), 'the entry says 64 puzzles in both languages')
ok(/eight sizes/.test(entry) && /delapan ukuran/.test(entry), 'and eight sizes')
ok(!/(?<![*\w])\*[^*\s][^*\n]*\*(?![*\w])/.test(entry.replace(/\*\*[^*]+\*\*/g, '')), 'no *word* emphasis in the text (only **bold** is drawn)')
for (const word of ['berkas', 'tetikus', 'tautan']) ok(!new RegExp(word, 'i').test(entry), `the Indonesian text keeps the English tech words (no "${word}")`)
for (const t of C.TIER_LIST) ok(entry.includes(t.w === t.h ? `${t.w}×${t.h}` : `${t.w}×${t.h} or ${t.h}×${t.w}`), `the sizes table has ${t.w}×${t.h}`)
ok(/nonogram: \(\) => <NonogramGame \/>/.test(read('src/pages/GamePage.tsx')), 'the page plays it')
ok(/\n  nonogram,\n\}/.test(read('src/content/gamecovers.ts')), 'it has a cover')
ok(/"check:nonogram": "node tools\/check-nonogram\.mjs"/.test(read('package.json')), 'npm run check:nonogram')
ok(/- run: npm run check:nonogram\n/.test(read('.github/workflows/deploy.yml')), 'and the deploy runs it')
ok(read('supabase/puzzles.sql').split("'nonogram'").length - 1 === 3, 'the database takes the game in its three places')
ok(/export const HOME_GAMES: GameId\[\] = \[[^\]]*'nonogram'[^\]]*'sumplete'[^\]]*'triangles'/.test(games), 'the home page recommends it, with Sumplete and Triangles')

// the colors: only the tokens of the site, and red only for a mistake
const css = read('src/styles.css')
const start = css.indexOf('/* ---- Nonograms.')
const stop = css.indexOf('/* ---- ', start + 10)
ok(start > 0, 'the stylesheet has the block of Nonograms')
const block = start > 0 ? css.slice(start, stop > 0 ? stop : css.length) : ''
ok(!/#[0-9a-fA-F]{3,8}\b/.test(block.replace(/\/\*[\s\S]*?\*\//g, '')), 'no color of its own in the block: the tokens of the site follow the light and the dark theme')
const bads = block.split('\n').filter((l) => /--bad/.test(l)).map((l) => l.split('{')[0].trim())
ok(bads.length > 0 && bads.every((s) => /^\.ngclue\.ngbad|^\.ngnote\.on(?!\.info)/.test(s)), `red (--bad) is only for a mistake: ${bads.join(' | ')}`)
ok(!/\.(given|row|over)\b/.test(block), 'no class of the whole site (given, row, over) is used for a part of the board')
ok(/\.ngc\.fill \{[^}]*background: var\(--brand\)/.test(block) && /\.ngc\.cross|'×'/.test(block + read('src/components/games/NonogramGame.tsx')), 'a filled cell and a crossed one differ by shape (solid, and a cross), not only by color')

// the game's screen: its part of the code
const ui = read('src/components/games/NonogramGame.tsx')
ok(/fitNonoBoard\(width, window\.innerHeight, cols, rows, rowEm, colCount\)/.test(ui), 'the board is fitted to the page')
ok(/nonoGroup\(cols\)/.test(ui) && /nonoGroup\(rows\)/.test(ui) && !/className="ngsep"/.test(ui) && !/% 5 ===/.test(ui), 'the groups of the size are split by a wider space in tracks of their own, with no line drawn (crossing lines made a thick cross)')
ok(/aria-live="polite"/.test(ui) && /role="application"/.test(ui) && /tabIndex=\{0\}/.test(ui), 'a screen reader hears the cell, its row numbers and its column numbers; the board takes the keys')
ok(/key === 'f'/.test(ui) && /key === 'x'/.test(ui) && /key === 'z'/.test(ui) && /key === 'h'/.test(ui) && /key === 'r'/.test(ui) && /key === 'p'/.test(ui), 'the keys F X Z H R P')
ok(!/\bgiven\b/.test(ui.replace(/Given/g, '')), 'the code has no "given" cell')
ok(/releasePointerCapture\?\.\(e\.pointerId\)\n\s*\} catch/.test(ui), 'a pointer that is not active does not stop a press')
ok(/gridView\(w, h, wide\)/.test(ui) && /lineOf\(acrossLine\(r\)\)/.test(ui) && /lineOf\(downLine\(c\)\)/.test(ui), 'a rectangle on its side swaps its row numbers and column numbers')
ok(!/solution\[[^\]]+\]\s*===\s*FILL\s*\?\s*t\(/.test(ui), 'a hint does not say whether a cell is filled or empty')
const calls = [...ui.matchAll(/\bt\(\s*(['`])/g)].length
ok(calls > 20, `the screen is written in two languages (${calls} sentences)`)
for (const word of ['colour', 'metre', 'neighbour', 'centre']) ok(!new RegExp(word, 'i').test(entry + ui), `US English: no "${word}"`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `ok: ${checks} checks` : `${bad} failures in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
