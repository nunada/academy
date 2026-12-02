// Chooses the Nonogram puzzles of the game from what tools/nonogram-generate.mjs made, and writes src/content/nonogram-levels.ts (do not edit that file by hand).
//   node tools/nonogram-build.mjs
// A tier is a square (key n<size>) or a rectangle that stands upright (key n<W>x<H>). Per tier, PER_TIER puzzles, spread over how hard they are (`hard`: the rounds of reasoning, then the
// count of numbers), the easiest first, so that a size climbs. Every puzzle is measured again with the solver as it is now.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { build } from 'esbuild'

const ROOT = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ngbuild-'))
fs.writeFileSync(path.join(tmp, 'e.ts'), `export * from '${path.join(ROOT, 'src/lib/nonogram.ts').split(path.sep).join('/')}'`)
await build({ entryPoints: [path.join(tmp, 'e.ts')], bundle: true, format: 'esm', outfile: path.join(tmp, 'e.mjs'), logLevel: 'error' })
const N = await import('file://' + path.join(tmp, 'e.mjs').split(path.sep).join('/'))
fs.rmSync(tmp, { recursive: true, force: true })

const PER_TIER = 8
const SHAPES = [[5, 5], [6, 6], [8, 8], [10, 10], [12, 12], [5, 8], [7, 10], [10, 15]]
const out = {}
let report = ''
for (const [w, h] of SHAPES) {
  const shape = w === h ? String(w) : `${w}x${h}`
  const files = fs.readdirSync('tmp').filter((f) => new RegExp(`^ng-${shape}-\\d+\\.json$`).test(f))
  const seen = new Set()
  const pool = files
    .flatMap((f) => JSON.parse(fs.readFileSync(`tmp/${f}`, 'utf8')))
    .filter((p) => (seen.has(p.rows.join('|')) ? false : (seen.add(p.rows.join('|')), true)))
    .map((p) => {
      const q = N.parsePuzzle('x', p.rows)
      const r = N.solvePuzzle(q, 2, 300)
      const numbers = q.rowClues.reduce((a, c) => a + c.length, 0) + q.colClues.reduce((a, c) => a + c.length, 0)
      return { ...p, ok: r.count === 1 && !r.exhausted && r.nodes === 1, hard: Math.round((r.rounds + numbers / (w * h * 2)) * 1000) / 1000 }
    })
    .filter((p) => p.ok)
    .sort((a, b) => a.hard - b.hard || a.rows.join('|').localeCompare(b.rows.join('|')))
  if (pool.length < PER_TIER) {
    report += `${w}x${h}: only ${pool.length} puzzles, ${PER_TIER} are needed\n`
    continue
  }
  const picked = []
  const used = new Set()
  for (let i = 0; i < PER_TIER; i++) {
    const q = 0.04 + (0.92 * i) / (PER_TIER - 1)
    let at = Math.min(pool.length - 1, Math.floor(q * pool.length))
    while (used.has(at) && at + 1 < pool.length) at++
    used.add(at)
    picked.push(pool[at])
  }
  picked.sort((a, b) => a.hard - b.hard)
  out[`n${shape}`] = picked.map((p) => ({ rows: p.rows }))
  report += `${w}x${h}: ${pool.length} puzzles; hardness of the ones chosen ${picked.map((p) => p.hard).join(' ')}\n`
}
const body = Object.entries(out)
  .map(([k, list]) => `  ${k}: [\n${list.map((p) => `    { rows: ${JSON.stringify(p.rows)} },`).join('\n')}\n  ],`)
  .join('\n')
fs.writeFileSync(
  'src/content/nonogram-levels.ts',
  `// Written by tools/nonogram-build.mjs from the puzzles of tools/nonogram-generate.mjs. Do not edit by hand.\n// Each has exactly one answer, and it needs no guess (the solver of src/lib/nonogram.ts, and tools/check-nonogram.mjs with a solver of its own).\n\nexport const GENERATED: Record<string, { rows: string[] }[]> = {\n${body}\n}\n`,
)
console.log(report + 'written')
