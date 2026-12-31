import { useEffect, useRef, useState } from 'react'
import GameFooter from '../climb/GameFooter'
import Awards from './Awards'
import { card } from '../data/card'
import { resumeUrl } from '../data/contact'
import Organization from './Organization'
import { timeline } from '../data/timeline'
import { projectsData } from '../data/projects'
import type { Project } from '../data/schema'
import { fragment, type Disclosures } from '../links'
import CopyLink, { CopyEmail } from './CopyLink'
import { Arrow, Hold, ProfileLinks } from './Ink'
import { ProjectMark } from './Marks'
import RoleArt from './RoleArt'
import Toolbox from './Toolbox'
import { flip, tap } from './soundEffects'
import gym from '../assets/img/about-gym.webp'
import park from '../assets/img/about-park.webp'
import selfie from '../assets/img/about-selfie.webp'
import gymClip from '../assets/img/about-gym.mp4'
import parkClip from '../assets/img/about-park.mp4'
import selfieClip from '../assets/img/about-selfie.mp4'
import './About.css'
import './Contact.css'

const stack = [
  { src: gym, clip: gymClip, alt: 'With friends under the overhang at the climbing gym' },
  { src: park, clip: parkClip, alt: 'Friends and a deer under the pines' },
  { src: selfie, clip: selfieClip, alt: 'A group selfie with friends' },
]

function Album() {
  const album = useRef<HTMLButtonElement>(null)
  const [front, setFront] = useState(0)
  const [visible, setVisible] = useState(false)

  // Only load the front print. Play its paired capture once, then let the
  // full-resolution still show until the next turn.
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    const sync = () => setVisible(inView && !document.hidden && !motion.matches)
    const observer = new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting && entry.intersectionRatio >= .45
      sync()
    }, { threshold: .45 })
    observer.observe(album.current!)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return (
    <button ref={album} className="album" type="button" aria-label="Next photo" onClick={() => {
      setFront((front + 1) % stack.length)
      flip()
    }}>
      {stack.map(({ src, alt, clip }, index) => (
        <span key={src} className={src === selfie ? 'print wide' : 'print'}
          aria-hidden={index !== front} data-layer={(index - front + stack.length) % stack.length}>
          <img src={src} loading="lazy" alt={alt} />
          {visible && index === front && <video muted playsInline autoPlay src={clip} aria-hidden="true"
            onPlaying={event => event.currentTarget.classList.add('playing')}
            onEnded={event => event.currentTarget.classList.remove('playing')} />}
        </span>
      ))}
      <span><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true">
        <path d="M3 10h22l-6-6m10 18H7l6 6" />
      </svg></span>
    </button>
  )
}

type SelectProject = (project: Project) => void

const roles = timeline.map(entry => {
  const label = entry.org + ' ' + entry.id.slice(0, 4)
  return { ...entry, label, anchor: fragment('experience', label) }
})
const boulder = projectsData.find(project => project.image === 'boulder_project')
const redesign = projectsData.find(project => project.image === 'interbio_project')

function Experience({ open, toggle, onSelect }: Disclosures & { onSelect: SelectProject }) {
  const [preview, setPreview] = useState<string>()
  const active = open.filter(id => id.startsWith('experience/')).at(-1)
  const selected = roles.find(role => role.anchor === active)?.id ?? preview ?? roles[0]!.id
  return (
    <section id="experience" className="chapter roles" aria-label="Experience">
      <div className="role-heading">
        <h2 className="headline" aria-label="Experience">Experience<Hold shape={4} color={0} /></h2>
        <RoleArt id={selected} decorative />
        <div className="role-invite">
          <p>Have a role in mind?</p>
          <CopyEmail address={card.email} />
          <a href={resumeUrl} target="_blank" rel="noreferrer">View résumé <Arrow /></a>
        </div>
      </div>
      <div>
        {roles.map(entry => (
          <article key={entry.id} id={entry.anchor} onPointerEnter={event => {
            if (event.pointerType === 'mouse') setPreview(entry.id)
          }} onFocus={() => setPreview(entry.id)}>
            <details className="disclosure role" open={open.includes(entry.anchor)}>
              <summary onClick={event => {
                event.preventDefault()
                toggle(entry.anchor)
                tap()
              }}>
                <Organization name={entry.logo} />
                <span><strong>{entry.org}</strong>{entry.role}</span>
                <time className={entry.date.endsWith('Present') ? 'current-role' : undefined}>
                  {entry.date.replace(' - ', ' – ').replace(/([A-Za-z]{3})[a-z]+ (?=\d)/g, '$1 ')}
                </time>
                <span className="plus" aria-hidden="true" />
              </summary>
              <div className="role__body" data-selected={selected === entry.id}>
                <RoleArt id={entry.id} />
                <p>{entry.description}</p>
                <div className="role__actions">
                  {entry.id === '2024-06' && redesign && (
                    <button type="button" aria-haspopup="dialog" onClick={() => onSelect(redesign)}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M10 7.5v9l7-4.5Z" fill="currentColor" />
                      </svg>
                      View my redesign
                    </button>
                  )}
                  {entry.company && <a href={entry.company.href} target="_blank" rel="noreferrer">{entry.company.linkName ?? entry.company.name} <Arrow /></a>}
                  <CopyLink href={'#' + entry.anchor} label={entry.label} />
                </div>
              </div>
            </details>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function About({ onSelect, disclosures }: { onSelect: SelectProject; disclosures: Disclosures }) {
  return (
    <>
      <section className="chapter about" id="about" aria-label="About">
        <div className="about__inner">
          <div className="album-wrap">
            <Album />
            <svg className="chalk-line" viewBox="0 0 400 420" fill="none" stroke="#ffde57" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
              <path pathLength="1" d="M34 347C-9 357 6 399 70 401c46 2 92-15 85-35s-53 1-18 20c56 30 144 4 174-30m-21 1 24-4-7 22"/>
              <path pathLength="1" d="m319 35 7-26m13 37 21-23m-9 42 26-6" />
            </svg>
          </div>
          <div className="about__bio">
            <h2 className="headline">About me<Hold shape={5} color={4} /></h2>
            <p>I study computer science at <a href="https://cs.ui.ac.id/" target="_blank" rel="noreferrer"><Organization name="fasilkom" />{card.affiliation.name}</a> and build data pipelines at <a href="#experience/interbio-2026"><Organization name="totm-technologies" />InterBio</a>.</p>
            <p>Off campus, I climb with friends{boulder && <>, work on <button type="button" aria-haspopup="dialog" onClick={() => onSelect(boulder)}>
              <ProjectMark name={boulder.image} />{boulder.title}
            </button></>} and log films on <a href="https://letterboxd.com/dafandikri/" target="_blank" rel="noreferrer">
              <svg className="letterboxd" viewBox="0 0 56 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" fill="#ff8000" /><circle cx="28" cy="12" r="11" fill="#00e054" />
                <circle cx="44" cy="12" r="11" fill="#40bcf4" />
                <path fill="#fff" d="M20 4.45a11 11 0 0 1 0 15.1 11 11 0 0 1 0-15.1Zm16 0a11 11 0 0 1 0 15.1 11 11 0 0 1 0-15.1Z" />
              </svg>Letterboxd <Arrow /></a></p>
          </div>
        </div>
      </section>
      <Experience {...disclosures} onSelect={onSelect} />
      <Awards onSelect={onSelect} disclosures={disclosures} />
      <section id="skills" className="chapter" aria-label="Skills and tools">
        <h2 className="headline">Skills &amp; tools<Hold shape={6} color={3} /></h2>
        <Toolbox />
      </section>
    </>
  )
}

export function Contact() {
  return (
    <footer id="contact" className="chapter">
      <div className="contact">
        <div>
          <h2 className="headline">Say hello<Hold shape={0} color={2} /></h2>
          <CopyEmail address={card.email} />
        </div>
        <div className="contact__links">
          <ProfileLinks />
          <a className="contact__play" href="#climb" aria-label="Play the climbing game" title="Play Jakarta Climb">
            <svg viewBox="0 0 30 24" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M4 4h5V2h4v2h4V2h4v2h5v4h2v5h2v8h-6v-2h-3v-3H9v3H6v2H0v-8h2V8h2ZM8 7v3H5v2h3v3h2v-3h3v-2h-3V7Zm10 4v3h3v-3zm4-4v3h3V7z" />
            </svg>Play
          </a>
          <CopyLink href="#climb" label="Jakarta Climb" />
        </div>
      </div>
      <GameFooter />
    </footer>
  )
}
