/** Checks src/lib/mathsnake.ts, the engine of Math Snake, against rules written again here.
 *
 *   - the questions: a reader of its own turns the TeX of every question into an exact fraction, which must be the answer; the wrong numbers are different, wrong and not silly; every equation
 *     in a hint is true and no hint says the answer; the ranges are the ones the page promises; the right number is not given away by its place in the order;
 *   - the board: the numbers never lie on the snake, in its way or against each other, and the right one can always be reached;
 *   - the rules: a second snake, kept as plain lists, makes the same moves in random games and must agree after every step; lives, growth, pace, turns and the end;
 *   - whole games with a player that finds its way to the answer, which must do well on every kind of board;
 *   - the save: a game put away in JSON goes on exactly as it would have, and a damaged one is refused;
 *   - the wiring, the words and the colors.
 *
 *  Run: npm run check:mathsnake   SNAKE_FAST=1 runs a smaller set.   Exit 1 on any failure. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.SNAKE_FAST === '1'
const q = (f) => path.join(ROOT, f).replaceAll('\\', '/')
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replaceAll('\r\n', '\n')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mathsnake-'))
const out = path.join(tmp, 'm.mjs')
await build({
  stdin: { contents: [`export * from '${q('src/lib/mathsnake.ts')}'`, `export { GAMES, HOME_GAMES } from '${q('src/content/games.ts')}'`, `export { COVER_IDS, gameCoverSvg } from '${q('src/content/gamecovers.ts')}'`].join('\n'), resolveDir: ROOT, loader: 'ts' },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
})
const M = await import(pathToFileURL(out).href)

let bad = 0
let checks = 0
const ok = (cond, msg) => {
  checks++
  if (!cond) {
    bad++
    if (bad <= 40) console.log('FAIL ' + msg)
  }
  return !!cond
}

/* ------------------------------------------------------------------------- a reader of the TeX */

const gcd = (a, b) => (b ? gcd(b, a % b) : a < 0 ? -a : a)
const fr = (n, d = 1) => {
  if (d === 0) throw new Error('division by zero')
  const g = gcd(n, d) * (d < 0 ? -1 : 1)
  return [n / g, d / g]
}
const root = (v, k) => {
  const r = Math.round(v ** (1 / k))
  if (r ** k !== v) throw new Error(`no whole root of ${v}`)
  return r
}
/** sums, products, quotients, powers, roots, fractions, percents and "of", as an exact fraction [n, d] */
function valueOf(tex) {
  const s = tex.replaceAll('\\text{ of }', '×').replaceAll('\\text{ dari }', '×').replaceAll('\\times', '×').replaceAll('\\div', '÷').replaceAll('\\%', '%')
  let i = 0
  const need = (c) => {
    if (!s.startsWith(c, i)) throw new Error(`expected ${c} at ${i} in ${tex}`)
    i += c.length
  }
  const sum = () => {
    let sign = 1
    if (s[i] === '-') {
      sign = -1
      i++
    }
    let v = term()
    v = fr(sign * v[0], v[1])
    while (s[i] === '+' || s[i] === '-') {
      const k = s[i++] === '+' ? 1 : -1
      const w = term()
      v = fr(v[0] * w[1] + k * w[0] * v[1], v[1] * w[1])
    }
    return v
  }
  const term = () => {
    let v = power()
    while (s[i] === '×' || s[i] === '÷') {
      const op = s[i++]
      const w = power()
      v = op === '×' ? fr(v[0] * w[0], v[1] * w[1]) : fr(v[0] * w[1], v[1] * w[0])
    }
    return v
  }
  const power = () => {
    let v = atom()
    if (s[i] === '%') {
      i++
      v = fr(v[0], v[1] * 100)
    }
    if (s[i] === '^') {
      i++
      let e
      if (s[i] === '{') {
        need('{')
        e = sum()
        need('}')
      } else e = [Number(s[i++]), 1]
      v = fr(v[0] ** e[0], v[1] ** e[0])
    }
    return v
  }
  const atom = () => {
    if (s[i] === '(') {
      need('(')
      const v = sum()
      need(')')
      return v
    }
    if (s.startsWith('\\frac{', i)) {
      need('\\frac{')
      const a = sum()
      need('}')
      need('{')
      const b = sum()
      need('}')
      return fr(a[0] * b[1], a[1] * b[0])
    }
    if (s.startsWith('\\sqrt', i)) {
      need('\\sqrt')
      let k = 2
      if (s[i] === '[') {
        k = Number(s[i + 1])
        i += 3
      }
      need('{')
      const v = sum()
      need('}')
      return [root(v[0], k), 1]
    }
    const m = /^\d+/.exec(s.slice(i))
    if (!m) throw new Error(`cannot read ${tex} at ${i}`)
    i += m[0].length
    return [Number(m[0]), 1]
  }
  const v = sum()
  if (i !== s.length) throw new Error(`left over in ${tex}`)
  return v
}
const num = (tex) => {
  const [n, d] = valueOf(tex)
  return n / d
}
// the reader itself, on values worked out by hand
for (const [t, v] of [['7\\times8', 56], ['-3+8', 5], ['5-(-8)', 13], ['-48\\div(-6)', 8], ['2^{10}', 1024], ['\\sqrt[3]{125}', 5], ['\\sqrt{81}', 9], ['\\frac{5}{8}\\text{ of }40', 25], ['35\\%\\text{ dari }60', 21], ['2+3\\times4', 14], ['7^0', 1]]) ok(num(t) === v, `the reader: ${t}`)

/* --------------------------------------------------------------------------------- questions */

const mathOf = (text) => [...text.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])
const N = FAST ? 600 : 3000
for (const mode of M.MODES)
  for (const level of M.LEVELS) {
    const dice = { seed: 1000 * level + M.MODES.indexOf(mode) }
    const ranks = Array(M.WRONG[level] + 1).fill(0)
    const seen = new Set()
    let recent = []
    for (let k = 0; k < N; k++) {
      const at = `${mode} ${level}`
      const question = M.makeQuestion(mode, level, dice, recent)
      const { tex, answer, wrong, hint, key } = question
      let value = NaN
      try {
        value = num(tex.en)
        ok(num(tex.id) === value, `${at}: ${tex.en} and ${tex.id} differ`)
      } catch (e) {
        ok(false, `${at}: ${e.message}`)
      }
      ok(value === answer && Number.isInteger(answer), `${at}: ${tex.en} is ${value}, not ${answer}`)
      ok(wrong.length === M.WRONG[level] && new Set([answer, ...wrong]).size === wrong.length + 1 && wrong.every(Number.isInteger), `${at}: the wrong numbers of ${tex.en}: ${wrong}`)
      const signed = /-\d|\(-/.test(tex.en) || mode === 'integers'
      if (mode !== 'integers' && mode !== 'mix') ok(answer > 0 && wrong.every((w) => w >= 0), `${at}: a negative number beside ${tex.en}`)
      if (!signed && mode !== 'mix') ok(Math.max(...wrong) < 20 * Math.max(10, answer), `${at}: a silly number beside ${tex.en}: ${wrong}`)
      ok(!recent.includes(key), `${at}: ${key} came back at once`)
      // a whole number of at most five signs fits its square
      ok([answer, ...wrong].every((n) => String(n).length <= 5), `${at}: a number too long for its square beside ${tex.en}`)

      ok(hint.en !== '' && hint.id !== '' && (hint.en.match(/\$/g) ?? []).length % 2 === 0 && (hint.id.match(/\$/g) ?? []).length % 2 === 0, `${at}: the hint of ${tex.en}`)
      ok(mathOf(hint.en).sort().join() === mathOf(hint.id).sort().join(), `${at}: the hint of ${tex.en} has other numbers in Indonesian`)
      for (const f of mathOf(hint.en)) {
        const sides = f.split('=')
        for (let i = 1; i < sides.length; i++) {
          ok(num(sides[i - 1]) === num(sides[i]), `${at}: the hint of ${tex.en} says ${f}`)
          // a step that is not the question may give any number, but a hint never works out the question itself
          ok(sides[i - 1] !== tex.en, `${at}: the hint of ${tex.en} says the answer`)
        }
        if (!f.includes('=') && !/[+\-×÷]|times|div/.test(f)) ok(Number.isFinite(num(f)), `${at}: ${f}`)
      }
      ok(!/\bundefined\b|NaN/.test(JSON.stringify(question)), `${at}: a hole in ${tex.en}`)

      const sorted = [answer, ...wrong].sort((a, b) => a - b)
      ranks[sorted.indexOf(answer)]++
      seen.add(key)
      recent = [...recent, key].slice(-M.RECENT)

      // the promises of the table on the page
      const ns = (tex.en.match(/\d+/g) ?? []).map(Number)
      if (mode === 'add') ok(level === 1 ? Math.max(...ns, answer) <= 20 : level === 2 ? ns.every((n) => n >= 10 && n <= 99) && answer <= 99 : ns[0] >= 100 && ns[0] < 1000 && answer >= 100 && answer < 1000, `${at}: ${tex.en} is out of its range`)
      if (mode === 'times') ok(level === 1 ? Math.min(...ns) <= 5 && Math.max(...ns) <= 10 : level === 2 ? ns.every((n) => n >= 3 && n <= 10) : ns[0] >= 11 && ns[0] <= 19 && ns[1] <= 9, `${at}: ${tex.en} is out of its range`)
      if (mode === 'divide') ok(level === 1 ? ns[1] <= 5 : level === 2 ? ns[1] >= 3 && ns[1] <= 10 : answer >= 11 && answer <= 25, `${at}: ${tex.en} is out of its range`)
      if (mode === 'integers') ok(tex.en.includes('-') && (level > 1 || !/times|div/.test(tex.en)) && (level > 2 || !/div/.test(tex.en)), `${at}: ${tex.en} is out of its range`)
      if (mode === 'powers' && level === 1) ok(/^\d+\^2$/.test(tex.en) && ns[0] <= 10, `${at}: ${tex.en} is out of its range`)
    }
    const most = Math.max(...ranks) / N
    ok(most < (M.WRONG[level] === 3 ? 0.42 : 0.37) && Math.min(...ranks) > 0, `${mode} ${level}: the answer is given away by its place in the order: ${ranks.map((r) => Math.round((100 * r) / N))}%`)
    ok(seen.size >= (mode === 'powers' && level === 1 ? 9 : 20), `${mode} ${level}: only ${seen.size} questions`)
  }

/* -------------------------------------------------------------------------------------- board */

const BOARDS = [[20, 13], [14, 14], [14, 18], [14, 24]]
const mod = (a, n) => ((a % n) + n) % n
const cellKey = (x, y) => `${x},${y}`
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
const cellsOf = (t) => [[t.x, t.y], [t.x + 1, t.y], [t.x, t.y + 1], [t.x + 1, t.y + 1]]

/** the first step of a shortest way from the head to a cell of the target, around the other numbers and, if asked, around the body */
function wayTo(g, target, body) {
  const shut = new Set()
  for (const t of g.tiles) if (t !== target) for (const c of cellsOf(t)) shut.add(cellKey(...c))
  if (body) g.cells.forEach((c, i) => i > 0 && i < g.cells.length - 1 && shut.add(cellKey(...c)))
  const goal = new Set(cellsOf(target).map((c) => cellKey(...c)))
  const from = new Map([[cellKey(...g.cells[0]), null]])
  let front = [g.cells[0]]
  while (front.length) {
    const next = []
    for (const [x, y] of front)
      for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
        let a = x + dx
        let b = y + dy
        if (g.walls && (a < 0 || b < 0 || a >= g.cols || b >= g.rows)) continue
        a = mod(a, g.cols)
        b = mod(b, g.rows)
        const k = cellKey(a, b)
        if (from.has(k) || shut.has(k)) continue
        // the snake can not turn back on itself
        if (x === g.cells[0][0] && y === g.cells[0][1] && body && k === cellKey(...g.cells[1])) continue
        const first = from.get(cellKey(x, y)) ?? dir
        from.set(k, first)
        if (goal.has(k)) return first
        next.push([a, b])
      }
    front = next
  }
  return null
}

function checkTiles(g, what) {
  const right = g.tiles.filter((t) => t.value === g.q.answer)
  ok(right.length === 1, `${what}: the right number is on the board once`)
  ok(g.tiles.every((t) => t.value === g.q.answer || g.q.wrong.includes(t.value)) && new Set(g.tiles.map((t) => t.value)).size === g.tiles.length, `${what}: the numbers on the board are those of the question`)
  const cells = g.tiles.flatMap(cellsOf)
  ok(cells.every(([x, y]) => x >= 0 && y >= 0 && x < g.cols && y < g.rows), `${what}: a number lies off the board`)
  for (let i = 0; i < g.tiles.length; i++)
    for (let j = 0; j < i; j++) ok(cellsOf(g.tiles[i]).every(([x, y]) => cellsOf(g.tiles[j]).every(([a, b]) => Math.max(Math.abs(x - a), Math.abs(y - b)) >= 2)), `${what}: two numbers touch`)
  return right[0]
}
/** right after they are put down */
function checkFresh(g, what) {
  const right = checkTiles(g, what)
  const snake = new Set(g.cells.map((c) => cellKey(...c)))
  ok(!g.tiles.flatMap(cellsOf).some((c) => snake.has(cellKey(...c))), `${what}: a number lies on the snake`)
  ok(g.tiles.length === 1 + M.WRONG[g.level] || g.lives < 3, `${what}: ${g.tiles.length} numbers`)
  if (right) ok(wayTo(g, right, false) !== null, `${what}: the right number can not be reached`)
}

/* -------------------------------------------------------------------------------------- rules */

/** the same game kept by other rules: a list of cells, and what each step should do */
function expected(g) {
  const dir = g.turns[0] ?? g.dir
  let [x, y] = g.cells[0]
  x += DIRS[dir][0]
  y += DIRS[dir][1]
  const off = x < 0 || x === g.cols || y < 0 || y === g.rows
  if (off && g.walls) return { crash: 'wall' }
  x = mod(x, g.cols)
  y = mod(y, g.rows)
  const grows = g.grow > 0
  for (let i = 0; i < g.cells.length - (grows ? 0 : 1); i++) if (g.cells[i][0] === x && g.cells[i][1] === y) return { crash: 'self' }
  const cells = [[x, y], ...g.cells.slice(0, grows ? undefined : -1)]
  const hit = g.tiles.find((t) => cellsOf(t).some(([a, b]) => a === x && b === y))
  return { cells, value: hit?.value ?? null }
}

const rng = (seed) => () => {
  seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff
  return seed / 0x7fffffff
}

/** plays a game with a player and compares every step; gives the score */
function play({ mode, level, walls, cols, rows, speed = 'normal' }, seed, player, steps) {
  const what = `${mode} ${level} ${cols}x${rows}${walls ? ' walls' : ''} #${seed}`
  let g = M.newGame({ mode, level, speed, walls, cols, rows }, seed)
  ok(g.status === 'wait' && g.fresh && g.lives === 3 && g.score === 0 && g.cells.length === 3, `${what}: the start`)
  checkFresh(g, what)
  const r = rng(seed + 7)
  for (let n = 0; n < steps && g.status !== 'over'; n++) {
    player(g, r)
    if (g.status === 'wait') continue
    const want = expected(g)
    const before = { lives: g.lives, score: g.score, q: g.q, tiles: g.tiles.length, length: g.cells.length, grow: g.grow }
    const events = M.tick(g)
    const kinds = events.map((e) => e.type).join()
    if (want.crash) {
      ok(events[0]?.type === 'crash' && events[0].into === want.crash && g.lives === before.lives - 1 && g.score === before.score && g.q === before.q, `${what}: a crash into the ${want.crash} (${kinds})`)
      if (g.lives > 0) {
        ok(g.status === 'wait' && g.fresh && g.cells.length === 3 && g.grow === 0, `${what}: after a crash the snake is short and waits`)
        ok(g.tiles.length === before.tiles, `${what}: the same numbers come back after a crash`)
        checkFresh(g, what)
      }
    } else {
      ok(JSON.stringify(g.cells) === JSON.stringify(want.cells), `${what}: the snake is elsewhere`)
      if (want.value === null) ok(events.length === 0 && g.lives === before.lives && g.score === before.score && g.status === 'run' && g.tiles.length === before.tiles, `${what}: an empty cell did something (${kinds})`)
      else if (want.value === before.q.answer) {
        ok(kinds === 'eat' && events[0].q === before.q && g.score === before.score + 1 && g.lives === before.lives && g.status === 'run', `${what}: the right number (${kinds})`)
        ok(g.cells.length + g.grow === Math.min(M.MAX_LENGTH, before.length + before.grow + M.GROWTH), `${what}: growth`)
        ok(g.q !== before.q && g.q.key !== before.q.key, `${what}: a new question`)
        checkFresh(g, what)
        // nothing stands in the way of a snake that has just eaten
        const near = Array.from({ length: 4 }, (_, i) => [mod(g.cells[0][0] + DIRS[g.dir][0] * (i + 1), g.cols), mod(g.cells[0][1] + DIRS[g.dir][1] * (i + 1), g.rows)])
        ok(!g.tiles.some((t) => cellsOf(t).some(([a, b]) => near.some(([c, d]) => a === c && b === d))), `${what}: a number right in front of the snake`)
      } else {
        ok(events[0]?.type === 'wrong' && events[0].value === want.value && g.lives === before.lives - 1 && g.score === before.score && g.q === before.q && g.tiles.length === before.tiles - 1, `${what}: a wrong number (${kinds})`)
        ok(g.missed.some((m) => m.key === g.q.key && m.answer === g.q.answer), `${what}: the question is kept for the end`)
        ok(g.status === (g.lives ? 'wait' : 'over'), `${what}: the snake waits after a wrong number`)
      }
      if (g.status !== 'over') checkTiles(g, what)
    }
    ok(events.some((e) => e.type === 'over') === (g.lives === 0) && (g.status === 'over') === (g.lives === 0), `${what}: the end comes with the last life`)
    ok(g.cells.length <= M.MAX_LENGTH && new Set(g.cells.map((c) => cellKey(...c))).size === g.cells.length, `${what}: the snake crosses itself or is too long`)

    // put away and taken out again, it goes on just the same
    if (g.status !== 'over' && n % 37 === 0) {
      const back = M.restore(JSON.parse(JSON.stringify(g)))
      if (ok(back !== null, `${what}: a game in progress is refused by restore`)) {
        ok(JSON.stringify(back) === JSON.stringify(g), `${what}: restore changed the game`)
        g = back
      }
    }
  }
  return g
}

const names = Object.keys(DIRS)
const randomPlayer = (g, r) => {
  if (g.status === 'wait' || r() < 0.3) M.turn(g, names[Math.floor(r() * 4)])
}
/** goes the shortest way to the answer, around its body when it can, else anywhere that is free */
const goodPlayer = (g) => {
  const target = g.tiles.find((t) => t.value === g.q.answer)
  let dir = wayTo(g, target, true)
  if (!dir) {
    const shut = new Set([...g.cells.slice(0, -1), ...g.tiles.flatMap(cellsOf)].map((c) => cellKey(...c)))
    dir = names.find((d) => {
      const x = g.cells[0][0] + DIRS[d][0]
      const y = g.cells[0][1] + DIRS[d][1]
      if (g.walls && (x < 0 || y < 0 || x >= g.cols || y >= g.rows)) return false
      return !shut.has(cellKey(mod(x, g.cols), mod(y, g.rows)))
    })
  }
  if (dir && !(g.status === 'run' && dir === g.dir)) M.turn(g, dir)
  if (g.status === 'wait') M.turn(g, g.dir)
}

const games = FAST ? 3 : 8
const scores = []
for (const [cols, rows] of BOARDS)
  for (const walls of [false, true])
    for (let k = 0; k < games; k++) {
      const mode = M.MODES[k % M.MODES.length]
      const level = M.LEVELS[k % 3]
      play({ mode, level, walls, cols, rows }, 100 * k + cols + rows, randomPlayer, 1500)
      const g = play({ mode, level, walls, cols, rows }, 100 * k + cols * rows, goodPlayer, FAST ? 800 : 2500)
      scores.push(g.score)
      ok(g.missed.length === 0, 'a player that knows the answers never eats a wrong number')
    }
scores.sort((a, b) => a - b)
const median = scores[Math.floor(scores.length / 2)]
ok(median >= (FAST ? 30 : 60), `a player that finds its way gets ${median} right in the middle game`)
ok(scores[0] >= 10, `and at least ${scores[0]} in the worst one`)

/* ----------------------------------------------------------------------------- turns and pace */

{
  const setup = { mode: 'times', level: 1, speed: 'normal', walls: false, cols: 20, rows: 13 }
  const fresh = () => M.newGame(setup, 5)
  let g = fresh()
  ok(M.tick(g).length === 0 && g.cells[0][0] === 10, 'a waiting snake does not move')
  const ends = [g.cells[0], g.cells[2]].map(String)
  ok(M.turn(g, 'left') && g.status === 'run' && String(g.cells[0]) === ends[1] && String(g.cells[2]) === ends[0], 'at the start the snake may also go backward: it turns around')
  M.tick(g)
  ok(g.status === 'run' && g.cells[0][0] === 7, 'and moves that way')
  g = fresh()
  M.turn(g, 'up')
  ok(!M.turn(g, 'down') && !M.turn(g, 'up'), 'a moving snake does not turn back, nor to where it goes')
  ok(M.turn(g, 'left') && !M.turn(g, 'down') && g.turns.join() === 'up,left', 'two turns are kept and no more')
  ok(M.tick(g).length === 0 && g.dir === 'up' && g.lives === 3, 'a quick second turn does not send the snake into its neck')
  ok(!M.turn(g, 'right') && M.turn(g, 'down') && g.turns.join() === 'left,down', 'each across the one before')
  M.tick(g)
  ok(g.dir === 'left', 'the first at the next step')
  M.tick(g)
  ok(g.dir === 'down' && g.turns.length === 0, 'the second at the one after')
  g = fresh()
  M.turn(g, 'right')
  g.status = 'wait'
  g.fresh = false
  ok(!M.turn(g, 'left') && g.status === 'wait' && M.turn(g, 'up'), 'after a wrong number the snake waits for a direction that is not backward')
  g.status = 'over'
  ok(!M.turn(g, 'up') && M.tick(g).length === 0, 'nothing moves when the game is over')

  const ms = (speed, score) => M.stepMs({ speed, score })
  ok(ms('slow', 0) > ms('normal', 0) && ms('normal', 0) > ms('fast', 0), 'the three speeds')
  ok(ms('normal', 4) === ms('normal', 0) && ms('normal', 5) < ms('normal', 4) && Math.abs(ms('normal', 0) / ms('normal', 1000) - 1.5) < 1e-9, 'a little faster every five answers, up to one and a half times')
  const b = (w, h) => Object.values(M.boardFor(w, h)).join('x')
  ok(b(700, 400) === '20x13' && b(340, 440) === '14x18' && b(340, 300) === '20x13' && b(340, 2000) === '14x24' && b(300, 301) === '14x14', `the board follows the screen: ${b(700, 400)} ${b(340, 440)} ${b(340, 2000)} ${b(300, 301)}`)
}

/* --------------------------------------------------------------------------------------- save */

{
  const g = M.newGame({ mode: 'mix', level: 3, speed: 'fast', walls: true, cols: 14, rows: 18 }, 9)
  const copy = () => JSON.parse(JSON.stringify(g))
  ok(M.restore(copy()) !== null, 'a fresh game can be put away')
  for (const v of [null, 5, 'x', [], {}]) ok(M.restore(v) === null, 'rubbish is refused')
  const damage = {
    mode: 'sums', level: 4, speed: 'warp', walls: 1, cols: 13, rows: 99, cells: [[1, 1]], dir: 'north', turns: ['up', 'left', 'up'], grow: -1, tiles: [], q: {}, recent: [1], score: -1, lives: 0, status: 'over', fresh: 'yes', missed: [{}], seed: 0.5,
  }
  ok(Object.keys(damage).sort().join() === Object.keys(g).sort().join(), 'every part of a game is tried below')
  for (const [k, v] of Object.entries(damage)) {
    ok(M.restore({ ...copy(), [k]: v }) === null, `a save with a damaged ${k} is refused`)
    const c = copy()
    delete c[k]
    ok(M.restore(c) === null, `a save without ${k} is refused`)
  }
  const torn = copy()
  torn.cells[2] = [torn.cells[2][0] - 3, torn.cells[2][1]]
  ok(M.restore(torn) === null, 'a snake in two pieces is refused')
  const twice = copy()
  twice.cells[2] = twice.cells[0]
  ok(M.restore(twice) === null, 'a snake on itself is refused')
}

/* --------------------------------------------------------------------------- wiring and words */

const game = M.GAMES.find((g) => g.id === 'math-snake')
if (ok(game, 'the game is in the list')) {
  ok(game.slug.en === 'math-snake' && game.slug.id === 'ular-matematika' && M.GAMES.filter((g) => g.slug.en === game.slug.en || g.slug.id === game.slug.id).length === 1, 'its addresses are its own')
  for (const loc of ['en', 'id']) {
    const all = [game.answer, game.description, ...game.sections.map((s) => s.text), ...game.faq.map((f) => f.a)].map((x) => x[loc]).join('\n')
    ok(!/(^|[^*\w])\*[^*\s][^*\n]*\*([^*]|$)/m.test(all.replace(/\*\*[^*]+\*\*/g, '')), `${loc}: no *word* emphasis`)
    ok(all.includes(`${M.MAX_LENGTH} ${loc === 'en' ? 'cells' : 'petak'}`), `${loc}: the longest snake`)
    ok((loc === 'en' ? /three lives/ : /tiga nyawa/).test(all) && M.LIVES === 3, `${loc}: three lives`)
    ok((loc === 'en' ? /grows by two cells/ : /bertambah panjang dua petak/).test(all) && M.GROWTH === 2, `${loc}: growth`)
    ok((loc === 'en' ? /four numbers on the board, five on Hard/ : /empat bilangan di papan, lima pada tingkat Sulit/).test(all) && M.WRONG[1] === 3 && M.WRONG[2] === 3 && M.WRONG[3] === 4, `${loc}: numbers on the board`)
    ok((loc === 'en' ? /every five right answers/ : /Setiap lima jawaban benar/).test(all) && M.STEP_EVERY === 5, `${loc}: the pace`)
    for (const word of loc === 'en' ? ['colour', 'metre', 'neighbour', 'centre', 'practise'] : ['berkas', 'tetikus', 'tautan']) ok(!new RegExp(word, 'i').test(all), `${loc}: no "${word}"`)
  }
  // every example in the table is a question of its level
  const rows = game.sections.find((s) => s.id === 'questions').text.en.split('\n').filter((l) => l.startsWith('| ')).slice(1)
  ok(rows.length === M.KINDS.length, 'the table has a row for every kind')
  const asked = (mode, level, tex) => {
    const dice = { seed: 77 }
    for (let k = 0; k < 60000; k++) {
      const t = M.makeQuestion(mode, level, dice).tex.en
      if (typeof tex === 'string' ? t === tex : tex.test(t)) return true
    }
    return false
  }
  const examples = [['add', 2, '47+36'], ['add', 3, /^41\d-15\d$/], ['times', 3, '14\\times6'], ['divide', 3, '96\\div6'], ['integers', 1, '-3+8'], ['integers', 3, '-48\\div(-6)'], ['parts', 1, '\\frac{1}{4}\\text{ of }20'], ['parts', 1, '25\\%\\text{ of }80'], ['parts', 2, '\\frac{3}{4}\\text{ of }20'], ['parts', 2, '30\\%\\text{ of }50'], ['parts', 3, '\\frac{5}{8}\\text{ of }40'], ['parts', 3, '35\\%\\text{ of }60'], ['times', 2, '7\\times8']]
  for (const [mode, level, tex] of examples) ok(asked(mode, level, tex), `the example ${tex} can be asked (${mode}, level ${level})`)
  ok(/^\*\*/.test(game.answer.en) && /^\*\*/.test(game.answer.id) && game.faq.length >= 4 && game.teaches.length >= 3, 'the answer box, the FAQ and what it teaches')
}
ok(M.HOME_GAMES[0] === 'math-snake', 'the home page recommends it first')
ok(M.COVER_IDS.includes('math-snake') && !/\d\.\d|undefined|class="f[wt]"/.test(M.gameCoverSvg('math-snake').replace(/<(?!text)[^>]*>/g, '')), 'it has a cover')
ok(/'math-snake': \(\) => <MathSnakeGame \/>/.test(read('src/pages/GamePage.tsx')), 'the page plays it')
ok(/"check:mathsnake": "node tools\/check-mathsnake\.mjs"/.test(read('package.json')) && /- run: npm run check:mathsnake\n/.test(read('.github/workflows/deploy.yml')), 'npm run check:mathsnake, and the deploy runs it')

const ui = read('src/components/games/MathSnakeGame.tsx')
ok(/closest<HTMLElement>\('\.gamescreen'\)/.test(ui) && /ArrowUp/.test(ui) && /w: 'up'/.test(ui) && /onPointerDown=\{press\}/.test(ui), 'finger, keys and mouse steer')
ok(/useSnapshotSave\('math-snake'/.test(ui) && /restore\(readSave\('math-snake'\)\)/.test(ui) && /document\.hidden && setPhase/.test(ui), 'the game is kept and paused when the page is hidden')
ok(/aria-live="polite"/.test(ui) && /role="application"/.test(ui) && /texSpeech/.test(ui), 'a screen reader hears the questions')
ok(!/explain|q\.answer(?!, n)/.test(ui.replace(/const \[solved[^\n]*/, '').replace(/setSolved\([^\n]*/, '')), 'the screen does not show the answer of the question being asked')
ok([...ui.matchAll(/\bt\(\s*(['`])/g)].length > 25, 'the screen is written in two languages')

const css = read('src/styles.css')
const start = css.indexOf('/* ---- Math Snake.')
const stop = css.indexOf('/* ---- ', start + 10)
ok(start > 0, 'the stylesheet has the block of Math Snake')
const block = (start > 0 ? css.slice(start, stop > 0 ? stop : css.length) : '').replace(/\/\*[\s\S]*?\*\//g, '')
ok(!/#[0-9a-fA-F]{3,8}\b/.test(block), 'no color of its own: the tokens of the site follow the light and the dark theme')
const reds = block.split('\n').filter((l) => /--bad/.test(l)).map((l) => l.split('{')[0].trim())
ok(reds.join() === '.sncard.slip', `red is only for a mistake: ${reds}`)
ok(!/\.(given|row|over)\b/.test(block), 'no class of the whole site is used for a part of the board')
ok(/\.snstage \{[^}]*touch-action: none/.test(block), 'a swipe on the board does not scroll the page')

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`mathsnake check: ${checks} checks, ${bad} failure(s); games of a player that finds its way: ${scores[0]} to ${scores[scores.length - 1]} right, ${median} in the middle`)
process.exit(bad ? 1 : 0)
