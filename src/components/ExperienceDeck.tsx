import { useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { contact } from '../data/contact'
import { fullTitle, timeline } from '../data/timeline'
import totmTechnologiesCompanyLogo from '../assets/img/favicon/totm.png'
import systatumCompanyLogo from '../assets/img/favicon/systatum.png'
import kementransCompanyLogo from '../assets/img/favicon/kementrans.png'
import viciiCompanyLogo from '../assets/img/favicon/vicii-transparent.png'
import interbioCompanyLogo from '../assets/img/favicon/interbio.png'
import ristekCompanyLogo from '../assets/img/favicon/ristek.png'
import './ExperienceDeck.css'

const SPRING = { type: 'spring', stiffness: 420, damping: 30, mass: 0.9 } as const
const resume = contact.find((line) => line.href.endsWith('.pdf'))

const COMPANY_LOGOS: Readonly<Record<string, string>> = {
  'totm-technologies': totmTechnologiesCompanyLogo,
  systatum: systatumCompanyLogo,
  kementrans: kementransCompanyLogo,
  vicii: viciiCompanyLogo,
  interbio: interbioCompanyLogo,
  ristek: ristekCompanyLogo,
}

// The hand reads oldest to newest. The circuits data itself is newest first.
const hand = [...timeline].reverse()

function cardIndexForKey(key: string, index: number) {
  switch (key) {
    case 'ArrowLeft': return index - 1
    case 'ArrowRight': return index + 1
    case 'Home': return 0
    case 'End': return hand.length - 1
    default: return null
  }
}

export interface ExperienceDeckProps {
  selectedId: string
  onSelect: (id: string) => void
}

export default function ExperienceDeck({ selectedId, onSelect }: ExperienceDeckProps) {
  const selected = hand.find((stop) => stop.entry.id === selectedId)?.entry
  const reducedMotion = useReducedMotion()
  const detail = useRef<HTMLDivElement>(null)

  // After the selected story has wrapped, reveal only what is below the
  // fold. Keep the chosen card clear of the fixed Scenes button.
  function selectRole(id: string, button: HTMLButtonElement) {
    onSelect(id)
    requestAnimationFrame(() => {
      if (!detail.current || button.getAttribute('aria-pressed') !== 'true') return
      const overflow = detail.current.getBoundingClientRect().bottom + 16 - window.innerHeight
      const room = button.getBoundingClientRect().top - 68
      if (overflow > 0 && room > 0) {
        window.scrollBy({ top: Math.min(overflow, room), behavior: reducedMotion ? 'instant' : 'smooth' })
      }
    })
  }

  return (
    <div className="deck">
      <ul className="deck__hand" aria-label="Choose a role">
        {hand.map((stop, i) => {
          const { entry } = stop
          const isOpen = selectedId === entry.id
          const company = entry.company
          const companyLogo = COMPANY_LOGOS[entry.logo]
          const companyLinkName = company?.linkName ?? company?.name
          const offset = i - (hand.length - 1) / 2
          const pose = isOpen
            ? { rotate: 0, y: -14, scale: 1.035 }
            : { rotate: offset * 2.6, y: offset ** 2 * 2.75, scale: 1 }

          return (
            <motion.li
              key={entry.id}
              className={`deck__card${isOpen ? ' is-open' : ''}`}
              initial={false}
              animate={pose}
              whileHover={isOpen ? pose : { rotate: offset, y: -6, scale: 1.015 }}
              transition={reducedMotion ? { duration: 0 } : SPRING}
            >
              <button
                type="button"
                className="deck__face"
                aria-pressed={isOpen}
                aria-controls="experience-detail"
                aria-label={fullTitle(entry)}
                onClick={(event) => selectRole(entry.id, event.currentTarget)}
                onKeyDown={(event) => {
                  if (event.altKey || event.ctrlKey || event.metaKey) return
                  const next = cardIndexForKey(event.key, i)
                  if (next === null) return
                  event.preventDefault()
                  const target = hand[next]
                  if (!target) return
                  const button = event.currentTarget.closest('ul')?.querySelectorAll('button')[next]
                  if (!button) return
                  button.focus()
                  selectRole(target.entry.id, button)
                }}
              >
                <span className="deck__stamp">
                  <span className="deck__year">{stop.year}</span>
                  <span className="deck__month">{stop.month}</span>
                </span>
                <span className="deck__role">{entry.role}</span>
                {!company && <span className="deck__org">{entry.org}</span>}
              </button>
              {company && (
                <a
                  className="deck__company"
                  href={company.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Visit ${companyLinkName} (opens in a new tab)`}
                  title={companyLinkName}
                >
                  {companyLogo && (
                    <img
                      className="deck__company-logo"
                      src={companyLogo}
                      alt=""
                      width="32"
                      height="32"
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                    />
                  )}
                  <span className="deck__company-name">{company.label}</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 10 10 2M2 2h8v8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </a>
              )}
            </motion.li>
          )
        })}
      </ul>

      <div ref={detail} className="deck__detail" id="experience-detail" aria-live="polite" aria-atomic="true">
        {selected && (
          <div key={selected.id} className="deck__record">
            <p className="deck__detail-when">
              <strong>{selected.company?.name ?? selected.org}</strong>
              <span>{selected.date}</span>
            </p>
            <h3 className="deck__detail-role">{selected.role}</h3>
            <p className="deck__detail-text">{selected.description}</p>
          </div>
        )}
      </div>
      {resume && (
        <a
          className="deck__cv"
          href={resume.href}
          target="_blank"
          rel="noreferrer noopener"
        >
          Full résumé
          <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 10 10 2M2 2h8v8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  )
}
