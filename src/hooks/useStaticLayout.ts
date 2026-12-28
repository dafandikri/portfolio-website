import { useSyncExternalStore } from 'react'

function mediaPreference(query: string) {
  function subscribe(listener: () => void) {
    const media = window.matchMedia(query)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }

  const matches = () => window.matchMedia(query).matches

  return function usePreference() {
    return useSyncExternalStore(subscribe, matches)
  }
}

const reducedMotion = '(prefers-reduced-motion: reduce)'
export const useReducedMotion = mediaPreference(reducedMotion)

// Match the breakpoints where the sticky gate releases into document flow.
export const useStaticLayout = mediaPreference(
  `(max-width: 860px), (max-height: 720px), ${reducedMotion}`,
)
