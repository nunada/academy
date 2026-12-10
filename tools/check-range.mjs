/** Checks the text box that sits beside every slider (src/components/RangeInput.tsx and src/lib/rangevalue.ts).
 *
 *   - reading typed text: decimal comma or point, minus signs, units, multiples of π;
 *   - finding the slider value for a typed number: on a grid, clamped, continuous, through an index list, a fraction, a
 *     step function and a decreasing function, against a brute-force search;
 *   - how the box prints numbers, and clock times;
 *   - no slider anywhere in src/ is written without the box: <input type="range"> appears only inside RangeInput.
 *
 *  Run: npm run check:range   Exit 1 on any failure. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'range-'))
await build({ entryPoints: [path.join(ROOT, 'src/lib/rangevalue.ts')], bundle: true, format: 'esm', platform: 'node', outfile: path.join(tmp, 'r.mjs'), logLevel: 'error' })
const R = await import(pathToFileURL(path.join(tmp, 'r.mjs')).href)

let bad = 0
let checks = 0
const ok = (cond, what) => {
  checks++
  if (!cond) {
    bad++
    console.error('  FAIL', what)
  }
}
const near = (a, b, what, eps = 1e-9) => ok(typeof a === 'number' && Math.abs(a - b) <= eps, `${what}: got ${a}, want ${b}`)

/* ------------------------------------------------------------------ reading */
for (const [text, want] of [['3', 3], ['-2.5', -2.5], ['-2,5', -2.5], ['−7', -7], ['+4', 4], [' 1 000', 1000], ['.5', 0.5], ['5.', 5], ['60°', 60], ['25%', 25], ['1e8', 1e8], ['1.5E-3', 0.0015]]) near(R.parseTyped(text), want, `parse ${JSON.stringify(text)}`)
for (const text of ['', '-', '.', 'abc', '1,2,3', '1.2.3', '2+2', 'e5', 'Infinity', 'NaN', 'π']) ok(R.parseTyped(text) === null, `parse ${JSON.stringify(text)} is refused`)
for (const [text, want] of [['π', 180], ['-π', -180], ['π/2', 90], ['3π/4', 135], ['2pi', 360], ['-5π/6', -150], ['0.5π', 90], ['2*π/3', 120], ['45', 45], ['90°', 90]]) near(R.parseTyped(text, true), want, `parse degrees ${text}`)
for (const text of ['π/0', 'ππ', 'π/2/3', 'pie']) ok(R.parseTyped(text, true) === null, `degrees ${text} is refused`)

/* ----------------------------------------------------------- the slider value */
const half = { min: -2, max: 2, step: 0.5 }
near(R.valueFor(0.7, half), 0.5, 'snap down')
near(R.valueFor(0.8, half), 1, 'snap up')
near(R.valueFor(-9, half), -2, 'clamp low')
near(R.valueFor(9, half), 2, 'clamp high')
near(R.valueFor(0.37, { ...half, typeStep: 0.01 }), 0.37, 'a finer grid for typing')
near(R.valueFor(47, { min: -180, max: 540, step: 5, typeStep: 1 }), 47, 'whole degrees')
near(R.valueFor(47.4, { min: -180, max: 540, step: 5 }), 45, 'the slider grid without typeStep')
near(R.valueFor(9, { min: 0.5, max: 8.7, step: 0.5 }), 8.5, 'a maximum off the grid is not passed')
near(R.valueFor(0.1234567, { min: 0, max: Math.PI, step: Math.PI / 400 }), 0.1234567, 'a drawing-resolution step is continuous')
near(R.valueFor(0.1234567, { min: 0, max: 1, step: 0.005, free: true }), 0.1234567, 'free keeps the number')
near(R.valueFor(0.1234567, { min: 0, max: 1, step: 0.005 }), 0.125, 'not free snaps')

const AB = [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]
const list = { min: 0, max: AB.length - 1, step: 1, at: (i) => AB[i] }
AB.forEach((a, i) => near(R.valueFor(a, list), i, `list value ${a}`))
near(R.valueFor(2.4, list), 8, 'nearest in the list')
near(R.valueFor(100, list), 9, 'beyond the list')

const percent = { min: 0, max: 1, step: 0.005, at: (v) => v * 100, free: true }
for (const t of [0, 0.2, 33, 33.33, 50, 99.99, 100]) near(percent.at(R.valueFor(t, percent)), t, `percent ${t}`, 1e-7)
near(R.valueFor(150, percent), 1, 'percent beyond the end')
const square = { min: 0, max: 3, step: 0.1, at: (v) => v * v, free: true }
for (const t of [0.3, 2, 4.44, 8.9]) near(square.at(R.valueFor(t, square)), t, `square ${t}`, 1e-7)
const falling = { min: 0, max: 6, step: 0.5, at: (v) => 10 - v ** 1.3, free: true }
for (const t of [9, 5.5, 1]) near(falling.at(R.valueFor(t, falling)), t, `falling ${t}`, 1e-7)
const counts = { min: 0, max: 7, step: 0.05, at: (v) => Math.max(1, Math.round(10 ** v)), free: true }
for (const n of [1, 2, 7, 99, 1000, 12345, 1000000]) near(counts.at(R.valueFor(n, counts)), n, `step function n = ${n}`)

// against a brute-force search over the grid, for a bumpy function
const bumpy = { min: -1, max: 1, step: 0.01, at: (v) => Math.sin(7 * v) + v }
for (let t = -2; t <= 2; t += 0.173) {
  let best = Infinity
  for (let k = 0; k <= 200; k++) best = Math.min(best, Math.abs(bumpy.at(-1 + k * 0.01) - t))
  near(Math.abs(bumpy.at(R.valueFor(t, bumpy)) - t), best, `brute force ${t.toFixed(3)}`, 1e-8)
}

/* ----------------------------------------------------------------- printing */
ok(R.typedDigits({ min: 0, max: 9, step: 1 }) === 0, 'integers have no decimals')
ok(R.typedDigits(half) === 1, 'halves have one')
ok(R.typedDigits({ ...half, typeStep: 0.01 }) === 2, 'the typing grid decides')
ok(R.typedDigits(percent) === 4 && R.typedDigits({ min: 0, max: Math.PI, step: Math.PI / 400 }) === 4, 'mapped and continuous values have four')
ok(R.formatTyped(2.5, 1, ',') === '2,5', 'decimal comma')
ok(R.formatTyped(3, 4, '.') === '3', 'no trailing zeros')
ok(R.formatTyped(1 / 3, 4, '.') === '0.3333', 'four decimals')
ok(R.formatTyped(-0.00001, 2, '.') === '-0.0000100', 'a tiny number is not printed as 0')
ok(R.formatTyped(-0, 2, '.') === '0', 'no minus zero')
ok(R.formatTyped(NaN, 2, '.') === '', 'not a number prints nothing')
ok(R.timeText(15.75) === '15:45' && R.timeText(0) === '00:00' && R.timeText(24) === '23:59' && R.timeText(3.25) === '03:15', 'clock text')
near(R.timeHours('15:45'), 15.75, 'clock hours')
near(R.timeHours('03:15', 0, 6), 3.25, 'clock hours in a range')
ok(R.timeHours('07:00', 0, 6) === null && R.timeHours('7:00') === null && R.timeHours('') === null, 'clock text out of range or incomplete')

/* ------------------------------------------------------- every slider has it */
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
let sliders = 0
for (const file of walk(path.join(ROOT, 'src')).filter((f) => f.endsWith('.tsx'))) {
  const text = fs.readFileSync(file, 'utf8')
  sliders += text.split('<Range ').length - 1
  if (path.basename(file) === 'RangeInput.tsx') continue
  ok(!/type=\{?["'`]range["'`]/.test(text), `${path.relative(ROOT, file)}: a slider without a box (use <Range> from components/RangeInput)`)
}
ok(sliders > 200, `the sliders use <Range> (${sliders} found)`)

fs.rmSync(tmp, { recursive: true, force: true })
console.log(`range input check: ${checks} checks, ${bad} failure(s)`)
process.exit(bad ? 1 : 0)
