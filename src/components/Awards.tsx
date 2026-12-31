import { fragment, type Disclosures } from '../links'
import CopyLink from './CopyLink'
import { awardsData, earlierAwards } from '../data/awards'
import { projectsData } from '../data/projects'
import type { Award, Project } from '../data/schema'
import { projectCardTitle } from './projectMedia'
import { Arrow, Hold } from './Ink'
import { ProjectMark, Rosette } from './Marks'
import Organization from './Organization'
import { tap } from './soundEffects'
import './Awards.css'

const photos = import.meta.glob<string>('../assets/img/awards/*.webp', { eager: true, import: 'default' })
type SelectProject = (project: Project) => void

const glyphs = {
  team: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7A4 4 0 1 1 4.5 7a4 4 0 0 1 8 0ZM16 3a4 4 0 0 1 0 8m2 3a5 5 0 0 1 4 5v2',
  result: 'M7 3h10v5c0 8-10 8-10 0V3ZM7 5H2c0 6 4 6 5 6m10-6h5c0 6-4 6-5 6M12 14v6m-5 1h10',
  press: 'M5 21h14a3 3 0 0 0 3-3V7h-4M5 21a3 3 0 0 1-3-3V3h16v15q0 3 2 3M6 8h8m-8 4h8m-8 4h4',
  expand: 'M15 3h6v6M21 3l-7 7M9 21H3v-6m0 6 7-7',
}
function Symbol({ name }: { name: keyof typeof glyphs }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"
    strokeLinejoin="round" className="award-icon" aria-hidden="true"><path d={glyphs[name]} /></svg>
}

type AwardProps = { onSelect: SelectProject; disclosures: Disclosures }

function AwardRecord({ award, onSelect, disclosures }: AwardProps & { award: Award }) {
  const project = projectsData.find(item => item.title === award.projectTitle)
  const { photo, mentor, lesson, issuer, coverage } = award
  const id = fragment('awards', award.title)
  const expanded = disclosures.open.includes(id)
  const source = photo && photos[`../assets/img/awards/${photo.asset}.webp`]
  return (
    <article className="award" id={id} data-issuer={issuer.asset} data-expanded={expanded}>
      {photo && <a className="award__photo" href={source} target="_blank" rel="noreferrer" title="Open full award photo">
        <span><img src={source} loading="lazy" alt={photo.alt} width={photo.width} height={photo.height}
          style={{ objectPosition: `50% ${photo.focusY ?? 60}%` }} /></span>
        <Rosette name={project?.image} />
        <Symbol name="expand" />
      </a>}
      <div className="award__copy">
        <h3>{award.title}</h3>
        <div className="award__issuer">
          <Organization name={issuer.asset} />
          <div>
            <strong>{award.event}</strong>
            <a href={issuer.href ?? undefined} target="_blank" rel="noreferrer">{issuer.label} <Arrow /></a>
            <time>{award.date}</time>
          </div>
        </div>
        <p>{award.summary}</p>
        <div className="award__actions">
          <button type="button" aria-controls={id + '-drawer'} aria-expanded={expanded}
            onClick={() => { disclosures.toggle(id); tap() }}>Details <span className="plus" aria-hidden="true" /></button>
          <a href={award.recapUrl} target="_blank" rel="noreferrer"
            aria-label={`${award.recapLabel} · ${award.recapEvent ?? award.event}`}>
            <Symbol name="result" /> {award.recapLabel} <Arrow />
          </a>
          {project && <button type="button" onClick={() => onSelect(project)} aria-haspopup="dialog"
            aria-label={`View ${projectCardTitle(project.title)}`}>
            <ProjectMark name={project.image} /> {projectCardTitle(project.title)} <Arrow />
          </button>}
          <CopyLink href={'#' + id} label={award.title} />
        </div>
        <div className="award__drawer" id={id + '-drawer'} inert={!expanded} aria-hidden={!expanded}>
          <div>
            <div className="award__story">
              <h4><Symbol name="team" /> {award.team}{award.teamSize && ` · ${award.teamSize} members`}</h4>
              {award.members ? <ul>{award.members.map(member => (
                <li key={member.name}>{member.linkedin
                  ? <a href={member.linkedin} target="_blank" rel="noreferrer">{member.name} <Arrow /></a>
                  : member.name}</li>
              ))}</ul> : <p>{award.story}</p>}
              {mentor && <p>Mentored by <a href={mentor.linkedin} target="_blank" rel="noreferrer">{mentor.name} <Arrow /></a></p>}
              {lesson && <><h4>{lesson.title}</h4><p>{lesson.body}</p></>}
              {coverage && <a className="award__article" href={coverage.href} target="_blank" rel="noreferrer">
                <Symbol name="press" />{coverage.label} <Arrow />
              </a>}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Awards(props: AwardProps) {
  return (
    <section id="awards" className="chapter awards" aria-label="Awards">
      <h2 className="headline">Awards<Hold shape={1} color={2} /></h2>
      {awardsData.map(award => <AwardRecord key={award.title} award={award} {...props} />)}
      {earlierAwards.map(award => (
        <article className="prize" key={award.event} id={fragment('awards', award.event)}>
          <Rosette />
          <h3>{award.title}</h3>
          <div><strong>{award.event}</strong> · {award.date}
            <div>{award.organizers.map(org => <a key={org.asset} href={org.href ?? undefined} target="_blank" rel="noreferrer">
              <Organization name={org.asset} />{org.label}
            </a>)}</div>
          </div>
          <a href={award.coverage.href} target="_blank" rel="noreferrer"><Symbol name="press" />{award.coverage.label} <Arrow /></a>
          <CopyLink href={'#' + fragment('awards', award.event)} label={award.event} />
        </article>
      ))}
    </section>
  )
}
