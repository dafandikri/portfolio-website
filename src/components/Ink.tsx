import { contact } from '../data/contact'

export function Arrow({ direction = 'up-right' }: { direction?: 'up-right' | 'up' }) {
  return (
    <svg className={`arrow arrow--${direction}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12H21M12 3L21 12L12 21" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  )
}

export function PencilCircle() {
  return (
    <svg className="pencil-circle" viewBox="0 0 130 54" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M100 6C60-4 2 10 3 30c1 29 127 25 124-6C125 2 50 4 21 19"
        stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" pathLength="1" />
    </svg>
  )
}

export function ProfileLinks() {
  return contact.filter(line => line.role !== 'Email').map(({ role, href }) => (
    <a key={role} href={href} target="_blank" rel="noreferrer">
      <svg className="profile-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {role === 'Resume' ? (
          <path fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6" />
        ) : role === 'LinkedIn' ? (
          <path fillRule="evenodd" d="M2 2h20v20H2zM5 10v9h3v-9zm1.5-5a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 1 0 0-3.3Zm4 5v9h3v-5a1.5 1.5 0 0 1 3 0v5h3v-5.8c0-4-4-4.4-6-2V10Z" />
        ) : (
          <path d="M12 1.5a10.7 10.7 0 0 0-3.3 20.9c.5.1.7-.2.7-.5v-2c-2.8.6-3.5-1.2-3.5-1.2-.6-1.4-1.4-1.7-1.4-1.7-1-.8.1-.8.1-.8 1 .1 1.7.9 2.1 1.5.8 1.2 2.2.9 2.8.6.1-.6.4-1.1.7-1.4-2.4-.3-5-1.2-5-5.4 0-1.3.5-2.2 1.2-3-.2-.4-.5-1.5.1-3 0 0 1-.4 3.1 1.1a11 11 0 0 1 5.2 0c2-1.5 3-1.1 3-1.1.7 1.5.3 2.6.1 3 .8.8 1.2 1.7 1.2 3 0 4.2-2.5 5.1-5 5.4.6.5.8 1.2.8 2.1v2.9c0 .3.2.6.7.5A10.7 10.7 0 0 0 12 1.5Z" />
        )}
      </svg>
      {role === 'Resume' ? 'Résumé' : role}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  ))
}

// The same grip is also a button for replaying the drop without scrolling.
export function Hold({ shape, color }: { shape: number; color: number }) {
  return (
    <button className="grip" type="button" data-shape={shape} data-color={color}
      aria-label="Drop climbing holds">
      <canvas width="256" height="256" aria-hidden="true" />
    </button>
  )
}
