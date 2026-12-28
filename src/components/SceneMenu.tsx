import { useEffect, useRef, useState } from 'react'
import { sections, visibleSection } from '../sceneNavigation'
import { contact } from '../data/contact'
import home from '../assets/img/scene-index/home.jpg'
import experience from '../assets/img/scene-index/experience.jpg'
import projects from '../assets/img/scene-index/projects.jpg'
import awards from '../assets/img/scene-index/awards.jpg'
import slate from '../assets/img/scene-index/contact.jpg'
import './SceneMenu.css'

const frames = { home, experience, projects, awards, contact: slate }
const resume = contact.find((entry) => entry.role === 'Resume')
const email = contact.find((entry) => entry.role === 'Email')

export default function SceneMenu() {
  const menu = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [current, setCurrent] = useState<keyof typeof frames>('home')

  useEffect(() => {
    const button = trigger.current
    // The opening links already provide navigation on a phone. Reveal the
    // fixed shortcut once the monogram scrolls away, also on a restored page.
    const update = () => button?.toggleAttribute('data-scrolled', window.scrollY > 64)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="scene-menu"
        aria-haspopup="dialog"
        aria-label="Scenes"
        aria-controls="scene-index"
        onClick={() => {
          setCurrent(visibleSection())
          menu.current?.showModal()
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 8h20v12H2zM2 8l-.6-3.1L21 1l.6 3.1zM2 12h20M6 8l3 4m4-4 3 4M7 4l-2 3.4M14 2.5l-2 3.7" />
        </svg>
        <span>Scenes</span>
      </button>
      <dialog
        ref={menu}
        id="scene-index"
        className="scene-index"
        aria-labelledby="scene-index-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) menu.current?.close()
        }}
      >
        <div className="scene-index__sheet">
          <header>
            <h2 id="scene-index-title">Scene selection</h2>
            <button type="button" aria-label="Close scenes" onClick={() => menu.current?.close()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5" /></svg>
            </button>
          </header>
          <nav aria-label="Jump to a scene">
            {sections.map(({ id, label }, i) => (
              <a key={id} href={'#' + id} aria-current={id === current ? 'location' : undefined}
                onClick={() => menu.current?.close()}>
                <small aria-hidden="true">0{i + 1}</small>
                <img src={frames[id]} alt="" width="80" height="48" loading="lazy" />
                {label}
                {id === current ? <span aria-hidden="true">Here</span> :
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>}
              </a>
            ))}
          </nav>
          <footer>
            {email && <a href={email.href}>Email me</a>}
            {resume && (
              <a href={resume.href} target="_blank" rel="noopener noreferrer">
                Résumé (PDF)
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            )}
          </footer>
        </div>
      </dialog>
    </>
  )
}
