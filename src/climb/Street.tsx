import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { grill, soundEnabled, subscribeSound } from '../components/soundEffects'
import { passBy } from './audio'

// A common clock keeps the engine aligned with the little cab, even when
// the user leaves the scene and scrolls back. The clock stops out of view.
export default function Street({ score, paused }: { score: number; paused: boolean }) {
  const blocks = useRef<HTMLDivElement>(null)
  const sound = useSyncExternalStore(subscribeSound, soundEnabled)
  const [visible, setVisible] = useState(false)
  const [cheer, setCheer] = useState(0)
  const [sate, setSate] = useState(false)
  const running = visible && !paused

  useEffect(() => {
    if (!window.IntersectionObserver) return
    let inView = false
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setVisible(inView && !motion.matches && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting
      sync()
    })
    observer.observe(blocks.current!)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setCheer(count => count + 1), 17000)
    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (!running || !sound) return
    const drive = blocks.current?.closest('.arcade')?.querySelector('.city__bajaj')?.getAnimations?.()[0]
    if (!drive) return
    // The 24s crossing starts 6s into its cycle. Bring the engine up
    // just before the cab reaches the wall, then pan across the street.
    const position = Number(drive.currentTime) % 24000
    // Unmuting or coming back mid-pass should pick up at the cab's position.
    const elapsed = (position - 3400) / 1000
    let stop = elapsed > 0 && elapsed < 5.5 ? passBy(elapsed) : undefined
    const crossing = () => { stop = passBy() }
    let timer: number | undefined
    const first = window.setTimeout(() => {
      crossing()
      timer = window.setInterval(crossing, 24000)
    }, (3400 - position + 24000) % 24000)
    return () => { clearTimeout(first); clearInterval(timer); stop?.() }
  }, [running, sound])

  useEffect(() => {
    if (!running) return
    const call = () => {
      setSate(true)
      grill()
    }
    let timer: number | undefined
    const first = window.setTimeout(() => {
      call()
      timer = window.setInterval(call, 31000)
    }, 9500)
    return () => { clearTimeout(first); clearInterval(timer) }
  }, [running])

  const milestone = Math.floor(score / 5)
  return (
    <>
      <div className="city" role="img" aria-label="A Jakarta street with Monas, Wisma 46, a satay cart and a blue bajaj. Alpine Outpost, Boulder Planet, Dreamstone and Indoclimb line the street.">
        <div className="city__sky" />
        <div className="city__blocks" ref={blocks}>
          <div className="city__west">
            {running && <span className="shout" key={cheer + ':' + milestone} aria-hidden="true"
              data-gym={(cheer + milestone) % 2}>Allez!</span>}
          </div>
          <div className="city__east" />
          <div className="city__cart" data-running={running}>
            {sate && <span className="shout" aria-hidden="true" onAnimationEnd={() => setSate(false)}>Sate!</span>}
          </div>
        </div>
        <div className="city__street" />
      </div>
      <div className="city__bajaj" data-driving={running} aria-hidden="true" />
    </>
  )
}
