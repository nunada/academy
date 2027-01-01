import { useEffect, useRef } from 'react'

export type SwipeDir = 'up' | 'down' | 'left' | 'right'

/** how far a finger travels, in CSS pixels, before it counts as a swipe and not as a tap */
export const SWIPE_MIN = 22

/** The direction of a finger that has moved by (dx, dy), or null while it is too short or too close to a diagonal to tell.
 *  `ended` is for a finger that has just been lifted: nothing more will come, so the longer side decides. */
export function swipeDir(dx: number, dy: number, ended = false): SwipeDir | null {
  const ax = Math.abs(dx)
  const ay = Math.abs(dy)
  const long = Math.max(ax, ay)
  if (long < SWIPE_MIN || ax === ay) return null
  if (!ended && long < 1.4 * Math.min(ax, ay)) return null
  return ax > ay ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'
}

/** Listens for one-finger swipes on a whole element, buttons and text included. One swipe is one call, made as soon as the direction is clear.
 *  A tap still presses what is under it; a swipe that begins on a button does not. `skip` leaves a touch to the browser, for scrolling or when the game is over.
 *  With `repeat`, a finger that stays on the glass can go on: every new stretch of it is another call (for a snake that is steered without lifting the finger). */
export function useSwipe(find: () => HTMLElement | null, onSwipe: (dir: SwipeDir) => void, skip: (target: Element) => boolean, repeat = false) {
  const now = useRef({ find, onSwipe, skip, repeat })
  useEffect(() => {
    now.current = { find, onSwipe, skip, repeat }
  })
  useEffect(() => {
    const el = now.current.find()
    if (!el) return
    let from: { id: number; x: number; y: number } | null = null
    let done = false
    const start = (e: TouchEvent) => {
      // a second finger is a pinch, not a swipe
      const p = e.touches.length === 1 ? e.touches[0] : null
      from = p && e.target instanceof Element && !now.current.skip(e.target) ? { id: p.identifier, x: p.clientX, y: p.clientY } : null
      done = false
    }
    const track = (e: TouchEvent, ended: boolean) => {
      if (!from) return
      const p = [...e.changedTouches].find((c) => c.identifier === from!.id)
      if (!p) return
      const again = now.current.repeat
      const dir = done && !again ? null : swipeDir(p.clientX - from.x, p.clientY - from.y, ended && !done)
      if (dir) {
        done = true
        if (again) from = { id: from.id, x: p.clientX, y: p.clientY }
      }
      // without this the page would scroll, or the button under the finger would be pressed
      if ((!ended || done) && e.cancelable) e.preventDefault()
      if (ended) from = null
      if (dir) now.current.onSwipe(dir)
    }
    const moveOn = (e: TouchEvent) => track(e, false)
    const end = (e: TouchEvent) => track(e, true)
    const cancel = () => {
      from = null
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', moveOn, { passive: false })
    el.addEventListener('touchend', end, { passive: false })
    el.addEventListener('touchcancel', cancel)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', moveOn)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', cancel)
    }
  }, [])
}
