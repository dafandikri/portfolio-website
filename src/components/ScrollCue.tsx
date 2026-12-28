import './ScrollCue.css'

export default function ScrollCue({ ready }: { ready: boolean }) {
  return (
    <a
      className={`scroll-cue${ready ? ' is-ready' : ''}`}
      href="#experience"
      data-play-intro=""
      aria-label="Continue to experience"
    >
      <span className="scroll-cue__play">Scroll to animate</span>
      <span className="scroll-cue__skip">Scroll to explore</span>
      <svg
        width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
        strokeLinejoin="round" aria-hidden="true"
      >
        <path d="M12 4v16m-6-6 6 6 6-6" />
      </svg>
    </a>
  )
}
