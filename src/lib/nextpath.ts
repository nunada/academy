/** Where to go after signing in, as asked in the address (`/auth?next=/permainan/hashi`). Only a plain path of this site is accepted: it starts with one slash (two would
 *  name another site) and holds letters, digits, "-", "_" and "/" only. Anything else gives null, and the visitor goes to the usual page. */
export const safeNext = (next: unknown): string | null => (typeof next === 'string' && next.length <= 200 && /^\/(?!\/)[A-Za-z0-9_/-]*$/.test(next) ? next : null)

/** the address of the sign-in (or sign-up) page that comes back to `path` */
export const authPath = (path: string, mode: 'signin' | 'signup' = 'signin'): string => {
  const q = new URLSearchParams()
  if (mode === 'signup') q.set('mode', 'signup')
  const next = safeNext(path)
  if (next) q.set('next', next)
  const s = q.toString()
  return s ? `/auth?${s}` : '/auth'
}
