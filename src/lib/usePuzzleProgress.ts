import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../app/store'
import { getBackend } from './backends'
import { cleanRecords, merge, readRecords, timesOf, without, type PuzzleGame, type Records } from './puzzletimes'

/** Where the solved puzzles and fastest times of one game are kept.
 *
 *  This browser always gets a solve first, under `key` (the list of solved ids) and `key.times`. Signed out, that is all. Signed in, everything is sent to the account,
 *  which answers with all it has; what it has confirmed is then moved out of the browser's own list into a copy under the account's id, so that the next person to sign in on
 *  this browser does not get it. If the account cannot be reached (no network, or a database that has not had supabase/puzzles.sql run), nothing is moved: the solves stay
 *  in the browser and are sent the next time. */

export type SaveState =
  /** signed out: kept in this browser */
  | 'guest'
  | 'saving'
  /** the account has everything */
  | 'saved'
  /** signed in, but the account could not be reached: kept in this browser for now */
  | 'unsaved'

const read = (k: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null')
  } catch {
    return null
  }
}
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* a private window: the game works the same without saved progress */
  }
}
const readGuest = (key: string, ids: readonly string[]): Records => readRecords(read(key), read(`${key}.times`), ids)
const writeGuest = (key: string, r: Records) => {
  write(key, Object.keys(r))
  write(`${key}.times`, timesOf(r))
}
const accountKey = (key: string, uid: string): string => `${key}.account.${uid}`
const readAccount = (key: string, uid: string | null, ids: readonly string[]): Records => (uid ? cleanRecords(read(accountKey(key, uid)), ids) : {})

export function usePuzzleProgress(game: PuzzleGame, key: string, ids: readonly string[]) {
  const { user } = useStore()
  const uid = user?.id ?? null
  // what is in memory too, so that a browser that stores nothing still remembers while the page is open
  const guest = useRef<Records | null>(null)
  if (guest.current === null) guest.current = readGuest(key, ids)
  const account = useRef<{ uid: string | null; records: Records }>({ uid: null, records: {} })
  if (account.current.uid !== uid) account.current = { uid, records: readAccount(key, uid, ids) }
  const who = useRef(uid)
  who.current = uid
  const [save, setSave] = useState<SaveState>(uid ? 'saving' : 'guest')
  const [, setVersion] = useState(0)
  const redraw = () => setVersion((v) => v + 1)

  const sync = useCallback(async () => {
    if (!uid) return
    const send = merge(account.current.records, readAccount(key, uid, ids), guest.current ?? {}, readGuest(key, ids))
    setSave('saving')
    const answer = await getBackend().syncPuzzles(uid, game, send)
    if (who.current !== uid) return
    if (!answer) {
      setSave('unsaved')
      return
    }
    const saved = cleanRecords(answer, ids)
    const mine = merge(account.current.records, readAccount(key, uid, ids), saved)
    account.current = { uid, records: mine }
    write(accountKey(key, uid), mine)
    // only what the account has confirmed leaves the browser's own list: a solve made while the answer was on its way stays, and goes next time
    const rest = without(merge(guest.current ?? {}, readGuest(key, ids)), saved)
    guest.current = rest
    writeGuest(key, rest)
    setSave('saved')
    redraw()
  }, [uid, game, key, ids])

  useEffect(() => {
    guest.current = merge(readGuest(key, ids), uid ? (guest.current ?? {}) : {})
    if (uid) void sync()
    else setSave('guest')
    redraw()
  }, [uid, sync, key, ids])

  const records: Records = uid ? merge(account.current.records, guest.current) : guest.current

  /** a puzzle was solved, with its time in tenths of a second, or with null when no time counts */
  const record = useCallback(
    (id: string, time: number | null) => {
      const next = merge(guest.current ?? {}, readGuest(key, ids), { [id]: time })
      guest.current = next
      writeGuest(key, next)
      redraw()
      void sync()
    },
    [key, ids, sync],
  )

  return { records, record, save }
}
