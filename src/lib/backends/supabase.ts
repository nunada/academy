/** Supabase backend — Postgres + Supabase Auth.
 *  Mirrors `supabase/schema.sql`; run that file once before using this. */

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type {
  AuthUser,
  Backend,
  CertificateRow,
  CourseProgressRow,
  Enrollment,
  FeedbackRow,
  LeaderRow,
  LeaderboardKind,
  MedalCounts,
  Profile,
  ProgressItem,
  PublicProfile,
  RosterRow,
  TeacherAccountRow,
  TeacherInfo,
  TrophyRow,
  UserState,
  XpEvent,
} from '../db'
import { AuthError } from '../db'
import { isViewKey, type ViewKind } from '../views'
import type { PuzzleGame, Records } from '../puzzletimes'
import { coursesIn } from '../../content/catalog'
import { MAX_HEARTS } from '../hearts'

function client(): SupabaseClient {
  return createClient(import.meta.env.VITE_SUPABASE_URL as string, import.meta.env.VITE_SUPABASE_ANON_KEY as string, {
    auth: { persistSession: true, autoRefreshToken: true },
  })
}

const RPC_BY_KIND: Record<LeaderboardKind, string> = {
  weekly: 'leaderboard_weekly',
  alltime: 'leaderboard_alltime',
  trophies: 'leaderboard_trophies',
}

export function createSupabaseBackend(): Backend {
  const sb = client()

  return {
    mode: 'supabase',

    async getSession() {
      const { data } = await sb.auth.getSession()
      const u = data.session?.user
      return u ? { id: u.id, email: u.email ?? '' } : null
    },

    onAuthChange(cb: (u: AuthUser | null) => void) {
      const { data } = sb.auth.onAuthStateChange((_event, session) => {
        const u = session?.user
        cb(u ? { id: u.id, email: u.email ?? '' } : null)
      })
      return () => data.subscription.unsubscribe()
    },

    async signUp({ email, password, username, displayName, lang, role }) {
      if (password.length < 6) throw new AuthError('weak', 'weak-password')

      // Check the name first: a unique-violation inside the profile trigger would
      // leave a half-created auth user behind.
      const { data: free, error: checkErr } = await sb.rpc('username_available', { p_username: username })
      if (checkErr) throw new AuthError(checkErr.message, 'unknown')
      if (!free) throw new AuthError('taken', 'username-taken')

      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: {
          // `role` is only ever 'teacher' or absent: the database turns anything else into a learner, and a teacher
          // into a pending one that an admin has to approve.
          data: { username, display_name: displayName || username, lang, ...(role === 'teacher' ? { role: 'teacher' } : {}) },
          // Without this, the confirmation link points at whatever the project's
          // Site URL happens to be — which is localhost until somebody
          // remembers to change it, and then nobody can confirm an account.
          // Asking for the address this copy is actually served from means a
          // deploy anywhere works, provided that address is on Supabase's
          // redirect allow-list.
          emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
        },
      })
      if (error) {
        const msg = error.message.toLowerCase()
        if (msg.includes('already')) throw new AuthError(error.message, 'email-taken')
        if (msg.includes('password')) throw new AuthError(error.message, 'weak-password')
        throw new AuthError(error.message, 'unknown')
      }
      const u = data.user
      if (!u) throw new AuthError('no user returned', 'unknown')
      // data.session is null exactly when confirmation is required — Supabase
      // creates the account either way, but only a real session lets getState
      // read the profile row past RLS.
      return { user: { id: u.id, email: u.email ?? email }, needsConfirmation: !data.session }
    },

    async signIn({ email, password }) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password })
      if (error) throw new AuthError(error.message, 'bad-credentials')
      const u = data.user
      if (!u) throw new AuthError('no user returned', 'unknown')
      return { id: u.id, email: u.email ?? email }
    },

    async signOut() {
      await sb.auth.signOut()
    },

    async requestPasswordReset(email) {
      // The address of this copy, not a hard-coded one, for the same reason
      // sign-up does it: a build served anywhere sends people back to where
      // they started. It has to be on Supabase's redirect allow-list.
      const redirectTo = window.location.origin + import.meta.env.BASE_URL + 'reset-password'
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo })
      // Supabase returns no error for an address it has never seen, on purpose;
      // anything that does arrive here is a real failure, like a rate limit.
      if (error) throw new AuthError(error.message, 'unknown')
      return {}
    },

    async updatePassword(password) {
      if (password.length < 6) throw new AuthError('weak', 'weak-password')
      const { error } = await sb.auth.updateUser({ password })
      if (error) {
        // Landing here without a session means the recovery link was stale or
        // already spent — supabase-js reads it out of the URL before this page
        // renders, so by now there is nothing left to try.
        const msg = error.message.toLowerCase()
        if (msg.includes('session') || msg.includes('jwt') || msg.includes('expired')) {
          throw new AuthError(error.message, 'link-expired')
        }
        if (msg.includes('password')) throw new AuthError(error.message, 'weak-password')
        throw new AuthError(error.message, 'unknown')
      }
    },

    async getState(userId): Promise<UserState> {
      const [profileRes, progressRes, xpRes, enrollRes, trophyRes, certRes, heartsRes, teacherRes] = await Promise.all([
        sb.from('profiles').select('*').eq('id', userId).single(),
        sb.from('progress').select('course_id,item_id,kind,xp,completed_at').eq('user_id', userId),
        sb.from('xp_events').select('amount,source,created_at').eq('user_id', userId),
        sb.from('enrollments').select('kind,ref_id,enrolled_at').eq('user_id', userId),
        sb.from('trophies').select('trophy_id,earned_at').eq('user_id', userId),
        sb.from('certificates').select('kind,ref_id,serial,issued_at').eq('user_id', userId),
        sb.rpc('resolve_hearts'),
        sb.rpc('my_teacher'),
      ])

      if (profileRes.error) throw profileRes.error

      const heartsRow = (heartsRes.data ?? null) as { hearts: number; updated_at: string } | null

      // No row for a teacher or an admin (and an error is read the same way: it only means the project has not run
      // supabase/roles.sql yet, and a learner without a named teacher simply has none to show).
      const teacher = ((teacherRes.data ?? [])[0] ?? null) as TeacherInfo | null

      return {
        teacher,
        profile: profileRes.data as Profile,
        progress: (progressRes.data ?? []) as ProgressItem[],
        xpEvents: (xpRes.data ?? []) as XpEvent[],
        enrollments: (enrollRes.data ?? []) as Enrollment[],
        trophies: (trophyRes.data ?? []) as TrophyRow[],
        certificates: (certRes.data ?? []) as CertificateRow[],
        hearts: heartsRow ?? { hearts: MAX_HEARTS, updated_at: new Date().toISOString() },
      }
    },

    async setLang(userId, lang) {
      await sb.from('profiles').update({ lang }).eq('id', userId)
    },

    async updateProfile(userId, { username, displayName }) {
      const patch: Record<string, string> = {}

      if (username !== undefined) {
        const { data: mine } = await sb.from('profiles').select('username').eq('id', userId).single()
        const changing = !mine || mine.username.toLowerCase() !== username.toLowerCase()
        if (changing) {
          // Same check sign-up runs before creating the account — a stranger's
          // name is refused before a write is even attempted.
          const { data: free, error: checkErr } = await sb.rpc('username_available', { p_username: username })
          if (checkErr) throw new AuthError(checkErr.message, 'unknown')
          if (!free) throw new AuthError('taken', 'username-taken')
        }
        patch.username = username
      }
      if (displayName !== undefined) patch.display_name = displayName

      const { data, error } = await sb.from('profiles').update(patch).eq('id', userId).select().single()
      if (error) {
        // The RPC check above closes the common case; this catches the rare
        // race where two people claim the same name between the check and
        // the write — the column's own unique constraint is what actually
        // stops it, this just gives it the same friendly message.
        if (error.code === '23505') throw new AuthError(error.message, 'username-taken')
        throw new AuthError(error.message, 'unknown')
      }
      return data as Profile
    },

    async setMyTeacher(userId, username) {
      const { error } = await sb.rpc('set_my_teacher', { p_username: username ?? '' })
      if (error) {
        // P0002 is "teacher not found": a name that is nobody's, a teacher not yet approved, or somebody who is not a teacher.
        if (error.code === 'P0002') throw new AuthError(error.message, 'teacher-not-found')
        throw new AuthError(error.message, 'unknown')
      }
      const [{ data: profile }, { data: teacher }] = await Promise.all([sb.from('profiles').select('*').eq('id', userId).single(), sb.rpc('my_teacher')])
      return { profile: profile as Profile, teacher: ((teacher ?? [])[0] ?? null) as TeacherInfo | null }
    },

    async enroll(userId, kind, refId) {
      await sb.from('enrollments').upsert(
        { user_id: userId, kind, ref_id: refId },
        { onConflict: 'user_id,kind,ref_id', ignoreDuplicates: true },
      )
      const { data } = await sb.from('enrollments').select('kind,ref_id,enrolled_at').eq('user_id', userId)
      return (data ?? []) as Enrollment[]
    },

    async completeItem(userId, item) {
      const { data, error } = await sb.rpc('complete_item', {
        p_course_id: item.courseId,
        p_item_id: item.itemId,
        p_kind: item.kind,
        p_xp: item.xp,
      })
      if (error) throw error

      const [progressRes, xpRes] = await Promise.all([
        sb.from('progress').select('course_id,item_id,kind,xp,completed_at').eq('user_id', userId),
        sb.from('xp_events').select('amount,source,created_at').eq('user_id', userId),
      ])

      return {
        progress: (progressRes.data ?? []) as ProgressItem[],
        xpEvents: (xpRes.data ?? []) as XpEvent[],
        awardedXp: (data as number) ?? 0,
      }
    },

    async spendHeart() {
      const { data, error } = await sb.rpc('spend_heart')
      if (error) throw error
      return data as { hearts: number; updated_at: string }
    },

    async syncHearts(userId, row) {
      // The server derives regeneration itself; this only exists to satisfy the
      // interface when the client resolved a newer value first.
      await sb.from('hearts').update(row).eq('user_id', userId)
    },

    async awardTrophies(userId, ids) {
      if (ids.length) {
        await sb.from('trophies').upsert(
          ids.map((trophy_id) => ({ user_id: userId, trophy_id })),
          { onConflict: 'user_id,trophy_id', ignoreDuplicates: true },
        )
      }
      const { data } = await sb.from('trophies').select('trophy_id,earned_at').eq('user_id', userId)
      return (data ?? []) as TrophyRow[]
    },

    async issueCertificate(userId, kind, refId) {
      const { error } = await sb.rpc('issue_certificate', { p_kind: kind, p_ref_id: refId })
      if (error) throw error
      const { data } = await sb.from('certificates').select('kind,ref_id,serial,issued_at').eq('user_id', userId)
      return (data ?? []) as CertificateRow[]
    },

    async submitFeedback(userId, rating, comment) {
      const { error } = await sb.from('feedback').insert({ user_id: userId, rating, comment })
      if (error) throw error
    },

    async leaderboard(kind, track) {
      // The trophy board has no course filter, and passing one to it would be
      // a call to a function that does not take it.
      const args =
        kind === 'trophies' || track === 'all'
          ? { p_limit: 50 }
          : { p_limit: 50, p_courses: coursesIn(track).map((c) => c.id) }
      const { data, error } = await sb.rpc(RPC_BY_KIND[kind], args)
      if (error) throw error
      return (data ?? []) as LeaderRow[]
    },

    async myWeeklyMedals(): Promise<MedalCounts> {
      const { data, error } = await sb.rpc('my_weekly_medals')
      if (error) throw error
      // A table-returning function always answers with one row here — the
      // caller either has completed weeks behind them or all three counts
      // come back zero, never no row at all.
      const row = data?.[0] as { gold: number; silver: number; bronze: number } | undefined
      return { gold: row?.gold ?? 0, silver: row?.silver ?? 0, bronze: row?.bronze ?? 0 }
    },

    async publicProfile(userId): Promise<PublicProfile | null> {
      const { data, error } = await sb.rpc('public_profile', { p_user_id: userId })
      if (error) throw error
      // No row for an unknown id, and none for a teacher either.
      const r = data?.[0] as
        | {
            user_id: string
            username: string
            display_name: string
            created_at: string
            xp_total: number
            xp_week: number
            trophy_ids: string[]
            certificates: PublicProfile['certificates']
            gold: number
            silver: number
            bronze: number
            alltime_rank: number | null
          }
        | undefined
      if (!r) return null
      return {
        user_id: r.user_id,
        username: r.username,
        display_name: r.display_name,
        created_at: r.created_at,
        xp_total: Number(r.xp_total),
        xp_week: Number(r.xp_week),
        trophy_ids: r.trophy_ids,
        trophy_count: r.trophy_ids.length,
        certificates: r.certificates,
        medals: { gold: Number(r.gold), silver: Number(r.silver), bronze: Number(r.bronze) },
        alltime_rank: r.alltime_rank,
      }
    },

    // The two below raise 42501 for anybody who is not a teacher, and the error
    // is left to travel: a learner who reaches this URL should see the page
    // fail, not an empty roster that looks like a cohort of nobody.

    async teacherRoster() {
      const { data, error } = await sb.rpc('teacher_roster')
      if (error) throw error
      return (data ?? []) as RosterRow[]
    },

    async teacherCourseProgress() {
      const { data, error } = await sb.rpc('teacher_course_progress')
      if (error) throw error
      return (data ?? []) as CourseProgressRow[]
    },

    async adminTeachers() {
      const { data, error } = await sb.rpc('admin_teachers')
      if (error) throw error
      return ((data ?? []) as (Omit<TeacherAccountRow, 'students'> & { students: number | string })[]).map((r) => ({ ...r, students: Number(r.students) }))
    },

    async setTeacherApproval(userId, approval) {
      const { error } = await sb.rpc('set_teacher_approval', { p_user: userId, p_approval: approval })
      if (error) throw error
    },

    async adminSetStudentTeacher(studentId, teacherId) {
      const { error } = await sb.rpc('admin_set_student_teacher', { p_student: studentId, p_teacher: teacherId })
      if (error) throw error
    },

    async adminFeedback() {
      const { data, error } = await sb.rpc('admin_feedback', { p_limit: 500 })
      if (error) throw error
      return ((data ?? []) as (Omit<FeedbackRow, 'id' | 'rating'> & { id: number | string; rating: number | string })[]).map((r) => ({ ...r, id: Number(r.id), rating: Number(r.rating) }))
    },

    // Both are open to anon, and both swallow every failure: a database that has not had supabase/views.sql run yet answers 404, and the
    // page must carry on without a number rather than show an error.
    async pageView(kind: ViewKind, slug: string, count: boolean) {
      if (!isViewKey(kind, slug)) return null
      try {
        const { data, error } = await sb.rpc('page_view', { p_kind: kind, p_slug: slug, p_count: count })
        if (error || data === null || data === undefined) return null
        const n = Number(data)
        return Number.isFinite(n) ? n : null
      } catch {
        return null
      }
    },

    async pageViews(kind: ViewKind) {
      try {
        const { data, error } = await sb.rpc('page_views', { p_kind: kind })
        if (error || !Array.isArray(data)) return {}
        const out: Record<string, number> = {}
        for (const r of data as { slug: string; views: number | string }[]) out[r.slug] = Number(r.views)
        return out
      } catch {
        return {}
      }
    },

    async puzzleLeaderboard(game: PuzzleGame, puzzles: string[], top: number) {
      try {
        const { data, error } = await sb.rpc('puzzle_leaderboard', { p_game: game, p_puzzles: puzzles, p_limit: top })
        if (error || !Array.isArray(data)) return null
        // an earlier puzzles.sql also sent the line of a teacher or an admin, with no place: left out until the newest file has been run
        return (data as { puzzle: string; place: number | string | null; user_id: string; username: string; display_name: string; best_time: number | string; has_profile?: boolean }[])
          .filter((r) => r.place !== null)
          .map((r) => ({
            puzzle: r.puzzle,
            place: Number(r.place),
            user_id: r.user_id,
            username: r.username,
            display_name: r.display_name,
            time: Number(r.best_time),
            has_profile: r.has_profile === true,
          }))
      } catch {
        return null
      }
    },

    // A database that has not had supabase/puzzles.sql run yet answers 404: null, and the browser keeps its own progress.
    async syncPuzzles(userId: string, game: PuzzleGame, records: Records) {
      try {
        // the database writes to whoever is signed in, so make sure that is still the account these records are meant for
        const { data: session } = await sb.auth.getSession()
        if (session.session?.user.id !== userId) return null
        const items = Object.entries(records).map(([puzzle, time]) => ({ puzzle, time }))
        const { data, error } = await sb.rpc('sync_puzzles', { p_game: game, p_items: items })
        if (error || !Array.isArray(data)) return null
        const out: Records = {}
        for (const r of data as { puzzle: string; best_time: number | string | null }[]) out[r.puzzle] = r.best_time === null ? null : Number(r.best_time)
        return out
      } catch {
        return null
      }
    },
  }
}
