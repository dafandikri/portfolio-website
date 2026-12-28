import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { projectsData } from '../../data/projects'
import type { Project } from '../../data/schema'
import { useInView } from '../../hooks/useInView'
import boulderCoachLogo from '../../assets/img/favicon/boulder-coach.svg'
import interbioLogo from '../../assets/img/favicon/interbio.png'
import monaraLogo from '../../assets/img/favicon/monara.svg'
import siraLogo from '../../assets/img/favicon/sira.png'
import talkActiveLogo from '../../assets/img/favicon/talkactive.png'
import bursawatchLogo from '../../assets/img/favicon/bursawatch.svg'
import KatoPerch from '../KatoPerch'
import { projectCardTitle, projectMedia, type ProjectMedia } from './projectMedia'
import './ParkScene.css'

type ContainmentStyle = CSSProperties & Record<`--${string}`, string>

export function ProjectMediaView({
  media,
  mode = 'preview',
  active = true,
  startAt = 0,
}: {
  media: ProjectMedia | null
  mode?: 'preview' | 'detail'
  active?: boolean
  startAt?: number
}) {
  const [videoRef, inView] = useInView<HTMLVideoElement>('240px')
  const [videoStatus, setVideoStatus] = useState<'loading' | 'playing' | 'paused' | 'error'>('loading')
  const autoPlayAttemptedRef = useRef(false)

  useEffect(() => {
    if (media?.kind !== 'video') return
    const video = videoRef.current
    if (!video) return

    const shouldPlay = mode === 'detail' || (active && inView)
    if (shouldPlay) return
    // A preview that leaves the viewport is deliberately unloaded. Reset only
    // that automatic attempt so it can start again on re-entry; detail mode
    // never reaches this branch, so a visitor's explicit pause is respected.
    autoPlayAttemptedRef.current = false
    if (!video.currentSrc && !video.getAttribute('src')) return
    video.pause()
    video.removeAttribute('src')
    video.load()
  }, [active, inView, media, mode, videoRef])

  useEffect(() => {
    if (media?.kind !== 'video') return
    autoPlayAttemptedRef.current = false
    setVideoStatus('loading')
  }, [media, mode])

  if (!media) {
    return (
      <span className="park__media-placeholder" aria-label="Project media not added yet">
        Feed unavailable
      </span>
    )
  }

  if (mode === 'preview' && media.kind === 'image') {
    return (
      <img
        className="park__media-file park__media-file--preview"
        src={media.src}
        alt=""
        loading="lazy"
        decoding="async"
      />
    )
  }

  if (media.kind === 'video') {
    const shouldLoad = mode === 'detail' || (active && inView)
    // Reserve the small loops for the grid. In the larger player the product
    // UI needs to stay legible, including when the browser enters fullscreen.
    const source = mode === 'detail' ? media.detailSrc ?? media.src : media.previewSrc ?? media.src

    return (
      <>
        <video
          ref={videoRef}
          className={`park__media-file park__media-file--${mode}`}
          src={shouldLoad ? source : undefined}
          poster={media.poster}
          aria-label={media.label}
          autoPlay
          loop
          muted
          playsInline
          controls={mode === 'detail'}
          controlsList={mode === 'detail' ? 'noremoteplayback' : undefined}
          disablePictureInPicture={mode === 'detail'}
          disableRemotePlayback={mode === 'detail'}
          preload={mode === 'detail' ? 'auto' : 'none'}
          onLoadedMetadata={(event) => {
            if (mode === 'detail' && startAt > 0) event.currentTarget.currentTime = startAt
          }}
          onCanPlay={(event) => {
            if (autoPlayAttemptedRef.current) return
            autoPlayAttemptedRef.current = true
            void event.currentTarget.play().catch(() => setVideoStatus('paused'))
          }}
          onPlaying={() => setVideoStatus('playing')}
          onPause={() => setVideoStatus('paused')}
          onError={() => setVideoStatus('error')}
        />

        {mode === 'detail' && videoStatus !== 'playing' ? (
          <button
            type="button"
            className="park__media-play"
            aria-label={videoStatus === 'error' ? 'Walkthrough video unavailable' : 'Play project walkthrough'}
            disabled={videoStatus === 'error'}
            onClick={() => {
              const video = videoRef.current
              if (!video) return
              void video.play().catch(() => setVideoStatus('error'))
            }}
          >
            {videoStatus === 'loading'
              ? 'Loading walkthrough…'
              : videoStatus === 'error'
                ? 'Video unavailable'
                : 'Play walkthrough'}
          </button>
        ) : null}
      </>
    )
  }

  return (
    <img
      className={`park__media-file park__media-file--${mode}`}
      src={media.src}
      alt={media.alt}
      loading="eager"
      decoding="async"
    />
  )
}

function projectTarget(link: string) {
  return link.startsWith('http') ? { target: '_blank', rel: 'noreferrer noopener' } : {}
}

interface ProjectLogo {
  src: string
  label: string
  subtitle: string
}

const PROJECT_LOGOS: Readonly<Partial<Record<string, ProjectLogo>>> = {
  bursawatch_project: { src: bursawatchLogo, label: 'Bursawatch', subtitle: 'Market research' },
  monara_project: { src: monaraLogo, label: 'Monara', subtitle: 'AI spending journal' },
  sira_project: { src: siraLogo, label: 'SIRA', subtitle: 'Invoice reminders' },
  boulder_project: { src: boulderCoachLogo, label: 'Boulder Coach', subtitle: 'Climbing plans' },
  talkactive_project: { src: talkActiveLogo, label: 'Talk-Active', subtitle: 'Speaking practice' },
  portfolio_project: { src: '/favicon.svg', label: 'Erdafa Andikri portfolio', subtitle: 'Interactive site' },
  interbio_project: { src: interbioLogo, label: 'Interbio', subtitle: 'Website redesign' },
}

function ProjectLogoPlaque({ project, placement }: {
  project: Project
  placement: 'paddock' | 'detail'
}) {
  const logo = PROJECT_LOGOS[project.image]
  if (!logo) return null

  const className = `park__project-logo park__project-logo--${placement}`
  // Once inside a project the labelled action below its title owns the link.
  if (placement === 'detail' || project.liveLink === '#') {
    return (
      <span className={`${className} park__project-logo--static`}>
        <img src={logo.src} alt={placement === 'detail' ? '' : `${logo.label} logo`} />
      </span>
    )
  }

  return (
    <a
      className={`${className} park__project-logo--linked`}
      href={project.liveLink}
      {...projectTarget(project.liveLink)}
      aria-label={`Visit ${logo.label} (opens in a new tab)`}
      title={`Visit ${logo.label}`}
    >
      <img src={logo.src} alt="" />
    </a>
  )
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <p className="park__links">
      {project.liveLink === '#' ? (
        <span className="park__private">{project.liveLabel}</span>
      ) : (
        <a className="park__link" href={project.liveLink} {...projectTarget(project.liveLink)}>
          {project.liveLabel}
          <svg viewBox="0 0 18 18" aria-hidden="true">
            <path d="M4 14 14 4M5 4h9v9" />
          </svg>
        </a>
      )}
      {project.repoLink !== '#' && (
        <a className="park__link" href={project.repoLink} {...projectTarget(project.repoLink)}>
          <svg className="park__source-icon" viewBox="0 0 18 18" aria-hidden="true">
            <path d="m6.2 4.2-4 4.8 4 4.8M11.8 4.2l4 4.8-4 4.8M10.5 2.5l-3 13" />
          </svg>
          Source
        </a>
      )}
    </p>
  )
}

function ProjectTitle({ title }: { title: string }) {
  const [name, subtitle] = title.split(' — ')
  return (
    <h3 id="project-detail-title" className="park__detail-title" aria-label={title}>
      {name}
      {subtitle && <small>{subtitle}</small>}
    </h3>
  )
}

const featuredProjects = projectsData.filter((project) => project.featured)
const archivedProjects = projectsData.filter((project) => !project.featured)
const techLabels: Readonly<Record<string, string>> = { nextjs: 'Next.js', tailwind: 'Tailwind CSS' }
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
export const PADDOCK_OPEN_MS = 120

/**
 * Full containment paddocks replace the old overlapping card hand.
 * Every featured project remains visible inside a timber-and-steel paddock.
 * The enclosures sit in the same lush visitor-park world as the rest of the
 * island rather than reading as windows inside a computer interface.
 */
export default function ParkScene({ active = true }: { active?: boolean }) {
  const [openingIndex, setOpeningIndex] = useState<number | null>(null)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [previewsPaused, setPreviewsPaused] = useState(() => window.matchMedia(reducedMotionQuery).matches)
  const [detailStartAt, setDetailStartAt] = useState(0)
  const detailRef = useRef<HTMLDivElement>(null)
  const archiveRef = useRef<HTMLDetailsElement>(null)
  const openingTimerRef = useRef<number | null>(null)
  const openingVideoRef = useRef<HTMLVideoElement | null>(null)
  const openingTriggerRef = useRef<HTMLButtonElement | null>(null)
  const hadOpenPaddockRef = useRef(false)
  const openProject = openIndex === null ? null : featuredProjects[openIndex]!
  const openMedia = openProject ? projectMedia(openProject.image) : null

  useEffect(() => {
    const archive = archiveRef.current
    if (!archive) return
    if (!active) {
      archive.open = false
      return
    }

    // The archive overlays part of the grid. Moving on to a different control
    // must leave its focus ring and the project underneath fully visible.
    const dismiss = (event: Event) => {
      if (archive.open && event.target instanceof Node && !archive.contains(event.target)) {
        archive.open = false
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [active])

  useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery)
    const followPreference = () => setPreviewsPaused(preference.matches)
    preference.addEventListener('change', followPreference)
    return () => preference.removeEventListener('change', followPreference)
  }, [])

  const clearOpeningTimer = () => {
    if (openingTimerRef.current === null) return
    window.clearTimeout(openingTimerRef.current)
    openingTimerRef.current = null
  }

  const closePaddock = () => {
    clearOpeningTimer()
    setOpeningIndex(null)
    setOpenIndex(null)
  }

  const inspectPaddock = (index: number, button: HTMLButtonElement) => {
    if (openingIndex !== null || openIndex !== null) return

    const selectedMedia = projectMedia(featuredProjects[index]!.image)
    openingTriggerRef.current = button
    openingVideoRef.current = button.querySelector('video')
    // A short highlight loop and the complete launch tell different parts of
    // the story. Start the full recording at its beginning rather than carrying
    // a timestamp from that loop into unrelated footage.
    const detailTime = () => selectedMedia?.kind === 'video' && selectedMedia.detailSrc
      && selectedMedia.detailSrc !== selectedMedia.previewSrc
      ? 0
      : openingVideoRef.current?.currentTime ?? 0
    const reducedMotion = window.matchMedia(reducedMotionQuery).matches
    if (reducedMotion) {
      setDetailStartAt(detailTime())
      setOpenIndex(index)
      return
    }

    setOpeningIndex(index)
    openingTimerRef.current = window.setTimeout(() => {
      setDetailStartAt(detailTime())
      setOpenIndex(index)
      setOpeningIndex(null)
      openingTimerRef.current = null
    }, PADDOCK_OPEN_MS)
  }

  useEffect(() => {
    if (openIndex === null && openingIndex === null) return

    detailRef.current?.focus({ preventScroll: true })
    const containDialogFocus = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (document.fullscreenElement) return
        if (openingTimerRef.current !== null) {
          window.clearTimeout(openingTimerRef.current)
          openingTimerRef.current = null
        }
        setOpeningIndex(null)
        setOpenIndex(null)
        return
      }

      if (event.key !== 'Tab' || !detailRef.current) return
      const focusable = Array.from(detailRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
      )).filter((element) => !element.hasAttribute('inert'))
      if (focusable.length === 0) {
        event.preventDefault()
        detailRef.current.focus({ preventScroll: true })
        return
      }

      const first = focusable[0]!
      const last = focusable[focusable.length - 1]!
      if (event.shiftKey && (document.activeElement === first || document.activeElement === detailRef.current)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', containDialogFocus)
    return () => window.removeEventListener('keydown', containDialogFocus)
  }, [openIndex, openingIndex])

  useEffect(() => {
    if (openIndex === null) return

    const body = document.body
    const scrollX = window.scrollX
    const scrollY = window.scrollY
    const lockedProperties = [
      'position',
      'top',
      'right',
      'left',
      'width',
      'overflow',
      'overscroll-behavior',
      'padding-right',
    ] as const
    const previousBodyStyles = lockedProperties.map((property) => ({
      property,
      value: body.style.getPropertyValue(property),
      priority: body.style.getPropertyPriority(property),
    }))

    /* Freezing the body keeps the dossier anchored to the selected paddock.
       Overflow alone is not enough on touch browsers, where the page can still
       rubber-band into the overlapping Awards runway behind the modal. */
    body.style.setProperty('position', 'fixed')
    body.style.setProperty('top', `${-scrollY}px`)
    body.style.setProperty('left', `${-scrollX}px`)
    body.style.setProperty('right', '0')
    body.style.setProperty('width', '100%')
    body.style.setProperty('overflow', 'hidden')
    body.style.setProperty('overscroll-behavior', 'none')

    const viewportWidth = document.documentElement.clientWidth
    const scrollbarWidth = viewportWidth > 0 ? Math.max(0, window.innerWidth - viewportWidth) : 0
    if (scrollbarWidth > 0) {
      const bodyPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0
      body.style.setProperty('padding-right', `${bodyPadding + scrollbarWidth}px`)
    }

    return () => {
      previousBodyStyles.forEach(({ property, value, priority }) => {
        if (value) body.style.setProperty(property, value, priority)
        else body.style.removeProperty(property)
      })
      // Restore the exact browsing position after closing a project.
      const root = document.documentElement
      const previousScrollBehavior = root.style.getPropertyValue('scroll-behavior')
      const previousScrollBehaviorPriority = root.style.getPropertyPriority('scroll-behavior')
      root.style.setProperty('scroll-behavior', 'auto', 'important')
      window.scrollTo(scrollX, scrollY)
      if (previousScrollBehavior) {
        root.style.setProperty(
          'scroll-behavior',
          previousScrollBehavior,
          previousScrollBehaviorPriority,
        )
      } else {
        root.style.removeProperty('scroll-behavior')
      }
    }
  }, [openIndex])

  useEffect(() => {
    if (openIndex !== null) {
      hadOpenPaddockRef.current = true
      return
    }
    if (!hadOpenPaddockRef.current) return
    hadOpenPaddockRef.current = false
    openingTriggerRef.current?.focus({ preventScroll: true })
  }, [openIndex])

  useEffect(() => () => {
    if (openingTimerRef.current !== null) window.clearTimeout(openingTimerRef.current)
  }, [])

  return (
    <section
      id="projects"
      className={`park${openProject ? ' is-inspecting' : ''}`}
      aria-labelledby="projects-heading"
    >
      <header className="park__header">
        <p className="park__kicker">Isla Nublar · Night shift</p>
        <h2 id="projects-heading" className="park__heading" aria-label="Projects">
          Project Paddocks
        </h2>
      </header>

      <ul className="park__grid" aria-label="Featured project paddocks">
        {featuredProjects.map((project, index) => {
          const isOpen = openIndex === index
          const isOpening = openingIndex === index
          const media = projectMedia(project.image)
          const style: ContainmentStyle = { '--deploy-delay': `${index * 90}ms` }

          return (
            <li
              key={project.title}
              className={`park__containment${isOpen ? ' is-open' : ''}${isOpening ? ' is-opening' : ''}`}
              style={style}
            >
              <button
                type="button"
                className="park__containment-unit"
                aria-label={`${project.title}, project ${String(index + 1).padStart(2, '0')}`}
                aria-haspopup="dialog"
                aria-expanded={isOpen || isOpening}
                aria-busy={isOpening}
                onClick={(event) => inspectPaddock(index, event.currentTarget)}
              >
                <span className="park__lintel">
                  <span className="park__serial">Project {String(index + 1).padStart(2, '0')}</span>
                  <span className="park__hazard" aria-hidden="true" />
                  <span className="park__status">
                    <span className="park__lamp" aria-hidden="true" />
                    {isOpening ? 'Opening' : isOpen ? 'Access' : 'Secure'}
                  </span>
                </span>

                <span className="park__cell">
                  <span className="park__media">
                    <ProjectMediaView media={media} active={active && openIndex === null && !previewsPaused} />
                  </span>
                  <span className="park__fence" aria-hidden="true">
                    {Array.from({ length: 9 }, (_, bar) => <i key={bar} />)}
                  </span>
                </span>

                <span className="park__sill">
                  <span className="park__plaque-copy">
                    <strong>{projectCardTitle(project.title)}</strong>
                    <small>{PROJECT_LOGOS[project.image]?.subtitle ?? project.context}</small>
                  </span>
                  <svg className="park__open-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 12h17m-7-7 7 7-7 7" />
                  </svg>
                </span>

                <span className="park__pylons" aria-hidden="true"><i /><i /></span>
              </button>
              <ProjectLogoPlaque project={project} placement="paddock" />
              {/* Rendered after the button on purpose: the hover rule that
                  changes his pose uses a general sibling combinator. */}
              {project.title === 'Talk-Active' && <KatoPerch />}
            </li>
          )
        })}
      </ul>

      <div className="park__controls">
        <details
          ref={archiveRef}
          className="park__archive"
          onKeyDown={(event) => {
            if (event.key === 'Escape') event.currentTarget.open = false
          }}
        >
          <summary>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="park__archive-chevron" d="M4 16 12 8 20 16" />
              <path className="park__archive-dismiss" d="M5 5l14 14M5 19 19 5" />
            </svg>
            Archive projects <span>{String(archivedProjects.length).padStart(2, '0')}</span>
          </summary>
          <ul>
            {archivedProjects.map((project) => (
              <li key={project.title}>
                <strong>{project.title}</strong>
                <small>{project.year} · {project.context}</small>
              </li>
            ))}
          </ul>
        </details>
        <button type="button" className="park__toggle" onClick={() => setPreviewsPaused(!previewsPaused)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={previewsPaused ? 'M3 2v12l10-6Z' : 'M3 2h3v12H3zm7 0h3v12h-3z'} />
          </svg>
          {previewsPaused ? 'Play previews' : 'Pause previews'}
        </button>
      </div>

      {openProject && openIndex !== null && (
        <>
          <button
            type="button"
            className="park__detail-backdrop"
            aria-label="Close project details"
            tabIndex={-1}
            onClick={closePaddock}
          />
          <div
            ref={detailRef}
            className="park__detail"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
            tabIndex={-1}
          >
            <header className="park__detail-bar">
              <p className="park__detail-feed-label">
                Project {String(openIndex + 1).padStart(2, '0')} · {openProject.year}
              </p>
              <button
                type="button"
                className="park__detail-close"
                aria-label="Return to paddocks"
                title="Return to paddocks"
                onClick={closePaddock}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 5l14 14M5 19 19 5" />
                </svg>
              </button>
            </header>

            <div className="park__detail-media">
              <div className="park__detail-viewport">
                <ProjectMediaView media={openMedia} mode="detail" startAt={detailStartAt} />
              </div>
              <div className="park__media-links">
                {openMedia ? (
                  <a
                    className="park__media-expand"
                    href={openMedia.src}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={openMedia.kind === 'video'
                      ? 'Open HD walkthrough video in a new tab'
                      : 'Open full project preview in a new tab'}
                  >
                    {openMedia.kind === 'video' ? (
                      <svg className="park__media-link-icon" viewBox="0 0 18 18" aria-hidden="true">
                        <rect x="1.8" y="3" width="14.4" height="12" rx="1.5" />
                        <path className="park__media-play-glyph" d="m7.4 6.4 4.4 2.6-4.4 2.6Z" />
                      </svg>
                    ) : (
                      <svg className="park__media-link-icon" viewBox="0 0 18 18" aria-hidden="true">
                        <path d="M7 3H3v4M11 3h4v4M7 15H3v-4M11 15h4v-4" />
                      </svg>
                    )}
                    {openMedia.kind === 'video' ? 'HD video' : 'Full preview'}
                  </a>
                ) : null}
                {openMedia?.kind === 'video' && openMedia.credit && (
                  <a href={openMedia.credit.url} target="_blank" rel="noreferrer noopener">
                    Product demo by {openMedia.credit.name}
                  </a>
                )}
              </div>
            </div>

            <div className="park__detail-copy" tabIndex={0} role="region" aria-label="Project notes">
              <div className="park__detail-heading-row">
                <div>
                  <p className="park__detail-context">{openProject.context}</p>
                  <ProjectTitle title={openProject.title} />
                </div>
                <ProjectLogoPlaque project={openProject} placement="detail" />
              </div>
              <ProjectLinks project={openProject} />
              <p className="park__detail-text">{openProject.description}</p>
              <ul className="park__chips" aria-label="Technology stack">
                {openProject.techStack.map((tech) => <li key={tech}>{techLabels[tech] ?? tech}</li>)}
              </ul>
              <p className="park__detail-section-label">Field notes</p>
              <ul className="park__features" aria-label="Project features">
                {openProject.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
