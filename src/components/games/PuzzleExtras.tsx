import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../../app/store'
import { useI18n } from '../../i18n'
import { authPath } from '../../lib/nextpath'
import { formatClock, formatTime, isNewBest, toTenths, type Records } from '../../lib/puzzletimes'
import type { SaveState } from '../../lib/usePuzzleProgress'
import type { PlayClock } from '../../lib/useStopwatch'

/** What Nurikabe, Hashi, Tic-Tac-Logic, Sudoku and Sum Sudoku share around their boards: the clock, the time of a solve, the offer to sign in, where progress is kept, and the marks
 *  on the buttons of the puzzles. */

type T = (en: string, id: string) => string
const useT = (): { t: T; lang: string } => {
  const { lang } = useI18n()
  return { t: (en, id) => (lang === 'id' ? id : en), lang }
}

/** the time of the solve that was just made */
export interface Result {
  /** what the clock showed, in tenths of a second */
  shown: number
  /** the time that counts, or null (a hint was used) */
  counted: number | null
  /** the fastest time before this solve */
  before: number | null
}

export const resultOf = (ms: number, hinted: boolean, before: number | null): Result => {
  const shown = toTenths(ms)
  return { shown, counted: hinted ? null : shown, before }
}

/** the clock beside the name of the puzzle, the button that pauses it and the fastest time so far (Start and Resume are on the covered board) */
export function Clock({ clock, best, onToggle }: { clock: PlayClock; best: number | null; onToggle: () => void }) {
  const { t, lang } = useT()
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!clock.running) return
    const id = window.setInterval(() => setTick((v) => v + 1), 250)
    return () => window.clearInterval(id)
  }, [clock.running])
  const now = Math.floor(clock.watch.elapsed() / 100)
  return (
    <span className="pzgroup">
      <span className="pill pzclock" role="timer" aria-label={t('Time', 'Waktu')}>
        ⏱ {formatClock(now)}
      </span>
      {clock.state === 'running' && (
        <button type="button" className="btn soft sm pzbtn" onClick={onToggle}>
          ⏸ {t('Pause', 'Jeda')} <span className="small muted">P</span>
        </button>
      )}
      {best !== null && (
        <span className="small muted pzbest">
          {t('Fastest', 'Tercepat')} {formatTime(best, lang)}
        </span>
      )}
    </span>
  )
}

/** the board and its buttons: until Start is pressed, and while the clock is held, they are covered, so that nobody thinks about the puzzle without the time running */
export function PauseArea({ clock, onToggle, children }: { clock: PlayClock; onToggle: () => void; children: ReactNode }) {
  return (
    <div className={`pzarea${clock.covered ? ' covered' : ''}`}>
      <div className="pzcontent">{children}</div>
      {clock.covered && <Cover paused={clock.state === 'paused'} onToggle={onToggle} />}
    </div>
  )
}

function Cover({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  const { t } = useT()
  const button = useRef<HTMLButtonElement>(null)
  // Enter or Space starts (or resumes) at once; the page is not scrolled for it
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [paused])
  return (
    <div
      className="pzcover"
      onKeyDown={(e) => {
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault()
          onToggle()
        }
      }}
    >
      <p>{paused ? `⏸ ${t('Paused. The clock has stopped.', 'Dijeda. Jam berhenti.')}` : t('Ready? The board opens and the clock starts when you press Start.', 'Siap? Papan terbuka dan jam mulai berjalan saat kamu menekan Mulai.')}</p>
      <button type="button" className="btn" ref={button} onClick={onToggle}>
        ▶ {paused ? t('Resume', 'Lanjut') : t('Start', 'Mulai')}
      </button>
    </div>
  )
}

/** in the panel of a solved puzzle: the time, whether it is the fastest, where it is kept, and for a visitor the offer to sign in */
export function Solved({ result, save }: { result: Result | null; save: SaveState }) {
  const { t, lang } = useT()
  const { user, ready } = useStore()
  const { pathname } = useLocation()
  return (
    <div className="pzresult">
      {result && (
        <p className="pztime">
          ⏱ <b>{formatTime(result.shown, lang)}</b>{' '}
          {result.counted === null ? (
            <span>{t('You used a hint, so this time is not kept as a record.', 'Kamu memakai petunjuk, jadi waktu ini tidak dicatat sebagai rekor.')}</span>
          ) : isNewBest(result.counted, result.before) ? (
            <span className="pznew">{result.before === null ? t('Your first record!', 'Rekor pertamamu!') : t(`New record! Before: ${formatTime(result.before, lang)}`, `Rekor baru! Sebelumnya ${formatTime(result.before, lang)}`)}</span>
          ) : (
            <span>
              {t('Fastest', 'Tercepat')}: {formatTime(result.before ?? result.shown, lang)}
            </span>
          )}
        </p>
      )}
      {ready && !user ? (
        <div className="pzlogin">
          <p>{t('Sign in to keep your progress and fastest times in your account, not only in this browser, and to join the leaderboard.', 'Masuk untuk menyimpan progres dan waktu tercepatmu di akun, tidak hanya di browser ini, dan ikut papan peringkat.')}</p>
          <div className="chips">
            <Link className="btn sm" to={authPath(pathname)}>
              {t('Sign in', 'Masuk')}
            </Link>
            <Link className="btn ghost sm" to={authPath(pathname, 'signup')}>
              {t('Create an account', 'Daftar')}
            </Link>
          </div>
        </div>
      ) : user ? (
        <p className="small pzsaved">{saveText(save, t)}</p>
      ) : null}
    </div>
  )
}

const saveText = (save: SaveState, t: T): string =>
  save === 'saved'
    ? t('Your progress and fastest times are saved in your account.', 'Progres dan waktu tercepatmu tersimpan di akunmu.')
    : save === 'unsaved'
      ? t('Your account could not be reached: this is kept in this browser and sent later.', 'Akunmu belum bisa dihubungi: ini disimpan di browser ini dulu dan dikirim nanti.')
      : t('Saving to your account…', 'Menyimpan ke akunmu…')

/** under the list of puzzles: where progress is kept */
export function SaveNote({ save }: { save: SaveState }) {
  const { t } = useT()
  const { user } = useStore()
  const { pathname } = useLocation()
  return (
    <p className="small muted">
      {user ? (
        saveText(save, t)
      ) : (
        <>
          {t('Your progress and fastest times are kept in this browser.', 'Progres dan waktu tercepatmu disimpan di browser ini.')}{' '}
          <Link to={authPath(pathname)}>{t('Sign in to keep them in your account.', 'Masuk untuk menyimpannya di akun.')}</Link>
        </>
      )}
    </p>
  )
}

/** on the button of a puzzle: a check when it is solved, and its fastest time */
export function LevelTime({ records, id }: { records: Records; id: string }) {
  const time = records[id]
  return (
    <span className="pzlevel" aria-hidden="true">
      {id in records ? '✓' : ' '}
      {typeof time === 'number' ? ` ${formatClock(time)}` : ''}
    </span>
  )
}

/** what a screen reader hears on the button of a puzzle, after its number */
export const levelSpoken = (records: Records, id: string, lang: string): string => {
  if (!(id in records)) return ''
  const time = records[id]
  const solved = lang === 'id' ? ', selesai' : ', solved'
  return typeof time === 'number' ? `${solved}, ${lang === 'id' ? 'tercepat' : 'fastest'} ${formatTime(time, lang)}` : solved
}

/** asks before a Restart throws the attempt away (not after a solve, when there is nothing to lose) */
export function RestartConfirm({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  const { t } = useT()
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (box.current && !box.current.open) box.current.showModal()
  }, [])
  // closed first, so that the page can take the focus again
  const answer = (then: () => void) => () => {
    box.current?.close()
    then()
  }
  return (
    <dialog ref={box} className="pzconfirm" aria-labelledby="pzconfirm-title" onCancel={onNo} onKeyDown={(e) => e.stopPropagation()}>
      <strong id="pzconfirm-title">{t('Start over from the beginning?', 'Ulangi dari awal?')}</strong>
      <p className="small muted">{t('The board is cleared and the time goes back to 0.', 'Papan dikosongkan dan waktu kembali ke 0.')}</p>
      <div className="row">
        <button type="button" className="btn ghost" autoFocus onClick={answer(onNo)}>
          {t('Cancel', 'Batal')}
        </button>
        <button type="button" className="btn" onClick={answer(onYes)}>
          {t('Start over', 'Ulangi')}
        </button>
      </div>
    </dialog>
  )
}
