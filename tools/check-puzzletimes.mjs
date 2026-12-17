/** Solved puzzles and fastest times (Nurikabe, Hashi, Tic-Tac-Logic, Sudoku, Sum Sudoku), the parts that run in the browser:
 *
 *   - the times and records of src/lib/puzzletimes.ts: the faster time wins, joining is the same in any order, what an account has leaves the browser's list and nothing else,
 *     damaged storage is read without failing, the clock and the times are written as each language writes them (compared with a version written here);
 *   - the local backend answers like the database function: only for the account that is signed in, apart by account and game, the faster time kept, a database made before
 *     the times were kept still works, and a broken one gives null instead of an error;
 *   - the address after signing in can only be a path of this site;
 *   - the seven games use all of it, and their pages say so.
 *
 *  Run: npm run check:puzzletimes   Exit 1 on any failure. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'puzzletimes-'))

const store = new Map()
let broken = false
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => {
    if (broken) throw new Error('storage full')
    store.set(k, String(v))
  },
  removeItem: (k) => void store.delete(k),
  clear: () => store.clear(),
}

const stubCurricula = {
  name: 'stub-curricula',
  setup(b) {
    b.onResolve({ filter: /^\.\/[a-z0-9-]+$/ }, (args) => (args.importer.endsWith('catalog.ts') ? { path: args.path, namespace: 'stub' } : undefined))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const modules = []', loader: 'js' }))
  },
}
const q = (p) => path.join(ROOT, p).replace(/\\/g, '/')
const entry = path.join(tmp, 'entry.ts')
fs.writeFileSync(
  entry,
  [
    `export * from '${q('src/lib/puzzletimes.ts')}'`,
    `export * from '${q('src/lib/nextpath.ts')}'`,
    `export { createLocalBackend } from '${q('src/lib/backends/local.ts')}'`,
    `export { GAMES } from '${q('src/content/games.ts')}'`,
    `export { PUZZLE_IDS as NURIKABE } from '${q('src/content/nurikabe.ts')}'`,
    `export { PUZZLE_IDS as HASHI } from '${q('src/content/hashi.ts')}'`,
    `export { PUZZLE_IDS as TICTAC } from '${q('src/content/tictaclogic.ts')}'`,
    `export { PUZZLE_IDS as SUDOKU } from '${q('src/content/sudoku.ts')}'`,
    `export { PUZZLE_IDS as SUMS } from '${q('src/content/sumsudoku.ts')}'`,
    `export { PUZZLE_IDS as SUMPLETE } from '${q('src/content/sumplete.ts')}'`,
    `export { PUZZLE_IDS as NONOGRAM } from '${q('src/content/nonogram.ts')}'`,
  ].join('\n'),
)
const out = path.join(tmp, 'entry.mjs')
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [stubCurricula], define: { 'import.meta.env': '{}' } })
const M = await import(pathToFileURL(out).href)
fs.rmSync(tmp, { recursive: true, force: true })

let bad = 0
let checks = 0
const ok = (c, m) => {
  checks++
  if (!c) {
    bad++
    if (bad <= 40) console.log('FAIL: ' + m)
  }
}
const show = (x) => JSON.stringify(x, x && typeof x === 'object' ? Object.keys(x).sort() : undefined)
const same = (a, b) => show(a) === show(b)
let seed = 99
const rand = () => {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rint = (n) => Math.floor(rand() * n)

// ------------------------------------------------------------------------------------------------ times
ok(M.MAX_TIME === 24 * 3600 * 10, '24 hours in tenths of a second')
for (const [x, want] of [[1, true], [864000, true], [0, false], [-1, false], [864001, false], [1.5, false], [NaN, false], [Infinity, false], ['5', false], [null, false], [undefined, false], [true, false]]) ok(M.isTime(x) === want, `isTime(${String(x)})`)
ok(M.better(5, 9) === 5 && M.better(9, 5) === 5 && M.better(null, 7) === 7 && M.better(7, null) === 7 && M.better(null, null) === null && M.better(undefined, undefined) === null && M.better(0, 8) === 8 && M.better(7, 7) === 7, 'the faster time, and a time against none')
ok(M.toTenths(0) === 1 && M.toTenths(99) === 1 && M.toTenths(199) === 1 && M.toTenths(200) === 2 && M.toTenths(61234) === 612 && M.toTenths(1e12) === 864000 && M.toTenths(NaN) === 1 && M.toTenths(-50) === 1, 'milliseconds to tenths, within what is kept')
const clock = (t) => {
  const s = Math.floor(t / 10)
  const [h, m, r] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
  const p = (n) => (n < 10 ? '0' + n : String(n))
  return h ? `${h}:${p(m)}:${p(r)}` : `${m}:${p(r)}`
}
for (let k = 0; k < 4000; k++) {
  const t = k < 100 ? k : rint(864001)
  ok(M.formatClock(t) === clock(t), `formatClock(${t}) = ${M.formatClock(t)}`)
  ok(M.formatTime(t, 'en') === `${clock(t)}.${t % 10}` && M.formatTime(t, 'id') === `${clock(t)},${t % 10}`, `formatTime(${t})`)
}
ok(M.formatClock(0) === '0:00' && M.formatClock(599) === '0:59' && M.formatClock(600) === '1:00' && M.formatClock(36000) === '1:00:00' && M.formatTime(73, 'en') === '0:07.3' && M.formatTime(73, 'id') === '0:07,3', 'examples')
ok(M.isNewBest(5, null) && M.isNewBest(5, undefined) && M.isNewBest(5, 6) && !M.isNewBest(6, 6) && !M.isNewBest(7, 6) && !M.isNewBest(null, null) && !M.isNewBest(null, 6), 'a new fastest time')

// ------------------------------------------------------------------------------------------------ records
const ids = ['a', 'b', 'c', 'd', 'e', 'f']
const randomRecords = () => Object.fromEntries(ids.filter(() => rand() < 0.5).map((id) => [id, rand() < 0.3 ? null : 1 + rint(50)]))
const mergeHere = (lists) => {
  const o = {}
  for (const id of ids) {
    const has = lists.filter((l) => id in l)
    if (!has.length) continue
    const t = has.map((l) => l[id]).filter((v) => v !== null)
    o[id] = t.length ? Math.min(...t) : null
  }
  return o
}
for (let k = 0; k < 3000; k++) {
  const [a, b, c] = [randomRecords(), randomRecords(), randomRecords()]
  const all = M.merge(a, b, c)
  ok(same(all, mergeHere([a, b, c])), `merge of ${show(a)} ${show(b)} ${show(c)}`)
  ok(same(all, M.merge(c, b, a)) && same(all, M.merge(M.merge(a, b), c)) && same(all, M.merge(all, a, a)), 'in any order, in any grouping, any number of times')
  // an account that has `b` is sent `a`: what stays in the browser is exactly what the account lacks, and the account plus the rest says the same as before
  const rest = M.without(a, b)
  const lacks = Object.fromEntries(Object.entries(a).filter(([id, t]) => !(id in b) || (t !== null && (b[id] === null || t < b[id]))))
  ok(same(rest, lacks), `without(${show(a)}, ${show(b)}) = ${show(rest)}`)
  ok(same(M.merge(b, rest), M.merge(a, b)), 'nothing is lost')
  // after the account has taken everything, nothing is left behind
  ok(same(M.without(a, M.merge(a, b)), {}), 'everything that was confirmed leaves the list')
}
ok(same(M.cleanRecords({ a: 5, b: null, c: 'x', zz: 3, d: 0 }, ids), { a: 5, b: null, c: null, d: null }), 'only the puzzles of the game, and only times')
for (const junk of [null, undefined, 5, 'abc', [], ['a'], true]) ok(same(M.cleanRecords(junk, ids), {}), `cleanRecords of ${String(junk)}`)
ok(same(M.cleanRecords(JSON.parse('{"__proto__": 5, "constructor": 3}'), ids), {}) && same(M.cleanRecords({}, ['constructor', 'toString']), {}), 'names that every object has are no puzzles')
ok(same(M.readRecords(['a', 'b', 'zz', 7, 'a'], { a: 9, c: 4, b: -1 }, ids), { a: 9, b: null }), 'the stored list and times: a time counts only for a solved puzzle')
ok(same(M.readRecords(['a'], null, ids), { a: null }) && same(M.readRecords(['a'], 'x', ids), { a: null }) && same(M.readRecords(null, { a: 1 }, ids), {}) && same(M.readRecords({ a: true }, {}, ids), {}), 'damaged storage')
ok(same(M.timesOf({ a: 3, b: null, c: 7 }), { a: 3, c: 7 }), 'the times to store')
for (let k = 0; k < 500; k++) {
  const r = randomRecords()
  ok(same(M.readRecords(JSON.parse(JSON.stringify(Object.keys(r))), JSON.parse(JSON.stringify(M.timesOf(r))), ids), r), `stored and read back: ${show(r)}`)
}
ok(M.PUZZLE_GAMES.join() === 'nurikabe,hashi,tic-tac-logic,sudoku,sum-sudoku,sumplete,nonogram' && M.isPuzzleGame('hashi') && M.isPuzzleGame('nurikabe') && !M.isPuzzleGame('number-maze') && !M.isPuzzleGame(5), 'the seven games')
for (const [name, list] of [['nurikabe', M.NURIKABE], ['hashi', M.HASHI], ['tic-tac-logic', M.TICTAC], ['sudoku', M.SUDOKU], ['sum-sudoku', M.SUMS], ['sumplete', M.SUMPLETE], ['nonogram', M.NONOGRAM]]) {
  ok(list.length >= 40 && list.length <= 500 && list.every((id) => M.PUZZLE_ID.test(id)), `${name}: every puzzle id is one the database takes, and they fit its ceiling`)
  ok(M.GAMES.some((g) => g.id === name), `${name} is a game`)
}
const sql = fs.readFileSync(path.join(ROOT, 'supabase/puzzles.sql'), 'utf8')
ok(M.PUZZLE_GAMES.every((g) => (sql.match(new RegExp(`'${g}'`, 'g')) ?? []).length >= 2) && sql.includes(M.PUZZLE_ID.source) && sql.includes(`between 1 and ${M.MAX_TIME}`), 'the database knows the same games, ids and longest time')

// ------------------------------------------------------------------------------------------------ the address after signing in
for (const good of ['/permainan/hashi', '/games/sum-sudoku', '/', '/learn', '/u/ab_c-1']) ok(M.safeNext(good) === good, `${good} is a path`)
for (const evil of ['//evil.example', '//evil.example/x', 'https://evil.example', 'evil.example', '/\\evil.example', '/a?x=1', '/a#b', '/a b', '/%2F%2Fevil', 'javascript:alert(1)', '/a:b', '', null, undefined, 5, '/' + 'a'.repeat(200), '/a\n//b']) ok(M.safeNext(evil) === null, `${JSON.stringify(evil)} is refused`)
ok(M.authPath('/permainan/hashi') === '/auth?next=%2Fpermainan%2Fhashi' && M.authPath('/games/hashi', 'signup') === '/auth?mode=signup&next=%2Fgames%2Fhashi' && M.authPath('//evil.example') === '/auth' && M.authPath('x', 'signup') === '/auth?mode=signup', 'the address of the sign-in page')
ok(new URLSearchParams(M.authPath('/permainan/tic-tac-logic').split('?')[1]).get('next') === '/permainan/tic-tac-logic', 'and it reads back')

// ------------------------------------------------------------------------------------------------ the local backend
const b = M.createLocalBackend()
const ana = (await b.signUp({ email: 'ana@x.test', password: 'rahasia1', username: 'anaana', displayName: 'Ana', lang: 'id' })).user
ok(same(await b.syncPuzzles(ana.id, 'hashi', {}), {}), 'a new account has nothing')
ok(same(await b.syncPuzzles(ana.id, 'hashi', { 'h5-01': 40, 'h5-02': null }), { 'h5-01': 40, 'h5-02': null }), 'saved and returned')
ok(same(await b.syncPuzzles(ana.id, 'hashi', { 'h5-01': 90, 'h5-02': 30, 'BAD ID': 3, 'h5-03': 'x' }), { 'h5-01': 40, 'h5-02': 30, 'h5-03': null }), 'the faster time stays, a bad id is left out, what is no time is none')
ok(same(await b.syncPuzzles(ana.id, 'sudoku', {}), {}), 'games are apart')
ok((await b.syncPuzzles(ana.id, 'number-maze', { a: 1 })) === null, 'an unknown game')
ok((await b.syncPuzzles('someone-else', 'hashi', {})) === null, 'only for the account that is signed in')
await b.signOut()
ok((await b.syncPuzzles(ana.id, 'hashi', {})) === null, 'nothing for a visitor')
await new Promise((r) => setTimeout(r, 5))
const budi = (await b.signUp({ email: 'budi@x.test', password: 'rahasia2', username: 'budibudi', displayName: 'Budi', lang: 'id' })).user
ok(same(await b.syncPuzzles(budi.id, 'hashi', {}), {}) && (await b.syncPuzzles(ana.id, 'hashi', {})) === null, 'accounts are apart')
await b.signOut()
await b.signIn({ email: 'ana@x.test', password: 'rahasia1' })
ok(same(await b.syncPuzzles(ana.id, 'hashi', {}), { 'h5-01': 40, 'h5-02': 30, 'h5-03': null }), 'and kept for the next sign-in')
const first = await b.syncPuzzles(ana.id, 'hashi', {})
first['h5-01'] = 1
ok((await b.syncPuzzles(ana.id, 'hashi', {}))['h5-01'] === 40, 'the answer is a copy')
broken = true
ok((await b.syncPuzzles(ana.id, 'hashi', { 'h5-09': 5 })) === null, 'a storage that cannot be written gives null, not an error')
broken = false

// ------------------------------------------------------------------------------------------------ the board of fastest times, local
{
  store.clear()
  const L = M.createLocalBackend()
  const ids = {}
  const make = async (name) => {
    await new Promise((r) => setTimeout(r, 4))
    ids[name] = (await L.signUp({ email: `${name}@x.test`, password: 'rahasia9', username: name, displayName: name.toUpperCase(), lang: 'id' })).user.id
  }
  const give = async (name, puzzle, time) => {
    await L.signOut()
    await L.signIn({ email: `${name}@x.test`, password: 'rahasia9' })
    await L.syncPuzzles(ids[name], 'hashi', { [puzzle]: time })
  }
  // the first account of a browser is its admin
  for (const name of ['kepala', 'ana', 'budi', 'cici', 'eka']) await make(name)
  await give('kepala', 'h5-01', 1)
  await give('ana', 'h5-01', 300)
  await give('budi', 'h5-01', 100)
  await give('cici', 'h5-01', 200)
  await give('eka', 'h5-01', 400)
  await give('ana', 'h5-02', null)
  const brief = (rows) => rows.map((r) => `${r.puzzle} ${r.place ?? '-'} ${r.username} ${r.time}`).join('; ')
  const as = async (name, puzzles, top) => {
    await L.signOut()
    await L.signIn({ email: `${name}@x.test`, password: 'rahasia9' })
    return L.puzzleLeaderboard('hashi', puzzles, top)
  }
  ok(brief(await as('budi', ['h5-01'], 3)) === 'h5-01 1 kepala 1; h5-01 2 budi 100; h5-01 3 cici 200', `every account, the admin too, the faster first: ${brief(await as('budi', ['h5-01'], 3))}`)
  ok(brief(await as('eka', ['h5-01', 'h5-02'], 1)) === 'h5-01 1 kepala 1; h5-01 5 eka 400', 'the own line with its place; a solve without a time is on no board')
  ok(brief(await as('kepala', ['h5-01'], 1)) === 'h5-01 1 kepala 1', 'an admin in first place is listed once')
  ok((await as('budi', ['h5-01'], 2)).map((r) => `${r.username} ${r.has_profile}`).join() === 'kepala false,budi true', 'only a student has a public profile to open')
  ok((await as('budi', ['h5-01'], 0)).length === 3 && (await as('budi', ['h5-01'], 99)).length === 5, 'how many are listed')
  ok((await L.puzzleLeaderboard('number-maze', ['h5-01'], 3)) === null && (await L.puzzleLeaderboard('hashi', Array(101).fill('a'), 3)) === null, 'an unknown game or too long a list gives nothing')
  await L.signOut()
  ok((await L.puzzleLeaderboard('hashi', ['h5-01'], 3)) === null, 'no board for a visitor')
}

// ------------------------------------------------------------------------------------------------ the games and the pages
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n')
for (const [file, use] of [
  ['NurikabeGame', /usePuzzleProgress\('nurikabe', 'nunada\.nurikabe\.v1', PUZZLE_IDS\)/],
  ['HashiGame', /usePuzzleProgress\('hashi', 'nunada\.hashi\.v1', PUZZLE_IDS\)/],
  ['TicTacLogicGame', /usePuzzleProgress\('tic-tac-logic', 'nunada\.tictaclogic\.v1', PUZZLE_IDS\)/],
  ['SudokuGame', /usePuzzleProgress\(STORE\[kind\]\.game, STORE\[kind\]\.key, book\.PUZZLE_IDS\)/],
  ['SumpleteGame', /usePuzzleProgress\('sumplete', 'nunada\.sumplete\.v1', PUZZLE_IDS\)/],
  ['NonogramGame', /usePuzzleProgress\('nonogram', 'nunada\.nonogram\.v1', PUZZLE_IDS\)/],
]) {
  const ui = read(`src/components/games/${file}.tsx`)
  ok(use.test(ui), `${file} keeps its progress through usePuzzleProgress`)
  ok(/const clock = usePlayClock\(won(?:, saved \? \{ elapsed: saved\.elapsed \} : undefined)?\)/.test(ui) && /<Clock clock=\{clock\} best=\{best\} onToggle=\{togglePause\} \/>/.test(ui), `${file}: a clock with its button`)
  ok(!/clock\.start/.test(ui), `${file}: only the button starts the clock, not opening the puzzle and not a move`)
  ok(/<PauseArea clock=\{clock\} onToggle=\{togglePause\}>\n        <div className="(nk|hs|tt|sd|sp|ng)boardbox"/.test(ui) && /\n      <\/PauseArea>\n    <\/div>\n  \)\n\}/.test(ui), `${file}: the board and its buttons are inside the cover`)
  ok(/\(e\.key === 'p' \|\| e\.key === 'P'\) && !won\) \{\n      e\.preventDefault\(\)\n      togglePause\(\)\n      return\n    \}\n    if \(clock\.covered\) return/.test(ui), `${file}: P pauses, and no other key acts on a covered board`)
  ok(/resultOf\(clock\.watch\.elapsed\(\), hinted\.current, best\)/.test(ui) && /onSolved\(r\.counted\)/.test(ui) && /onSolved=\{\(time\) => record\(data\.id, time\)\}/.test(ui), `${file}: a solve is recorded with its time`)
  ok(/const doHint = \(\) => \{\n    if \(won\) return\n    hinted\.current = true\n/.test(ui), `${file}: a hint takes the time out of the records`)
  ok(/const doReset = \(\) => \{\n(    \/\/[^\n]*\n)*    history\.current = \[\]\n    clock\.reset\(\)\n    if \(won\) \{\n      hinted\.current = false\n      setResult\(null\)\n    \}\n/.test(ui), `${file}: a restart sets the clock back and cannot be undone into the old board, and a hint stays taken until the solve`)
  ok(/const askReset = \(\) => \{\n    if \(won\) doReset\(\)\n    else setAsking\(true\)\n  \}/.test(ui) && /e\.key === 'R'\) askReset\(\)/.test(ui) && /className="btn soft sm" onClick=\{askReset\}/.test(ui) && /<RestartConfirm\n/.test(ui), `${file}: Restart asks first, from the button and from the key`)
  ok((ui.match(/clock\.reset\(\)/g) ?? []).length === 1 && (ui.match(/hinted\.current = false/g) ?? []).length === 1, `${file}: nothing else sets the clock or the hint back`)
  ok(/<Solved result=\{result\} save=\{save\} \/>/.test(ui) && /<SaveNote save=\{save\} \/>/.test(ui) && /<LevelTime records=\{records\} id=\{l\.id\} \/>/.test(ui) && /levelSpoken\(records, l\.id, lang\)/.test(ui), `${file}: the panel of a solve, the note and the times on the buttons`)
  ok(!/localStorage/.test(ui), `${file}: no storage of its own`)
}
const extras = read('src/components/games/PuzzleExtras.tsx')
ok(/ready && !user \?/.test(extras) && /authPath\(pathname\)/.test(extras) && /authPath\(pathname, 'signup'\)/.test(extras), 'a visitor who solves a puzzle is offered to sign in or sign up, and comes back')
const clockSource = read('src/lib/useStopwatch.ts')
ok(/const running = begun && !held && !solved/.test(clockSource) && /const \[begun, setBegun\] = useState\(!!resume\)/.test(clockSource), 'a clock has not begun until the button, and counts only when begun, not held and not solved')
ok(/covered: !solved && \(!begun \|\| held\),/.test(clockSource) && /reset: \(\) => \{\n      watch\.reset\(\)\n      setBegun\(false\)\n      setHeld\(false\)/.test(clockSource), 'the board is covered before the start and while held, and a new attempt is covered again')
ok(/\{clock\.covered && <Cover paused=\{clock\.state === 'paused'\} onToggle=\{onToggle\} \/>\}/.test(extras) && /\{clock\.state === 'running' && \(/.test(extras), 'the cover has the button to start or go on, the bar the button to pause')
ok(/\.pzarea\.covered > \.pzcontent \{ visibility: hidden; \}/.test(read('src/styles.css')) && /button\.current\?\.focus\(\{ preventScroll: true \}\)/.test(extras), 'a covered board cannot be seen or pressed, and the button of the cover has the focus')
const board = read('src/components/PuzzleTimes.tsx')
for (const [file, game] of [['NurikabeGame', 'nurikabe'], ['HashiGame', 'hashi'], ['TicTacLogicGame', 'tic-tac-logic'], ['SudokuGame', 'sudoku'], ['SudokuGame', 'sum-sudoku'], ['SumpleteGame', 'sumplete'], ['NonogramGame', 'nonogram']]) {
  const key = board.match(new RegExp(`(?:'${game}'|\\b${game}): \\{ name: '[^']+', key: '([^']+)'`))?.[1]
  ok(key && read(`src/components/games/${file}.tsx`).includes(`'${key}'`), `the board keeps ${game} under the key its game uses (${key})`)
}
ok(/<Times key=\{game\} game=\{game\} size=\{size\} \/>/.test(board) && /usePuzzleProgress\(game, book\.key, book\.ids\)/.test(board) && /puzzleLeaderboard\(game, size\.puzzles, TOP\)/.test(board), 'one part per game, which first sends what the browser has and then asks for the times')
const page = read('src/pages/Leaderboard.tsx')
ok(/lazy\(\(\) => import\('\.\.\/components\/PuzzleTimes'\)\)/.test(page) && /setKind\('puzzles'\)/.test(page) && /if \(kind === 'puzzles'\) return/.test(page), 'the leaderboard has the tab of puzzle times')
const app = read('src/App.tsx')
ok(/safeNext\(params\.get\('next'\)\) \?\? '\/learn'/.test(app) && /path="\/auth" element=\{<AuthGate \/>\}/.test(app), 'after signing in the visitor goes back')
const auth = read('src/pages/Auth.tsx')
ok(/safeNext\(params\.get\('next'\)\)/.test(auth) && !/setParams\(\{\}\)/.test(auth) && !/setParams\(\{ mode:/.test(auth), 'and the way back is kept between the forms')
const css = read('src/styles.css')
const at = css.indexOf('/* ---- Puzzle clock.')
const end = css.indexOf('/* ---- ', at + 10)
const pz = css.slice(at, end < 0 ? undefined : end)
ok(at > 0 && ['.pzranks', '.pzrank', '.pzgroup', '.pzclock', '.pzbest', '.pzarea', '.pzcover', '.pzresult', '.pztime', '.pznew', '.pzlogin', '.pzsaved', '.pzlevel'].every((c) => pz.includes(c)) && !/#[0-9a-fA-F]{3,8}\b/.test(pz) && !/--bad|\bred\b/.test(pz), 'the styles, in the colors of the site, none of them the color of a mistake')
for (const id of M.PUZZLE_GAMES) {
  const g = M.GAMES.find((x) => x.id === id)
  const how = g.sections.find((s) => s.id === 'how-to-play').text
  const sizes = g.sections.find((s) => s.id === 'sizes').text
  const saves = g.faq.find((f) => f.q.en === 'Does it save my progress?')
  ok(/\*\*Time and records\.\*\*/.test(how.en) && /\*\*Waktu dan rekor\.\*\*/.test(how.id), `${id}: the page tells about the clock`)
  ok(/covered until you press \*\*Start\*\*/.test(how.en) && /\*\*Pause\*\*/.test(how.en) && /tertutup sampai kamu menekan \*\*Mulai\*\*/.test(how.id) && /\*\*Jeda\*\*/.test(how.id) && !/first move|langkah pertama/.test(how.en + how.id), `${id}: when the board opens, when the clock starts and how to pause it`)
  ok(/your fastest time for it is kept/.test(sizes.en) && /waktu tercepatmu dicatat/.test(sizes.id) && !/nothing counts your time/.test(sizes.en), `${id}: and no longer says time is not counted`)
  ok(saves && /your account/.test(saves.a.en) && /akunmu/.test(saves.a.id) && !/Nothing is sent/.test(saves.a.en) && !/Tidak ada yang dikirim/.test(saves.a.id), `${id}: and says where progress is kept`)
  ok(/leaderboard/.test(saves.a.en) && /papan peringkat/.test(saves.a.id), `${id}: and that the times of students are on the leaderboard`)
}
ok(/"check:puzzletimes": "node tools\/check-puzzletimes\.mjs"/.test(read('package.json')) && /"check:puzzlessql": "node tools\/check-puzzlessql\.mjs"/.test(read('package.json')) && /npm run check:puzzletimes/.test(read('.github/workflows/deploy.yml')) && /npm run check:puzzlessql/.test(read('.github/workflows/deploy.yml')), 'both checks are in package.json and in the deploy workflow')

console.log(`puzzle times check: ${checks} checks, ${bad} failure(s)`)
process.exit(bad ? 1 : 0)
