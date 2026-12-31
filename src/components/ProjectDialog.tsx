import { useId, useLayoutEffect, useRef, useState } from 'react'
import { fragment, projectId } from '../links'
import CopyLink from './CopyLink'
import type { Project } from '../data/schema'
import { techStackData } from '../data/skills'
import { awardsData } from '../data/awards'
import { toolLogo } from './tools'
import Organization from './Organization'
import ProjectFeatures from './ProjectFeatures'
import { ProjectMark } from './Marks'
import { Arrow } from './Ink'
import { tap } from './soundEffects'
import { projectMedia, type ProjectMedia } from './projectMedia'
import './ProjectDialog.css'

const techNames: Record<string, string> = {
  ...Object.fromEntries(Object.values(techStackData).flat().map(({ icon, name }) => [icon, name])),
  three: 'Three.js',
  'cannon-es': 'cannon-es',
  cloudflare: 'Cloudflare',
}

function TechStack({ tools }: { tools: Project['techStack'] }) {
  return (
    <p className="project-dialog__stack">
      <span className="visually-hidden">Tech stack</span>
      {tools.map(tool => {
        const logo = toolLogo(tool)
        return (
          <span className="project-dialog__tool" key={tool}>
            {logo ? <img src={logo} alt="" width="19" height="19" /> : (
              <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                {tool === 'cannon-es'
                  ? <path d="M2 6h5M1 10h4m-2 4h4m12-4a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
                  : <path d="m10 1 8 4.5v9L10 19l-8-4.5v-9zM2 5.5l8 4.6 8-4.6M10 10v9" />}
              </svg>
            )}
            {techNames[tool] ?? tool}
          </span>
        )
      })}
    </p>
  )
}

function ProjectLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${children} (opens in a new tab)`}>
      {children} <Arrow />
    </a>
  )
}

function LivePortfolio({ label }: { label: string }) {
  const [step, setStep] = useState(0)
  const replies = [label, 'You’re on it!', 'Still here.', 'Déjà vu?']
  return (
    <button className="live-portfolio" type="button" data-here={step > 0}
      onClick={() => { setStep(current => (current + 1) % replies.length); tap() }}>
      <span aria-live="polite">{replies[step]}</span>
      {step === 0 ? <Arrow /> : (
        <svg key={step} width="21" height="21" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" />
          <path d="M7.5 14c1.8 4.4 7.2 4.4 9 0M8.5 8.5v1.4m5.5-.2q1.5-2 3 0" />
        </svg>
      )}
    </button>
  )
}

function ProjectScreen({ media }: { media: ProjectMedia }) {
  return (
    <figure className="project-dialog__screen">
      {media.kind === 'image' ? (
        <img src={media.src} alt={media.alt} />
      ) : 'youtubeId' in media ? (
        <iframe title={media.label} allowFullScreen loading="lazy"
          allow="encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          src={`https://www.youtube-nocookie.com/embed/${media.youtubeId}?playsinline=1&rel=0`}
        />
      ) : (
        <video
          controls
          playsInline
          preload="none"
          src={media.src}
          poster={media.poster}
          aria-label={media.label}
        />
      )}
      {'youtubeId' in media && <figcaption>Narrated by Praya</figcaption>}
    </figure>
  )
}

type ProjectDialogProps = { project: Project; onClose: () => void }

export default function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const media = projectMedia(project.image)
  const [title, longName] = project.title.split(' — ')
  const award = awardsData.find(item => item.projectTitle === project.title)
  const coverage = award?.coverage
  const references = project.references ?? []
  const sources = coverage && !references.some(ref => ref.href === coverage.href)
    ? [coverage, ...references] : references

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
        <h2 id={titleId} tabIndex={-1} aria-label={project.title}><ProjectMark name={project.image} />{title}</h2>
        <CopyLink href={'#' + projectId(project)} label={project.title} />
        <button type="button" onClick={onClose} aria-label="Close project">
          <svg aria-hidden="true" width="52" height="52" viewBox="0 0 52 52">
            <path fill="currentColor" d="M50 25c0 13-10 24-25 25C12 51 2 44 2 29 2 14 14 3 32 2 44 1 50 10 50 25Z" />
            <path d="m18 18 16 16M34 18 18 34" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="project-dialog__sheet">
        <p className="project-dialog__context">
          <span>{project.year}</span> {project.context}
          {project.liveLabel === 'Private deployment' && <span>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <rect x="3.5" y="8" width="13" height="10" rx="2" />
              <path d="M6.5 8V6a3.5 3.5 0 1 1 7 0v2M10 12v2" />
            </svg>
            Private deployment
          </span>}
        </p>
        <div className="project-dialog__intro">
          {media && <ProjectScreen media={media} />}
          <div>
            <h3>{longName ?? project.subtitle}</h3>
            <p>{project.description}</p>
            <TechStack tools={project.techStack} />
            {(project.liveLink !== '#' || project.repoLink !== '#') && <div className="project-dialog__links">
              {project.image === 'portfolio_project' ? (
                <LivePortfolio label={project.liveLabel} />
              ) : project.liveLink !== '#' ? (
                <ProjectLink href={project.liveLink}>{project.liveLabel}</ProjectLink>
              ) : null}
              {project.repoLink !== '#' && <ProjectLink href={project.repoLink}>Source code</ProjectLink>}
            </div>}
          </div>
        </div>
        <ProjectFeatures features={project.features} />
        {award && <div className="project-dialog__result">
          <a href={'#' + fragment('awards', award.title)}>
            <Organization name={award.issuer.asset} />
            <span><strong>{award.title}</strong>{award.event}</span>
            <Arrow />
          </a>
          <ProjectLink href={award.recapUrl}>{award.recapLabel}</ProjectLink>
        </div>}
        {sources.length > 0 && (
          <div className="evidence">
            {sources.map(ref => ref.href.startsWith('/#')
              ? <a key={ref.href} href={ref.href.slice(1)}>{ref.label} <Arrow /></a>
              : <ProjectLink key={ref.href} href={ref.href}>{ref.label}</ProjectLink>)}
          </div>
        )}
      </div>
    </dialog>
  )
}
