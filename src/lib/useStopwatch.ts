import { useCallback, useEffect, useRef, useState } from 'react'

export interface Stopwatch {
  /** milliseconds counted so far */
  elapsed: () => number
  /** back to nothing (it goes on counting if it was counting) */
  reset: () => void
}

/** A clock that counts while `running` is true and the page can be seen: it stops while the tab is hidden or the screen is off. It does not redraw anything by itself;
 *  the part that shows it reads `elapsed()` when it likes. */
export function useStopwatch(running: boolean, startAt = 0): Stopwatch {
  const total = useRef(startAt)
  const since = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    const stop = () => {
      if (since.current === null) return
      total.current += performance.now() - since.current
      since.current = null
    }
    const start = () => {
      if (since.current === null && document.visibilityState !== 'hidden') since.current = performance.now()
    }
    const seen = () => (document.visibilityState === 'hidden' ? stop() : start())
    start()
    document.addEventListener('visibilitychange', seen)
    return () => {
      document.removeEventListener('visibilitychange', seen)
      stop()
    }
  }, [running])

  const elapsed = useCallback(() => total.current + (since.current === null ? 0 : performance.now() - since.current), [])
  const reset = useCallback(() => {
    total.current = 0
    if (since.current !== null) since.current = performance.now()
  }, [])
  const watch = useRef<Stopwatch>({ elapsed, reset })
  return watch.current
}

export interface PlayClock {
  watch: Stopwatch
  /** not begun (no move yet), counting, held by the player, or over (the puzzle is solved) */
  state: 'ready' | 'running' | 'paused' | 'done'
  running: boolean
  /** the board may not be seen: the attempt has not begun, or the player holds the clock */
  covered: boolean
  /** the one button: begin, hold, go on */
  toggle: () => void
  /** a new attempt: nothing counted, not begun */
  reset: () => void
}

/** The clock of one attempt at a puzzle. It begins when the player presses Start, which is also when the board is first shown; the player can hold it, which covers the
 *  board again; it also stops while the page cannot be seen, and for good when the puzzle is solved. */
export function usePlayClock(solved: boolean, resume?: { elapsed: number }): PlayClock {
  // a puzzle that is picked up again (after the screen went off, say) comes back held, with the time it had
  const [begun, setBegun] = useState(!!resume)
  const [held, setHeld] = useState(!!resume)
  const running = begun && !held && !solved
  const watch = useStopwatch(running, resume?.elapsed ?? 0)
  return {
    watch,
    running,
    state: solved ? 'done' : held ? 'paused' : begun ? 'running' : 'ready',
    covered: !solved && (!begun || held),
    toggle: () => {
      if (solved) return
      if (!begun) setBegun(true)
      else setHeld((v) => !v)
    },
    reset: () => {
      watch.reset()
      setBegun(false)
      setHeld(false)
    },
  }
}
