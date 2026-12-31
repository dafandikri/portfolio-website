import { useEffect, useRef, useState } from 'react'
import { card } from '../data/card'
import { PencilCircle, ProfileLinks } from './Ink'
import Sound from './Sound'
import { tap } from './soundEffects'
import './BoxOffice.css'

export function Masthead() {
  return (
    <header id="home" className="masthead">
      <a className="monogram" href="#home" aria-label="Erdafa Andikri home">ea<span>.</span></a>
      <nav aria-label="Main" onClick={event => { if ((event.target as Element).closest('a')) tap() }}>
        <a href="#projects">Work<PencilCircle /></a>
        <a href="#about">About<PencilCircle /></a>
        <a href="#experience">Experience<PencilCircle /></a>
        <a href="#awards">Awards<PencilCircle /></a>
        <a href="#contact">Contact<PencilCircle /></a>
        <Sound />
      </nav>
    </header>
  )
}

function Holds() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current!
    if (!window.ResizeObserver) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    function load() {
      void import('./holds/render').then(({ mountHolds }) => {
        if (!cancelled) cleanup = mountHolds(root)
      }).catch(() => { /* Keep the montage playable if canvas is unavailable. */ })
    }
    // Give the walkthrough priority when the first view is a shared project.
    const dialog = document.querySelector('dialog[open]')
    if (dialog) dialog.addEventListener('close', load, { once: true })
    else load()
    return () => {
      cancelled = true
      dialog?.removeEventListener('close', load)
      cleanup?.()
    }
  }, [])
  return (
    <div className="holds" ref={ref}>
      <button aria-label="Drop climbing holds" />
      <button aria-label="Drop climbing holds" tabIndex={-1} />
      <button aria-label="Drop climbing holds" tabIndex={-1} />
    </div>
  )
}

function Montage() {
  const film = useRef<HTMLVideoElement>(null)
  const pausedByUser = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = film.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    function sync() {
      if (visible && !document.hidden && !motion.matches && !pausedByUser.current) {
        void video.play().catch(() => {})
      } else if (!video.paused) video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      sync()
    }, { threshold: .15 })
    observer.observe(video)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  function toggle() {
    tap()
    const video = film.current!
    pausedByUser.current = !video.paused
    if (video.paused) void video.play().catch(() => {})
    else video.pause()
  }

  return (
    <div className="film">
      <button className="montage" aria-label={playing ? 'Pause montage' : 'Play montage'}
        aria-describedby="montage-description" onClick={toggle}>
        <video ref={film} muted playsInline loop preload="none" poster="/portrait.webp?v=3"
          src="/montage.mp4?v=4" aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        <span className="playback">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M4 3h3.4v12H4zm6.6 0H14v12h-3.4z' : 'M4 2 16 9 4 16Z'} />
          </svg>
        </span>
      </button>
      <Holds />
      <span id="montage-description" className="visually-hidden">
        A silent film of Erdafa bouldering, friends at a climbing competition, and the SIRA, Bursawatch and Talk-Active teams with their awards.
      </span>
    </div>
  )
}

export default function BoxOffice() {
  const [first, last] = card.name.split(' ')
  return (
    <section aria-labelledby="name" className="intro">
      <div className="billing">
        <h1 id="name"><span>{first}</span>{' '}<span>{last}</span></h1>
        <p>{card.role} in <span>Jakarta</span></p>
        <div className="profile-links">
          <ProfileLinks />
        </div>
      </div>
      <Montage />
    </section>
  )
}
