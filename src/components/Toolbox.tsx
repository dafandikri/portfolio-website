import { useEffect, useId, useRef } from 'react'
import { toolLogo } from './tools'
import { skillsData, techStackData } from '../data/skills'
import { tap } from './soundEffects'
import './Toolbox.css'

const glyphs: Record<string, string> = {
  frontend: 'm7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  backend: 'M2 4h20v6H2zM2 14h20v6H2zM6 7h1m-1 10h1',
  database: 'M3 6a9 3.5 0 1 0 18 0A9 3.5 0 1 0 3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  mobile: 'M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3ZM11 18h2',
  design: 'M3 3l12 3 4 9-4 4-9-4L3 3Zm0 0 7 7m3 2a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0ZM14 21l7-7',
  devops: 'M12 12C8 5 2 5 2 12s6 7 10 0 10-7 10 0-6 7-10 0Z',
  management: 'm2 6 2 2 4-5m3 4h10M2 16l2 2 4-5m3 4h10',
  ai: 'M10 3Q10 13 1 13q9 0 9 9 0-9 9-9-9 0-9-10ZM19 2v6m-3-3h6',
}

// A single phase keeps the columns together even when the rows wrap on mobile.
// Animate just the marks so hover, focus and tap targets never move.
function swim(root: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const icons = Array.from(root.querySelectorAll<SVGSVGElement | HTMLImageElement>('li svg, label img'))
  const columns = new Map<number, typeof icons>()
  function measure() {
    if (!visible || document.hidden || reduced.matches) return
    const { left, width } = root.getBoundingClientRect()
    columns.clear()
    for (const icon of icons) {
      const cell = icon.parentElement!.getBoundingClientRect()
      const offset = (cell.left - left) / (width || 1) * 5.6
      const column = columns.get(offset)
      if (column) column.push(icon)
      else columns.set(offset, [icon])
    }
  }

  let visible = false
  let frame = 0
  let previous = 0
  let scroll = 0
  let phase = 0
  let surge = 0
  let speed = 1

  function tick(now: number) {
    const dt = Math.max(0, Math.min(now - previous, 64))
    previous = now
    const y = window.scrollY
    const delta = y - scroll
    scroll = y
    // Wheel impulses and inertial scrolling both decay into an eight-second drift.
    if (delta * surge < 0) surge = 0
    surge = Math.max(-4, Math.min(4, surge * Math.exp(-dt / 200) + delta / 24))
    // Cancel the forward drift even on a gentle upward trackpad gesture.
    const drift = 1 + Math.max(-1, Math.min(0, surge * 4))
    speed += (drift + surge - speed) * (1 - Math.exp(-dt / 60))
    phase = (phase + dt * speed * Math.PI / 4000) % (2 * Math.PI)

    const energy = Math.abs(speed - 1)
    for (const [offset, column] of columns) {
      const angle = offset - phase
      const lift = -Math.sin(angle) * (14 + energy * 1.5)
      const tilt = -Math.cos(angle) * (4 + energy * .6)
      const pose = `translateY(${lift.toFixed(2)}%) rotate(${tilt.toFixed(2)}deg)`
      for (const icon of column) icon.style.transform = pose
    }
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (reduced.matches) icons.forEach(icon => icon.style.removeProperty('transform'))
    if (!visible || reduced.matches || document.hidden) return
    measure()
    previous = performance.now()
    scroll = window.scrollY
    surge = 0
    speed = 1
    frame = requestAnimationFrame(tick)
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
    sync()
  })
  observer.observe(root)
  reduced.addEventListener('change', sync)
  window.addEventListener('resize', measure)
  document.addEventListener('visibilitychange', sync)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    reduced.removeEventListener('change', sync)
    window.removeEventListener('resize', measure)
    document.removeEventListener('visibilitychange', sync)
  }
}

export default function Toolbox() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => swim(root.current!), [])

  // Native radios keep the entire collection one Tab stop. Arrow keys or a tap
  // select a logo and leave its name visible when the pointer moves away.
  const group = useId()
  return (
    <div className="toolbox" ref={root}>
      <ul className="toolbox__skills" aria-label="Skills">
        {skillsData.map(({ name, icon }) => (
          <li key={icon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={glyphs[icon]} />
            </svg>
            {name}
          </li>
        ))}
      </ul>
      <div className="toolbox__logos" role="radiogroup" aria-label="Tools">
        {Object.entries(techStackData).map(([row, tools]) => (
          <div className="toolbox__row" key={row}>
            {tools.map(({ name, icon }) => (
              <label key={icon}>
                <input type="radio" name={group} value={icon} onChange={tap} />
                <img src={toolLogo(icon)} alt="" width="64" height="64" loading="lazy" />
                <span>{name}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
