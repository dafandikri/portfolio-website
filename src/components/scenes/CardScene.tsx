import { useCallback, useState } from 'react'
import { sections } from '../../sceneNavigation'
import BusinessCard from '../BusinessCard'
import ScrollCue from '../ScrollCue'

/** Scene one: the finished American Psycho card and its quiet scroll cue. */
export default function CardScene() {
  const [ready, setReady] = useState(false)
  const markReady = useCallback(() => setReady(true), [])

  return (
    <section id="home" className="scene scene--card" aria-label="Business card introduction">
      <BusinessCard onReady={markReady} />
      <p className="opening-credit"><span>EA</span>Portfolio / {new Date().getFullYear()}</p>
      <nav className="opening-links" aria-label="Explore the portfolio">
        {sections.slice(1).map(({ id, label }, i) => (
          <a href={'#' + id} key={id}>
            <small aria-hidden="true">0{i + 2}</small>{label}
          </a>
        ))}
      </nav>
      <ScrollCue ready={ready} />
    </section>
  )
}
