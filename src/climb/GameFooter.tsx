import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const Climb = lazy(() => import('./Climb'))

// Keep the arcade off the critical path. Leave it mounted once visited so a
// trip back up the page doesn't discard the current run or score settings.
export default function GameFooter() {
  const section = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(() => location.hash === '#climb')
  useEffect(() => {
    if (ready) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      setReady(true)
    }, { rootMargin: '440px' })
    observer.observe(section.current!)
    return () => observer.disconnect()
  }, [ready])

  return (
    <section id="climb" aria-label="Jakarta Climb" ref={section} tabIndex={-1} onFocus={() => setReady(true)}>
      {ready && <Suspense fallback={<p role="status">Loading the wall…</p>}>
        <Climb missing={false} embedded />
      </Suspense>}
    </section>
  )
}
