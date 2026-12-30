import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Sound from '../components/Sound'
import Street from './Street'
import { finish, grab, useMusic } from './audio'
import { tap, tone } from '../components/soundEffects'
import Leaderboard from './Leaderboard'
import ArcadeMark from './ArcadeMark'
import './Climb.css'

const directions = ['Left', 'Up', 'Right']
const bestKey = 'ea.climb.best'
const newRoute = () => Math.floor(Math.random() * 3)
const start = () => ({ score: 0, over: false, lane: 1, route: [0, 1, 2, newRoute()], deadline: 0 })

function savedBest() {
  try {
    const n = Number(localStorage.getItem(bestKey))
    return Number.isInteger(n) && n >= 0 && n <= 9999 ? n : 0
  } catch { return 0 }
}

// Original 24 px sprite. The grip hand and trailing foot alternate on each move.
function Climber({ score }: { score: number }) {
  return (
    <svg key={score} viewBox="0 0 26 35" shapeRendering="crispEdges" aria-hidden="true">
      <g transform={score % 2 ? 'translate(26 0) scale(-1 1)' : undefined}>
        <path fill="#171b35" d="M4 0h4v10h3v2h7v3h3v-4h4v8h-2v2h-6v5h-2v3h2v3h-2v2H9v-4h2v-4H7v2H1v-5h2v-3h5v-4H5v-4H3V1h1z" />
        <path fill="#eb905c" d="M4 2h3v9h2v4H6v-3H4zm17 11h3v5h-3z" />
        <path fill="#f8bb7d" d="M4 1h3v4H4zm17 11h3v3h-3Z" />
        <path fill="#445482" d="M4 21h11v5h-2v-3H6v2H4zm8 4h2v5h-2z" />
        <path fill="#fff7dc" d="M6 12h4v2h7v2h4v2h-5v-1H9v-2H6zm3 7h7v2H9z" />
        <path fill="#fb592c" d="M15 21h4v5h-4z" />
        <path fill="#ffd344" d="M3 26h4v1H3zm8 6h4v1h-4z" />
      </g>
      <path fill="#131932" d="M9 3h2V2h4v1h3v2h2v6h-2v2h-2v2h-6v-2H8V5h1Z" />
      <path fill="#f3a673" d="M15 8h4v4h-3v1h-3v-3h2z" />
      <path fill="#4c3a47" d="M10 5h3v1h-3zm5-1h2v2h-2z" />
      <path fill="#161935" d="M16 8h5v3h-5zm-3 1h3v1h-3z" />
      <path fill="#c9f2ff" d="M17 9h2v1h-2z" />
    </svg>
  )
}

function Grip({ lane, gold }: { lane: number; gold: boolean }) {
  return (
    <svg viewBox="0 0 34 22" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#18223a" d="M2 6h3V4h4V2h15v2h5v3h3v3h2v7h-3v3H20v2H8v-2H3v-3H0V9h2z" />
      <path fill="currentColor" d="M4 7h3V5h4V4h12v2h5v2h2v3h2v5h-4v2H18v2h-8v-2H5v-2H2v-5h2z" />
      <path fill="#fff" opacity=".55" d="M7 7h4V5h10v2H11v2H7z" />
      <path fill="#220e43" opacity=".3" d="M4 13h4v2h9v-1h7v-2h5V9h1v2h2v5h-4v2H18v2h-8v-2H5v-2H4z" />
      {gold ? <path fill="#161935" transform={`rotate(${(lane - 1) * 90} 17 11)`} d="M16 5h2v2h2v2h2v2h-3v5h-4v-5h-3V9h2V7h2z" />
        : <path fill="#172343" d="M11 12h3v3h-3z" />}
    </svg>
  )
}

export default function Climb({ missing, embedded = false }: { missing: boolean; embedded?: boolean }) {
  const wall = useRef<HTMLElement>(null)
  const Container = embedded ? 'div' : 'main'
  const Title = embedded ? 'h2' : 'h1'
  const [run, setRun] = useState(start)
  const [best, setBest] = useState(savedBest)
  const [record, setRecord] = useState(false)
  const [paused, setPaused] = useState(false)
  const [feedback, setFeedback] = useState('')
  const { score, lane, over, route, deadline } = run
  const target = route[0]!
  const limit = (points: number) => Math.max(510, Math.round(3450 * .923 ** points + 320))

  const active = Boolean(deadline && !over && !paused)
  const { music, toggleMusic, begin } = useMusic(active)

  useEffect(() => {
    if (over) finish(record)
  }, [over, record])

  function move(next: number) {
    if (over || paused) return
    if (!score) begin()
    if (next !== target || (deadline && performance.now() >= deadline)) {
      setRun({ ...run, over: true })
      return
    }
    const points = score + 1
    grab(next, points)
    if (points > best) {
      setRecord(true)
      setBest(points)
      try { localStorage.setItem(bestKey, String(points)) } catch { /* Private browsing. */ }
    }
    setRun({
      score: points, lane: next, route: [...route.slice(1), newRoute()],
      deadline: performance.now() + limit(points), over: points === 9999,
    })
  }

  function retry() {
    tap()
    setRecord(false)
    setRun(start())
  }

  function resume() {
    begin()
    tone(587, 0, .17, .07, 784)
    setRun({ ...run, deadline: performance.now() + limit(score) })
    setPaused(false)
  }

  // Don't let a scroll away from the game cost the player a move.
  useEffect(() => {
    if (!active || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && entry.intersectionRatio < .25) setPaused(true)
    }, { threshold: .25 })
    observer.observe(wall.current!)
    return () => observer.disconnect()
  }, [active])

  // No clock before the first grab. Leaving the tab pauses play.
  useEffect(() => {
    if (over || !deadline || paused) return
    const timer = setTimeout(() => setRun(prev => ({ ...prev, over: true })), deadline - performance.now())
    const pause = () => setPaused(true)
    const visibility = () => { if (document.hidden) pause() }
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [deadline, over, paused])

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable], .scores-panel')) return
      if (embedded) {
        const box = wall.current?.getBoundingClientRect()
        if (!box || box.bottom < 0 || box.top > window.innerHeight) return
        if (!wall.current?.contains(document.activeElement) &&
          (box.top < -20 || box.bottom > window.innerHeight + 20 ||
            (document.activeElement !== document.body && document.activeElement?.id !== 'climb'))) return
      }
      const direction = directions.findIndex(d => 'Arrow' + d === event.key)
      if (direction >= 0) {
        event.preventDefault()
        move(direction)
      } else if (event.key === ' ' && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault()
        if (over) retry()
        else if (paused) resume()
        else if (score) setPaused(true)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  return (
    <Container className={embedded ? 'climb climb--footer' : 'climb climb--page'}>
      {!embedded && <header>
        <a href="/">← Portfolio</a>
        {missing && <strong>404 · Off route</strong>}
      </header>}
      <div className="arcade">
        <Street score={score} paused={paused} />
        <div className="game-title">
          <Title>
            <span className="visually-hidden">{missing ? '404 · Off route' : 'Jakarta Climb'}</span>
            <ArcadeMark />
          </Title>
          {missing && <p className="visually-hidden">Page not found</p>}
        </div>
        <section className="crag" aria-label="Bouldering game" ref={wall} tabIndex={0}>
          <div className="scoreline">
            <span>Holds <b key={score}>{score}</b></span>
            <div className="game-audio">
              <Sound game />
              {active && <button type="button" onClick={() => { tap(); setPaused(true) }} aria-label="Pause climb">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h5v16H5zm9 0h5v16h-5z" /></svg>
              </button>}
              <button type="button" aria-pressed={music} title={music ? 'Mute music' : 'Enable music'}
                aria-label="Game music" onClick={toggleMusic}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <path d="M8 5v10H4v2H2v4h2v1h5v-2h2V9l8-2v6h-4v1h-2v5h2v1h5v-2h2V2z" />
                  {!music && <path d="M2 2l20 20" stroke="currentColor" strokeWidth="2.5" />}
                </svg>
              </button>
            </div>
            <span>Best <b>{best}</b></span>
          </div>
          <div className="face">
            <div className="grip-time" aria-hidden="true" style={{ '--grip-time': limit(score) + 'ms' } as CSSProperties}>
              <div key={score} className={score && !over && !paused ? 'counting' : ''} />
            </div>
            {route.map((gold, i) => (
              <div key={i + score} className="course" style={{'--row': i} as CSSProperties}>
                {directions.map((name, x) => {
                  const grip = <Grip lane={x} gold={gold === x} />
                  return i ? <span key={name} className={gold === x ? 'gold' : ''}>{grip}</span> : (
                    <button key={name} className={gold === x ? 'gold' : ''} type="button"
                      aria-label={name + (gold === x ? ' gold hold' : ' hold')} disabled={over || paused}
                      tabIndex={-1} onClick={() => move(x)}>{grip}</button>
                  )
                })}
              </div>
            ))}
            <div className="climber" style={{ '--lane': lane } as CSSProperties}><Climber score={score} /></div>
            {score > 0 && <i key={score} className="chalk-puff" aria-hidden="true" style={{ '--lane': lane } as CSSProperties} />}
            {(over || paused) && <div className="finish">
              <strong>{paused ? 'Paused' : score === 9999 ? 'Summit!' : 'You slipped!'}</strong>
              {over && record && <b className="new-best">★ New best ★</b>}
              {over && <span>{score} {score === 1 ? 'hold' : 'holds'}</span>}
              <button type="button" onClick={paused ? resume : retry}>{paused ? 'Resume' : 'Climb again'}</button>
            </div>}
          </div>
          <p role="status">{over ? (feedback ? <a href="#high-scores" className="run-result">{feedback}</a> : 'Try another route.') : paused ? 'Take a breather.' :
            score > 0 && score % 10 === 0 ? <strong key={score}>{score} holds! Keep going.</strong> :
            <>Grab the lowest gold hold.<span className="visually-hidden"> Next move {directions[target]}.</span></>}</p>
          <div className="pad">
            {directions.map((name, i) => <button type="button" key={name} disabled={over || paused}
              aria-label={name} onClick={() => move(i)}>
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style={{rotate: (i - 1) * 90 + 'deg'}}>
                <path d="M8 1h4v3h3v3h3v4h-6v8H8v-8H2V7h3V4h3z" />
              </svg>
            </button>)}
          </div>
          <a className="score-notice" href="#high-scores">{!over && <span>Scores post under a nickname. </span>}High scores &amp; sharing ↓</a>
        </section>
        <div id="high-scores" onFocusCapture={() => { if (score && !over) setPaused(true) }}>
          <Leaderboard best={best} result={over ? score : undefined} onFeedback={setFeedback} />
        </div>
      </div>
      {embedded && <a className="arcade__top" href="#home" aria-label="Return to the top">
        <svg viewBox="0 0 12 13" width="20" height="22" fill="currentColor" aria-hidden="true">
          <path d="M5 0h2v2h2v2h2v2h1v2H8v5H4V8H0V6h1V4h2V2h2Z" />
        </svg>
      </a>}
    </Container>
  )
}
