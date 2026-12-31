import { useState } from 'react'
import { projectsData } from '../data/projects'
import { awardsData } from '../data/awards'
import type { Project } from '../data/schema'
import { projectId } from '../links'
import { projectCardTitle, projectMedia } from './projectMedia'
import { ProjectMark, Rosette } from './Marks'
import { Arrow, Hold } from './Ink'
import { tap } from './soundEffects'
import './Work.css'

const stills = import.meta.glob<string>('../assets/img/*_landscape.webp', {
  eager: true, import: 'default',
})
const featured = projectsData.filter(project => project.featured)
const more = projectsData.filter(project => !project.featured)

interface WorkProps {
  onSelect: (project: Project) => void
}

function ProjectPrint({ project, onSelect }: WorkProps & { project: Project }) {
  const media = projectMedia(project.image)
  const award = awardsData.find(item => item.projectTitle === project.title)
  const still = stills[`../assets/img/${project.image}_landscape.webp`] ?? (media?.kind === 'video' ? media.poster : undefined)
  const [preview, setPreview] = useState(false)
  const [ready, setReady] = useState(false)

  function start() {
    if (media?.kind === 'video' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPreview(true)
    }
  }

  function stop() {
    setPreview(false)
    setReady(false)
  }

  return (
    <button className="project-print" id={projectId(project)} type="button" aria-haspopup="dialog" data-art={project.image}
      aria-label={`${projectCardTitle(project.title)} — ${project.subtitle}`}
      aria-description={award && `${award.title} at ${award.event}`}
      onPointerEnter={event => { if (event.pointerType === 'mouse') start() }}
      onPointerLeave={stop} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) start() }}
      onBlur={stop} onClick={() => { stop(); onSelect(project) }}>
      {still && <span className="project-still">
        <img alt="" src={still} loading="lazy" />
        {preview && media?.kind === 'video' && <video className={ready ? 'playing' : undefined}
          src={media.previewSrc} aria-hidden="true" autoPlay muted loop playsInline onPlaying={() => setReady(true)} />}
      </span>}
      {award && <span className="work-award" data-issuer={award.issuer.asset} aria-hidden="true">
        <span>{award.title}</span><Rosette name={project.image} />
      </span>}
      <ProjectMark name={project.image} />
      <span className="project-label">
        <strong>{projectCardTitle(project.title)}</strong>
        <span>{project.subtitle}</span>
      </span>
      <Arrow />
    </button>
  )
}

export default function Work({ onSelect }: WorkProps) {
  const [expanded, setExpanded] = useState(false)
  return (
    <section className="chapter work" id="projects" aria-label="Selected work">
      <h2 className="headline" id="work-title" aria-label="Selected work">Selected work<Hold shape={2} color={1} /></h2>
      <div className="gallery">
        {featured.map(project => <ProjectPrint key={project.title} project={project} onSelect={onSelect} />)}
      </div>
      <details className="more-projects disclosure" onToggle={event => setExpanded(event.currentTarget.open)}>
        <summary onClick={() => tap()}>{expanded ? 'Show fewer projects' : 'See more projects'} <span className="plus" aria-hidden="true" /></summary>
        {more.map(project => <ProjectPrint key={project.title} project={project} onSelect={onSelect} />)}
      </details>
    </section>
  )
}
