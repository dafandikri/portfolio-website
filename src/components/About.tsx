import { useEffect, useRef, useState } from 'react'
import GameFooter from '../climb/GameFooter'
import Awards from './Awards'
import { card } from '../data/card'
import { resumeUrl } from '../data/contact'
import Organization from './Organization'
import { timeline } from '../data/timeline'
import type { Project } from '../data/schema'
import { fragment, type Disclosures } from '../links'
import CopyLink from './CopyLink'
import { Arrow, Hold, ProfileLinks } from './Ink'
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

function PaperPlane() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path fill="currentColor" d="M1 22 63 2 43 63 29 37 52 13 25 33Z" />
    </svg>
  )
}

function Experience({ open, toggle }: Disclosures) {
  const [selected, setSelected] = useState(timeline[0]!.id)
  return (
    <section id="experience" className="chapter roles" aria-label="Experience">
      <div className="role-heading">
        <h2 className="headline" aria-label="Experience">Experience<Hold shape={4} color={0} /></h2>
        <RoleArt id={selected} />
        <div className="role-invite">
          <p>Have a role in mind?</p>
          <a href={card.email.href ?? undefined}>Let’s talk <PaperPlane /></a>
          <a href={resumeUrl} target="_blank" rel="noreferrer">View résumé <Arrow /></a>
        </div>
      </div>
      <div>
        {timeline.map((entry) => {
          const label = entry.org + ' ' + entry.id.slice(0, 4)
          const id = fragment('experience', label)
          return (
            <article key={entry.id} id={id} onPointerEnter={event => {
              if (event.pointerType === 'mouse') setSelected(entry.id)
            }} onFocus={() => setSelected(entry.id)}>
              <details className="disclosure role" open={open.includes(id)}>
                <summary onClick={event => {
                  event.preventDefault()
                  setSelected(entry.id)
                  toggle(id)
                  tap()
                }}>
                  <Organization name={entry.logo} />
                  <span><strong>{entry.org}</strong>{entry.role}</span>
                  <time>{entry.date.replace(' - ', ' – ').replace(/([A-Za-z]{3})[a-z]+ (?=\d)/g, '$1 ')}</time>
                  <span className="plus" aria-hidden="true" />
                </summary>
                <div className="role__body">
                  <RoleArt id={entry.id} />
                  <p>{entry.description}</p>
                  {entry.company && <a href={entry.company.href} target="_blank" rel="noreferrer">{entry.company.linkName ?? entry.company.name} <Arrow /></a>}
                  <CopyLink href={'#' + id} label={label} />
                </div>
              </details>
            </article>
          )
        })}
      </div>
    </section>
  )
}

type SelectProject = (project: Project) => void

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
            <p>I study computer science at <a href="https://cs.ui.ac.id/" target="_blank" rel="noreferrer"><Organization name="fasilkom" />{card.affiliation.name}</a> and build data pipelines at <a href="#experience"><Organization name="totm-technologies" />InterBio</a>.</p>
            <p>After class, I’m usually trying a new route at the climbing gym or logging films on <a href="https://letterboxd.com/dafandikri/" target="_blank" rel="noreferrer">
              <svg className="letterboxd" viewBox="0 0 56 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" fill="#ff8000" /><circle cx="28" cy="12" r="11" fill="#00e054" />
                <circle cx="44" cy="12" r="11" fill="#40bcf4" />
                <path fill="#fff" d="M20 4.45a11 11 0 0 1 0 15.1 11 11 0 0 1 0-15.1Zm16 0a11 11 0 0 1 0 15.1 11 11 0 0 1 0-15.1Z" />
              </svg>Letterboxd <Arrow /></a></p>
          </div>
        </div>
      </section>
      <Experience {...disclosures} />
      <Awards onSelect={onSelect} disclosures={disclosures} />
      <section id="skills" className="chapter" aria-label="Skills and tools">
        <h2 className="headline">Skills &amp; tools<Hold shape={6} color={3} /></h2>
        <Toolbox />
      </section>
    </>
  )
}

function CopyEmail() {
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2000)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function copy() {
    try {
      await navigator.clipboard.writeText(card.email.label)
      tap()
      setNotice('Copied!')
    } catch {
      const address = document.querySelector('.email')
      if (address) window.getSelection()?.selectAllChildren(address)
      setNotice('Copy manually')
    }
  }

  return (
    <button className="copy-email" type="button" aria-label="Copy email address" onClick={copy}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {notice === 'Copied!' ? <path d="m4 12 5 5L20 6" /> :
          <path d="M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM4 16H3V3h13v1" />}
      </svg>
      <span role="status">{notice}</span>
    </button>
  )
}

export function Contact() {
  return (
    <footer id="contact" className="chapter">
      <div className="contact">
        <div>
          <h2 className="headline">Say hello<Hold shape={0} color={2} /></h2>
          <div className="contact__email">
            <a className="email" href={card.email.href ?? undefined}><PaperPlane />{card.email.label}</a>
            <CopyEmail />
          </div>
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
