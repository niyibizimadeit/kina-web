import { useSyncExternalStore } from 'react'

/* instructions.md §16: under 700 phone; 700–1099 tablet (phone design, centred, ≤ 560 px);
   1100 and up computer. The same numbers live in app.css as --breakpoint-tab / --breakpoint-desk. */
export const TABLET_MIN_WIDTH = 700
export const DESKTOP_MIN_WIDTH = 1100
export const TABLET_QUERY = `(min-width: ${TABLET_MIN_WIDTH}px)`
export const DESKTOP_QUERY = `(min-width: ${DESKTOP_MIN_WIDTH}px)`

export type Layout = 'phone' | 'computer'

function subscribe(callback: () => void): () => void {
  const media = window.matchMedia(DESKTOP_QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

function getSnapshot(): Layout {
  return window.matchMedia(DESKTOP_QUERY).matches ? 'computer' : 'phone'
}

export function useLayout(): Layout {
  return useSyncExternalStore(subscribe, getSnapshot, () => 'phone')
}

export function layoutOf(width: number): 'phone' | 'tablet' | 'computer' {
  if (width >= DESKTOP_MIN_WIDTH) return 'computer'
  if (width >= TABLET_MIN_WIDTH) return 'tablet'
  return 'phone'
}
