// Makes Sumplete puzzles with one answer.   node tools/sumplete-generate.mjs <size or WxH> <seconds> <seed>
// Writes tmp/sp-<size>-<seed>.json (a rectangle: tmp/sp-<W>x<H>-<seed>.json), a list of { w, h, rows, sol, hard }; tools/sumplete-build.mjs chooses from these and writes src/content/sumplete-levels.ts.
//
// How: a grid of random digits from 1 to 9, and a random choice of the digits that stay (the numbers beside the lines are what the staying digits add up to). It is kept only when
//   - the solver of src/lib/sumplete.ts finds exactly one answer, and finds it with no guess at all (`nodes` is 1: looking at one row or one column at a time is always enough);
//   - every row and every column keeps a digit and crosses a digit out (a line where nothing changes is no puzzle).
// `hard` says how many ways the lines had, before anything was known: the more ways, the harder.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'

const ROOT = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spgen-'))
fs.writeFileSync(path.join(tmp, 'e.ts'), `export * from '${path.join(ROOT, 'src/lib/sumplete.ts').split(path.sep).join('/')}'`)
await build({ entryPoints: [path.join(tmp, 'e.ts')], bundle: true, format: 'esm', outfile: path.join(tmp, 'e.mjs'), logLevel: 'error' })
const N = await import('file://' + path.join(tmp, 'e.mjs').split(path.sep).join('/'))
fs.rmSync(tmp, { recursive: true, force: true })

const [SHAPE = '', ...rest] = process.argv.slice(2)
const [W, H = W] = SHAPE.split('x').map(Number)
const [SECS, SEED] = rest.map(Number)
const NAME = W === H ? String(W) : `${W}x${H}`
if (!W || !H || !SECS) {
  console.error('usage: node tools/sumplete-generate.mjs <size or WxH> <seconds> <seed>')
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

/** log2 of the number of ways each line can reach its number, added up over the lines */
function hardness(p) {
  let sum = 0
  for (const line of N.lines(p)) {
    const ways = new Array(line.target + 1).fill(0)
    ways[0] = 1
    for (const c of line.cells) for (let t = line.target; t >= p.nums[c]; t--) ways[t] += ways[t - p.nums[c]]
    sum += Math.log2(Math.max(1, ways[line.target]))
  }
  return Math.round(sum * 100) / 100
}

const found = new Map()
const out = `tmp/sp-${NAME}-${seed}.json`
const save = () => fs.writeFileSync(out, JSON.stringify([...found.values()]))
const t0 = Date.now()
let tries = 0
while ((Date.now() - t0) / 1000 < SECS) {
  tries++
  const keepP = 0.42 + rand() * 0.26
  const rows = []
  const sol = []
  for (let y = 0; y < H; y++) {
    let r = ''
    let k = ''
    for (let x = 0; x < W; x++) {
      r += 1 + Math.floor(rand() * 9)
      k += rand() < keepP ? 'K' : 'D'
    }
    rows.push(r)
    sol.push(k)
  }
  const cols = Array.from({ length: W }, (_, x) => sol.map((row) => row[x]).join(''))
  if ([...sol, ...cols].some((line) => !line.includes('K') || !line.includes('D'))) continue
  const key = rows.join('|')
  if (found.has(key)) continue
  const p = N.parsePuzzle('x', rows, sol)
  const r = N.solvePuzzle(p, 2, 5000)
  if (r.count !== 1 || r.exhausted || r.nodes !== 1) continue
  found.set(key, { w: W, h: H, rows, sol, hard: hardness(p) })
  if (found.size % 10 === 0) save()
}
save()
console.log(`${W}x${H} seed ${seed}: ${tries} boards, ${found.size} puzzles with one answer and no guess`)
