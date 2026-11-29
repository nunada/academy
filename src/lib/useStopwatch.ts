import { useCallback, useEffect, useRef } from 'react'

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
