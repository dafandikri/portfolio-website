import { useSyncExternalStore } from 'react'

// Matches the breakpoints where the sticky gate releases into document flow.
const query = '(max-width: 860px), (max-height: 720px), (prefers-reduced-motion: reduce)'

function subscribe(listener: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

export function useStaticLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
