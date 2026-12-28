import './ScrollCue.css'

export default function ScrollCue({ ready }: { ready: boolean }) {
  return (
    <a
      className={`scroll-cue${ready ? ' is-ready' : ''}`}
      href="#experience"
      aria-label="Continue to experience"
    >
      <svg
        width="26" height="26" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
        strokeLinejoin="round" aria-hidden="true"
      >
        <path d="M12 4v16m-6-6 6 6 6-6" />
      </svg>
    </a>
  )
}
