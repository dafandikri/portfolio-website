import { lazy, Suspense, useState } from 'react'
import TimeCircuits from '../TimeCircuits'
import { readoutFromStop, timeline } from '../../data/timeline'
import FluxCapacitor from '../FluxCapacitor'
import ExperienceDeck from '../ExperienceDeck'
import { useInView } from '../../hooks/useInView'
import { useStaticLayout } from '../../hooks/useStaticLayout'
import { useClock } from '../../hooks/useClock'
import InfoPopover from '../InfoPopover'
import './TimeCircuitsScene.css'

const Hoverboard3D = lazy(() => import('../Hoverboard3D'))

/**
 * The Back to the Future scene.
 *
 * The deck is the control and the circuits are the readout: picking a card sets
 * the destination, exactly as punching a date into the dashboard does. Selection
 * lives here rather than inside the deck so both readouts and the hand stay in
 * agreement — two components each holding their own idea of "current" is how
 * they drift apart.
 */
export default function TimeCircuitsScene() {
  const present = timeline[0]
  const [activeId, setActiveId] = useState<string | null>(present?.entry.id ?? null)
  const [hoverboardReady, setHoverboardReady] = useState(false)
  const [sceneRef, hasEntered] = useInView<HTMLElement>('0px 0px -12%', true)
  const staticLayout = useStaticLayout()
  const showHoverboard = hasEntered && !staticLayout
  // PRESENT TIME is the visitor's own clock, in their own timezone.
  const now = useClock()

  if (!present) return null

  const activeIndex = Math.max(
    0,
    timeline.findIndex((stop) => stop.entry.id === activeId),
  )
  const destination = timeline[activeIndex] ?? present
  const departed = timeline[activeIndex + 1] ?? null

  return (
    <section id="experience" ref={sceneRef} className="scene scene--circuits" aria-labelledby="experience-heading">
      <header className="circuits-scene__header">
        <p className="circuits-scene__kicker">
          {timeline.at(-1)?.year} &mdash; {present.year}
        </p>
        <h2 id="experience-heading" className="circuits-scene__heading">
          Experience
        </h2>
      </header>

      {showHoverboard && (
        <Suspense fallback={null}>
          <Hoverboard3D onVisibilityChange={setHoverboardReady} />
        </Suspense>
      )}

      <InfoPopover
        className="circuits-scene__credit"
        panelClassName="circuits-scene__credit-panel"
        label="Hoverboard model credit"
        visible={showHoverboard && hoverboardReady}
      >
        <p className="circuits-scene__credit-heading">Hoverboard model attribution</p>
        <p>
          Model:{' '}
          <a
            href="https://sketchfab.com/3d-models/hoverboard-back-to-the-future-b35e4131eb3f4727a2a89c55c5a5bc82"
            target="_blank"
            rel="noreferrer noopener"
          >
            &ldquo;Hoverboard - Back to the Future&rdquo;
          </a>{' '}
          by Onamani.
        </p>
        <p>
          Licensed under{' '}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer noopener license"
          >
            CC BY 4.0
          </a>
          .
        </p>
        <p>Adapted for web: maps optimized, PBR material rebuilt, and flight animated.</p>
      </InfoPopover>

      {/* Dashboard: the capacitor sits to the left of the circuits, the
          way it does behind the seats, rather than floating alone. */}
      <div className="circuits-scene__top">
        <div className="circuits-scene__dash">
          <div className="circuits-scene__housing" aria-hidden="true">
            <FluxCapacitor />
          </div>
          <TimeCircuits
            destination={readoutFromStop(destination)}
            present={now}
            departed={readoutFromStop(departed)}
          />
        </div>
      </div>

      <p className="circuits-scene__prompt">Select a role to set the destination</p>
      <ExperienceDeck selectedId={destination.entry.id} onSelect={setActiveId} />
    </section>
  )
}
