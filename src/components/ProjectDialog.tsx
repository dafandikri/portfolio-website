import { useId, useLayoutEffect, useRef } from 'react'
import type { Project } from '../data/schema'
import { techStackData } from '../data/skills'
import { projectMedia, type ProjectMedia } from './scenes/projectMedia'
import './ProjectDialog.css'

const techNames: Record<string, string> = {
  ...Object.fromEntries(Object.values(techStackData).flat().map(({ icon, name }) => [icon, name])),
  fastapi: 'FastAPI',
  gitlab: 'GitLab',
  nextjs: 'Next.js',
  playwright: 'Playwright',
  postgresql: 'PostgreSQL',
  supabase: 'Supabase',
  typescript: 'TypeScript',
  vitest: 'Vitest',
}

function ProjectLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${children} (opens in a new tab)`}>
      {children}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2.5 13.5 13 3m-9 0h9v9" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </a>
  )
}

function ProjectScreen({ media, project }: { media: ProjectMedia; project: Project }) {
  const still = media.kind === 'image'
  const archive = project.image === 'portfolio_project' || project.image === 'interbio_project'
  return (
    <figure className="project-dialog__screen">
      {still ? (
        <img src={media.src} alt={media.alt} />
      ) : (
        <video
          controls
          playsInline
          preload="none"
          src={media.detailSrc ?? media.src}
          poster={media.poster}
          aria-label={media.label}
        />
      )}
      <figcaption>
        {still ? 'Product still' : archive ? 'Archive walkthrough' : 'Walkthrough'}
        <ProjectLink href={media.src}>
          {still ? 'Full image' : media.detailSrc ? 'HD launch film' : 'Open video'}
        </ProjectLink>
      </figcaption>
    </figure>
  )
}

type ProjectDialogProps = { project: Project; onClose: () => void }

export default function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const media = projectMedia(project.image)

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    // Close while the dialog is still mounted so the browser restores focus
    // to the project that opened it, including when React unmounts this view.
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="project-dialog__bar">
        <span>{project.year} · {project.context}</span>
        <button type="button" onClick={onClose} aria-label="Close project">
          Close
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
            <path d="m3 3 14 14M17 3 3 17" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </div>
      <div className="project-dialog__sheet">
        <h2 id={titleId}>{project.title}</h2>
        <div className="project-dialog__intro">
          {media && <ProjectScreen media={media} project={project} />}
          <div>
            <p>{project.description}</p>
            <h3 className="project-dialog__label">Tech stack</h3>
            <p>{project.techStack.map((tech) => techNames[tech] ?? tech).join(', ')}</p>
            <div className="project-dialog__links">
              {project.liveLink !== '#' ? (
                <ProjectLink href={project.liveLink}>{project.liveLabel}</ProjectLink>
              ) : (
                <span>{project.liveLabel === 'Unavailable' ? 'Live site unavailable' : project.liveLabel}</span>
              )}
              {project.repoLink !== '#' && <ProjectLink href={project.repoLink}>Source code</ProjectLink>}
            </div>
          </div>
        </div>
        <details className="disclosure">
          <summary>Project details <span className="plus" aria-hidden="true" /></summary>
          <ol>
            {project.features.map((feature) => <li key={feature}>{feature}</li>)}
          </ol>
        </details>
      </div>
    </dialog>
  )
}
