import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { useStaticLayout } from '../../hooks/useStaticLayout'
import type { createGateModel } from './gateModel'
import {
  AWARD_BOOK_OPEN_END,
  awardBookMotion,
  gateMotion,
  gateSequenceProgress,
  projectAwardsProgress,
  roarEnvelope,
} from './gateMotion'
import ParkScene from './ParkScene'
import VisitorCenterScene, {
  PaddockSurfaceTransition,
} from './VisitorCenterScene'
import InfoPopover from '../InfoPopover'
import './GateScene.css'

export default function GateScene() {
  const staticLayout = useStaticLayout()
  const [sceneRef, hasEntered] = useInView<HTMLElement>('0px 0px 10%', true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [modelReady, setModelReady] = useState(false)
  const [projectsMounted, setProjectsMounted] = useState(false)
  const [projectsActive, setProjectsActive] = useState(false)
  const [archiveActive, setArchiveActive] = useState(false)
  const [creditVisible, setCreditVisible] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sceneRef.current
    if (staticLayout || !hasEntered || !canvas || !section) return

    let disposed = false
    let requested = false
    let model: ReturnType<typeof createGateModel> | undefined
    let frame = 0
    let lastProgress = -1
    let roarStartedAt: number | null = null
    let roaring = false
    let lastRender = -Infinity
    let motion = gateMotion(0)

    // Do not load the model for visitors who jump straight to a later scene.
    // The chapter remains fully interactive while it loads or if WebGL fails.
    function loadModel(node: HTMLCanvasElement) {
      requested = true
      import('./gateModel').then(({ createGateModel }) => {
        if (disposed) return
        model = createGateModel(node, () => {
          setModelReady(true)
          schedule()
        })
      }).catch(() => {
        if (!disposed) setModelReady(false)
      })
    }

    const writeScrollState = (progress: number) => {
      const chapter = projectAwardsProgress(progress)
      const motion = gateMotion(gateSequenceProgress(chapter.gate), false)
      const book = awardBookMotion(chapter.archive)

      section.style.setProperty('--archive-progress', chapter.archive.toFixed(4))
      section.style.setProperty('--book-open-angle', `${book.angleDeg.toFixed(2)}deg`)
      section.style.setProperty('--environment-strength', motion.environmentStrength.toFixed(3))
      section.style.setProperty('--gate-model-strength', motion.modelStrength.toFixed(3))
      section.style.setProperty('--gate-dolly-scale', (1 + motion.dollyProgress * 0.28).toFixed(3))
      section.style.setProperty('--gate-dolly-y', `${(motion.dollyProgress * -3.4).toFixed(3)}%`)
      section.style.setProperty('--credit-strength', motion.creditStrength.toFixed(3))
      section.style.setProperty('--project-strength', motion.projectStrength.toFixed(3))

      setCreditVisible(motion.creditStrength > 0.05)
      setProjectsMounted(motion.projectStrength > 0.001)
      setProjectsActive(motion.projectStrength >= 0.98 && chapter.archive < 0.02)
      setArchiveActive(chapter.archive >= AWARD_BOOK_OPEN_END)
      return motion
    }

    const updateRoar = (time: number) => {
      if (motion.roarStrength === 0 && roarStartedAt === null) return
      roarStartedAt ??= time
      const elapsed = time - roarStartedAt
      const intensity = motion.roarStrength * roarEnvelope(elapsed)
      if (motion.roarStrength === 0) roarStartedAt = null
      if (intensity === 0 && !roaring) return
      roaring = intensity > 0
      const jolt = Math.sin(elapsed * 0.075) * intensity
      section.style.setProperty('--roar-strength', intensity.toFixed(3))
      section.style.setProperty('--roar-loop', intensity ? 'running' : 'paused')
      section.style.setProperty('--roar-x', (jolt * 4).toFixed(2) + 'px')
      section.style.setProperty('--roar-y', (Math.abs(jolt) * -2).toFixed(2) + 'px')
    }

    const update = (time: number) => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const progress = travel <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / travel))
      const moved = progress !== lastProgress
      if (moved) {
        lastProgress = progress
        motion = writeScrollState(progress)
      }
      updateRoar(time)
      // Animate the torches only during the gate shot. Outside it the page
      // wakes once per scroll or resize, with no permanent animation loop.
      if (rect.top > window.innerHeight + 100 || motion.projectStrength >= 0.999) return
      if (!requested) loadModel(canvas)
      if (motion.modelStrength === 0) return

      // Keep scroll input at native refresh rate. While the camera is still
      // only the torches animate, and they do not need a 120 Hz full render.
      if (model?.ready && (moved || time - lastRender >= 1000 / 30)) {
        model.render(time, motion)
        lastRender = time
      }
      if (model?.ready || roaring) schedule()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    setModelReady(false)
    schedule()
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
      // A size or motion preference change may interrupt the pressure wave.
      for (const name of ['--roar-strength', '--roar-loop', '--roar-x', '--roar-y']) {
        section.style.removeProperty(name)
      }
      model?.dispose()
    }
  }, [hasEntered, staticLayout, sceneRef])

  const showProjects = staticLayout || projectsActive
  const showAwards = staticLayout || archiveActive

  return (
    <section
      ref={sceneRef}
      className="scene scene--gate"
    >
      <div className={`gate__stage${showProjects ? ' is-projects' : ''}${showAwards ? ' is-awards' : ''}`}>
        {/* Painted behind the canvas, so a device without WebGL still gets a lit
            night rather than a hole in the page. */}
        <div className="gate__picture" aria-hidden="true">
          <div className="gate__backdrop" />
          {hasEntered && !staticLayout && (
            <canvas
              ref={canvasRef}
              className={`gate__canvas${modelReady ? ' is-ready' : ''}`}
            />
          )}
        </div>

        {/* The nearby animal remains off-screen. Only the pressure of its roar
            enters before the doors move; the jungle plate holds a different,
            distant silhouette deeper inside the reserve. */}
        <div className="gate__roar" aria-hidden="true">
          <span className="gate__echo gate__echo--1" />
          <span className="gate__echo gate__echo--2" />
          <span className="gate__echo gate__echo--3" />
          <span className="gate__roar-dust" />
        </div>

        {(staticLayout || projectsMounted) && (
          <div
            className={`gate__projects${showProjects ? ' is-active' : ''}`}
            aria-hidden={!showProjects}
            inert={!showProjects}
          >
            <div className="gate__project-frame">
              <ParkScene active={showProjects} />
              <PaddockSurfaceTransition />
            </div>
          </div>
        )}

        {/*
          The award book, inside the stage the tear happens on. It lived in
          document flow for a while, which made reaching it a second scroll into
          a separate section — the camera move ended and then the visitor had to
          go and find the awards. It is safe here now that the book is paginated:
          one spread fits one viewport, so nothing can be clipped out of reach
          the way a tall spread was.
        */}
        <VisitorCenterScene interactive={showAwards} />

        <InfoPopover
          className="gate__credit"
          panelClassName="gate__credit-panel"
          label="Gate model credit"
          visible={!staticLayout && modelReady && creditVisible}
        >
          <p className="gate__credit-heading">Gate model attribution</p>
          <p>
            Gate asset:{' '}
            <a
              href="https://sketchfab.com/3d-models/jurassic-park-gate-f85e89d2c0ef44beb3fe7fd7e72afdc7"
              target="_blank"
              rel="noreferrer noopener"
            >
              &ldquo;Jurassic Park Gate&rdquo;
            </a>{' '}
            by Mathzilla5335.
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
          <p>Adapted for web: PBR maps resized, doors animated, and lighting rebuilt.</p>
        </InfoPopover>
      </div>
    </section>
  )
}
