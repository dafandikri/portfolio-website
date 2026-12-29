import { useId, type CSSProperties } from 'react'
import { toolLogo } from './tools'
import { skillsData, techStackData } from '../data/skills'
import './Toolbox.css'

const glyphs: Record<string, string> = {
  frontend: 'm7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  backend: 'M2 4h20v6H2zM2 14h20v6H2zM6 7h1m-1 10h1',
  database: 'M3 6a9 3.5 0 1 0 18 0A9 3.5 0 1 0 3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  mobile: 'M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3ZM11 18h2',
  design: 'M3 3l12 3 4 9-4 4-9-4L3 3Zm0 0 7 7m3 2a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0ZM14 21l7-7',
  devops: 'M12 12C8 5 2 5 2 12s6 7 10 0 10-7 10 0-6 7-10 0Z',
  management: 'm2 6 2 2 4-5m3 4h10M2 16l2 2 4-5m3 4h10',
  ai: 'M10 3Q10 13 1 13q9 0 9 9 0-9 9-9-9 0-9-10ZM19 2v6m-3-3h6',
}

export default function Toolbox() {
  // Native radios keep the entire collection one Tab stop. Arrow keys or a tap
  // select a logo and leave its name visible when the pointer moves away.
  const group = useId()
  return (
    <div className="toolbox">
      <ul className="toolbox__skills" aria-label="Skills">
        {skillsData.map(({ name, icon }, index) => (
          <li key={icon} style={{ '--index': index } as CSSProperties}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={glyphs[icon]} />
            </svg>
            {name}
          </li>
        ))}
      </ul>
      <div className="toolbox__logos" role="radiogroup" aria-label="Tools">
        {Object.entries(techStackData).map(([row, tools]) => (
          <div className="toolbox__row" key={row}>
            {tools.map(({ name, icon }, index) => (
              <label key={icon} style={{ '--index': index } as CSSProperties}>
                <input type="radio" name={group} value={icon} />
                <img src={toolLogo(icon)} alt="" width="64" height="64" loading="lazy" />
                <span>{name}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
