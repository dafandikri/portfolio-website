import { useRef } from 'react'
import { projectsData } from '../data/projects'
import type { Project } from '../data/schema'
import { projectCardTitle } from './scenes/projectMedia'
import { Arrow, PencilCircle } from './Ink'
import './Work.css'

const stills = import.meta.glob<string>('../assets/img/*_landscape.webp', {
  eager: true, import: 'default',
})
const featured = projectsData.filter(project => project.featured)
const archive = projectsData.filter(project => !project.featured)

function Reel() {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)

  function play() {
    dialog.current?.showModal()
    // Start in the click handler so mobile browsers retain the user gesture.
    // Native controls remain available if playback is blocked.
    void video.current?.play().catch(() => {})
  }

  return (
    <>
      <button type="button" className="watch" aria-haspopup="dialog" onClick={play}>
        <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true">
          <path d="M4 2q0-1 1.6-.3L18 9.1q1.2.9 0 1.8L5.6 18.3Q4 19 4 18Z" />
        </svg>
        Watch reel <PencilCircle />
      </button>
      <dialog className="reel" ref={dialog} aria-label="Selected work reel"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}
        onClose={() => {
          video.current?.pause()
          if (video.current) video.current.currentTime = 0
        }}>
        <div>
          <button type="button" onClick={() => dialog.current?.close()}>Close <span aria-hidden="true">×</span></button>
          <video ref={video} preload="none" playsInline controls src="/selected-work.mp4"
            aria-label="Silent reel of Bursawatch, SIRA, Boulder Coach and the archived Interbio website" />
        </div>
      </dialog>
    </>
  )
}

interface WorkProps {
  onSelect: (project: Project) => void
}

function ProjectPrint({ project, onSelect }: WorkProps & { project: Project }) {
  const still = stills[`../assets/img/${project.image}_landscape.webp`]
  return (
    <button className="project-print" type="button" aria-haspopup="dialog" onClick={() => onSelect(project)}>
      {still && <span className="project-still"><img alt="" src={still} loading="lazy" /></span>}
      <span className="project-label">
        <strong>{projectCardTitle(project.title)}</strong>
        <span>{project.subtitle}</span>
      </span>
      <Arrow />
    </button>
  )
}

export default function Work({ onSelect }: WorkProps) {
  return (
    <section className="chapter work" id="projects" aria-labelledby="work-title">
      <div className="work__heading">
        <h2 className="headline" id="work-title">Selected work</h2>
        <Reel />
      </div>
      <div className="gallery">
        {featured.map(project => <ProjectPrint key={project.title} project={project} onSelect={onSelect} />)}
      </div>
      <details className="archive disclosure">
        <summary>Project archive <span className="plus" aria-hidden="true" /></summary>
        {archive.map(project => <ProjectPrint key={project.title} project={project} onSelect={onSelect} />)}
      </details>
    </section>
  )
}
