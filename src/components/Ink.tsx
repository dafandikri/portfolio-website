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
      {role === 'Resume' ? 'Résumé' : role} <Arrow />
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  ))
}
