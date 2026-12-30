import bursawatch from '../assets/img/favicon/bursawatch.svg'
import monara from '../assets/img/favicon/monara.svg'
import boulder from '../assets/img/favicon/boulder-coach.svg'
import sira from '../assets/img/favicon/sira.webp'
import talk from '../assets/img/favicon/talkactive.webp'
import interbio from '../assets/organizations/interbio.svg'

const marks: Record<string, string> = {
  bursawatch_project: bursawatch,
  monara_project: monara,
  talkactive_project: talk,
  sira_project: sira,
  boulder_project: boulder,
  interbio_project: interbio,
  portfolio_project: '/favicon.svg',
}

export function ProjectMark({ name }: { name: string }) {
  return marks[name] && <img className="product-mark" src={marks[name]} width="42" height="42" alt="" loading="lazy" />
}

export function Rosette({ name }: { name?: string }) {
  return (
    <svg viewBox="0 0 88 100" aria-hidden="true" className="rosette" data-project={name}>
      <path fill="#fa4927" d="m18 55-7 44 17-11 10 10 6-34 7 34 9-10 16 11-6-44Z" />
      <path fill="currentColor" d="m44 0 9 6 11-1 5 10 10 3 1 11 8 8-4 10 2 10-10 6-4 11-11 1-7 8-10-4-10 4-7-8-11-1-4-11-10-6 2-10-4-10 8-8 1-11 10-3 5-10 11 1Z" />
      <circle cx="44" cy="41" r="30" fill="none" stroke="#201e1c" strokeWidth="2.2" />
      <g fill="#201e1c">
        {name === 'bursawatch_project' ?
          <path d="M44 60C5 35 34 16 44 31c10-15 39 4 0 29Z" />
          : name === 'sira_project' ?
            <path d="M46 20 26 45h15l-4 18 25-29H47l5-14Z" />
            : name === 'talkactive_project' ?
              <><rect x="36" y="21" width="16" height="25" rx="8" />
                <path d="M29 36v2a15 15 0 0 0 30 0v-2M44 53v7M36 60h16" stroke="#201e1c" strokeWidth="4" fill="none" /></>
              : <path d="m44 20 6 14 16 1-12 11 4 15-14-9-14 9 4-15-12-11 16-1Z" />}
      </g>
    </svg>
  )
}
