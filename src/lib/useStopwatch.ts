import { useCallback, useEffect, useRef, useState } from 'react'

export interface Stopwatch {
  /** milliseconds counted so far */
  elapsed: () => number
  /** back to nothing (it goes on counting if it was counting) */
  reset: () => void
}

/** A clock that counts while `running` is true and the page can be seen: it stops while the tab is hidden or the screen is off. It does not redraw anything by itself;
 *  the part that shows it reads `elapsed()` when it likes. */
export function useStopwatch(running: boolean): Stopwatch {
  const total = useRef(0)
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
  /** held by the player: the board is covered */
  paused: boolean
  /** a move was made: the clock begins with the first one */
  start: () => void
  /** the one button: begin, hold, go on */
  toggle: () => void
  /** a new attempt: nothing counted, not begun */
  reset: () => void
}

/** The clock of one attempt at a puzzle. It begins with the first move (or the button), not when the puzzle is opened; the player can hold it; it also stops while the page
 *  cannot be seen, and for good when the puzzle is solved. */
export function usePlayClock(solved: boolean): PlayClock {
  const [begun, setBegun] = useState(false)
  const [held, setHeld] = useState(false)
  const running = begun && !held && !solved
  const watch = useStopwatch(running)
  return {
    watch,
    running,
    state: solved ? 'done' : held ? 'paused' : begun ? 'running' : 'ready',
    paused: held && !solved,
    start: () => setBegun(true),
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
