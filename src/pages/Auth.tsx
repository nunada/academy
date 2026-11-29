import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../app/store'
import { useI18n } from '../i18n'
import { getBackend } from '../lib/backends'
import { AuthError, authErrors } from '../lib/db'
import { safeNext } from '../lib/nextpath'

export default function Auth() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('mode')
  const mode: 'signup' | 'signin' | 'reset' = asked === 'signup' ? 'signup' : asked === 'reset' ? 'reset' : 'signin'
  const { signIn, signUp, mode: backendMode } = useStore()
  const { t, lang } = useI18n()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  /** Who is signing up. A teacher account has to be approved by an admin before it can see a class. */
  const [role, setRole] = useState<'learner' | 'teacher'>('learner')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** Set once a reset has been asked for. Says the same thing whether or not
   *  the address has an account — see requestPasswordReset. */
  const [sent, setSent] = useState<{ localLink?: string } | null>(null)
  /** Set once sign-up has succeeded but no session exists yet — the email
   *  confirmation case. See the comment in store.tsx's signUp. */
  const [awaitingConfirm, setAwaitingConfirm] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'reset') {
        setSent(await getBackend().requestPasswordReset(email))
      } else if (mode === 'signup') {
        const { needsConfirmation } = await signUp({ email, password, username, displayName, role })
        setAwaitingConfirm(needsConfirmation)
      } else {
        await signIn(email, password)
      }
    } catch (err) {
      const code = err instanceof AuthError ? err.code : 'unknown'
      setError(authErrors[code][lang])
    } finally {
      setBusy(false)
    }
  }

  /** the address of another form of this page, which keeps where to go back to afterwards */
  const goTo = (other?: 'signup' | 'reset') => {
    const next = safeNext(params.get('next'))
    setParams({ ...(other ? { mode: other } : {}), ...(next ? { next } : {}) })
  }
  const swap = () => {
    setAwaitingConfirm(false)
    goTo(mode === 'signup' ? undefined : 'signup')
  }
  const backToSignIn = () => {
    setAwaitingConfirm(false)
    goTo()
  }

  const judul = awaitingConfirm
    ? t('signupConfirmTitle')
    : mode === 'signup'
      ? t('authTitleUp')
      : mode === 'reset'
        ? t('resetTitle')
        : t('authTitleIn')
  const sub_ = awaitingConfirm
    ? ''
    : mode === 'signup'
      ? t('authSubUp')
      : mode === 'reset'
        ? t('resetSub')
        : t('authSubIn')

  return (
    <main className="page narrow" style={{ maxWidth: 440 }}>
      <div className="card" style={{ marginTop: 28 }}>
        <h1 style={{ fontSize: '1.5rem' }}>{judul}</h1>
        {sub_ && <p className="muted small">{sub_}</p>}

        {backendMode === 'local' && !awaitingConfirm && (
          <div className="banner">
            <span>⚠️</span>
            <span>{t('localModeNote')}</span>
          </div>
        )}

        {awaitingConfirm ? (
          <>
            <div className="verdict ok" style={{ marginBottom: 14 }}>
              {t('signupConfirmBody')}
              {role === 'teacher' && <> {t('teacherConfirmNote')}</>}
            </div>
            <p className="small muted center" style={{ marginTop: 16, marginBottom: 0 }}>
              <button className="btn ghost sm" type="button" onClick={backToSignIn}>
                ← {t('signIn')}
              </button>
            </p>
          </>
        ) : sent ? (
          <>
            <div className="verdict ok" style={{ marginBottom: 14 }}>
              {t('resetSentBody')}
            </div>
            {sent.localLink && (
              <p className="small muted">
                {t('resetLocalNote')} <Link to={sent.localLink}>{t('resetLocalOpen')}</Link>
              </p>
            )}
          </>
        ) : (
          <>
            <form onSubmit={submit}>
              {mode === 'signup' && (
                <>
                  <fieldset className="field rolepick" style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
                    <legend style={{ padding: 0, marginBottom: 6 }}>{t('signUpAs')}</legend>
                    <div className="chips" style={{ margin: 0 }}>
                      {(['learner', 'teacher'] as const).map((r) => (
                        <button key={r} type="button" className={`chip ${role === r ? 'on' : ''}`} aria-pressed={role === r} onClick={() => setRole(r)}>
                          {r === 'learner' ? t('asStudent') : t('asTeacher')}
                        </button>
                      ))}
                    </div>
                    {role === 'teacher' && <small className="muted">{t('teacherSignupNote')}</small>}
                  </fieldset>
                  <label className="field">
                    <span>{t('username')}</span>
                    <input
                      type="text"
                      value={username}
                      required
                      minLength={3}
                      maxLength={24}
                      pattern="[A-Za-z0-9_.]+"
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                    />
                    <small className="muted">{t('usernameHint')}</small>
                  </label>
                  <label className="field">
                    <span>{t('displayName')}</span>
                    <input
                      type="text"
                      value={displayName}
                      required
                      maxLength={40}
                      onChange={(e) => setDisplayName(e.target.value)}
                      autoComplete="name"
                    />
                  </label>
                </>
              )}

              <label className="field">
                <span>{t('email')}</span>
                <input
                  type="email"
                  value={email}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </label>

              {mode !== 'reset' && (
                <label className="field">
                  <span>{t('password')}</span>
                  <input
                    type="password"
                    value={password}
                    required
                    minLength={6}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  />
                  {mode === 'signup' && <small className="muted">{t('passwordHint')}</small>}
                </label>
              )}

              {error && (
                <div className="verdict no" style={{ marginBottom: 14 }}>
                  {error}
                </div>
              )}

              <button className="btn wide" disabled={busy}>
                {busy ? t('working') : mode === 'signup' ? t('signUp') : mode === 'reset' ? t('resetSend') : t('signIn')}
              </button>
            </form>

            {mode === 'signin' && (
              <p className="small center" style={{ marginTop: 12, marginBottom: 0 }}>
                <button className="btn ghost sm" type="button" onClick={() => goTo('reset')}>
                  {t('forgotPassword')}
                </button>
              </p>
            )}

            {mode === 'reset' ? (
              <p className="small muted center" style={{ marginTop: 16, marginBottom: 0 }}>
                <button className="btn ghost sm" type="button" onClick={backToSignIn}>
                  ← {t('signIn')}
                </button>
              </p>
            ) : (
              <p className="small muted center" style={{ marginTop: 16, marginBottom: 0 }}>
                {mode === 'signup' ? t('haveAccount') : t('noAccount')}{' '}
                <button className="btn ghost sm" type="button" onClick={swap}>
                  {mode === 'signup' ? t('signIn') : t('signUp')}
                </button>
              </p>
            )}
          </>
        )}
      </div>

      <p className="center small muted" style={{ marginTop: 18 }}>
        <Link to="/">← {t('appName')}</Link>
      </p>
    </main>
  )
}
