/** The shape every backend must provide.
 *
 *  Two implementations exist:
 *    - `backends/supabase.ts` — the real one (Postgres + Supabase Auth)
 *    - `backends/local.ts`    — a localStorage stand-in so the app runs with no keys
 *  `getBackend()` picks based on whether VITE_SUPABASE_URL is set. */

import type { Lang } from '../content/types'
import type { ViewKind } from './views'
import type { PuzzleGame, Records } from './puzzletimes'

export interface AuthUser {
  id: string
  email: string
}

/** A learner is a student. A teacher signs up as one and waits for an admin's approval. An admin is made by hand in the
 *  SQL editor (`supabase/roles.sql`), never from the app. */
export type Role = 'learner' | 'teacher' | 'admin'

/** A learner is always 'approved'. A teacher starts 'pending'; only an admin changes it. */
export type Approval = 'pending' | 'approved' | 'rejected'

export interface Profile {
  id: string
  username: string
  display_name: string
  lang: Lang
  created_at: string
  /** Only an approved teacher or an admin may read a roster. Set by the database
   *  and the SQL editor — it refuses to let anybody assign it to themselves. */
  role: Role
  /** Whether a teacher account has been approved. Meaningless for a learner (always 'approved'). */
  approval: Approval
  /** The teacher or admin this learner studies with; null until chosen, which is read as the Nunada admin. */
  teacher_id: string | null
}

/** Who a learner studies with. */
export interface TeacherInfo {
  id: string
  username: string
  display_name: string
  role: 'teacher' | 'admin'
}

/** One piece of feedback, as the admin reads it. `username` is null when the account has since been deleted. */
export interface FeedbackRow {
  id: number
  user_id: string
  username: string | null
  display_name: string | null
  role: Role | null
  rating: number
  comment: string | null
  created_at: string
}

/** A teacher account, as the admin lists them for approval. */
export interface TeacherAccountRow {
  user_id: string
  username: string
  display_name: string
  approval: Approval
  created_at: string
  students: number
}

export interface ProgressItem {
  course_id: string
  item_id: string
  kind: 'lesson' | 'project'
  xp: number
  completed_at: string
}

export interface XpEvent {
  amount: number
  source: string
  /** Which course the XP was earned in, so a board can be narrowed to one
   *  track. Null on rows written before the column existed. */
  course_id?: string | null
  created_at: string
}

export interface Enrollment {
  kind: 'course' | 'path'
  ref_id: string
  enrolled_at: string
}

export interface TrophyRow {
  trophy_id: string
  earned_at: string
}

export interface CertificateRow {
  kind: 'course' | 'path'
  ref_id: string
  serial: string
  issued_at: string
}

export interface UserState {
  profile: Profile
  progress: ProgressItem[]
  xpEvents: XpEvent[]
  enrollments: Enrollment[]
  trophies: TrophyRow[]
  certificates: CertificateRow[]
  hearts: { hearts: number; updated_at: string }
  /** The learner's teacher (the Nunada admin when none was chosen). Null for a teacher or an admin. */
  teacher: TeacherInfo | null
}

export interface LeaderRow {
  user_id: string
  username: string
  display_name: string
  value: number
}

/** How many *completed* weeks the caller placed 1st/2nd/3rd overall — a
 *  running tally, not a live standing. The week still in progress is never
 *  counted: its rank can still change before it ends, so it has not been won
 *  yet. All-time has no such history to accumulate — there is only one
 *  continuously-updated ranking — so it stays a single current badge,
 *  computed from `leaderboard('alltime', 'all')` directly rather than through
 *  this. */
export interface MedalCounts {
  gold: number
  silver: number
  bronze: number
}

/** What one learner shows to everybody else signed in — reached by clicking a
 *  name on the leaderboard.
 *
 *  A fixed, small shape on purpose. It carries the numbers and the awards and
 *  none of what is only the learner's own business: no email, hearts,
 *  lesson-by-lesson progress, or certificate serial numbers. */
export interface PublicProfile {
  user_id: string
  username: string
  display_name: string
  created_at: string
  xp_total: number
  xp_week: number
  /** Earned trophies. For a seeded rival in local mode only `trophy_count` is known. */
  trophy_ids: string[]
  trophy_count: number
  certificates: { kind: 'course' | 'path'; ref_id: string; issued_at: string }[]
  medals: MedalCounts
  /** Place on the all-time board — 1, 2 or 3 — or null outside the top three. */
  alltime_rank: number | null
}

export type LeaderboardKind = 'weekly' | 'alltime' | 'trophies'

/** Which half of the catalogue a board counts.
 *
 *  Ranking mathematics and programming in one column compares two different
 *  kinds of work, and buries somebody doing one of them well under everybody
 *  doing the other. So the XP boards can be narrowed to a single track.
 *
 *  The backend is told the track rather than a list of course ids: which
 *  course belongs where is decided in `content/catalog.ts`, and that decision
 *  should not have to be restated at every call site. */
export type LeaderboardTrack = 'all' | 'math' | 'code'

/** One learner as a teacher sees them. Everybody appears, including somebody
 *  who signed up and finished nothing — `last_active` is null for them. */
export interface RosterRow {
  user_id: string
  username: string
  display_name: string
  role: Role
  created_at: string
  xp: number
  lessons: number
  projects: number
  trophies: number
  certificates: number
  last_active: string | null
  /** The class the learner belongs to; an admin's roster shows it, a teacher's is all their own. */
  teacher_username: string | null
  teacher_name: string | null
}

/** Counts only. How many items a course holds belongs to the curriculum, and
 *  the catalogue already carries it — so the denominator is applied here
 *  rather than duplicated into SQL. */
export interface CourseProgressRow {
  user_id: string
  course_id: string
  lessons: number
  projects: number
  last_touched: string
}

/** one line of the board of fastest times: who, on which puzzle, in which place */
export interface PuzzleRank {
  puzzle: string
  place: number
  user_id: string
  username: string
  display_name: string
  /** tenths of a second */
  time: number
  /** whether there is a public profile to open (teachers and admins have none) */
  has_profile: boolean
}

export interface Backend {
  readonly mode: 'supabase' | 'local'

  getSession(): Promise<AuthUser | null>
  onAuthChange(cb: (user: AuthUser | null) => void): () => void
  /** `needsConfirmation` is true when the account was created but no session
   *  came with it — Supabase does this whenever email confirmation is
   *  switched on, which is the default. The caller must not treat `user` as
   *  signed in when this is true: there is no session yet for it to read
   *  its own profile with, and the auth-state listener will report exactly
   *  that a moment later. */
  signUp(input: {
    email: string
    password: string
    username: string
    displayName: string
    lang: Lang
    /** 'teacher' asks for a teacher account, which waits for an admin's approval. Anything else is a learner;
     *  an admin cannot be asked for. */
    role?: 'learner' | 'teacher'
  }): Promise<{ user: AuthUser; needsConfirmation: boolean }>
  signIn(input: { email: string; password: string }): Promise<AuthUser>
  signOut(): Promise<void>

  /** Starts a reset. Never says whether the address has an account — telling a
   *  stranger which emails are registered is a leak, and Supabase declines to
   *  do it, so the local backend declines too.
   *
   *  Supabase sends a link by email. Local mode has no email, so it hands the
   *  link back instead and the page shows it. */
  requestPasswordReset(email: string): Promise<{ localLink?: string }>

  /** Sets a new password.
   *
   *  Two callers: somebody who followed a reset link, and somebody already
   *  signed in changing it from their profile. Supabase treats both the same
   *  way, because the link established a session before the page loaded — the
   *  token is only there for local mode, which has no such thing. */
  updatePassword(password: string, token?: string): Promise<void>

  getState(userId: string): Promise<UserState>
  setLang(userId: string, lang: Lang): Promise<void>
  /** Changes username and/or display name — whichever keys are present.
   *  Throws AuthError('username-taken') if the new username belongs to
   *  someone else already; changing only the case of your own username, or
   *  passing the same one back, is not a conflict with yourself. */
  updateProfile(userId: string, changes: { username?: string; displayName?: string }): Promise<Profile>
  /** Joins the class of the teacher with this username; blank or null means the Nunada admin. Only an approved
   *  teacher or an admin can be named, and a learner is the only one who may choose.
   *  Throws AuthError('teacher-not-found') for any other name — the same answer for a name that does not exist and
   *  for a teacher who has not been approved. */
  setMyTeacher(userId: string, username: string | null): Promise<{ profile: Profile; teacher: TeacherInfo | null }>
  enroll(userId: string, kind: 'course' | 'path', refId: string): Promise<Enrollment[]>
  /** Idempotent: completing an already-finished item awards no extra XP. */
  completeItem(
    userId: string,
    item: { courseId: string; itemId: string; kind: 'lesson' | 'project'; xp: number },
  ): Promise<{ progress: ProgressItem[]; xpEvents: XpEvent[]; awardedXp: number }>
  spendHeart(userId: string): Promise<{ hearts: number; updated_at: string }>
  syncHearts(userId: string, row: { hearts: number; updated_at: string }): Promise<void>
  awardTrophies(userId: string, ids: string[]): Promise<TrophyRow[]>
  issueCertificate(userId: string, kind: 'course' | 'path', refId: string): Promise<CertificateRow[]>
  /** Write-only: nothing in the app reads this back, it is for the owner to
   *  read from the database directly. */
  submitFeedback(userId: string, rating: number, comment?: string): Promise<void>
  /** `track` narrows the XP boards to one half of the catalogue. The trophy
   *  board ignores it: "earn 100 XP in total" belongs to no track. */
  leaderboard(kind: LeaderboardKind, track: LeaderboardTrack): Promise<LeaderRow[]>
  /** See `MedalCounts` — the signed-in learner's own accumulated weekly medal
   *  count, overall track only. */
  myWeeklyMedals(): Promise<MedalCounts>
  /** Another learner's public profile, or null when there is no such learner —
   *  an unknown id and a teacher's id look the same from here, deliberately. */
  publicProfile(userId: string): Promise<PublicProfile | null>

  /** Both are for staff only, and both answer for the caller's own class: an approved teacher gets the learners who
   *  chose them, an admin gets everybody. The check and the scope live in the database, not here: these read other
   *  people's rows, so a client-side guard would be decoration. */
  teacherRoster(): Promise<RosterRow[]>
  teacherCourseProgress(): Promise<CourseProgressRow[]>

  /** Admin only: every teacher account, those waiting for approval first. */
  adminTeachers(): Promise<TeacherAccountRow[]>
  /** Admin only: approve or turn down a teacher account. */
  setTeacherApproval(userId: string, approval: Approval): Promise<void>
  /** Admin only: puts a learner in the class of another approved teacher, or of an admin (the admin's own id is "study with Nunada"). */
  adminSetStudentTeacher(studentId: string, teacherId: string): Promise<void>
  /** Admin only: the feedback everybody has sent, newest first. */
  adminFeedback(): Promise<FeedbackRow[]>

  /** Open to anyone, signed in or not. Counts one view of an article or game page when `count` is true, and returns how many there
   *  have been in all. Returns null whenever there is no number to show: the address is not one the database accepts, the counter is
   *  not installed yet, or the network failed. It never throws: a missing counter must not break the page it sits on. */
  pageView(kind: ViewKind, slug: string, count: boolean): Promise<number | null>
  /** The totals of every counted page of one kind, by address, for the cards on a list. Empty when there is nothing to show. */
  pageViews(kind: ViewKind): Promise<Record<string, number>>

  /** The signed-in account's solved puzzles of one game: takes what the browser has, keeps the faster time of each puzzle, and answers with all the account has. Returns null
   *  when the account cannot be reached (not signed in as `userId`, no network, or a database without supabase/puzzles.sql): the browser then keeps its own. Never throws. */
  syncPuzzles(userId: string, game: PuzzleGame, records: Records): Promise<Records | null>
  /** The fastest times of some puzzles of a game: the first `top` accounts of each (every account is ranked), and the signed-in account's own line. Returns null when there is no board to show (not
   *  signed in, no network, or a database without the newest supabase/puzzles.sql). Never throws. */
  puzzleLeaderboard(game: PuzzleGame, puzzles: string[], top: number): Promise<PuzzleRank[] | null>
}

export class AuthError extends Error {
  constructor(
    message: string,
    /** Key into `authErrors` so the message can be shown in the learner's language. */
    public code:
      | 'email-taken'
      | 'username-taken'
      | 'bad-credentials'
      | 'weak-password'
      | 'invalid'
      | 'link-expired'
      | 'teacher-not-found'
      | 'unknown' = 'unknown',
  ) {
    super(message)
  }
}

export const authErrors: Record<string, { en: string; id: string }> = {
  'email-taken': { en: 'That email is already registered.', id: 'Email itu sudah terdaftar.' },
  'username-taken': { en: 'That username is taken.', id: 'Nama pengguna itu sudah dipakai.' },
  'bad-credentials': { en: 'Wrong email or password.', id: 'Email atau kata sandi salah.' },
  'weak-password': { en: 'Password must be at least 6 characters.', id: 'Kata sandi minimal 6 karakter.' },
  invalid: { en: 'Please check the form and try again.', id: 'Periksa kembali isian lalu coba lagi.' },
  'link-expired': {
    en: 'That link has expired or has already been used. Ask for a new one.',
    id: 'Link itu sudah kedaluwarsa atau sudah dipakai. Minta yang baru.',
  },
  'teacher-not-found': {
    en: 'No teacher has that username. Check the spelling, or leave it empty to study with Nunada.',
    id: 'Tidak ada guru dengan username itu. Periksa ejaannya, atau kosongkan untuk belajar bersama Nunada.',
  },
  unknown: { en: 'Something went wrong. Try again.', id: 'Terjadi kesalahan. Coba lagi.' },
}

export const hasSupabaseConfig =
  Boolean(import.meta.env.VITE_SUPABASE_URL) && Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY)
