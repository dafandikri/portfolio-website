import { swish, tap } from './components/soundEffects'

// All engines seek the same paused CSS keyframes. One second of animation maps
// to a fraction of the distance spent entering, crossing or leaving the viewport.
type Track = [selector: string, range: 'entry' | 'cover' | 'exit', end: number, variable?: string, start?: number]
const tracks: Track[] = [
  ['.billing', 'exit', 1],
  ['.gallery .project-print, .about__bio, .contact .email', 'entry', .36],
  ['.grip', 'cover', .45],
  ['.about', 'entry', .46, '--pink'],
  ['.about', 'entry', .52, '--yellow', .04],
  ['.about', 'entry', .58, '--blue', .08],
  ['.album', 'cover', .62],
  ['.album', 'cover', .58, '--fan'],
  ['.album-wrap', 'cover', .52, '--trace', .12],
  ['.about__bio p', 'cover', .30],
  ['.role, .prize', 'entry', .45],
  ['.role img, .award__photo, .prize', 'cover', .35, '--pin'],
  ['.award__photo', 'entry', .78],
  ['.award__copy', 'entry', .46],
  ['.climb--footer :is(.game-title, .crag, #high-scores)', 'entry', .66],
  ['.climb--footer .city__sky', 'entry', .98],
  ['.climb--footer .city__blocks', 'entry', .90],
]

// Use layout coordinates, unaffected by the rotations and translations we
// apply. Reading the transformed bounds here would feed motion back into itself.
function pageTop(node: HTMLElement) {
  let y = node.offsetTop
  for (let parent = node.offsetParent; parent instanceof HTMLElement; parent = parent.offsetParent) {
    y += parent.offsetTop + parent.clientTop
  }
  return y
}

export function mountScrollMotion() {
  if (!window.ResizeObserver) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const resize = new ResizeObserver(measure)
  const footer = document.getElementById('climb')
  const lazyGame = new MutationObserver(bind)
  let frame = 0
  let lastAccent = -Infinity
  let cues: ReturnType<typeof findCues> = []

  function findCues() {
    return tracks.flatMap(([selector, range, end, variable = '--seek', start = 0]) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector), node =>
        ({ node, variable, range, start, end, from: 0, span: 1, last: -1 })))
  }

  function bind() {
    cues = findCues()
    measure()
  }

  function seek() {
    const frameScroll = frame !== 0
    frame = 0
    const y = window.scrollY
    for (const cue of cues) {
      const ms = Math.round(1000 * Math.max(0, Math.min(1, (y - cue.from) / cue.span)))
      if (ms === cue.last) continue
      // Cue the color sweep and heading catches only on a real crossing.
      // Rapid scroll jumps and small reversals should never stack sounds.
      if (frameScroll && cue.last >= 0 && performance.now() - lastAccent > 420) {
        if (cue.variable === '--pink' && (cue.last < 310) !== (ms < 310)) {
          swish(ms < 310)
          lastAccent = performance.now()
        } else if (cue.node.classList.contains('grip') && cue.last < 620 && ms >= 620 && ms < 980) {
          tap()
          lastAccent = performance.now()
        }
      }
      cue.node.style.setProperty(cue.variable, -ms + 'ms')
      cue.last = ms
    }
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(seek)
  }

  // Cache all bounds on layout changes. Scrolling only writes changed delays,
  // with no layout reads or continuous animation loop while the page rests.
  function measure() {
    if (reduced.matches) return
    const viewport = window.innerHeight
    for (const cue of cues) {
      const { node, range, start, end } = cue
      const height = node.offsetHeight
      const entry = Math.min(viewport, height)
      const cover = viewport + height
      cue.from = pageTop(node) - viewport + (range === 'exit' ? cover - entry : entry * start)
      cue.span = Math.max(1, range === 'cover' ? cover * end - entry * start : entry * (end - start))
    }
    cancelAnimationFrame(frame)
    frame = 0
    seek()
  }

  function stop() {
    resize.disconnect()
    lazyGame.disconnect()
    window.removeEventListener('resize', measure)
    window.removeEventListener('scroll', queue)
    cancelAnimationFrame(frame)
    frame = 0
    for (const { node, variable } of cues) node.style.removeProperty(variable)
    cues = []
  }

  function sync() {
    if (reduced.matches) return stop()
    bind()
    resize.observe(document.body)
    // The WebGL stage can be ready after first paint, and the game mounts
    // inside a same-size placeholder. Neither has to resize the document.
    document.querySelectorAll('.grip').forEach(grip => resize.observe(grip))
    if (footer) lazyGame.observe(footer, { childList: true })
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', queue, { passive: true })
  }
  sync()
  reduced.addEventListener('change', sync)
  return () => {
    reduced.removeEventListener('change', sync)
    stop()
  }
}
