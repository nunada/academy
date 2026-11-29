import { useSyncExternalStore } from 'react'
import { WIDE_QUERY } from './gridview'

const subscribe = (change: () => void) => {
  const m = window.matchMedia(WIDE_QUERY)
  m.addEventListener('change', change)
  return () => m.removeEventListener('change', change)
}

/** Is the screen wide enough for a rectangle to lie on its side? Follows the window as it is resized or turned. */
export const useWideScreen = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  )
