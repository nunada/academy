/** Who may call which RPC, checked against the live project.
 *
 *  Supabase grants EXECUTE on new functions to `anon` by default, so the schema
 *  revokes it and grants to `authenticated` instead — except for
 *  `username_available`, which sign-up has to call before an account exists.
 *
 *  Two things can quietly undo that: adding a function and forgetting the
 *  revoke, or re-running an existing one. Postgres says CREATE OR REPLACE
 *  FUNCTION leaves permissions alone, and that held when it was tested, but a
 *  claim protecting every learner's standing is worth re-checking rather than
 *  trusting.
 *
 *  Both directions are checked on purpose. A test that only ever expects
 *  "refused" would pass just as happily against a project where every function
 *  had been dropped, so the one function that is *meant* to be open has to
 *  answer too — and that doubles as a check that sign-up still works.
 *
 *  Read-only: nothing is written and no account is created. Needs a configured
 *  .env; skips cleanly without one.
 *
 *  Run: npm run check:grants
 */

import fs from 'node:fs'
import process from 'node:process'

// The live keys live in .env.live (the ordinary `npm run dev` runs in local mode and never touches the live project);
// an older checkout may still keep them in .env.
const file = ['.env.live', '.env'].find((f) => fs.existsSync(f))
const env = Object.fromEntries(
  (file ? fs.readFileSync(file, 'utf8') : '')
    .split('\n')
    .filter((l) => l.includes('='))
    .map((l) => {
      const at = l.indexOf('=')
      return [l.slice(0, at).trim(), l.slice(at + 1).trim()]
    }),
)

const URL_ = env.VITE_SUPABASE_URL
const KEY = env.VITE_SUPABASE_ANON_KEY
if (!URL_ || !KEY) {
  // Local mode is a legitimate way to run this app; there is nothing to check.
  console.log('no Supabase keys in .env.live — nothing to check')
  process.exit(0)
}
console.log('project:', URL_.replace(/https:\/\/([^.]{6}).*/, 'https://$1…'))

/** `anon` must be refused everything here. */
const TERTUTUP = {
  // The two XP boards take a course filter as well. Both shapes are sent —
  // with and without it — because the grant is on the signature, and an
  // overload left behind by an older schema would have its own.
  leaderboard_weekly: { p_limit: 3 },
  'leaderboard_weekly(filtered)': { p_limit: 3, p_courses: ['vektor'] },
  leaderboard_alltime: { p_limit: 3 },
  'leaderboard_alltime(filtered)': { p_limit: 3, p_courses: ['vektor'] },
  leaderboard_trophies: { p_limit: 3 },
  resolve_hearts: {},
  spend_heart: {},
  // These three read every learner's rows. They check the caller's role too,
  // but the grant is the outer wall and it is the one that can be lost by
  // re-running a function without its revoke.
  is_teacher: {},
  teacher_roster: {},
  teacher_course_progress: {},
  // Public profiles. `public_profile` is for signed-in learners only, and
  // `weekly_medals_of` answers for whichever id it is handed, so it must be
  // closed to every client role — only the two functions that wrap it call it.
  my_weekly_medals: {},
  public_profile: { p_user_id: '00000000-0000-0000-0000-000000000000' },
  weekly_medals_of: { p_user: '00000000-0000-0000-0000-000000000000' },
}

/** ...and allowed this one, or nobody can sign up. */
const TERBUKA = {
  username_available: { p_username: 'zzz_probe_zzz' },
}

/** Open to anon on purpose too, but optional: the page view counter (supabase/views.sql). Both are probed as reads, so nothing is counted.
 *  A project that has not run views.sql answers 404, which only means the pages show no number yet; a refusal is a real problem. */
const TERBUKA_OPSIONAL = {
  page_view: { p_kind: 'article', p_slug: 'real-numbers', p_count: false },
  page_views: { p_kind: 'article' },
}

/** Closed to anon, and optional: saved puzzle progress (supabase/puzzles.sql). A project that has not run it answers 404, which only means progress stays in the browser. */
const TERTUTUP_OPSIONAL = {
  sync_puzzles: { p_game: 'hashi', p_items: [] },
  puzzle_leaderboard: { p_game: 'hashi', p_puzzles: ['h5-01'], p_limit: 1 },
}

async function panggil(rpc, args) {
  const res = await fetch(`${URL_}/rest/v1/rpc/${rpc}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  const teks = await res.text()
  let pesan = teks.slice(0, 90)
  try {
    pesan = JSON.parse(teks).message ?? pesan
  } catch {
    /* keep the raw text */
  }
  return { ok: res.ok, status: res.status, pesan, teks }
}

const masalah = []

for (const [label, args] of Object.entries(TERTUTUP)) {
  // A key may name the same function twice with different arguments, so the
  // part in brackets is a note to the reader rather than part of the name.
  const rpc = label.replace(/\(.*\)$/, '')
  const r = await panggil(rpc, args)
  if (r.ok) {
    masalah.push(`${label} is callable without a login`)
    console.log(`  ${label}: OPEN TO ANON (${r.status})`)
  } else if (r.status === 404) {
    // A function that does not exist is refused just as firmly as one that is
    // locked, and the difference matters: it means schema.sql has grown since
    // this project last ran it. Reading that as "safe" is how a new RPC ships
    // with nobody having checked its grants.
    masalah.push(`${label} is not on the project — re-run supabase/schema.sql`)
    console.log(`  ${label}: MISSING (404) — ${r.pesan}`)
  } else {
    console.log(`  ${label}: refused (${r.status}) — ${r.pesan}`)
  }
}

for (const [rpc, args] of Object.entries(TERBUKA)) {
  const r = await panggil(rpc, args)
  if (r.ok) {
    console.log(`  ${rpc}: open to anon, as it must be — returned ${r.teks.slice(0, 20)}`)
  } else {
    masalah.push(`${rpc} is refused to anon — sign-up cannot check a name`)
    console.log(`  ${rpc}: REFUSED (${r.status}) — ${r.pesan}`)
  }
}

for (const [rpc, args] of Object.entries(TERBUKA_OPSIONAL)) {
  const r = await panggil(rpc, args)
  if (r.ok) {
    console.log(`  ${rpc}: open to anon, as it must be — returned ${r.teks.slice(0, 20)}`)
  } else if (r.status === 404) {
    console.log(`  ${rpc}: not installed — the pages show no view count until supabase/views.sql is run`)
  } else {
    masalah.push(`${rpc} is refused to anon — the view counter cannot work`)
    console.log(`  ${rpc}: REFUSED (${r.status}) — ${r.pesan}`)
  }
}

for (const [rpc, args] of Object.entries(TERTUTUP_OPSIONAL)) {
  const r = await panggil(rpc, args)
  if (r.ok) {
    masalah.push(`${rpc} is callable without a login`)
    console.log(`  ${rpc}: OPEN TO ANON (${r.status})`)
  } else if (r.status === 404) {
    console.log(`  ${rpc}: not installed — run the newest supabase/puzzles.sql (until then progress stays in the browser, or there is no board of times)`)
  } else {
    console.log(`  ${rpc}: refused (${r.status}) — ${r.pesan}`)
  }
}

if (masalah.length) {
  console.error('\ngrant check failed:\n' + masalah.map((m) => '  · ' + m).join('\n'))
  console.error(
    masalah.some((m) => m.includes('not on the project'))
      ? '\nrun the whole of supabase/schema.sql in the SQL editor — it is safe to re-run.\n(public_profile / weekly_medals_of alone: supabase/public-profile.sql is the short version.)'
      : '\nre-run the grant block at the end of supabase/schema.sql'
  )
  process.exit(1)
}

console.log('\ngrant check ok — the boards need a login, and sign-up can still check a name')
