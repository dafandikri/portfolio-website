import { useEffect } from 'react'
import { awardsData } from '../data/awards'
import { card } from '../data/card'
import { projectsData } from '../data/projects'
import { skillsData, techStackData } from '../data/skills'
import { timeline } from '../data/timeline'
import type { Award, Project } from '../data/schema'
import { projectCardTitle } from './scenes/projectMedia'
import { Arrow, ProfileLinks } from './Ink'
import './About.css'

const photos = import.meta.glob<string>('../assets/img/awards/*.webp', {
  eager: true, import: 'default',
})

function Experience() {
  return (
    <details id="experience" className="disclosure">
      <summary>Experience <span className="plus" aria-hidden="true" /></summary>
      {timeline.map(({ entry }) => (
        <article className="record" key={entry.id}>
          <h3>{entry.role}</h3>
          <div className="record__byline">
            {entry.company ? (
              <a href={entry.company.href} target="_blank" rel="noreferrer">
                {entry.company.name} <Arrow />
              </a>
            ) : entry.org}
            <span>{entry.date.replace(' - ', ' – ')}</span>
          </div>
          <p>{entry.description}</p>
          {entry.achievements.length > 0 && (
            <details className="record__notes">
              <summary>Highlights</summary>
              <ul>{entry.achievements.map(item => <li key={item}>{item}</li>)}</ul>
            </details>
          )}
        </article>
      ))}
    </details>
  )
}

type SelectProject = (project: Project) => void

function AwardRecord({ award, onSelect }: { award: Award; onSelect: SelectProject }) {
  const project = projectsData.find(item => item.title === award.projectTitle)
  const { photo, mentor, lesson } = award
  return (
    <article className="record">
      {photo && <img src={photos[`../assets/img/awards/${photo.asset}.webp`]} loading="lazy"
        alt={photo.alt} width={photo.width} height={photo.height}
        style={{ objectPosition: `50% ${photo.focusY ?? 60}%` }} />}
      <h3>{award.title}</h3>
      <div className="record__byline">{award.event}<span>{award.date}</span></div>
      <p>{award.story}</p>
      <details className="record__notes">
        <summary>Team and reflection</summary>
        <p>{award.team} · {award.host}</p>
        {award.members && <ul>{award.members.map(member => (
          <li key={member.name}>{member.linkedin
            ? <a href={member.linkedin} target="_blank" rel="noreferrer">{member.name} <Arrow /></a>
            : member.name}</li>
        ))}</ul>}
        {mentor && <p>Mentored by <a href={mentor.linkedin} target="_blank" rel="noreferrer">{mentor.name} <Arrow /></a>. {mentor.acknowledgment}</p>}
        {lesson && <p><strong>{lesson.title}</strong><br />{lesson.body}</p>}
      </details>
      {project && <button className="record__project" onClick={() => onSelect(project)} aria-haspopup="dialog">
        View {projectCardTitle(project.title)} <Arrow />
      </button>}
    </article>
  )
}

export default function About({ onSelect }: { onSelect: SelectProject }) {
  // Preserve direct links to the sections that used to be full-screen scenes.
  useEffect(() => {
    function showSection() {
      const id = window.location.hash.slice(1)
      if (!['experience', 'awards', 'skills'].includes(id)) return
      const target = document.getElementById(id)
      if (target instanceof HTMLDetailsElement) target.open = true
    }
    showSection()
    window.addEventListener('hashchange', showSection)
    return () => window.removeEventListener('hashchange', showSection)
  }, [])

  return (
    <section className="chapter about" id="about" aria-labelledby="about-title">
      <div className="about__bio">
        <h2 className="headline" id="about-title">About me</h2>
        <p>I study Computer Science at {card.affiliation.name}. At Interbio, I build data pipelines for Indonesia’s identity systems.</p>
        <p>I also write about films on <a href="https://letterboxd.com/dafandikri/" target="_blank" rel="noreferrer">Letterboxd <Arrow /></a></p>
      </div>
      <div>
        <Experience />
        <details id="awards" className="disclosure">
          <summary>Awards <span className="plus" aria-hidden="true" /></summary>
          {awardsData.map(award => <AwardRecord key={award.title} award={award} onSelect={onSelect} />)}
        </details>
        <details id="skills" className="disclosure">
          <summary>Skills &amp; tools <span className="plus" aria-hidden="true" /></summary>
          <div className="record">
            <p>{skillsData.map(s => s.name).join(' · ')}</p>
            <p>{Object.values(techStackData).flat().map(s => s.name).join(', ')}</p>
          </div>
        </details>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <footer id="contact" className="chapter contact">
      <h2>Get in touch</h2>
      <a className="email" href={card.email.href ?? undefined}>{card.email.label}<Arrow /></a>
      <div className="contact__links">
        <ProfileLinks />
        <a href="#home" aria-label="Back to top"><Arrow direction="up" /></a>
      </div>
    </footer>
  )
}
