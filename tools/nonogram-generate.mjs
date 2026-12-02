// Makes Nonogram puzzles with one answer.   node tools/nonogram-generate.mjs <size or WxH> <seconds> <seed>
// Writes tmp/ng-<size>-<seed>.json (a rectangle: tmp/ng-<W>x<H>-<seed>.json), a list of { w, h, rows, hard }; tools/nonogram-build.mjs chooses from these and writes src/content/nonogram-levels.ts.
//
// How: a picture of blobs (random cells, filled with a chance between 0.5 and 0.62, then one round of smoothing so that the filled cells clump together like a drawing and not like
// noise). It is kept only when
//   - the solver of src/lib/nonogram.ts finds exactly one answer, and finds it with no guess at all (`nodes` is 1: one row or one column at a time is always enough);
//   - every row and every column has a filled cell, and the picture is neither almost empty nor almost full.
// `hard` is how many rounds of looking at every line the reasoning needs, and a little for how many numbers there are.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'

const ROOT = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nggen-'))
fs.writeFileSync(path.join(tmp, 'e.ts'), `export * from '${path.join(ROOT, 'src/lib/nonogram.ts').split(path.sep).join('/')}'`)
await build({ entryPoints: [path.join(tmp, 'e.ts')], bundle: true, format: 'esm', outfile: path.join(tmp, 'e.mjs'), logLevel: 'error' })
const N = await import('file://' + path.join(tmp, 'e.mjs').split(path.sep).join('/'))
fs.rmSync(tmp, { recursive: true, force: true })

const [SHAPE = '', ...rest] = process.argv.slice(2)
const [W, H = W] = SHAPE.split('x').map(Number)
const [SECS, SEED] = rest.map(Number)
const NAME = W === H ? String(W) : `${W}x${H}`
if (!W || !H || !SECS) {
  console.error('usage: node tools/nonogram-generate.mjs <size or WxH> <seconds> <seed>')
  process.exit(1)
}
const seed = SEED || 1
let s = seed >>> 0
const rand = () => {
  s = (s + 0x6d2b79f5) >>> 0
  let t = s
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function blob(density) {
  let g = Array.from({ length: H }, () => Array.from({ length: W }, () => rand() < density))
  g = g.map((row, y) =>
    row.map((_, x) => {
      let c = 0
      let n = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy
          const xx = x + dx
          if (yy >= 0 && yy < H && xx >= 0 && xx < W) {
            n++
            if (g[yy][xx]) c++
          }
        }
      return c * 2 > n
    }),
  )
  return g.map((r) => r.map((v) => (v ? '#' : '.')).join(''))
}

const found = new Map()
const out = `tmp/ng-${NAME}-${seed}.json`
const save = () => fs.writeFileSync(out, JSON.stringify([...found.values()]))
const t0 = Date.now()
let tries = 0
while ((Date.now() - t0) / 1000 < SECS) {
  tries++
  const rows = blob(0.5 + rand() * 0.12)
  const key = rows.join('|')
  if (found.has(key)) continue
  const p = N.parsePuzzle('x', rows)
  if (p.rowClues.some((c) => c.length === 0) || p.colClues.some((c) => c.length === 0)) continue
  const filled = p.solution.filter((m) => m === N.FILL).length
  if (filled < W * H * 0.35 || filled > W * H * 0.75) continue
  const r = N.solvePuzzle(p, 2, 300)
  if (r.count !== 1 || r.exhausted || r.nodes !== 1) continue
  const numbers = p.rowClues.reduce((a, c) => a + c.length, 0) + p.colClues.reduce((a, c) => a + c.length, 0)
  found.set(key, { w: W, h: H, rows, hard: Math.round((r.rounds + numbers / (W * H * 2)) * 1000) / 1000 })
  if (found.size % 10 === 0) save()
}
save()
console.log(`${W}x${H} seed ${seed}: ${tries} pictures, ${found.size} puzzles with one answer and no guess`)
