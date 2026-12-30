import { useSyncExternalStore } from 'react'
import { enableAudio, effectsAllowed, soundEnabled, subscribeSound, tap } from './soundEffects'

export default function Sound({ game = false }: { game?: boolean }) {
  const on = useSyncExternalStore(subscribeSound, game ? effectsAllowed : soundEnabled)
  return (
    <button type="button" className="sound" aria-label={game ? 'Game sound effects' : 'Sound effects'} aria-pressed={on}
      title={on ? 'Mute effects' : 'Enable effects'} onClick={() => { enableAudio(!on); if (!on) tap() }}>
      <svg viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l6-5v16l-6-5H3Z" fill="currentColor" />
        <path d={on ? 'M17 8q3 4 0 8M20 4q7 8 0 16' : 'm18 10 5 5m0-5-5 5'} />
      </svg>
    </button>
  )
}
