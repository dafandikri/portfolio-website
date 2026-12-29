import { useState } from 'react'
import portrait from '../assets/img/profile.jpg'
import teamFam from '../assets/img/awards/team-fam-best-presentation.webp'
import teamSira from '../assets/img/awards/team-sira-tech-wizard.webp'
import { card } from '../data/card'
import { PencilCircle, ProfileLinks } from './Ink'
import './BoxOffice.css'

export function Masthead() {
  return (
    <header id="home" className="masthead">
      <a className="monogram" href="#home" aria-label="Erdafa Andikri home">
        EA<PencilCircle />
      </a>
      <nav aria-label="Main">
        <a href="#projects">Work<PencilCircle /></a>
        <a href="#about">About<PencilCircle /></a>
        <a href="#contact">Contact<PencilCircle /></a>
      </nav>
    </header>
  )
}

const photos = [
  { src: portrait, label: 'Erdafa Andikri', position: '50%' },
  { src: teamFam, label: 'Team FAM at the RISTEK Hackathon', position: '85%' },
  { src: teamSira, label: 'The SIRA team at PPL x Propensi', position: '68%' },
]

function FilmStack() {
  const [turn, setTurn] = useState(0)
  const current = turn % photos.length
  return (
    <button className={turn ? 'film-stack was-turned' : 'film-stack'} type="button" aria-label="Show next photograph"
      onClick={() => setTurn(value => value + 1)}>
      <span className="visually-hidden" aria-live="polite">
        {photos[current]!.label}, photo {current + 1} of {photos.length}
      </span>
      {photos.map(({ src, position }, i) => {
        const depth = (i - current + photos.length) % photos.length
        return (
          <span key={src} className={`frame frame--${depth}`} aria-hidden="true">
            <span className="frame-edge"><span>EA 35</span><span>0{i + 1} ▸</span></span>
            <img src={src} alt="" draggable="false" style={{ objectPosition: `50% ${position}` }} fetchPriority={i === 0 ? 'high' : 'auto'} />
            <span className="frame-edge"><span>0{i + 1}A</span><span>▏▌▏▎▏▌▌▏▎</span></span>
          </span>
        )
      })}
    </button>
  )
}

export default function BoxOffice() {
  const [first, last] = card.name.split(' ')
  return (
    <section aria-labelledby="name" className="intro">
      <FilmStack />
      <div className="billing">
        <h1 id="name">{first} <em>{last}
          <svg viewBox="0 0 206 16" preserveAspectRatio="none" aria-hidden="true">
            <path fill="currentColor" d="M1 12C44 1 139-4 205 6Q206 8 201 8C138 6 69 7 4 15Q0 16 1 12Z"/>
          </svg>
        </em></h1>
        <p>Software engineer based in Jakarta.</p>
        <div className="profile-links">
          <ProfileLinks />
        </div>
      </div>
    </section>
  )
}
