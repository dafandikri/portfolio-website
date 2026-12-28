import { useEffect, useState } from 'react'

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
] as const

type Section = (typeof sections)[number]
const fromHash = (hash: string) => sections.find(({ id }) => hash === '#' + id)

/** A pinned frame and an ordinary document section have different coordinates. */
export function sceneTop(id: Section['id']) {
  const target = document.getElementById(id)
  if (id === 'projects' || id === 'awards') {
    const gate = document.querySelector<HTMLElement>('.scene--gate')
    const stage = gate?.querySelector<HTMLElement>('.gate__stage')
    if (gate && stage && getComputedStyle(stage).position === 'sticky') {
      const travel = Math.max(0, gate.offsetHeight - window.innerHeight)
      // Stop on the open project index or the fully opened award book.
      return gate.getBoundingClientRect().top + window.scrollY + travel * (id === 'projects' ? 0.3 : 0.96)
    }
  }
  return target ? target.getBoundingClientRect().top + window.scrollY : null
}

export function useSceneNavigation() {
  const [destination, setDestination] = useState(() => fromHash(location.hash))

  useEffect(() => {
    const restore = () => setDestination(fromHash(location.hash || '#home'))
    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || !(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link || link.target || link.hasAttribute('download')) return
      const section = fromHash(link.hash)
      if (!section) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      setDestination(section)
    }
    document.addEventListener('click', follow)
    window.addEventListener('hashchange', restore)
    return () => {
      document.removeEventListener('click', follow)
      window.removeEventListener('hashchange', restore)
    }
  }, [])

  useEffect(() => {
    if (!destination) return
    const { id } = destination
    // Wait for the lazy chapter to replace its placeholder. On desktop the
    // project index itself mounts only after we enter its frame of the gate.
    const observer = new MutationObserver(arrive)
    function arrive() {
      // The role cards can be taller than their placeholder on small screens.
      if (id !== 'home' && !document.getElementById('experience')) return
      if (id === 'contact' && !document.querySelector('.scene--gate')) return
      const top = sceneTop(id)
      if (top === null) return
      window.scrollTo({ top, behavior: 'instant' })
      const target = document.getElementById(id)
      if (!target || target.closest('[inert], [aria-hidden="true"]')) return
      observer.disconnect()
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      // On a cold deep link a fallback font can wrap the project sign, then
      // shrink it by a line. Re-align once, unless the visitor has moved on.
      if (document.fonts?.status === 'loading') {
        const landedAt = window.scrollY
        void document.fonts.ready.then(() => {
          if (document.activeElement !== target || window.scrollY !== landedAt) return
          const corrected = sceneTop(id)
          if (corrected !== null) window.scrollTo({ top: corrected, behavior: 'instant' })
        })
      }
      setDestination(undefined)
    }
    observer.observe(document.querySelector('main') ?? document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['inert', 'aria-hidden'],
    })
    arrive()
    return () => observer.disconnect()
  }, [destination])

  return destination?.id
}
