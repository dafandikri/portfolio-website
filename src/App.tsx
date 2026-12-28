import { lazy, Suspense, useState, type ReactNode } from 'react'
import CardScene from './components/scenes/CardScene'
import { useInView } from './hooks/useInView'
import SceneMenu from './components/SceneMenu'
import { useSceneNavigation } from './sceneNavigation'
import SiteFooter from './components/SiteFooter'

/**
 * A sequence of cult-film set pieces, each carrying real content.
 *
 * Scene one is the American Psycho card. The scenes below it are code-split:
 * gating their *render* on an observer still shipped their JavaScript — Motion
 * included — in the first chunk, so the card paid for animation machinery it
 * never uses. Splitting the import is what actually keeps the landing instant.
 */
const DepartureScene = lazy(() => import('./components/scenes/DepartureScene'))
const TimeCircuitsScene = lazy(() => import('./components/scenes/TimeCircuitsScene'))
const GateScene = lazy(() => import('./components/scenes/GateScene'))

/**
 * Keep a full-height place in the document, but do not even request a scene's
 * JavaScript until the visitor gets within one viewport of it. This matters
 * most for the two Three.js scenes: code splitting alone still downloads a
 * lazy component immediately when React tries to render it.
 */
function DeferredScene({ name, requested, children }: {
  name: string
  requested?: boolean
  children: ReactNode
}) {
  const [sceneRef, shouldLoad] = useInView<HTMLDivElement>('100% 0px', true)
  // An explicit jump can resolve before the first intersection callback.
  const [visited, setVisited] = useState(false)
  if (requested && !visited) setVisited(true)

  return (
    <div ref={sceneRef} className="deferred-scene" data-deferred-scene={name}>
      {shouldLoad || visited ? (
        <Suspense fallback={<div className="deferred-scene__fallback" aria-hidden="true" />}>
          {children}
        </Suspense>
      ) : null}
    </div>
  )
}

export default function App() {
  const destination = useSceneNavigation()
  const visitGate = destination === 'projects' || destination === 'awards' || destination === 'contact'

  return (
    <>
      <SceneMenu />
      <main>
        <CardScene />
        <DeferredScene name="departure"><DepartureScene /></DeferredScene>
        <DeferredScene name="experience" requested={destination === 'experience' || visitGate}>
          <TimeCircuitsScene />
        </DeferredScene>
        <DeferredScene name="projects" requested={visitGate}><GateScene /></DeferredScene>
      </main>
      <SiteFooter />
    </>
  )
}
