/** Checks src/lib/trianglegame.ts (the engine of Triangles), src/lib/trianglegamenet.ts (its rooms) and the way they are wired into the site.
 *
 *  Triangles: players take turns to draw one straight line between two dots; a line may not cross another line or pass through a dot; a line that closes a
 *  triangle with no dot inside scores it; the game ends when no line can be drawn.
 *
 *   - the geometry, against a reference written here that does not share the engine's code: exact integer (BigInt) tests of "do two segments cross" (by solving for the
 *     point where they meet, the engine uses the signs of cross products), "is a dot inside a triangle" (by areas, the engine by signs), "does a line touch a dot"
 *     (an exact squared distance, the engine a float one) and "how many dots are on the outside" (a dot is not, if it is inside a triangle of three others; the engine
 *     runs a convex hull). Thousands of games are played at random and at every step the set of lines that can be drawn, the reason a line is refused, the triangles
 *     there are and who scored each, must be what the reference says;
 *   - the boards: the dots are apart and inside the field; exactly three of them are on one straight line (checked with exact integers), and apart from the long
 *     line of that row every line between two dots is clear of the others; the same seed gives the same board;
 *   - the sum: every finished game, however it was played, has 3n - 3 - h lines and 2n - 2 - h triangles (n dots, h on the outside), the scores add up to one less (the line that ends the game
 *     costs a point), and every
 *     triangle belongs to the player who drew the last of its three lines;
 *   - hand-made boards: a dot in the way, a dot inside a triangle, a line that closes two triangles at once;
 *   - the computer: it never draws a line the rules refuse, plays the best move in a position it can search to the end (checked against a plain minimax of its own),
 *     Medium beats Easy, Hard beats Easy, and Hard cannot do worse than Medium from the same position over the two seatings (a guarantee of searching to the end);
 *   - the rooms: a fake bus (every message goes through JSON and the parser) and a fake clock play whole games with 2, 3 and 4 players, a player who steps away and
 *     returns, one who misses the turn, a silent player, a lost host, a closed room, a full room, a game that has started; and the parser is fuzzed;
 *   - the wiring: the game's entry in content/games.ts, the page, the cover, the scripts, the colors (never red for a player) and the words.
 *
 *  Run: npm run check:trianglegame   Exit 1 on any failure. TRI_FAST=1 runs a smaller set, TRI_LIB=<dir> reads the engine and the rooms from <dir>/src/lib (for the mutation tests). */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const FAST = process.env.TRI_FAST === '1'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trianglegame-'))
// the engine and the rooms can be read from another tree (the mutation tests put a changed copy of src/lib there); everything else is read from here
const LIB = process.env.TRI_LIB ?? ROOT
async function load(entry, name, root = ROOT) {
  const out = path.join(tmp, name)
  await build({ entryPoints: [path.join(root, entry)], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' })
  return import(pathToFileURL(out).href)
}
const T = await load('src/lib/trianglegame.ts', 'engine.mjs', LIB)
const N = await load('src/lib/trianglegamenet.ts', 'net.mjs', LIB)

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
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8')

/* ----------------------------------------------------------------------------------------------- the reference */

const B = BigInt
const refCross = (o, a, b) => B(a.x - o.x) * B(b.y - o.y) - B(a.y - o.y) * B(b.x - o.x)
/** do the segments ab and cd meet in a point that is inside both? (solved for the point of meeting, exactly) */
function refMeet(a, b, c, d) {
  const rx = B(b.x - a.x)
  const ry = B(b.y - a.y)
  const sx = B(d.x - c.x)
  const sy = B(d.y - c.y)
  const den = rx * sy - ry * sx
  if (den === 0n) return false
  const qx = B(c.x - a.x)
  const qy = B(c.y - a.y)
  const tn = qx * sy - qy * sx
  const un = qx * ry - qy * rx
  const inside = (n) => (den > 0n ? n > 0n && n < den : n < 0n && n > den)
  return inside(tn) && inside(un)
}
/** is the distance from p to the segment ab at most r? (exact, squared and cross-multiplied) */
function refTouch(p, a, b, r) {
  const dx = B(b.x - a.x)
  const dy = B(b.y - a.y)
  const d2 = dx * dx + dy * dy
  const px = B(p.x - a.x)
  const py = B(p.y - a.y)
  const dot = px * dx + py * dy
  let num
  let den = 1n
  if (dot <= 0n) num = px * px + py * py
  else if (dot >= d2) {
    const qx = B(p.x - b.x)
    const qy = B(p.y - b.y)
    num = qx * qx + qy * qy
  } else {
    const c = dx * py - dy * px
    num = c * c
    den = d2
  }
  return num <= B(r * r) * den
}
const abs = (x) => (x < 0n ? -x : x)
/** is d strictly inside the triangle abc? (the three small areas are all there and add up to the big one) */
function refInside(a, b, c, d) {
  const whole = abs(refCross(a, b, c))
  const x = abs(refCross(d, a, b))
  const y = abs(refCross(d, b, c))
  const z = abs(refCross(d, c, a))
  return x > 0n && y > 0n && z > 0n && x + y + z === whole
}
/** the dots on the outside, a dot in the middle of a straight side included: those with a straight line through them and another dot that leaves no dot on one side */
function refHull(dots) {
  return dots.filter((p, i) =>
    dots.some((q, j) => {
      if (i === j) return false
      const sides = dots.map((r) => refCross(p, q, r))
      return sides.every((s) => s >= 0n) || sides.every((s) => s <= 0n)
    }),
  ).length
}
/** every three dots on one straight line, each as [end, middle, end] */
function refRows(dots) {
  const out = []
  for (let a = 0; a < dots.length; a++)
    for (let b = a + 1; b < dots.length; b++)
      for (let c = b + 1; c < dots.length; c++) {
        if (refCross(dots[a], dots[b], dots[c]) !== 0n) continue
        const between = (m, u, v) => (dots[u].x - dots[m].x) * (dots[v].x - dots[m].x) + (dots[u].y - dots[m].y) * (dots[v].y - dots[m].y) < 0
        out.push(between(a, b, c) ? [b, a, c] : between(b, a, c) ? [a, b, c] : [a, c, b])
      }
  return out
}
const key = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`)

/** the reference's view of a position: which lines can be drawn, and why not */
function refWhy(board, lines, a, b, over) {
  const n = board.dots.length
  if (over) return 'over'
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= n || b >= n) return 'bad'
  if (a === b) return 'same'
  if (lines.some((l) => key(l.a, l.b) === key(a, b))) return 'exists'
  for (let c = 0; c < n; c++) if (c !== a && c !== b && refTouch(board.dots[c], board.dots[a], board.dots[b], T.DOT_R)) return 'touches'
  for (const l of lines) if (refMeet(board.dots[a], board.dots[b], board.dots[l.a], board.dots[l.b])) return 'crosses'
  return null
}
/** every triangle with no dot inside whose three lines are drawn, with the player who drew the last of the three */
function refTriangles(board, lines) {
  const n = board.dots.length
  const at = new Map(lines.map((l, i) => [key(l.a, l.b), i]))
  const out = new Map()
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++) {
        const i = at.get(key(a, b))
        const j = at.get(key(b, c))
        const k = at.get(key(a, c))
        if (i === undefined || j === undefined || k === undefined) continue
        if (board.dots.some((d, e) => e !== a && e !== b && e !== c && refInside(board.dots[a], board.dots[b], board.dots[c], d))) continue
        out.set(`${a},${b},${c}`, lines[Math.max(i, j, k)].p)
      }
  return out
}
const clone = (x) => JSON.parse(JSON.stringify(x))
const seedRng = (s) => T.makeRng(s)

/* ----------------------------------------------------------------------------------------------- constants */

ok(T.DOT_R === 9 && T.MIN_PLAYERS === 2 && T.MAX_PLAYERS === 4 && T.FIELD_W === 1000 && T.FIELD_H === 700, 'the constants of the field and the players')
ok(JSON.stringify(T.DOTS) === JSON.stringify({ small: 9, medium: 12, large: 15 }), 'the numbers of dots')
ok(T.EXACT_LINES === 16, 'the hardest computer plays the last 16 lines out')

/* ----------------------------------------------------------------------------------------------- the boards */

{
  const seeds = FAST ? 12 : 40
  // over many boards (cheap on the small field) the row turns every way, and lies sometimes along the outside and sometimes across the field
  {
    const angles = new Set()
    let onSide = 0
    let within = 0
    for (let s = 1; s <= 150; s++) {
      const b = T.newBoard('small', s * 104729)
      const row = refRows(b.dots)[0]
      if (!row) continue
      const [e1, , e2] = row.map((i) => b.dots[i])
      angles.add(Math.floor(((Math.atan2(e2.y - e1.y, e2.x - e1.x) / Math.PI + 1) % 1) * 6))
      const sides = b.dots.map((r) => refCross(e1, e2, r))
      if (sides.every((x) => x >= 0n) || sides.every((x) => x <= 0n)) onSide++
      else within++
    }
    ok(angles.size === 6, `the rows lie in all directions (${[...angles]})`)
    ok(onSide > 5 && within > 50, `some rows are along the outside (${onSide}) and most cut through the field (${within})`)
  }
  for (const size of T.SIZES) {
    const gap = { small: 90, medium: 84, large: 78 }[size]
    const most = { small: 96, medium: 90, large: 84 }[size] * 2.2
    let hulls = new Set()
    for (let s = 1; s <= seeds; s++) {
      const b = T.newBoard(size, s * 7919)
      ok(b.w === 1000 && b.h === 700 && b.dots.length === T.DOTS[size], `${size} ${s}: a board of ${T.DOTS[size]} dots in the field`)
      ok(b.dots.every((d) => Number.isInteger(d.x) && Number.isInteger(d.y) && d.x >= 40 && d.x <= 960 && d.y >= 40 && d.y <= 660), `${size} ${s}: every dot inside the field and off the edge`)
      let near = 1e9
      let clear = 1e9
      const rows = refRows(b.dots)
      ok(rows.length === 1, `${size} ${s}: exactly one row of three dots, found ${rows.length}`)
      const [e1, mid, e2] = rows[0] ?? [-1, -1, -1]
      if (rows.length === 1) {
        const half = [e1, e2].map((e) => Math.hypot(b.dots[e].x - b.dots[mid].x, b.dots[e].y - b.dots[mid].y))
        ok(half.every((h) => h >= gap && h <= most + 1), `${size} ${s}: the two halves of the row are ${half.map((h) => h.toFixed(0))} long`)
        // the rules about the row: the long line is refused, the two short ones are not, and the three make no triangle
        const g = T.newGame(b, 2)
        ok(T.whyNot(g, e1, e2) === 'touches' && T.whyNot(g, e1, mid) === null && T.whyNot(g, mid, e2) === null, `${size} ${s}: the long line of the row is refused, the short ones are not`)
        ok(!T.geoOf(b).tris.some((t) => [t.a, t.b, t.c].every((d) => rows[0].includes(d))), `${size} ${s}: three dots in a row are no triangle`)
      }
      for (let i = 0; i < b.dots.length; i++)
        for (let j = i + 1; j < b.dots.length; j++) {
          near = Math.min(near, Math.hypot(b.dots[i].x - b.dots[j].x, b.dots[i].y - b.dots[j].y))
          for (let k = 0; k < b.dots.length; k++) {
            if (k === i || k === j) continue
            if (k === mid && Math.min(i, j) === Math.min(e1, e2) && Math.max(i, j) === Math.max(e1, e2)) continue
            // the exact test of the reference, at the radius of a dot plus a margin
            if (refTouch(b.dots[k], b.dots[i], b.dots[j], T.DOT_R + 5)) clear = Math.min(clear, 0)
          }
        }
      ok(near >= gap, `${size} ${s}: two dots only ${near.toFixed(0)} apart`)
      ok(clear > 0, `${size} ${s}: a line comes too near a dot it does not end in`)
      ok(JSON.stringify(T.newBoard(size, s * 7919)) === JSON.stringify(b), `${size} ${s}: the same seed, the same board`)
      hulls.add(T.hullSize(b.dots))
    }
    ok(hulls.size >= 2, `${size}: the number of dots on the outside varies between boards (${[...hulls]})`)
    ok(JSON.stringify(T.newBoard(size, 1)) !== JSON.stringify(T.newBoard(size, 2)), `${size}: different seeds, different boards`)
  }
}

/* ----------------------------------------------------------------------------------------------- geometry: the engine against the reference, over whole games */

const playoutSeeds = FAST ? 10 : 45
let sums = 0
for (const size of T.SIZES) {
  for (let s = 1; s <= playoutSeeds; s++) {
    const board = T.newBoard(size, 31 * s + (size === 'small' ? 1 : size === 'medium' ? 2 : 3))
    const players = 2 + (s % 3)
    let g = T.newGame(board, players, s % players)
    const geo = T.geoOf(board)
    const hull = refHull(board.dots)
    ok(geo.hull === hull && T.hullSize(board.dots) === hull, `${size} ${s}: ${geo.hull} dots on the outside, the reference counts ${hull}`)
    const rand = seedRng(s * 131)
    let step = 0
    while (true) {
      // the lines that can be drawn: the engine and the reference must agree on every pair of dots, and on why not
      const refLegal = []
      for (let a = 0; a < board.dots.length; a++)
        for (let b = a + 1; b < board.dots.length; b++) {
          const why = refWhy(board, g.lines, a, b, g.status !== 'play')
          const mine = T.whyNot(g, a, b)
          if (mine !== why || T.whyNot(g, b, a) !== why) flag(`${size} ${s} step ${step}: line ${a}-${b}: the engine says ${mine}, the reference ${why}`)
          if (why === null) refLegal.push(key(a, b))
        }
      const legal = T.legalMoves(g).map(([a, b]) => key(a, b))
      ok(legal.length === refLegal.length && legal.every((k) => refLegal.includes(k)) && legal.every(([a, b]) => true), `${size} ${s} step ${step}: ${legal.length} lines can be drawn, the reference says ${refLegal.length}`)
      ok((g.status === 'over') === (refLegal.length === 0 || g.gone.filter((x) => !x).length < 2), `${size} ${s} step ${step}: the game is over exactly when no line can be drawn`)
      // the triangles there are, and who scored them
      const ref = refTriangles(board, g.lines)
      const mineTris = new Map(g.tris.map((t) => [`${t.a},${t.b},${t.c}`, t.p]))
      ok(mineTris.size === g.tris.length && ref.size === mineTris.size && [...ref].every(([k, p]) => mineTris.get(k) === p), `${size} ${s} step ${step}: the triangles and their owners`)
      ok(g.scores.every((sc, p) => sc === g.tris.filter((t) => t.p === p).length - (g.status === 'over' && g.lines.at(-1).p === p ? 1 : 0)), `${size} ${s} step ${step}: the scores are the triangles of each player, less one for the line that ended the game`)
      ok(g.scores.every((sc) => sc >= 0) && T.lastLineBy(g) === (g.status === 'over' ? g.lines.at(-1).p : null), `${size} ${s} step ${step}: no score is below zero, and lastLineBy() names who ended the game`)
      if (g.status !== 'play') break
      // draw a random line; once in a while try one that is not allowed, and see that nothing changes
      const before = clone(g)
      if (step % 3 === 0) {
        const a = Math.floor(rand() * board.dots.length)
        const b = Math.floor(rand() * board.dots.length)
        const r = T.act(g, g.turn, a, b)
        const why = refWhy(board, g.lines, a, b, false)
        ok(r.ok === (why === null) && (r.ok || r.reason === why), `${size} ${s} step ${step}: a random line ${a}-${b} is ${r.ok ? 'drawn' : r.reason}, the reference says ${why}`)
        ok(JSON.stringify(clone(g)) === JSON.stringify(before), `${size} ${s} step ${step}: the game given to act is not changed`)
        if (r.ok) {
          g = r.g
          step++
          continue
        }
      }
      const mv = T.legalMoves(g)
      const [a, b] = mv[Math.floor(rand() * mv.length)]
      const other = (g.turn + 1) % players
      ok(T.act(g, other, a, b).ok === false && T.act(g, other, a, b).reason === 'turn', `${size} ${s} step ${step}: a player out of turn is refused`)
      const r = T.act(g, g.turn, a, b)
      if (!ok(r.ok, `${size} ${s} step ${step}: a legal line is refused`)) break
      ok(JSON.stringify(clone(g)) === JSON.stringify(before), `${size} ${s} step ${step}: the game given to act is not changed`)
      ok(r.g.lines.length === g.lines.length + 1 && r.g.turn === (g.turn + 1) % players, `${size} ${s} step ${step}: one line, and the turn passes to the next player`)
      const ev = r.events.find((e) => e.k === 'line')
      ok(ev && ev.p === g.turn && key(ev.a, ev.b) === key(a, b) && ev.closed === r.g.tris.length - g.tris.length && r.events.filter((e) => e.k === 'tri').length === ev.closed, `${size} ${s} step ${step}: the event of a line`)
      g = r.g
      step++
    }
    // the sum: the same number of lines and triangles whoever plays and however
    ok(g.lines.length === T.finalLines(geo.n, hull) && g.lines.length === 3 * board.dots.length - 3 - hull, `${size} ${s}: ${g.lines.length} lines, 3n-3-h is ${3 * board.dots.length - 3 - hull}`)
    ok(g.tris.length === T.finalTriangles(geo.n, hull) && g.tris.length === 2 * board.dots.length - 2 - hull, `${size} ${s}: ${g.tris.length} triangles, 2n-2-h is ${2 * board.dots.length - 2 - hull}`)
    ok(g.scores.reduce((x, y) => x + y, 0) === g.tris.length - 1, `${size} ${s}: the scores add up to the triangles less one`)
    const left = T.remaining(T.newGame(board, 2))
    ok(left.lines === g.lines.length && left.triangles === g.tris.length, `${size} ${s}: remaining() at the start is what the finished game came to`)
    ok(T.act(g, g.turn, 0, 1).ok === false && T.act(g, g.turn, 0, 1).reason === 'over', `${size} ${s}: nothing can be drawn after the end`)
    sums++
  }
}

/* ----------------------------------------------------------------------------------------------- hand-made boards */

{
  const mk = (dots) => ({ w: 1000, h: 700, dots: dots.map(([x, y]) => ({ x, y })) })
  // a dot in the way: 0-2 passes through 1; a dot 9 away touches, 10 away does not
  const row = mk([[100, 100], [300, 100], [500, 100], [300, 300]])
  const g0 = T.newGame(row, 2)
  ok(T.whyNot(g0, 0, 2) === 'touches' && T.whyNot(g0, 0, 1) === null && T.whyNot(g0, 1, 2) === null && T.whyNot(g0, 0, 3) === null, 'a line through a dot is refused, a line to it is not')
  ok(!T.legalMoves(g0).some(([a, b]) => a === 0 && b === 2), 'a line through a dot is not among the lines that can be drawn')
  const near9 = mk([[100, 100], [500, 100], [300, 109], [300, 400]])
  const near10 = mk([[100, 100], [500, 100], [300, 110], [300, 400]])
  ok(T.whyNot(T.newGame(near9, 2), 0, 1) === 'touches' && T.whyNot(T.newGame(near10, 2), 0, 1) === null, 'a dot 9 units from a line touches it, one 10 units away does not')
  ok(refWhy(near9, [], 0, 1, false) === 'touches' && refWhy(near10, [], 0, 1, false) === null, 'and the reference agrees')
  // a row along a side of the outside: its middle dot counts as outside, and the sum holds
  for (const [what, dots] of [
    ['a row on the bottom', [[100, 500], [500, 500], [900, 500], [200, 100], [800, 100]]],
    ['a row on the left', [[100, 100], [100, 350], [100, 600], [700, 150], [700, 550]]],
    ['a row on the right', [[900, 100], [900, 350], [900, 600], [300, 150], [300, 550]]],
    ['a row on a slant', [[100, 100], [300, 200], [500, 300], [100, 600], [600, 600]]],
  ]) {
    const b = mk(dots)
    const rand = seedRng(17)
    ok(T.hullSize(b.dots) === 5 && refHull(b.dots) === 5, `${what}: all five dots are on the outside (${T.hullSize(b.dots)}, ${refHull(b.dots)})`)
    for (let k = 0; k < 20; k++) {
      let g = T.newGame(b, 2)
      while (g.status === 'play') {
        const mv = T.legalMoves(g)
        g = T.act(g, g.turn, ...mv[Math.floor(rand() * mv.length)]).g
      }
      ok(g.lines.length === 7 && g.tris.length === 3, `${what}: ${g.lines.length} lines and ${g.tris.length} triangles, not 7 and 3`)
    }
  }
  // a row inside: a big triangle around three dots in a line
  const within = mk([[500, 40], [60, 660], [940, 660], [300, 400], [500, 400], [700, 400]])
  ok(T.hullSize(within.dots) === 3 && refHull(within.dots) === 3 && T.whyNot(T.newGame(within, 2), 3, 5) === 'touches', 'a row inside the field is not outside, and its long line is refused')
  {
    const rand = seedRng(18)
    for (let k = 0; k < 20; k++) {
      let g = T.newGame(within, 2)
      while (g.status === 'play') {
        const mv = T.legalMoves(g)
        g = T.act(g, g.turn, ...mv[Math.floor(rand() * mv.length)]).g
      }
      ok(g.lines.length === 12 && g.tris.length === 7, `a row inside: ${g.lines.length} lines and ${g.tris.length} triangles, not 12 and 7`)
    }
  }
  // a dot inside a triangle: the triangle of the outer three scores nothing, the three small ones do
  const inner = mk([[100, 500], [500, 500], [300, 100], [300, 350]])
  let g = T.newGame(inner, 2)
  for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) g = T.act(g, g.turn, a, b).g
  ok(g.tris.length === 0 && g.scores[0] === 0 && g.scores[1] === 0, 'a triangle with a dot inside scores nothing')
  ok(T.whyNot(g, 0, 3) === null && T.legalMoves(g).length === 3, 'the dot inside can be joined to the corners')
  for (const [a, b] of [[0, 3], [1, 3], [2, 3]]) g = T.act(g, g.turn, a, b).g
  ok(g.tris.length === 3 && g.status === 'over' && g.scores[0] + g.scores[1] === 2 && g.scores[1] === g.tris.filter((t) => t.p === 1).length - 1, 'the three small triangles score, the last line costs a point, and the game is over')
  ok(T.finalLines(4, 3) === 6 && T.finalTriangles(4, 3) === 3 && g.lines.length === 6, 'the formula for a dot inside a triangle: 6 lines, 3 triangles')
  // one line that closes two triangles
  const diamond = mk([[100, 350], [500, 350], [300, 100], [300, 600]])
  g = T.newGame(diamond, 3)
  for (const [a, b] of [[0, 2], [1, 2], [0, 3], [1, 3]]) g = T.act(g, g.turn, a, b).g
  ok(g.tris.length === 0 && g.turn === 1 && g.lines.length === 4, 'four lines of a diamond close nothing yet')
  const both = T.act(g, 1, 0, 1)
  ok(both.ok && both.g.tris.length === 2 && both.g.scores[1] === 1 && both.events[0].closed === 2 && both.events.filter((e) => e.k === 'tri').length === 2, 'one line closes two triangles, and as the last line scores one less')
  ok(both.ok && both.g.status === 'over' && both.g.turn === 2 && both.events.at(-1).k === 'over', 'and the game is over, the turn having passed on')
  // the crossing of two lines, and lines that share a dot
  const cross = mk([[100, 100], [500, 500], [100, 500], [500, 100], [300, 650]])
  g = T.act(T.newGame(cross, 2), 0, 0, 1).g
  ok(T.whyNot(g, 2, 3) === 'crosses' && T.whyNot(g, 0, 2) === null && T.whyNot(g, 0, 1) === 'exists' && T.whyNot(g, 1, 0) === 'exists' && T.whyNot(g, 2, 2) === 'same', 'crossing, sharing a dot, a line that is there, the same dot')
  ok(T.whyNot(g, -1, 2) === 'bad' && T.whyNot(g, 2, 9) === 'bad' && T.whyNot(g, 0.5, 2) === 'bad' && T.whyNot(g, NaN, 2) === 'bad', 'dots that are not on the board')
  ok(T.whyNot(g, 5, 0) === 'bad' && T.whyNot(g, 0, 5) === 'bad' && T.whyNot(g, 4, 0) !== 'bad', 'the dot after the last one is not on the board either')
  // players who leave
  const four = T.newGame(T.newBoard('medium', 5), 4, 2)
  ok(four.turn === 2, 'the first player can be any of them')
  let r = T.removePlayer(four, 2)
  ok(r.g.gone[2] && r.g.turn === 3 && r.events[0].k === 'out' && r.g.status === 'play', 'the player whose turn it is leaves: the turn goes to the next')
  r = T.removePlayer(r.g, 0)
  ok(r.g.turn === 3 && r.g.gone[0] && r.g.status === 'play', 'another leaves, not on turn: the turn stays, and with two players left the game goes on')
  const after = T.act(r.g, 3, ...T.legalMoves(r.g)[0])
  ok(after.ok && after.g.turn === 1, 'the turn skips the players who left')
  r = T.removePlayer(r.g, 3)
  ok(r.g.status === 'over' && r.events.some((e) => e.k === 'over'), 'one player left: the game is over')
  ok(T.lastLineBy(r.g) === null && r.g.scores.every((x) => x === 0), 'a game that ends because players left costs nobody a point')
  {
    // the same with a line drawn and a triangle closed before the others leave
    let h = T.newGame(T.newBoard('small', 5), 2)
    while (h.tris.length === 0) h = T.act(h, h.turn, ...(T.choose(h, 'medium', seedRng(3)) ?? [])).g
    const points = h.scores.slice()
    h = T.removePlayer(h, 0).g
    ok(h.status === 'over' && T.lastLineBy(h) === null && h.scores.join() === points.join(), 'a player who leaves does not change the points')
  }
  ok(T.removePlayer(r.g, 2).events.length === 0, 'nothing happens to a game that is over')
  // the standings
  const st = T.standings({ ...four, scores: [3, 5, 5, 1], gone: [false, false, false, false] })
  ok(st[0].rank === 1 && st[1].rank === 1 && st[2].rank === 3 && st[3].rank === 4 && st[0].score === 5, 'ties share a rank, the next rank is skipped')
  const st2 = T.standings({ ...four, scores: [9, 1, 5, 5], gone: [true, false, false, false] })
  ok(st2.at(-1).p === 0 && st2[0].p === 2 && st2[0].rank === 1 && st2[1].rank === 1 && st2[2].p === 1 && st2.at(-1).rank === 4, 'a player who left is ranked after those who stayed, whatever the score')
}

/* ----------------------------------------------------------------------------------------------- the computer */

{
  // it never draws a line that is refused, at any strength, with any number of players, from any position
  const rand = seedRng(99)
  let tried = 0
  for (const size of T.SIZES)
    for (let s = 1; s <= (FAST ? 4 : 10); s++) {
      const board = T.newBoard(size, 400 + s)
      const players = s % 3 === 0 ? 3 : 2
      let g = T.newGame(board, players, 0)
      while (g.status === 'play') {
        for (const strength of T.STRENGTHS) {
          if (strength === 'hard' && size === 'large' && g.lines.length < 10 && rand() < 0.8) continue
          const mv = T.choose(g, strength, rand)
          tried++
          ok(mv !== null && T.whyNot(g, mv[0], mv[1]) === null && mv[0] < mv[1], `${strength} on ${size}: the computer chose ${JSON.stringify(mv)}, which is refused`)
        }
        const mv = T.legalMoves(g)
        const [a, b] = mv[Math.floor(rand() * mv.length)]
        g = T.act(g, g.turn, a, b).g
      }
      ok(T.choose(g, 'medium', rand) === null, 'no line to choose when the game is over')
    }
  ok(tried > 100, 'the computer was tried on many positions')

  // the exact search: the move the hardest computer picks is a best one, by a minimax of its own on the engine's rules (positions with 6-8 lines left)
  const minimax = (g) => {
    const mv = T.legalMoves(g)
    if (!mv.length) return 0
    let best = -1e9
    for (const [a, b] of mv) {
      const r = T.act(g, g.turn, a, b)
      const gain = r.g.scores[g.turn] - g.scores[g.turn]
      best = Math.max(best, gain - (r.g.status === 'over' ? 0 : minimax(r.g)))
    }
    return best
  }
  for (let s = 1; s <= (FAST ? 10 : 18); s++) {
    const board = T.newBoard('small', 900 + s)
    const geo = T.geoOf(board)
    const total = T.finalLines(geo.n, geo.hull)
    let g = T.newGame(board, 2, s % 2)
    while (g.status === 'play' && total - g.lines.length > 5 + (s % 3)) {
      const mv = T.legalMoves(g)
      const [a, b] = mv[Math.floor(rand() * mv.length)]
      g = T.act(g, g.turn, a, b).g
    }
    if (g.status !== 'play') continue
    const values = new Map()
    let best = -1e9
    for (const [a, b] of T.legalMoves(g)) {
      const r = T.act(g, g.turn, a, b)
      const v = r.g.scores[g.turn] - g.scores[g.turn] - (r.g.status === 'over' ? 0 : minimax(r.g))
      values.set(key(a, b), v)
      best = Math.max(best, v)
    }
    for (let k = 0; k < 4; k++) {
      const mv = T.choose(g, 'hard', rand)
      ok(values.get(key(mv[0], mv[1])) === best, `hard at ${total - g.lines.length} lines left chose a move worth ${values.get(key(mv[0], mv[1]))}, the best is ${best}`)
    }
  }

  // fairness: between two equal players, whoever draws the last line (settled by the dots and the start) wins about half the games, a tie being half a win.
  // Without LAST_LINE it is about 70 in 100.
  for (const size of ['small', 'medium']) {
    const games = FAST ? 400 : 800
    let won = 0
    let plain = 0
    for (let s = 1; s <= games; s++) {
      let g = T.newGame(T.newBoard(size, 50000 + s), 2)
      while (g.status === 'play') g = T.act(g, g.turn, ...T.choose(g, 'medium', rand)).g
      const last = T.lastLineBy(g)
      const diff = g.scores[last] - g.scores[1 - last]
      won += diff > 0 ? 1 : diff === 0 ? 0.5 : 0
      plain += diff + 1 > 0 ? 1 : diff + 1 === 0 ? 0.5 : 0
    }
    ok(Math.abs(won / games - 0.5) < 0.08 && plain / games > 0.6, `${size}: the player of the last line won ${((100 * won) / games).toFixed(0)}% (${((100 * plain) / games).toFixed(0)}% without the point off)`)
  }

  // who wins: Medium and Hard against Easy, and Hard against Medium once few lines are left
  const duel = (A, Bs, games, size, from = null) => {
    let a = 0
    let b = 0
    let tie = 0
    for (let s = 1; s <= games; s++) {
      const board = T.newBoard(size, 7000 + s)
      const geo = T.geoOf(board)
      const total = T.finalLines(geo.n, geo.hull)
      let g = T.newGame(board, 2, 0)
      const aSeat = s % 2
      while (g.status === 'play' && from !== null && total - g.lines.length > from) {
        const mv = T.choose(g, 'medium', rand)
        g = T.act(g, g.turn, mv[0], mv[1]).g
      }
      const base = g.scores.slice()
      while (g.status === 'play') {
        const mv = T.choose(g, g.turn === aSeat ? A : Bs, rand)
        g = T.act(g, g.turn, mv[0], mv[1]).g
      }
      const sa = g.scores[aSeat] - base[aSeat]
      const sb = g.scores[1 - aSeat] - base[1 - aSeat]
      if (sa > sb) a++
      else if (sb > sa) b++
      else tie++
    }
    return { a, b, tie }
  }
  {
    // Easy: in a position with a triangle to take, it takes it most of the time (not always), and its other lines are not always the same one
    let tried = 0
    for (let s = 1; s <= 6 && tried < 4; s++) {
      const board = T.newBoard('medium', 600 + s)
      let g = T.newGame(board, 2, 0)
      let found = false
      while (g.status === 'play' && !found) {
        const mv = T.legalMoves(g)
        const scoring = mv.filter(([a, b]) => T.act(g, g.turn, a, b).g.tris.length > g.tris.length)
        if (scoring.length && scoring.length < mv.length) found = true
        else {
          const m = scoring.length ? scoring[0] : mv[Math.floor(rand() * mv.length)]
          g = T.act(g, g.turn, m[0], m[1]).g
        }
      }
      if (!found) continue
      tried++
      const mv = T.legalMoves(g)
      const isScoring = (m) => T.act(g, g.turn, m[0], m[1]).g.tris.length > g.tris.length
      let took = 0
      const seen = new Set()
      for (let k = 0; k < 300; k++) {
        const m = T.choose(g, 'easy', rand)
        seen.add(key(m[0], m[1]))
        if (isScoring(m)) took++
      }
      const share = mv.filter(isScoring).length / mv.length
      ok(took / 300 > Math.max(0.5, share) && took / 300 < 0.95, `Easy takes the triangle ${(took / 300).toFixed(2)} of the time (chance alone would give ${share.toFixed(2)})`)
      ok(seen.size >= Math.min(4, mv.length), `Easy drew ${seen.size} different lines in 300 tries, from ${mv.length}`)
    }
    ok(tried >= 3, 'positions with a triangle to take were found for Easy')
  }
  const games = FAST ? 14 : 40
  const me = duel('medium', 'easy', games, 'medium')
  ok(me.a >= 0.7 * games && me.a > 2 * me.b, `Medium beats Easy: ${JSON.stringify(me)}`)
  const he = duel('hard', 'easy', games, 'medium')
  ok(he.a >= 0.7 * games && he.a > 2 * he.b, `Hard beats Easy: ${JSON.stringify(he)}`)
  // Hard searches the last lines to the end, so from the same position it cannot do worse than Medium over the two seatings: whichever side it plays, the
  // margins add up to at least 0 (it plays the best move for its side, so what it gets is at least the value of the position for it, and the value of the
  // position for the two sides adds up to 0). This is a guarantee, not a statistic: it must hold in every position.
  let pairs = 0
  for (let s = 1; s <= (FAST ? 14 : 50); s++) {
    const board = T.newBoard('medium', 8000 + s)
    const geo = T.geoOf(board)
    const total = T.finalLines(geo.n, geo.hull)
    let g = T.newGame(board, 2, s % 2)
    const left = 6 + (s % 7)
    while (g.status === 'play' && total - g.lines.length > left) {
      const mv = T.choose(g, 'medium', rand)
      g = T.act(g, g.turn, mv[0], mv[1]).g
    }
    if (g.status !== 'play') continue
    let sum = 0
    for (const hardSeat of [0, 1]) {
      let h = g
      while (h.status === 'play') {
        const mv = T.choose(h, h.turn === hardSeat ? 'hard' : 'medium', rand)
        h = T.act(h, h.turn, mv[0], mv[1]).g
      }
      sum += h.scores[hardSeat] - g.scores[hardSeat] - (h.scores[1 - hardSeat] - g.scores[1 - hardSeat])
    }
    pairs++
    ok(sum >= 0, `Hard against Medium from the same position with ${left} lines left, both seatings: the margins add up to ${sum}`)
  }
  ok(pairs >= 8, 'enough positions were tried')
  // the time the hardest takes for one move, with the most to search
  let slowest = 0
  for (let s = 1; s <= 4; s++) {
    const board = T.newBoard('large', 1200 + s)
    const geo = T.geoOf(board)
    let g = T.newGame(board, 2, 0)
    while (g.status === 'play' && T.finalLines(geo.n, geo.hull) - g.lines.length > T.EXACT_LINES) {
      const mv = T.choose(g, 'medium', rand)
      g = T.act(g, g.turn, mv[0], mv[1]).g
    }
    const t0 = Date.now()
    T.choose(g, 'hard', rand)
    slowest = Math.max(slowest, Date.now() - t0)
  }
  ok(slowest < 4000, `the hardest computer takes ${slowest} ms for its slowest move`)
}

/* ----------------------------------------------------------------------------------------------- rooms */

/** A fake network: every message goes through JSON and the parser, and is handed to everyone else in the room. */
function makeHub() {
  const members = new Set()
  const queue = []
  let draining = false
  const stats = { sent: 0, unparsed: 0 }
  const drain = () => {
    if (draining) return
    draining = true
    while (queue.length) {
      const { from, text } = queue.shift()
      const msg = N.parseMsg(JSON.parse(text))
      if (!msg) {
        stats.unparsed++
        continue
      }
      for (const m of [...members]) if (m !== from && !m.dead && !m.mute) m.listeners.forEach((f) => f(clone(msg)))
    }
    draining = false
  }
  return {
    stats,
    bus() {
      const m = { listeners: new Set(), dead: false, mute: false }
      members.add(m)
      return {
        member: m,
        send: (msg) => {
          if (m.dead || m.deaf) return
          stats.sent++
          queue.push({ from: m, text: JSON.stringify(msg) })
          drain()
        },
        onMessage: (fn) => {
          m.listeners.add(fn)
          return () => m.listeners.delete(fn)
        },
        close: () => {
          m.dead = true
          members.delete(m)
        },
      }
    },
  }
}
function makeClock() {
  let now = 1_000_000
  let timers = []
  let seq = 0
  return {
    now: () => now,
    setTimeout: (fn, ms) => {
      const t = { id: ++seq, at: now + ms, fn }
      timers.push(t)
      return t.id
    },
    clearTimeout: (id) => {
      timers = timers.filter((t) => t.id !== id)
    },
    advance(ms) {
      const end = now + ms
      for (;;) {
        const due = timers.filter((t) => t.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0]
        if (!due) break
        timers = timers.filter((t) => t !== due)
        now = due.at
        due.fn()
      }
      now = end
    },
  }
}
const gameOfSnap = (s) => ({
  board: s.board,
  players: s.players.length,
  lines: s.lines,
  tris: s.tris,
  scores: s.players.map((p) => p.score),
  gone: s.players.map((p) => p.gone),
  turn: Math.max(0, s.players.findIndex((p) => p.id === s.turn)),
  status: s.phase === 'play' ? 'play' : 'over',
})
const idOf = (i) => `player${i}abc`.slice(0, 10).padEnd(10, 'x')
/** a room with a host and `guests` more, the clock and the hub */
function makeRoom(guests, size = 'small') {
  const hub = makeHub()
  const clock = makeClock()
  let seed = 100
  const host = new N.HostSession(idOf(0), 'Host', hub.bus(), clock, size, () => seed++)
  const clients = []
  for (let i = 1; i <= guests; i++) {
    const c = new N.ClientSession(idOf(i), `Guest ${i}`, hub.bus(), clock)
    clients.push(c)
  }
  return { hub, clock, host, clients, all: [host, ...clients] }
}
const sameTable = (room) => {
  const base = JSON.stringify({ ...room.host.view().snap, ver: 0, events: [] })
  return room.clients.every((c) => c.view().snap && JSON.stringify({ ...c.view().snap, ver: 0, events: [] }) === base)
}

{
  // the lobby
  const room = makeRoom(2)
  const s = room.host.view().snap
  ok(s.phase === 'lobby' && s.players.length === 3 && s.board === null && s.turn === null && s.ranks === null, 'a room starts as a lobby with its players')
  ok(room.clients.every((c) => c.view().link === 'ok') && sameTable(room), 'the guests are in and see the same table')
  ok(room.host.canStart() && !makeRoom(0).host.canStart(), 'a game needs 2 players')
  const fourth = new N.ClientSession(idOf(3), 'Guest 3', room.hub.bus(), room.clock)
  const fifth = new N.ClientSession(idOf(4), 'Guest 4', room.hub.bus(), room.clock)
  ok(fourth.view().link === 'ok' && fifth.view().link === 'full' && room.host.view().snap.players.length === 4, 'a fifth player is turned away: the room is full')
  fifth.leave()
  room.host.configure('large')
  ok(room.host.view().snap.size === 'large' && room.clients[0].view().snap.size === 'large', 'the host chooses the field and the guests see it')
  ok(room.host.start() && room.host.view().snap.phase === 'play' && room.host.view().snap.board.dots.length === T.DOTS.large, 'the host starts the game')
  const late = new N.ClientSession('late000000', 'Late', room.hub.bus(), room.clock)
  ok(late.view().link === 'started', 'a player who comes when the game has started is turned away')
  ok(room.host.configure('small') === undefined && room.host.view().snap.size === 'large', 'the field cannot be changed once the game is on')
  // names
  const dup = makeRoom(0)
  const a = new N.ClientSession('dupa000000', 'Ann', dup.hub.bus(), dup.clock)
  const b = new N.ClientSession('dupb000000', 'Ann', dup.hub.bus(), dup.clock)
  const names = dup.host.view().snap.players.map((p) => p.name)
  ok(new Set(names).size === 3 && a.view().link === 'ok' && b.view().link === 'ok', `two players with one name get different names (${names})`)
}

for (const guests of [1, 2, 3]) {
  // a whole game through the rooms: lines out of turn and lines that break a rule are refused, the others drawn, and everyone sees the same table
  const room = makeRoom(guests)
  room.host.start()
  const rand = seedRng(5 + guests)
  let refused = 0
  let steps = 0
  const players = guests + 1
  while (room.host.view().snap.phase === 'play' && steps < 200) {
    const snap = room.host.view().snap
    const g = gameOfSnap(snap)
    const seat = g.turn
    const mover = room.all[seat]
    const mv = T.legalMoves(g)
    // someone out of turn tries a line
    const other = room.all[(seat + 1) % players]
    const [x, y] = mv[Math.floor(rand() * mv.length)]
    other.draw(x, y)
    if (other.isHost) ok(other.view().refusal && other.view().refusal.why === 'turn', `${players} players: the host out of turn is refused`)
    else ok(other.view().refusal && other.view().refusal.why === 'turn' && other.view().waiting === false, `${players} players: a guest out of turn is refused (${JSON.stringify(other.view().refusal)})`)
    refused++
    // the mover tries a line that crosses, if there is one
    const drawn = snap.lines
    if (drawn.length) {
      let bad = null
      for (let a = 0; a < g.board.dots.length && !bad; a++)
        for (let b = a + 1; b < g.board.dots.length && !bad; b++) if (T.whyNot(g, a, b) === 'crosses') bad = [a, b]
      if (bad) {
        const before = mover.view().snap.ver
        mover.draw(bad[0], bad[1])
        ok(mover.view().refusal && mover.view().refusal.why === 'crosses' && room.host.view().snap.ver === before, `${players} players: a crossing line is refused and nothing changes`)
      }
    }
    const [a, b] = mv[Math.floor(rand() * mv.length)]
    mover.draw(a, b)
    ok(room.host.view().snap.lines.length === g.lines.length + 1, `${players} players: the line of ${mover.me} is drawn`)
    ok(sameTable(room), `${players} players: everyone sees the same table after step ${steps}`)
    steps++
  }
  const end = room.host.view().snap
  const geo = T.geoOf(end.board)
  ok(end.phase === 'over' && end.lines.length === T.finalLines(geo.n, geo.hull) && end.tris.length === T.finalTriangles(geo.n, geo.hull) && end.turn === null, `${players} players: the game ends with the full number of lines and triangles`)
  ok(end.ranks && end.ranks.length === players && end.ranks.reduce((s, r) => s + r.score, 0) === end.tris.length - 1 && end.ranks[0].rank === 1, `${players} players: the ranks`)
  ok(room.clients.every((c) => c.view().snap.phase === 'over' && c.view().snap.ranks) && sameTable(room), `${players} players: every player sees the result`)
  ok(room.hub.stats.unparsed === 0, `${players} players: every message the sessions sent is one the parser accepts (${room.hub.stats.unparsed} were not)`)
  ok(refused > 0, 'refusals were tried')
  // a draw after the end
  room.all[0].draw(0, 1)
  ok(room.host.view().refusal.why === 'over', 'a line after the end is refused')
  // play again: back to the lobby with the same players, and somebody else goes first
  room.host.again()
  ok(room.host.view().snap.phase === 'lobby' && room.host.view().snap.players.length === players && room.clients.every((c) => c.view().snap.phase === 'lobby'), `${players} players: play again returns to the lobby`)
  room.host.start()
  ok(room.host.view().snap.turn === idOf(1 % players), `${players} players: the second game starts with the next player (${room.host.view().snap.turn})`)
}

{
  // a player who steps away and comes back before the turn reaches the seat; one who is away when it does is out
  const room = makeRoom(2)
  room.host.start()
  const [c1, c2] = room.clients
  const move = (who) => {
    const g = gameOfSnap(room.host.view().snap)
    const [a, b] = T.legalMoves(g)[0]
    who.draw(a, b)
  }
  // seat order: host 0, c1 1, c2 2; the host starts
  c2.leave()
  let snap = room.host.view().snap
  ok(snap.players[2].away && !snap.players[2].gone && snap.events.some((e) => e.k === 'away' && e.id === idOf(2)), 'a guest who says goodbye is away, not out')
  move(room.host)
  // the turn is c1's, then it would come to the away seat: c1 draws, and the turn arrives at seat 2: out
  move(c1)
  snap = room.host.view().snap
  ok(snap.players[2].gone && snap.turn === idOf(0), `the turn reached a seat that is away: it is out, the turn passes on (${snap.turn})`)
  ok(snap.events.some((e) => e.k === 'out' && e.id === idOf(2)), 'everyone is told')
  const back = new N.ClientSession(idOf(2), 'Guest 2', room.hub.bus(), room.clock)
  ok(back.view().link === 'out', 'a player who is out cannot come back')
  back.leave()
  // a player who is away and returns before the turn comes
  const room2 = makeRoom(2)
  room2.host.start()
  const first = room2.host.view().snap.turn
  const g = (r) => gameOfSnap(r.host.view().snap)
  const away = room2.clients[1]
  away.leave()
  ok(room2.host.view().snap.players[2].away, 'away again')
  const again = new N.ClientSession(idOf(2), 'Guest 2', room2.hub.bus(), room2.clock)
  ok(again.view().link === 'ok' && !room2.host.view().snap.players[2].away && room2.host.view().snap.events.some((e) => e.k === 'back'), 'a player who comes back before the turn reaches the seat is back in it')
  ok(first === idOf(0) && g(room2).players === 3, 'and the game is as it was')
}

{
  // a guest who is away when the game ends (the turn never came back to the seat) is not in the next game
  let seed = 200
  for (; seed < 400; seed++) {
    const b = T.newBoard('small', seed)
    if (T.finalLines(b.dots.length, T.hullSize(b.dots)) % 2 === 1) break
  }
  const hub = makeHub()
  const clock = makeClock()
  const host = new N.HostSession(idOf(0), 'Host', hub.bus(), clock, 'small', () => seed)
  const guest = new N.ClientSession(idOf(1), 'Guest', hub.bus(), clock)
  host.start()
  const total = T.finalLines(host.view().snap.board.dots.length, T.hullSize(host.view().snap.board.dots))
  for (let i = 0; i < total - 1; i++) {
    const g = gameOfSnap(host.view().snap)
    const [a, b] = T.legalMoves(g)[0]
    ;(g.turn === 0 ? host : guest).draw(a, b)
  }
  guest.leave()
  ok(host.view().snap.players[1].away && host.view().snap.phase === 'play', 'the guest left just before the last line, and the game is still on')
  const last = T.legalMoves(gameOfSnap(host.view().snap))[0]
  host.draw(last[0], last[1])
  const end = host.view().snap
  ok(end.phase === 'over' && end.players[1].away && !end.players[1].gone, 'the game ends with the guest away, not out')
  host.again()
  ok(host.view().snap.phase === 'lobby' && host.view().snap.players.length === 1, 'play again leaves out the guest who was away')
}

{
  // heartbeats: pings keep a guest in; a host that leaves closes the room; a room that is not there is not found
  const room = makeRoom(1)
  room.host.start()
  room.clock.advance(20000)
  ok(room.clients[0].view().link === 'ok' && !room.host.view().snap.players[1].away, 'pings keep a guest in the game while the clock runs')
  const closing = makeRoom(1)
  closing.host.leave()
  ok(closing.clients[0].view().link === 'closed', 'a host who leaves closes the room for the guests')
  const nowhere = new N.ClientSession('nowhere000', 'Nobody', makeHub().bus(), room.clock)
  room.clock.advance(8000)
  ok(nowhere.view().link === 'notfound', 'a room that is not there is not found after a few seconds')
}

{
  // probing for a room
  const hub = makeHub()
  const clock = makeClock()
  const host = new N.HostSession(idOf(0), 'Host', hub.bus(), clock, 'small')
  let found = null
  const p = N.probeRoom(hub.bus(), clock, 1500).then((x) => (found = x))
  clock.advance(1600)
  await p
  ok(found === true, 'a room that is hosted answers a probe')
  const empty = makeHub()
  const c2 = makeClock()
  let none = null
  const p2 = N.probeRoom(empty.bus(), c2, 1500).then((x) => (none = x))
  c2.advance(1600)
  await p2
  ok(none === false, 'an empty channel does not')
  host.leave()
}

{
  // a silent host: the guest says the link is lost; heard again, it is well again
  const hub = makeHub()
  const clock = makeClock()
  const hb = hub.bus()
  const host = new N.HostSession(idOf(0), 'Host', hb, clock, 'small')
  const guest = new N.ClientSession(idOf(1), 'Guest', hub.bus(), clock)
  ok(guest.view().link === 'ok', 'a guest joins')
  hb.member.deaf = true // nothing from the host reaches the room
  clock.advance(15000)
  ok(guest.view().link === 'lost', 'a host that is not heard from for a while is lost')
  hb.member.deaf = false
  clock.advance(4000)
  ok(guest.view().link === 'ok', 'and heard again, it is not')
  void host
}

{
  // a guest nobody hears from becomes away through the host's heartbeat, and is out when the turn reaches the seat
  const hub = makeHub()
  const clock = makeClock()
  const host = new N.HostSession(idOf(0), 'Host', hub.bus(), clock, 'small')
  const gb = hub.bus()
  new N.ClientSession(idOf(1), 'Guest', gb, clock)
  host.start()
  gb.member.deaf = true // the guest's messages (its pings too) stop reaching the room
  clock.advance(16000)
  const s = host.view().snap
  ok(s.players[1].away === true && s.players[1].gone === false, 'a guest who goes silent is away')
  const g = gameOfSnap(s)
  const [a, b] = T.legalMoves(g)[0]
  host.draw(a, b)
  ok(host.view().snap.players[1].gone === true && host.view().snap.phase === 'over', 'the turn reaches the silent guest: out, and with one player left the game is over')
  gb.member.deaf = false
}

/* ----------------------------------------------------------------------------------------------- what comes off the network */

{
  const room = makeRoom(1)
  room.host.start()
  const snap = room.host.view().snap
  const good = { t: 'snap', s: snap }
  ok(N.parseMsg(clone(good)) !== null && JSON.stringify(N.parseMsg(clone(good)).s) === JSON.stringify(clone(snap)), 'a good snapshot goes through the parser unchanged')
  const mutate = (path, value) => {
    const m = clone(good)
    let o = m
    for (let i = 0; i < path.length - 1; i++) o = o[path[i]]
    o[path[path.length - 1]] = value
    return m
  }
  const bads = [
    ['s', 'ver', -1],
    ['s', 'ver', 1.5],
    ['s', 'phase', 'sleeping'],
    ['s', 'size', 'huge'],
    ['s', 'host', 'bad id!'],
    ['s', 'players', 'x'],
    ['s', 'players', Array(5).fill(snap.players[0])],
    ['s', 'turn', 5],
    ['s', 'board', { w: 1000, h: 700, dots: [] }],
    ['s', 'board', { w: 999, h: 700, dots: snap.board.dots }],
    ['s', 'board', { w: 1000, h: 700, dots: Array(40).fill({ x: 1, y: 1 }) }],
    ['s', 'board', { w: 1000, h: 700, dots: [{ x: -1, y: 5 }, { x: 5, y: 5 }, { x: 9, y: 9 }] }],
    ['s', 'lines', [{ a: 0, b: 99, p: 0 }]],
    ['s', 'lines', [{ a: 0, b: 12, p: 0 }]],
    ['s', 'lines', [{ a: 0, b: 1, p: 3 }]],
    ['s', 'tris', [{ a: 0, b: 1, c: 12, p: 0 }]],
    ['s', 'tris', [{ a: 0, b: 1, c: 2, p: 3 }]],
    ['s', 'players', snap.players.map((p, i) => (i ? { ...p, name: 'x'.repeat(40) } : p))],
    ['s', 'lines', [{ a: 3, b: 1, p: 0 }]],
    ['s', 'lines', [{ a: 0, b: 1, p: 9 }]],
    ['s', 'tris', [{ a: 0, b: 1, c: 77, p: 0 }]],
    ['s', 'events', [{ k: 'nope' }]],
    ['s', 'events', Array(20).fill({ k: 'over' })],
    ['s', 'ranks', [{ id: 'a', rank: 0, score: 1 }]],
  ]
  for (const [a, b, v] of bads) ok(N.parseMsg(mutate([a, b], v)) === null, `the parser refuses ${b} = ${JSON.stringify(v).slice(0, 60)}`)
  ok(N.parseMsg({ t: 'snap', s: { ...clone(snap), board: null, lines: [{ a: 0, b: 1, p: 0 }] } }) === null, 'lines without a board are refused')
  const msgs = [
    [{ t: 'hello', id: 'abc', name: 'x'.repeat(81) }, false],
    [{ t: 'hello', id: 'abc', name: 'Ann' }, true],
    [{ t: 'hello', id: 'a b', name: 'Ann' }, false],
    [{ t: 'act', id: 'abc', a: 1, b: 2, n: 3 }, true],
    [{ t: 'act', id: 'abc', a: -1, b: 2, n: 3 }, false],
    [{ t: 'act', id: 'abc', a: 1, b: 2.5, n: 3 }, false],
    [{ t: 'act', id: 'abc', a: 1, b: 2 }, false],
    [{ t: 'act', id: 'abc', a: 99, b: 2, n: 1 }, false],
    [{ t: 'refuse', to: 'abc', why: 'crosses', n: 1 }, true],
    [{ t: 'refuse', to: 'abc', why: 'because', n: 1 }, false],
    [{ t: 'deny', to: 'abc', why: 'full' }, true],
    [{ t: 'deny', to: 'abc', why: 'tired' }, false],
    [{ t: 'beat', host: 'abc', ver: 4 }, true],
    [{ t: 'beat', host: 'abc', ver: '4' }, false],
    [{ t: 'closed', host: 'abc' }, true],
    [{ t: 'probe' }, true],
    [{ t: 'ping', id: 'abc' }, true],
    [{ t: 'bye' }, false],
    [{ t: 'hand', to: 'abc', ver: 1, tiles: [] }, false],
    [null, false],
    [[], false],
    ['snap', false],
    [{ t: 5 }, false],
  ]
  for (const [m, good] of msgs) ok((N.parseMsg(m) !== null) === good, `parseMsg(${JSON.stringify(m)?.slice(0, 50)}) should be ${good ? 'accepted' : 'refused'}`)
  // fuzz: any single change to a good message either leaves it a message that has the right shape or makes the parser refuse it; it never throws
  const rand = seedRng(2024)
  const flat = (x, out = [], p = []) => {
    if (x && typeof x === 'object') for (const k of Object.keys(x)) flat(x[k], out, [...p, k])
    else out.push(p)
    return out
  }
  const paths = flat(good)
  const junk = [null, undefined, -1, 1e12, 0.5, '', 'x'.repeat(100), [], {}, true, NaN, Infinity]
  let thrown = 0
  for (let i = 0; i < (FAST ? 800 : 4000); i++) {
    const m = clone(good)
    const path = paths[Math.floor(rand() * paths.length)]
    let o = m
    for (let k = 0; k < path.length - 1; k++) o = o[path[k]]
    o[path[path.length - 1]] = junk[Math.floor(rand() * junk.length)]
    try {
      const r = N.parseMsg(m)
      if (r && r.t === 'snap') {
        const n = r.s.board ? r.s.board.dots.length : 0
        if (!(r.s.lines.every((l) => l.a < l.b && l.b < n && l.p < r.s.players.length) && r.s.players.length <= 4)) flag(`the parser let through a snapshot with lines that name no dot: ${JSON.stringify(path)}`)
      }
    } catch {
      thrown++
    }
  }
  ok(thrown === 0, `the parser threw ${thrown} times on mutated snapshots`)
  ok(N.cleanName('  Ann\u0000  Lee  ', 'x') === 'Ann Lee' && N.cleanName('', 'Fallback') === 'Fallback' && N.cleanName('a'.repeat(40)).length === 16, 'names are cleaned')
  ok(N.parseRoomCode('k7qf') === 'K7QF' && N.parseRoomCode('K7 QF') === 'K7QF' && N.parseRoomCode('K7Q') === null && N.parseRoomCode('K7QO') === null && N.newRoomCode(seedRng(1)).length === 4, 'room codes')
}

/* ----------------------------------------------------------------------------------------------- wiring */

{
  const games = await load('src/content/games.ts', 'games.mjs')
  const covers = await load('src/content/gamecovers.ts', 'covers.mjs')
  const game = games.GAMES.find((g) => g.id === 'triangles')
  if (ok(game, 'content/games.ts has the game')) {
    const others = games.GAMES.filter((g) => g.id !== 'triangles')
    ok(game.slug.en === 'triangles' && game.slug.id === 'segitiga-garis' && others.every((o) => o.slug.en !== game.slug.en && o.slug.id !== game.slug.id), 'its addresses are its own')
    ok(game.sections.some((s) => s.id === 'how-to-play') && game.sections.some((s) => s.id === 'the-maths') && game.faq.length >= 5 && game.teaches.length >= 3, 'its sections, questions and what it teaches')
    ok(game.keywords.en.split(',').length >= 8 && game.keywords.id.split(',').length >= 8 && game.description.en.length <= 330 && game.description.id.length <= 330, 'its keywords and description')
    const all = JSON.stringify(game)
    ok(!/\b(tetikus|berkas|tautan|peramban)\b/i.test(JSON.stringify(game, (k, v) => (k === 'en' ? undefined : v))), 'the Indonesian text keeps the English words of the site (mouse, file, link, browser)')
    ok(!/\b(colour|neighbour|centre|metre)\b/i.test(JSON.stringify(game, (k, v) => (k === 'id' ? undefined : v))), 'the English text is US English')
    ok(/3n-3-h/.test(all) && /2n-2-h/.test(all) && /3\\\\cdot12-3-6=27/.test(all) && /2\\\\cdot12-2-6=16/.test(all), 'the page states the formulas and the worked example (12 dots, 6 outside: 27 lines, 16 triangles)')
    ok(3 * 12 - 3 - 6 === 27 && 2 * 12 - 2 - 6 === 16, 'and the example is arithmetic')
    ok(/9, 12 or 15 dots/.test(all) && /2 to 4 players/.test(all) && /last 16 lines/.test(all), 'its numbers are the game\'s (field sizes, players, the search)')
  }
  ok(/GameId = [^\n]*'triangles'/.test(read('src/content/games.ts')), 'GameId has the game')
  ok(covers.COVER_IDS.includes('triangles') && covers.gameCoverSvg('triangles').includes('<polygon'), 'it has a cover of its own')
  const page = read('src/pages/GamePage.tsx')
  ok(/import TriangleGame from '..\/components\/games\/TriangleGame'/.test(page) && /triangles: \(\) => <TriangleGame \/>/.test(page), 'the game page shows the game')
  const pkg = JSON.parse(read('package.json'))
  ok(pkg.scripts['check:trianglegame'] === 'node tools/check-trianglegame.mjs', 'package.json runs this check')
  ok(/npm run check:trianglegame/.test(read('.github/workflows/deploy.yml')), 'and so does the deploy workflow')
  ok(/segitiga-garis/.test(read('README.md')), 'the README lists the game')
  // the page's own code
  const ui = read('src/components/games/TriangleGame.tsx')
  ok(/tabIndex=\{canDraw \? 0 : -1\}/.test(ui) && /role="button"/.test(ui) && /aria-pressed/.test(ui) && /onKeyDown/.test(ui), 'the dots can be reached and used with the keyboard')
  ok(/aria-live="polite"/.test(ui) && /role="status"/.test(ui), 'the state of the game is announced')
  ok(/useWideScreen/.test(ui) && /turned=\{!wide\}/.test(ui), 'the field stands upright on a narrow screen')
  ok(/showBelowHeader/.test(ui), 'a game that starts is brought into view')
  ok(/seatFor/.test(ui) && /rememberSeat/.test(ui) && /InviteCard/.test(ui) && /pagehide/.test(ui), 'a seat is remembered, an invitation has its own screen, and leaving the page says goodbye')
  // the colors: three places, and no red for a player
  const css = read('src/styles.css').replace(/\r\n/g, '\n')
  const at = css.indexOf('/* ---- Triangles.')
  const block = at >= 0 ? css.slice(at, css.indexOf('/* ---- ', at + 10) > 0 ? css.indexOf('/* ---- ', at + 10) : css.length) : ''
  ok(block.length > 500, 'styles.css has the Triangles block')
  ok((block.match(/--tg-green:/g) ?? []).length === 3, 'the green of the third player is defined for light, dark by system and dark by choice')
  ok(!/#[0-9a-f]{3,8}\b/i.test(block.replace(/--tg-green:\s*#[0-9a-f]{6}/gi, '')), 'the block uses color tokens, not other hex colors')
  ok(/\.tgline\.flash \{ stroke: var\(--bad\)/.test(block) && /\.tgband\.no \{ stroke: var\(--bad\)/.test(block), 'red is for a mistake: a crossed line and a band to a dot that cannot be reached')
  ok(/COLOR = \['var\(--rh-blue\)', 'var\(--rh-gold\)', 'var\(--tg-green\)', 'var\(--nm-purple\)'\]/.test(ui) && !/--bad|red/.test(ui.slice(ui.indexOf('const COLOR'), ui.indexOf('const SHAPE'))), 'no player is red')
  ok(/\.tgfield \{[^}]*touch-action: none/.test(block), 'the field does not scroll while a line is dragged')
  ok(!/@media[^{]*prefers-reduced-motion[^{]*\{[^}]*\}/.test('') && /prefers-reduced-motion: reduce\) \{\n  \.tgtri polygon \{ animation: none/.test(block), 'the triangles do not animate for a visitor who asked for less motion')
  // class names that would meet a global rule of the lessons
  const classes = [...ui.matchAll(/className=\{?[`"']([^`"'{$]*)/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean)
  ok(!classes.some((c) => ['given', 'row', 'over', 'sel'].includes(c)), 'no class name of the field is a global class of the lessons')
}

console.log(`trianglegame check: ${sums} whole games, ${checks} checks, ${bad} failure(s)`)
fs.rmSync(tmp, { recursive: true, force: true })
process.exit(bad ? 1 : 0)
