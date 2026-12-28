import { useEffect, useRef, useState } from 'react'
import { awardsData } from '../../data/awards'
import { projectsData } from '../../data/projects'
import type { Award, AwardBrand, AwardPerson } from '../../data/schema'
import { useInView } from '../../hooks/useInView'
import aiConnectLogo from '../../assets/img/favicon/ai-connect.webp'
import bursawatchLogo from '../../assets/img/favicon/bursawatch.svg'
import nashtaLogo from '../../assets/img/favicon/nashta.png'
import ristekLogo from '../../assets/img/favicon/ristek.png'
import siraLogo from '../../assets/img/favicon/sira.png'
import talkActiveLogo from '../../assets/img/favicon/talkactive.png'
import bursawatchPhoto from '../../assets/img/awards/bursawatch-favorite-finalist.webp'
import teamFamPhoto from '../../assets/img/awards/team-fam-best-presentation.webp'
import teamSiraPhoto from '../../assets/img/awards/team-sira-tech-wizard.webp'
import wolverineDance from '../../assets/img/awards/wolverine-dance.gif'
import './VisitorCenterScene.css'

const WOLVERINE_REVEAL_DELAY_MS = 2400
export const WOLVERINE_EXIT_MS = 520

const BRAND_LOGOS: Readonly<Partial<Record<string, string>>> = {
  'ai-connect': aiConnectLogo,
  bursawatch: bursawatchLogo,
  'nashta-group': nashtaLogo,
  ristek: ristekLogo,
  sira: siraLogo,
  'talk-active': talkActiveLogo,
}

const AWARD_PHOTOS: Readonly<Record<string, string>> = {
  'bursawatch-favorite-finalist': bursawatchPhoto,
  'team-fam-best-presentation': teamFamPhoto,
  'team-sira-tech-wizard': teamSiraPhoto,
}

const SCRATCHES = [1, 2, 3] as const

function BrandMark({ brand, placement }: {
  brand: AwardBrand
  placement: 'partner' | 'product'
}) {
  const logo = BRAND_LOGOS[brand.asset]
  const content = (
    <span
      className="x-brand__mark"
      data-brand-asset={brand.asset}
      data-asset-state={logo ? 'ready' : 'placeholder'}
    >
      {logo ? <img src={logo} alt={brand.href ? '' : brand.label} /> : null}
    </span>
  )
  const className = `x-brand x-brand--${placement} ${
    brand.href ? 'x-brand--linked' : 'x-brand--static'
  }`

  if (!brand.href) return <span className={className} title={brand.label}>{content}</span>

  return (
    <a
      className={className}
      href={brand.href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={`Visit ${brand.label} (opens in a new tab)`}
      title={brand.label}
    >
      {content}
    </a>
  )
}

function AwardPersonLink({ name, linkedin }: AwardPerson) {
  if (!linkedin) return name

  return (
    <a
      className="x-leaf__profile"
      href={linkedin}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={`${name} on LinkedIn (opens in a new tab)`}
    >
      {name}
    </a>
  )
}

/** An original registration-stamp mark drawn in the page itself. */
function MutantFileMark() {
  return (
    <svg
      className="x-book__mark"
      viewBox="0 0 240 240"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="x-book__mark-ring x-book__mark-ring--outer" cx="120" cy="120" r="92" />
      <circle className="x-book__mark-ring x-book__mark-ring--inner" cx="120" cy="120" r="76" />
      <g className="x-book__mark-cross">
        <path d="M72 68 168 172" />
        <path d="M168 68 72 172" />
      </g>
      <g className="x-book__mark-register">
        <path d="M120 13v19M120 208v19M13 120h19M208 120h19" />
        <circle cx="120" cy="120" r="4" />
      </g>
    </svg>
  )
}

function ScarField({ direction }: { direction: 'rise' | 'fall' }) {
  return (
    <span className={`x-transition__scar-field x-transition__scar-field--${direction}`}>
      {SCRATCHES.map((scar) => (
        <span
          key={scar}
          className={`x-transition__scar x-transition__scar--${scar}`}
          data-gouge={scar}
        />
      ))}
    </span>
  )
}

/**
 * Printed directly over the live paddock DOM. Keeping the wash, dots and
 * gouges inside the project frame is what makes that scene become the comic
 * page instead of cutting to a look-alike background.
 */
export function PaddockSurfaceTransition() {
  return (
    <div className="x-transition__surface" aria-hidden="true">
      <span className="x-transition__paper-wash" />
      <span className="x-transition__halftone" data-halftone="paddock" />
      <ScarField direction="rise" />
      <ScarField direction="fall" />
    </div>
  )
}

function ExternalArrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function AwardTeam({ award }: { award: Award }) {
  return (
    <div className="x-leaf__team">
      <BrandMark brand={award.productMark} placement="product" />
      {award.members ? (
        <details
          className="x-leaf__roster"
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus({ preventScroll: true })
          }}
        >
          <summary>
            <span>{award.team} roster</span>
            <small>{award.members.length} Team Members</small>
          </summary>
          <div className="x-leaf__roster-sheet">
            <p>{award.event} // {award.team}</p>
            <ol>
              {award.members.map((member) => (
                <li key={member.name}><AwardPersonLink {...member} /></li>
              ))}
            </ol>
          </div>
        </details>
      ) : (
        <p className="x-leaf__team--count">{award.team} · {award.teamSize} members</p>
      )}
    </div>
  )
}

/** The photo rides on the inside cover. Its accompanying record stays flat. */
function AwardSpread({ award, index }: { award: Award, index: number }) {
  const project = projectsData.find((c) => c.title === award.projectTitle)
  const { mentor, photo } = award

  return (
    <article className="x-book__spread" aria-labelledby="award-title">
      <div className="x-book__flap">
        <span className="x-book__cover" aria-hidden="true">
          <span className="x-book__tab">Achievements</span>
          <MutantFileMark />
        </span>
        <div className="x-book__leaf x-book__leaf--verso">
          <div className="x-book__folio" aria-hidden="true">
            <MutantFileMark />
            Achievements
            <span>{String(index + 1).padStart(2, '0')} / {String(awardsData.length).padStart(2, '0')}</span>
          </div>
          <div className="x-leaf__evidence">
            {photo && AWARD_PHOTOS[photo.asset] ? (
              <figure className="x-leaf__plate">
                <img
                  src={AWARD_PHOTOS[photo.asset]}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  decoding="async"
                  style={{ objectPosition: `50% ${photo.focusY ?? 42}%` }}
                />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ) : <MutantFileMark />}
          </div>
          <AwardTeam award={award} />
          {mentor && (
            <p className="x-leaf__mentor">
              Huge shoutout to our mentor, <AwardPersonLink {...mentor} />! {mentor.acknowledgment}
            </p>
          )}
        </div>
      </div>

      <div className="x-book__leaf x-book__leaf--recto">
        <div className="x-leaf__head">
          <BrandMark brand={award.partner} placement="partner" />
          <div>
            <p className="x-leaf__event">{award.event} · {award.stage}</p>
            <p className="x-leaf__meta">{award.host} · {award.date}</p>
          </div>
        </div>
        <div
          className={`x-leaf__insert x-leaf__insert--${award.presentation}`}
          data-paper-reveal={award.presentation}
        >
          <h3 className="x-leaf__title" id="award-title">{award.title}</h3>
          <p className="x-leaf__story">{award.story}</p>
          <ul className="x-leaf__facts" aria-label="Award facts">
            {award.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
          {award.lesson && (
            <aside className="x-leaf__lesson" aria-labelledby="award-lesson">
              <h4 id="award-lesson">{award.lesson.title}</h4>
              <p>{award.lesson.body}</p>
            </aside>
          )}
          {(award.recapUrl || (project && project.liveLink !== '#')) && (
            <footer className="x-leaf__foot">
              {project && project.liveLink !== '#' && (
                <a
                  className="x-leaf__link"
                  href={project.liveLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`View ${project.title} (opens in a new tab)`}
                >
                  View {project.title} <ExternalArrow />
                </a>
              )}
              {award.recapUrl && (
                <a
                  className="x-leaf__recap"
                  href={award.recapUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Read event recap by ${award.partner.label} (opens in a new tab)`}
                >
                  Read event recap <ExternalArrow />
                </a>
              )}
            </footer>
          )}
        </div>
      </div>
      <span className="x-book__spine" aria-hidden="true" />
    </article>
  )
}

function PageArrow({ previous = false, disabled, onTurn }: {
  previous?: boolean
  disabled: boolean
  onTurn: () => void
}) {
  return (
    <button
      type="button"
      className="x-book__leaf-btn"
      aria-label={previous ? 'Previous award' : 'Next award'}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onTurn}
    >
      <svg width="28" height="24" viewBox="0 0 28 24" fill="none" aria-hidden="true">
        <path d="M3 12h22M15 2l10 10-10 10" stroke="currentColor" strokeWidth="3" />
      </svg>
    </button>
  )
}

export default function VisitorCenterScene({ interactive = true }: { interactive?: boolean }) {
  const [sceneRef, isReading] = useInView<HTMLElement>('0px 0px -18%', false)
  const [spread, setSpread] = useState(0)
  const [wolverinePhase, setWolverinePhase] = useState<'hidden' | 'visible' | 'exiting'>('hidden')
  const wolverineOutRef = useRef(false)
  const award = awardsData[spread]
  const turn = (step: number) => {
    setSpread((current) => Math.max(0, Math.min(awardsData.length - 1, current + step)))
  }

  /* This is deliberately a reading-time surprise, not another scroll scrub.
     The shared camera first declares the folder fully interactive; only while
     the open spread is actually on screen do we start a short ordinary timer.
     Leaving or closing the scene resets it so Wolverine never dances over a
     different chapter. */
  useEffect(() => {
    if (interactive && isReading) {
      if (wolverineOutRef.current) return
      const timer = window.setTimeout(() => {
        wolverineOutRef.current = true
        setWolverinePhase('visible')
      }, WOLVERINE_REVEAL_DELAY_MS)
      return () => window.clearTimeout(timer)
    }

    if (!wolverineOutRef.current) {
      setWolverinePhase('hidden')
      return
    }

    wolverineOutRef.current = false
    setWolverinePhase('exiting')
    const timer = window.setTimeout(() => setWolverinePhase('hidden'), WOLVERINE_EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [interactive, isReading])

  if (!award) return null

  /*
   * No clock of its own. The folder is inside the gate's sticky stage and rides
   * --archive-progress, the same value that paperizes the paddock and cuts the
   * X across it, so the tear and the arrival are one continuous move.
   */

  return (
    <section
      id="awards"
      ref={sceneRef}
      className="scene scene--archive"
      aria-labelledby="awards-heading"
      aria-hidden={!interactive}
    >
      <div className="x-stage">
        <div className="x-archive">
          <span
            className={`x-archive__wolverine${
              wolverinePhase === 'visible'
                ? ' is-visible'
                : wolverinePhase === 'exiting'
                  ? ' is-exiting'
                  : ''
            }`}
            aria-hidden="true"
          >
            <img
              src={wolverineDance}
              alt=""
              width="341"
              height="364"
              decoding="async"
              draggable="false"
            />
          </span>

          <header className="x-archive__header">
            <h2 id="awards-heading">Achievements</h2>
          </header>

          <div
            className="x-book"
            inert={!interactive}
            onKeyDown={(event) => {
              if (!interactive || awardsData.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
              event.preventDefault()
              const step = event.key === 'ArrowRight' ? 1 : -1
              // Keep keyboard focus inside the book when its content changes.
              event.currentTarget.querySelector<HTMLButtonElement>(
                step === 1 ? '.x-book__leaf-btn:last-child' : '.x-book__leaf-btn:first-child',
              )?.focus({ preventScroll: true })
              turn(step)
            }}
          >
            <AwardSpread key={award.title} award={award} index={spread} />
            {awardsData.length > 1 && (
              <nav className="x-book__turn" aria-label="Award pages">
                <PageArrow previous disabled={spread === 0} onTurn={() => turn(-1)} />
                <span className="visually-hidden" aria-live="polite" aria-atomic="true">
                  Award {spread + 1} of {awardsData.length}: {award.title}
                </span>
                <PageArrow disabled={spread === awardsData.length - 1} onTurn={() => turn(1)} />
              </nav>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
