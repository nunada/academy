import { useSyncExternalStore } from 'react'

/** A phone: narrow, or turned on its side (little height). The games take the whole screen here. */
export const COMPACT_QUERY = '(max-width: 640px), (max-height: 500px)'

const subscribe = (change: () => void) => {
  const m = window.matchMedia(COMPACT_QUERY)
  m.addEventListener('change', change)
  return () => m.removeEventListener('change', change)
}

export const useCompactScreen = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(COMPACT_QUERY).matches,
    () => false,
  )
