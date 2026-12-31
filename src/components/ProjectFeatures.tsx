import type { Project } from '../data/schema'

// The same small ink drawings work at both the wide and stacked breakpoints.
const strokes: Record<Project['features'][number]['icon'], string> = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M6.5 10Q7 7 10 6.5',
  chart: 'M3 3v17h18M6 15l5-6 4 3 6-8m-5 0h5v5',
  sliders: 'M3 5h4m4 0h10M3 12h11m4 0h3M3 19h6m4 0h8M9 3a2 2 0 1 0 .01 4A2 2 0 0 0 9 3Zm7 7a2 2 0 1 0 .01 4A2 2 0 0 0 16 10Zm-5 7a2 2 0 1 0 .01 4A2 2 0 0 0 11 17Z',
  receipt: 'M4 22V2l4 2 4-2 4 2 4-2v20l-4-2-4 2-4-2ZM8 8h8m-8 4h8m-8 4h3',
  wallet: 'M19 7V2L5 5Q2 6 5 8h16v12H5q-2 0-2-2V7m18 5h-5a2 2 0 0 0 0 4h5',
  play: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 7.5v9l7-4.5Z',
  message: 'M3 21V7q0-4 5-4h8q5 0 5 5v5q0 4-5 4H8ZM7 8h10M7 12h6',
  timer: 'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9 2h6m-3 0v4m6 2 2-2m-8 8 3-4',
  gauge: 'M4 19a10 10 0 1 1 16 0H4ZM7 9 6 8m6-1V5m0 10 5-6m-4 6a1 1 0 1 0-2 0 1 1 0 1 0 2 0Z',
  bell: 'M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7Zm5 10q2 3 4 0M12 2v1M2 7l2-3m16 0 2 3',
  calendar: 'M3 5h18v16H3ZM8 2v6m8-6v6M3 10h18M9 15l2 2 4-4',
  shield: 'M12 2Q8 5 3 5q0 13 9 17 9-4 9-17-5 0-9-3ZM8 12l3 3 5-6',
  cube: 'M12 2 3 7v10l9 5 9-5V7Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5',
  code: 'm7 6-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
}

export default function ProjectFeatures({ features }: Pick<Project, 'features'>) {
  return (
    <ul className="project-features" aria-label="Project details" role="list">
      {features.map(({ icon, title, text }) => (
        <li key={title}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path fill="currentColor" d="M3 20C3 9 9 4 21 2 35 0 39 10 38 23 37 35 25 39 16 38 5 37 2 32 3 20Z" />
            <path d={strokes[icon]} transform="translate(8 8)" fill="none" stroke="var(--ink)"
              strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  )
}
