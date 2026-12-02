/** Checks src/lib/sumplete.ts (the engine of Sumplete), the puzzles of src/content/sumplete-levels.ts and the way the game is wired into the site.
 *
 *  Sumplete: a grid of digits 1-9 with a number beside every row and above every column; cross out digits until what is left in every line adds up to its number.
 *
 *   - a second solver, written here and not sharing the engine's idea (the engine reasons line by line and branches; this one lists the ways a row can reach its number and fits the
 *     rows one under the other against the columns), must find exactly one answer for every puzzle, the one that is stored; and a plain count of all 2^n ways (n up to 20) must
 *     agree with both solvers on thousands of random small boards with random numbers, including boards that have no answer and boards that have many;
 *   - "no guess": the engine solves every puzzle with `nodes` 1, and following its own hints (the first digit `deduce` names, marked as it says) solves every puzzle too, and
 *     every digit it names is decided by the row or the column it says, by itself (checked by listing the ways of that one line);
 *   - the rules on what a player marked, rewritten here and compared on random marks: the sum left in a line, the circled sum, the status of a line, and "solved";
 *   - the puzzles: nine sizes of eight, ids the database takes, upright rectangles, digits 1-9, every line keeps a digit and crosses one out, no two puzzles the same, a size
 *     climbs (the number of ways the lines had, counted here);
 *   - the wiring: the game's entry in content/games.ts, the page, the cover, the scripts, the colors (red only for a mistake), the words.
 *
 *  Run: npm run check:sumplete   Exit 1 on any failure. SP_FAST=1 runs a smaller set, SP_LIB=<dir> reads the engine from <dir>/src/lib (for the mutation tests). */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.SP_FAST === '1'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sumplete-'))
const LIB = process.env.SP_LIB ?? ROOT
async function load(entry, name, root = ROOT) {
  const out = path.join(tmp, name)
  await build({ entryPoints: [path.join(root, entry)], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' })
  return import(pathToFileURL(out).href)
}
const E = await load('src/lib/sumplete.ts', 'engine.mjs', LIB)
const C = await load('src/content/sumplete.ts', 'content.mjs')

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

let seed = 20261203
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (n) => Math.floor(rand() * n)

/* ----------------------------------------------------------------------------------------------- the references */

/** All the answers (as masks of the digits that stay, bit y*w+x), up to `limit`: the rows are fitted one under the other. */
function refSolve(w, h, nums, rowSum, colSum, limit = 2) {
  const waysOfRow = []
  for (let y = 0; y < h; y++) {
    const list = []
    for (let m = 0; m < 1 << w; m++) {
      let s = 0
      for (let x = 0; x < w; x++) if (m & (1 << x)) s += nums[y * w + x]
      if (s === rowSum[y]) list.push(m)
    }
    waysOfRow.push(list)
  }
  // what the rows below a row can still add to a column
  const below = Array.from({ length: h + 1 }, () => new Array(w).fill(0))
  for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) below[y][x] = below[y + 1][x] + nums[y * w + x]
  const found = []
  const col = new Array(w).fill(0)
  const picked = []
  const go = (y) => {
    if (found.length >= limit) return
    if (y === h) {
      if (col.every((v, x) => v === colSum[x])) found.push(picked.slice())
      return
    }
    for (const m of waysOfRow[y]) {
      let fine = true
      for (let x = 0; x < w; x++) {
        const v = col[x] + (m & (1 << x) ? nums[y * w + x] : 0)
        if (v > colSum[x] || v + below[y + 1][x] < colSum[x]) {
          fine = false
          break
        }
      }
      if (!fine) continue
      for (let x = 0; x < w; x++) if (m & (1 << x)) col[x] += nums[y * w + x]
      picked.push(m)
      go(y + 1)
      picked.pop()
      for (let x = 0; x < w; x++) if (m & (1 << x)) col[x] -= nums[y * w + x]
      if (found.length >= limit) return
    }
  }
  go(0)
  return found
}
/** every way, by trying all 2^n choices */
function refBrute(w, h, nums, rowSum, colSum) {
  let count = 0
  for (let m = 0; m < 1 << (w * h); m++) {
    let fine = true
    for (let y = 0; y < h && fine; y++) {
      let s = 0
      for (let x = 0; x < w; x++) if (m & (1 << (y * w + x))) s += nums[y * w + x]
      if (s !== rowSum[y]) fine = false
    }
    for (let x = 0; x < w && fine; x++) {
      let s = 0
      for (let y = 0; y < h; y++) if (m & (1 << (y * w + x))) s += nums[y * w + x]
      if (s !== colSum[x]) fine = false
    }
    if (fine) count++
  }
  return count
}
/** the number of ways the lines reach their numbers, added up as log2 (as the generator measures it) */
function refHard(p) {
  let sum = 0
  for (let y = 0; y < p.h + p.w; y++) {
    const cells = y < p.h ? Array.from({ length: p.w }, (_, x) => y * p.w + x) : Array.from({ length: p.h }, (_, r) => r * p.w + (y - p.h))
    const target = y < p.h ? p.rowSum[y] : p.colSum[y - p.h]
    const ways = new Array(target + 1).fill(0)
    ways[0] = 1
    for (const c of cells) for (let t = target; t >= p.nums[c]; t--) ways[t] += ways[t - p.nums[c]]
    sum += Math.log2(Math.max(1, ways[target]))
  }
  return Math.round(sum * 100) / 100
}
const randomBoard = (w, h, keepP, top = 9) => {
  const rows = []
  const sol = []
  for (let y = 0; y < h; y++) {
    let r = ''
    let k = ''
    for (let x = 0; x < w; x++) {
      r += 1 + int(top)
      k += rand() < keepP ? 'K' : 'D'
    }
    rows.push(r)
    sol.push(k)
  }
  return { rows, sol }
}
/** the digits that stay, as a mask per row (a mask of the whole grid would overflow 32 bits) */
const rowMasks = (p, marks) => Array.from({ length: p.h }, (_, y) => marks.slice(y * p.w, y * p.w + p.w).reduce((m, v, x) => (v === E.KEEP ? m | (1 << x) : m), 0))

/* ----------------------------------------------------------------------------------------------- the engine against the references */

// parsing
for (const [rows, sol, why] of [
  [['12', '34'], ['KK', 'KD'], null],
  [['12', '30'], ['KK', 'KD'], 'a zero'],
  [['12', '3'], ['KK', 'KD'], 'a short row'],
  [['12', '34'], ['KK', 'KX'], 'a bad answer letter'],
  [['12', '34'], ['KK'], 'a missing row'],
  [['12'], ['KK'], 'one row'],
]) {
  let threw = false
  try {
    E.parsePuzzle('x', rows, sol)
  } catch {
    threw = true
  }
  ok(threw === (why !== null), `parsePuzzle: ${why ?? 'a good puzzle'} ${why ? 'is refused' : 'is taken'}`)
}
{
  const p = E.parsePuzzle('x', ['123', '456'], ['KDK', 'DKK'])
  ok(p.w === 3 && p.h === 2 && p.rowSum.join() === '4,11' && p.colSum.join() === '1,5,9', 'the numbers beside the lines come from the answer')
  ok(E.rowLine(p, 4) === 1 && E.colLine(p, 4) === 2 + 1 && E.lines(p).length === 5, 'the line of a row and of a column of a cell')
}

// the two solvers and the plain count, on random small boards with random numbers
{
  const rounds = FAST ? 600 : 4000
  let none = 0
  let one = 0
  let many = 0
  for (let r = 0; r < rounds; r++) {
    const w = 2 + int(3)
    const h = 2 + int(Math.floor(20 / w) - 1)
    // small digits make many answers (equal digits can swap), large ones few
    const b = randomBoard(w, h, 0.3 + rand() * 0.5, rand() < 0.4 ? 2 + int(2) : 9)
    const p = E.parsePuzzle('x', b.rows, b.sol)
    // sometimes the numbers are not those of an answer, so that there are no answers, or others than the planned one
    const rowSum = p.rowSum.slice()
    const colSum = p.colSum.slice()
    if (rand() < 0.35) rowSum[int(h)] = int(20)
    if (rand() < 0.2) colSum[int(w)] = int(20)
    const q = { ...p, rowSum, colSum }
    const brute = refBrute(w, h, p.nums, rowSum, colSum)
    const ref = refSolve(w, h, p.nums, rowSum, colSum, 1e9).length
    const eng = E.solvePuzzle(q, 1e9, 1e9)
    ok(brute === ref, `${b.rows.join('/')}: the plain count ${brute} and the second solver ${ref} differ`)
    ok(eng.count === brute && !eng.exhausted, `${b.rows.join('/')} ${rowSum}/${colSum}: the engine counts ${eng.count} answers, the plain count ${brute}`)
    if (brute > 0) ok(eng.solution && eng.solution.length === w * h && refBrute(w, h, p.nums, rowSum, colSum) > 0, 'a solution is given when there is one')
    if (eng.solution) {
      const m = rowMasks(q, eng.solution)
      ok(refSolve(w, h, p.nums, rowSum, colSum, 1e9).some((x) => x.every((row, y) => row === m[y])), "the engine's solution is one of the answers")
    }
    if (brute === 0) none++
    else if (brute === 1) one++
    else many++
  }
  ok(none > 20 && one > 20 && many > 20, `the random boards have no answer, one answer and many answers (${none}, ${one}, ${many})`)
  // the limit stops the count, and the node limit says it was stopped
  const p = E.parsePuzzle('x', ['1111', '1111', '1111'], ['KDKD', 'DKDK', 'KDKD'])
  ok(E.solvePuzzle(p, 2).count === 2 && E.solvePuzzle(p, 3).count === 3, 'the limit on answers stops the count')
  const cut = E.solvePuzzle(p, 1e9, 3)
  ok(cut.exhausted && cut.nodes === 4, 'the limit on positions says so, and stops the search just after it')
}

// the puzzles of the game
{
  ok(C.TIER_LIST.length === 9 && C.TIER_LIST.every((t) => t.levels.length === 8), 'nine sizes of eight puzzles')
  ok(C.TIER_LIST.map((t) => `${t.w}x${t.h}`).join() === '4x4,5x5,6x6,7x7,8x8,9x9,4x6,6x9,7x10', 'the sizes')
  ok(C.TIER_LIST.every((t) => t.h >= t.w), 'a rectangle is stored upright')
  ok(C.ALL_PUZZLES.length === 72 && new Set(C.PUZZLE_IDS).size === 72 && C.PUZZLE_IDS.every((id) => /^[a-z0-9][a-z0-9-]{0,39}$/.test(id)), '72 puzzles with ids that the database takes')
  const seen = new Set()
  for (const t of C.TIER_LIST) {
    let before = -1
    for (const l of t.levels) {
      const name = `${l.id}`
      const p = E.parsePuzzle(l.id, l.rows, l.sol)
      ok(p.w === t.w && p.h === t.h, `${name}: ${p.w}x${p.h} in a ${t.w}x${t.h} size`)
      ok(!seen.has(l.rows.join('|')), `${name}: the same digits as another puzzle`)
      seen.add(l.rows.join('|'))
      // every line keeps a digit and crosses one out
      const keepOf = (cells) => cells.map((c) => p.solution[c])
      for (const line of E.lines(p)) ok(keepOf(line.cells).includes(E.KEEP) && keepOf(line.cells).includes(E.DEL), `${name}: a line that keeps all or none`)
      // one answer, by the second solver, and it is the stored one
      const answers = refSolve(p.w, p.h, p.nums, p.rowSum, p.colSum, 2)
      ok(answers.length === 1, `${name}: the second solver finds ${answers.length} answers`)
      if (answers.length === 1) ok(answers[0].every((row, y) => row === rowMasks(p, p.solution)[y]), `${name}: the answer of the second solver is not the stored one`)
      // and the engine, with no guess
      const r = E.solvePuzzle(p, 2, 5000)
      ok(r.count === 1 && !r.exhausted && r.nodes === 1, `${name}: the engine counts ${r.count} answers in ${r.nodes} positions`)
      ok(r.solution && r.solution.every((m, i) => m === p.solution[i]), `${name}: the engine's answer is not the stored one`)
      // a size climbs
      const hard = refHard(p)
      ok(hard >= before, `${name}: easier than the puzzle before it (${hard} < ${before})`)
      before = hard
    }
  }
}

// the rules on what a player marked, rewritten here
{
  const rounds = FAST ? 400 : 3000
  for (let r = 0; r < rounds; r++) {
    const w = 2 + int(5)
    const h = 2 + int(5)
    const b = randomBoard(w, h, 0.5)
    const p = E.parsePuzzle('x', b.rows, b.sol)
    const marks = Array.from({ length: w * h }, () => [E.BLANK, E.DEL, E.KEEP][int(3)])
    if (rand() < 0.3) for (let i = 0; i < marks.length; i++) marks[i] = rand() < 0.8 ? p.solution[i] : marks[i]
    const a = E.analyze(p, marks)
    let allOk = true
    for (let li = 0; li < w + h; li++) {
      const row = li < h
      const cells = row ? Array.from({ length: w }, (_, x) => li * w + x) : Array.from({ length: h }, (_, y) => y * w + (li - h))
      const target = row ? p.rowSum[li] : p.colSum[li - h]
      let sum = 0
      let kept = 0
      for (const c of cells) {
        if (marks[c] !== E.DEL) sum += p.nums[c]
        if (marks[c] === E.KEEP) kept += p.nums[c]
      }
      const want = kept > target ? 'over' : sum < target ? 'short' : sum === target ? 'ok' : 'open'
      const got = a.lines[li]
      ok(got.target === target && got.sum === sum && got.kept === kept && got.status === want, `line ${li}: ${JSON.stringify(got)} but sum ${sum}, circled ${kept}, status ${want}`)
      if (sum !== target) allOk = false
    }
    ok(a.solved === allOk, 'solved when every line adds up')
  }
  // the answer solves it, with or without circles, and no other crossing out of the same digits does
  const p = E.parsePuzzle('x', ['123', '456', '789'], ['KDK', 'DKK', 'KKD'])
  ok(E.analyze(p, p.solution).solved, 'the answer solves it')
  ok(E.analyze(p, p.solution.map((m) => (m === E.KEEP ? E.BLANK : m))).solved, 'circles are not needed')
  ok(!E.analyze(p, new Array(9).fill(E.BLANK)).solved, 'a board with nothing crossed out is not solved here')
  ok(E.nextMark(E.BLANK) === E.DEL && E.nextMark(E.DEL) === E.KEEP && E.nextMark(E.KEEP) === E.BLANK, 'a press goes round: crossed out, circled, clear')
  const pr = E.parseProgress(['a', 'b', 5, null, 'a'], ['a', 'c'])
  ok(Object.keys(pr).join() === 'a' && pr.a === true && Object.keys(E.parseProgress('x', ['a'])).length === 0 && Object.keys(E.parseProgress('a', ['a'])).length === 0 && Object.keys(E.parseProgress({ a: 1 }, ['a'])).length === 0, 'progress keeps only ids of puzzles')
}

// the hints: what is named is decided by its line alone, and following them solves every puzzle with no guess
{
  /** the values a digit has in every way its line can still be completed (from what is marked), by listing them */
  const refLine = (p, marks, li, cell) => {
    const row = li < p.h
    const cells = row ? Array.from({ length: p.w }, (_, x) => li * p.w + x) : Array.from({ length: p.h }, (_, y) => y * p.w + (li - p.h))
    const target = row ? p.rowSum[li] : p.colSum[li - p.h]
    const open = cells.filter((c) => marks[c] === E.BLANK)
    let need = target
    for (const c of cells) if (marks[c] === E.KEEP) need -= p.nums[c]
    const values = new Set()
    for (let m = 0; m < 1 << open.length; m++) {
      let s = 0
      for (let k = 0; k < open.length; k++) if (m & (1 << k)) s += p.nums[open[k]]
      if (s === need) values.add(m & (1 << open.indexOf(cell)) ? E.KEEP : E.DEL)
    }
    return values
  }
  const puzzles = C.ALL_PUZZLES.map((l) => E.parsePuzzle(l.id, l.rows, l.sol))
  for (const p of puzzles) {
    let marks = new Array(p.w * p.h).fill(E.BLANK)
    let steps = 0
    while (marks.includes(E.BLANK) && steps++ < 1000) {
      const d = E.deduce(p, marks)
      if (!ok(d.ok && d.cells.length > 0, `${p.id}: no hint with ${marks.filter((m) => m === E.BLANK).length} digits open`)) break
      const f = d.cells[0]
      const values = refLine(p, marks, f.line, f.cell)
      ok(values.size === 1 && values.has(f.mark), `${p.id}: the hint says digit ${f.cell} is ${f.mark} by line ${f.line}, but that line allows ${[...values]}`)
      ok(f.mark === p.solution[f.cell], `${p.id}: the hint is wrong about digit ${f.cell}`)
      ok(f.line === E.rowLine(p, f.cell) || f.line === E.colLine(p, f.cell), `${p.id}: the line of the hint does not hold the digit`)
      marks = marks.map((m, i) => (i === f.cell ? f.mark : m))
    }
    ok(!marks.includes(E.BLANK) && E.analyze(p, marks).solved, `${p.id}: following the hints does not solve it`)
  }
  // from a partial board that is right, every digit named is right; from a wrong one the engine says it cannot be completed
  for (const p of puzzles.slice(0, FAST ? 18 : 72)) {
    for (let r = 0; r < 12; r++) {
      const marks = p.solution.map((m) => (rand() < 0.4 ? m : E.BLANK))
      const d = E.deduce(p, marks)
      ok(d.ok && d.cells.every((f) => f.mark === p.solution[f.cell] && marks[f.cell] === E.BLANK), `${p.id}: a digit named from a right board is wrong`)
    }
    const i = int(p.solution.length)
    const wrong = new Array(p.solution.length).fill(E.BLANK)
    wrong[i] = p.solution[i] === E.KEEP ? E.DEL : E.KEEP
    // a mark that no answer holds: what is named afterwards must at least be an open digit of the grid
    const d = E.deduce(p, wrong)
    ok(d.cells.every((f) => f.cell >= 0 && f.cell < wrong.length && wrong[f.cell] === E.BLANK), `${p.id}: a digit named is not an open one`)
  }
  // a hopeless board
  const p = E.parsePuzzle('x', ['11', '11'], ['KD', 'DK'])
  const d = E.deduce(p, [E.KEEP, E.KEEP, E.BLANK, E.BLANK])
  ok(!d.ok && d.cells.length === 0, 'a board that cannot be completed is said so')
}

/* ----------------------------------------------------------------------------------------------- the wiring and the words */

const games = read('src/content/games.ts')
const at = games.indexOf("id: 'sumplete'")
ok(at > 0, 'the game has its entry in content/games.ts')
const entry = at > 0 ? games.slice(at, games.indexOf("\n  {\n    id: '", at + 10) > 0 ? games.indexOf("\n  {\n    id: '", at + 10) : games.length) : ''
ok(/slug: \{ en: 'sumplete', id: 'sumplete' \}/.test(entry), 'its address')
ok(/72 puzzles/.test(entry) && /72 teka-teki/.test(entry), 'the entry says 72 puzzles in both languages')
ok(/nine sizes/.test(entry) && /sembilan ukuran/.test(entry), 'and nine sizes')
ok(!/(?<![*\w])\*[^*\s][^*\n]*\*(?![*\w])/.test(entry.replace(/\*\*[^*]+\*\*/g, '')), 'no *word* emphasis in the text (only **bold** is drawn)')
for (const word of ['berkas', 'tetikus', 'tautan']) ok(!new RegExp(word, 'i').test(entry), `the Indonesian text keeps the English tech words (no "${word}")`)
// the sizes table of the text names every size
for (const t of C.TIER_LIST) ok(entry.includes(t.w === t.h ? `${t.w}×${t.h}` : `${t.w}×${t.h} or ${t.h}×${t.w}`), `the sizes table has ${t.w}×${t.h}`)
ok(/sumplete: \(\) => <SumpleteGame \/>/.test(read('src/pages/GamePage.tsx')), 'the page plays it')
ok(/\n  sumplete,\n/.test(read('src/content/gamecovers.ts')), 'it has a cover')
const pkg = read('package.json')
ok(/"check:sumplete": "node tools\/check-sumplete\.mjs"/.test(pkg), 'npm run check:sumplete')
ok(/- run: npm run check:sumplete\n/.test(read('.github/workflows/deploy.yml')), 'and the deploy runs it')
ok(read('supabase/puzzles.sql').split("'sumplete'").length - 1 === 3, 'the database takes the game in its three places')

// the colors: only the tokens of the site, and red only for a mistake
const css = read('src/styles.css')
const start = css.indexOf('/* ---- Sumplete.')
const stop = css.indexOf('/* ---- ', start + 10)
ok(start > 0, 'the stylesheet has the block of Sumplete')
const block = start > 0 ? css.slice(start, stop > 0 ? stop : css.length) : ''
ok(!/#[0-9a-fA-F]{3,8}\b/.test(block.replace(/\/\*[\s\S]*?\*\//g, '')), 'no color of its own in the block: the tokens of the site follow the light and the dark theme')
const bads = block.split('\n').filter((l) => /--bad/.test(l)).map((l) => l.split('{')[0].trim())
ok(bads.length > 0 && bads.every((s) => /^\.spcount\.spbad|^\.spnote\.on(?!\.info)/.test(s)), `red (--bad) is only for a mistake: ${bads.join(' | ')}`)
ok(!/\.(given|row|over)\b/.test(block), 'no class of the whole site (given, row, over) is used for a part of the board')
ok(/\.spc\.del::after/.test(block) && /\.spc\.keep::before/.test(block), 'a crossed-out digit and a circled one differ by shape, not only by color')

// the game's screen: its part of the code
const ui = read('src/components/games/SumpleteGame.tsx')
ok(/fitSumBoard\(width, window\.innerHeight, cols, rows\)/.test(ui), 'the board is fitted to the page')
ok(/aria-live="polite"/.test(ui) && /role="application"/.test(ui) && /tabIndex=\{0\}/.test(ui), 'a screen reader hears the digit, its row and its column; the board takes the keys')
ok(/key === 'd'/.test(ui) && /key === 'k'/.test(ui) && /key === 'z'/.test(ui) && /key === 'h'/.test(ui) && /key === 'r'/.test(ui) && /key === 'p'/.test(ui), 'the keys D K Z H R P')
ok(!/\bgiven\b/.test(ui.replace(/Given/g, '')), 'the code has no "given" cell (this game has none)')
// a wrong mark gets the word "not right", never the answer
ok(!/solution\[[^\]]+\]\s*===\s*KEEP\s*\?\s*t\(/.test(ui), 'a hint does not say whether a digit stays or goes')
// the text of the screen has both languages for each sentence (a call of t has two strings)
const calls = [...ui.matchAll(/\bt\(\s*(['`])/g)].length
ok(calls > 20, `the screen is written in two languages (${calls} sentences)`)
// US spelling
for (const word of ['colour', 'metre', 'neighbour', 'centre']) ok(!new RegExp(word, 'i').test(entry + ui), `US English: no "${word}"`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(bad === 0 ? `ok: ${checks} checks` : `${bad} failures in ${checks} checks`)
process.exit(bad === 0 ? 0 : 1)
