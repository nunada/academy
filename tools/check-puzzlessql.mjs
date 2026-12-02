/** Runs supabase/puzzles.sql on a real Postgres (PGlite, with a stand-in for what Supabase adds: the roles, auth.users, auth.uid() and the default privileges) and tests the
 *  saved puzzle progress as the people who meet it would:
 *
 *   - the file runs twice (it is a migration to paste into the SQL editor, and may be pasted again);
 *   - a signed-in account saves what its browser has and gets back everything it has, the faster time of each puzzle kept, whatever the order;
 *   - accounts and games are kept apart, and an account's rows go when the account is deleted;
 *   - what is not a puzzle or not a time is left out; an unknown game, a list that is not a list or is too long is refused; one account holds at most 500 puzzles of a game;
 *   - a visitor (anon) cannot call the function, and no client role can touch the table;
 *   - the board of fastest times ranks every account (teachers and admins too), the faster first, as many as asked, with the caller's own line, and says who has a public profile.
 *
 *  It runs on top of the real schema.sql, public-profile.sql and roles.sql, as on the live project.
 *
 *  Run: npm run check:puzzlessql   Exit 1 on any failure. PUZZLES_SQL=<file> runs another copy of puzzles.sql (the mutation tests do). */

import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { PGlite } from '@electric-sql/pglite'
import { citext } from '@electric-sql/pglite/contrib/citext'

const ROOT = process.cwd()
const file = process.env.PUZZLES_SQL ?? path.join(ROOT, 'supabase', 'puzzles.sql')
const db = new PGlite({ extensions: { citext } })

let bad = 0
let checks = 0
const ok = (cond, msg) => {
  checks++
  if (!cond) {
    bad++
    console.log('FAIL: ' + msg)
  }
}

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb not null default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`)
for (const f of ['schema.sql', 'public-profile.sql', 'roles.sql']) await db.exec(fs.readFileSync(path.join(ROOT, 'supabase', f), 'utf8'))
/** a new account, as signing up makes one: the profile comes from the trigger of schema.sql */
const signup = async (name) => (await db.query('insert into auth.users (email, raw_user_meta_data) values ($1, $2::jsonb) returning id', [`${name}@x.test`, JSON.stringify({ username: name, display_name: name.toUpperCase() })])).rows[0].id
const text = fs.readFileSync(file, 'utf8')
// first the file as it was before Nurikabe was added (a project that has run it already), with something saved in it; then the file as it is now
const earlier = text.replaceAll("'nurikabe', ", '')
if (earlier === text) throw new Error('the earlier file cannot be made: Nurikabe is not named as expected')
await db.exec(earlier)
const kept = await signup('kept')
await db.query("insert into public.puzzle_progress (user_id, game, puzzle, best_time) values ($1, 'hashi', 'h5-01', 42)", [kept])
let refusedBefore = false
try {
  await db.query("insert into public.puzzle_progress (user_id, game, puzzle) values ($1, 'nurikabe', 'n5-01')", [kept])
} catch {
  refusedBefore = true
}
// the board as it was first made returned one column less: the new file has to replace it
await db.exec(`drop function public.puzzle_leaderboard(text, text[], integer);
  create function public.puzzle_leaderboard(p_game text, p_puzzles text[], p_limit integer default 3)
  returns table (puzzle text, place integer, user_id uuid, username text, display_name text, best_time integer)
  language sql as 'select null::text, null::integer, null::uuid, null::text, null::text, null::integer where false';`)
await db.exec(text)
await db.exec(text) // pasted twice
ok((await db.query("select pg_get_function_result('public.puzzle_leaderboard(text, text[], integer)'::regprocedure) as r")).rows[0].r.includes('has_profile boolean'), 'the earlier board is replaced by the new one')
ok(refusedBefore, 'the earlier table refused Nurikabe')
ok((await db.query('select best_time from public.puzzle_progress where user_id = $1', [kept])).rows[0]?.best_time === 42, 'running the new file keeps what was saved')
await db.query("insert into public.puzzle_progress (user_id, game, puzzle) values ($1, 'nurikabe', 'n5-01')", [kept])
ok(true, 'and the table now takes Nurikabe')
await db.query('delete from auth.users where id = $1', [kept])

const uid = {}
for (const name of ['ana', 'budi', 'cici']) uid[name] = await signup(name)

const as = async (role, who, fn) => {
  await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${who ? uid[who] : ''}', false);`)
  try {
    return await fn()
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`)
  }
}
/** the answer of sync_puzzles as { puzzle: time } */
const sync = async (who, game, items) => {
  const r = await as('authenticated', who, () => db.query('select * from public.sync_puzzles($1, $2::jsonb)', [game, items === undefined ? '[]' : JSON.stringify(items)]))
  return r.rows
}
const asObject = (rows) => Object.fromEntries(rows.map((r) => [r.puzzle, r.best_time]))
const fails = async (fn, re) => {
  try {
    await fn()
    return false
  } catch (e) {
    return re.test(String(e.message))
  }
}
const count = async () => Number((await db.query('select count(*) as n from public.puzzle_progress')).rows[0].n)
const same = (a, b) => JSON.stringify(a, Object.keys(a).sort()) === JSON.stringify(b, Object.keys(b).sort())

// --------------------------------------------------------------- saving and reading
ok(same(asObject(await sync('ana', 'hashi', [])), {}), 'a new account has nothing')
ok(same(asObject(await sync('ana', 'hashi', [{ puzzle: 'h5-01', time: 500 }, { puzzle: 'h5-02', time: null }])), { 'h5-01': 500, 'h5-02': null }), 'what is sent is kept and returned')
ok(same(asObject(await sync('ana', 'hashi', [])), { 'h5-01': 500, 'h5-02': null }), 'and returned again to a browser that has nothing')
ok(asObject(await sync('ana', 'hashi', [{ puzzle: 'h5-01', time: 800 }]))['h5-01'] === 500, 'a slower time does not replace a faster one')
ok(asObject(await sync('ana', 'hashi', [{ puzzle: 'h5-01', time: null }]))['h5-01'] === 500, 'no time does not replace a time')
ok(asObject(await sync('ana', 'hashi', [{ puzzle: 'h5-01', time: 120 }]))['h5-01'] === 120, 'a faster time replaces a slower one')
ok(asObject(await sync('ana', 'hashi', [{ puzzle: 'h5-02', time: 900 }]))['h5-02'] === 900, 'a time replaces none')
ok(asObject(await sync('ana', 'hashi', [{ puzzle: 'h5-03', time: 70 }, { puzzle: 'h5-03', time: 60 }, { puzzle: 'h5-03', time: null }]))['h5-03'] === 60, 'the same puzzle twice in one list keeps its fastest time')
const ordered = await sync('ana', 'hashi', [{ puzzle: 'h13-01', time: 5 }, { puzzle: 'h11x16-02', time: 6 }])
ok(ordered.map((r) => r.puzzle).join() === ordered.map((r) => r.puzzle).slice().sort().join() && ordered.length === 5, 'the answer is every puzzle of the game, in order')
ok((await as('authenticated', 'ana', () => db.query('select * from public.sync_puzzles($1)', ['hashi']))).rows.length === 5, 'the list can be left out')
ok((await as('authenticated', 'ana', () => db.query('select * from public.sync_puzzles($1, null)', ['hashi']))).rows.length === 5, 'or be null')
const stamp = async () => (await db.query("select updated_at::text as u, solved_at::text as s from public.puzzle_progress where user_id = $1 and puzzle = 'h5-01'", [uid.ana])).rows[0]
const t1 = await stamp()
await sync('ana', 'hashi', [{ puzzle: 'h5-01', time: 130 }])
ok(same(await stamp(), t1), 'a row is written again only when its time gets better')

// --------------------------------------------------------------- apart from each other
ok(same(asObject(await sync('budi', 'hashi', [])), {}), 'another account sees nothing of the first')
await sync('budi', 'hashi', [{ puzzle: 'h5-01', time: 999 }])
ok(asObject(await sync('ana', 'hashi', []))['h5-01'] === 120 && asObject(await sync('budi', 'hashi', []))['h5-01'] === 999, 'each account has its own time')
ok(same(asObject(await sync('ana', 'sudoku', [])), {}), 'another game of the same account is apart')
for (const game of ['nurikabe', 'tic-tac-logic', 'sudoku', 'sum-sudoku', 'sumplete', 'nonogram']) ok(asObject(await sync('ana', game, [{ puzzle: 'a-01', time: 10 }]))['a-01'] === 10, `${game} can be saved`)

// --------------------------------------------------------------- what is left out and what is refused
const before = await count()
const junk = [
  { puzzle: 'H5-04', time: 5 },
  { puzzle: '', time: 5 },
  { puzzle: '-x', time: 5 },
  { puzzle: 'a b', time: 5 },
  { puzzle: 'x'.repeat(41), time: 5 },
  { puzzle: "x'; drop table public.puzzle_progress; --", time: 5 },
  { time: 5 },
  { puzzle: null, time: 5 },
  'h5-05',
  7,
  null,
  ['h5-06', 5],
]
ok(asObject(await sync('cici', 'hashi', junk)) && (await count()) === before, 'what is not a puzzle with an id of the right shape is left out, without an error')
const times = [0, -5, 1.5, 864001, '12', true, {}, [], 1e20]
const timed = asObject(await sync('cici', 'sudoku', times.map((time, i) => ({ puzzle: `s-${i}`, time }))))
ok(Object.keys(timed).length === times.length && Object.values(timed).every((v) => v === null), `what is not a time counts as no time (${JSON.stringify(timed)})`)
const edge = asObject(await sync('cici', 'sudoku', [{ puzzle: 'e-1', time: 1 }, { puzzle: 'e-2', time: 864000 }, { puzzle: 'e-3' }, { puzzle: 'x'.repeat(40), time: 3 }]))
ok(edge['e-1'] === 1 && edge['e-2'] === 864000 && edge['e-3'] === null && edge['x'.repeat(40)] === 3, 'the first and the last time that fit, a puzzle without a time, an id of 40 characters')
for (const game of ['number-maze', 'Hashi', '', null, "hashi' or 1=1 --"]) ok(await fails(() => sync('ana', game, []), /unknown game/), `the game ${game} is refused`)
for (const items of [{ puzzle: 'h5-01' }, 'x', 5, true]) ok(await fails(() => sync('ana', 'hashi', items), /at most 500/), `a list that is no list is refused (${JSON.stringify(items)})`)
const many = (n, p = 'm') => Array.from({ length: n }, (_, i) => ({ puzzle: `${p}-${String(i).padStart(4, '0')}`, time: 100 + i }))
ok(await fails(() => sync('budi', 'sum-sudoku', many(501)), /at most 500/), '501 puzzles at once are refused')
ok((await sync('budi', 'sum-sudoku', many(500))).length === 500, '500 are taken')
ok((await sync('budi', 'sum-sudoku', many(20, 'n'))).length === 500, 'and after that no new puzzle of that game is added')
ok(asObject(await sync('budi', 'sum-sudoku', [{ puzzle: 'm-0000', time: 2 }]))['m-0000'] === 2, 'while a puzzle it holds still gets a faster time')
ok((await sync('budi', 'sudoku', many(3))).length === 3, 'the ceiling is per game')
const few = await sync('cici', 'tic-tac-logic', many(498))
ok(few.length === 498 && (await sync('cici', 'tic-tac-logic', many(5, 'z'))).length === 500, 'near the ceiling only as many as fit are added')

// --------------------------------------------------------------- who may do what
ok(await fails(() => as('anon', null, () => db.query("select * from public.sync_puzzles('hashi', '[]')")), /permission denied/), 'a visitor cannot call the function')
ok(await fails(() => as('authenticated', null, () => db.query("select * from public.sync_puzzles('hashi', '[]')")), /not signed in/), 'a call with no account is refused')
for (const role of ['anon', 'authenticated']) {
  for (const q of [
    'select * from public.puzzle_progress',
    "insert into public.puzzle_progress (user_id, game, puzzle) values (gen_random_uuid(), 'hashi', 'a')",
    'update public.puzzle_progress set best_time = 1',
    'delete from public.puzzle_progress',
    'truncate public.puzzle_progress',
  ])
    ok(await fails(() => as(role, 'ana', () => db.query(q)), /permission denied|row-level security/i), `${role} cannot: ${q.slice(0, 40)}`)
}
const priv = async (role) => (await db.query("select has_function_privilege($1, 'public.sync_puzzles(text, jsonb)', 'execute') as p", [role])).rows[0].p
ok((await priv('anon')) === false && (await priv('authenticated')) === true, 'execute: authenticated yes, anon no')
ok((await db.query("select relrowsecurity as r from pg_class where relname = 'puzzle_progress'")).rows[0].r === true, 'row-level security is on')
await db.exec('grant all on public.puzzle_progress to authenticated, anon')
ok((await as('authenticated', 'ana', () => db.query('select * from public.puzzle_progress'))).rows.length === 0, 'even under a blanket grant, row-level security shows no row')
await db.exec('revoke all on public.puzzle_progress from authenticated, anon')

// --------------------------------------------------------------- the board of fastest times
await db.exec('delete from public.puzzle_progress')
for (const name of ['dewi', 'eka', 'fajar', 'guru', 'kepala', 'Hana']) uid[name] = await signup(name)
await db.query("update public.profiles set role = 'teacher' where id = $1", [uid.guru])
await db.query("update public.profiles set role = 'admin' where id = $1", [uid.kepala])
const give = async (who, puzzle, time, game = 'hashi') => sync(who, game, [{ puzzle, time }])
await give('ana', 'h5-01', 300)
await give('budi', 'h5-01', 100)
await give('cici', 'h5-01', 200)
await give('dewi', 'h5-01', 200) // the same as cici, saved later
await give('eka', 'h5-01', 400)
await give('fajar', 'h5-01', null)
await give('guru', 'h5-01', 1)
await give('kepala', 'h5-01', 2)
await give('Hana', 'h5-02', 50)
await give('ana', 'h5-02', 60)
await give('ana', 'h5-01', 90, 'sudoku')
const board = async (who, puzzles, top, game = 'hashi') =>
  (await as('authenticated', who, () => (top === undefined ? db.query('select * from public.puzzle_leaderboard($1, $2)', [game, puzzles]) : db.query('select * from public.puzzle_leaderboard($1, $2, $3)', [game, puzzles, top])))).rows
const brief = (rows) => rows.map((r) => `${r.puzzle} ${r.place ?? '-'} ${r.username} ${r.best_time}`).join('; ')
ok(brief(await board('budi', ['h5-01'], 5)) === 'h5-01 1 guru 1; h5-01 2 kepala 2; h5-01 3 budi 100; h5-01 4 cici 200; h5-01 5 dewi 200', `every account, teacher and admin too, the faster first, of equal times the one saved first: ${brief(await board('budi', ['h5-01'], 5))}`)
ok(brief(await board('eka', ['h5-01'])) === 'h5-01 1 guru 1; h5-01 2 kepala 2; h5-01 3 budi 100; h5-01 7 eka 400', `three of them, and the caller's own line with its place: ${brief(await board('eka', ['h5-01']))}`)
ok(brief(await board('fajar', ['h5-01'])) === 'h5-01 1 guru 1; h5-01 2 kepala 2; h5-01 3 budi 100', 'a puzzle solved without a time is on no board')
ok(brief(await board('guru', ['h5-01'], 1)) === 'h5-01 1 guru 1', 'a teacher in first place is listed once')
ok(brief(await board('kepala', ['h5-01'], 1)) === 'h5-01 1 guru 1; h5-01 2 kepala 2', 'an admin has a place like anyone')
ok((await board('budi', ['h5-01'])).map((r) => `${r.username} ${r.has_profile}`).join() === 'guru false,kepala false,budi true', 'only a student has a public profile to open')
ok(brief(await board('ana', ['h5-02', 'h5-01'], 1)) === 'h5-01 1 guru 1; h5-01 6 ana 300; h5-02 1 Hana 50; h5-02 2 ana 60', `several puzzles, in order: ${brief(await board('ana', ['h5-02', 'h5-01'], 1))}`)
ok((await board('guru', ['h5-01'], 50)).length === 7 && (await board('guru', ['h5-01'], 0)).length === 1 && (await board('guru', ['h5-01'], -3)).length === 1 && (await board('guru', ['h5-01'], 1000)).length === 7 && (await board('eka', ['h5-01'], null)).length === 4, 'how many are listed stays between 1 and 50, three when not said')
ok(brief(await board('ana', ['h5-01'], 5, 'sudoku')) === 'h5-01 1 ana 90', 'games are apart')
ok((await board('budi', [])).length === 0 && (await board('budi', ['zz-01'])).length === 0, 'nothing to list')
ok((await board('budi', ['h5-01'], 1))[0].display_name === 'GURU' && (await board('budi', ['h5-01'], 1))[0].user_id === uid.guru, 'with the name and the account')
await give('eka', 'h5-01', 10)
ok(brief(await board('budi', ['h5-01'])) === 'h5-01 1 guru 1; h5-01 2 kepala 2; h5-01 3 eka 10; h5-01 4 budi 100', 'a faster time moves up')
for (const game of ['number-maze', null]) ok(await fails(() => board('budi', ['h5-01'], 3, game), /unknown game/), `the board of the game ${game} is refused`)
ok(await fails(() => board('budi', null, 3), /at most 100/) && (await fails(() => board('budi', Array.from({ length: 101 }, (_, i) => 'p' + i), 3), /at most 100/)), 'no list, or too long a list, is refused')
ok((await board('budi', Array.from({ length: 100 }, (_, i) => 'p' + i), 3)).length === 0, '100 puzzles are taken')
ok(await fails(() => as('anon', null, () => db.query("select * from public.puzzle_leaderboard('hashi', array['h5-01'])")), /permission denied/), 'a visitor cannot read the board')
ok(await fails(() => as('authenticated', null, () => db.query("select * from public.puzzle_leaderboard('hashi', array['h5-01'])")), /not signed in/), 'a call with no account is refused')
const may = async (role) => (await db.query("select has_function_privilege($1, 'public.puzzle_leaderboard(text, text[], integer)', 'execute') as p", [role])).rows[0].p
ok((await may('anon')) === false && (await may('authenticated')) === true, 'execute on the board: authenticated yes, anon no')

// --------------------------------------------------------------- a deleted account
await db.query('delete from auth.users where id = $1', [uid.ana])
ok(Number((await db.query('select count(*) as n from public.puzzle_progress where user_id = $1', [uid.ana])).rows[0].n) === 0, "an account's rows go with the account")
ok((await count()) > 0, 'and only its own')

console.log(`puzzles sql check: ${checks} checks, ${bad} failure(s)`)
process.exit(bad ? 1 : 0)
