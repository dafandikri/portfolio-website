import { useLayoutEffect, useState } from 'react'
import About, { Contact } from './components/About'
import BoxOffice, { Masthead } from './components/BoxOffice'
import ProjectDialog from './components/ProjectDialog'
import Work from './components/Work'
import type { Project } from './data/schema'

export default function App() {
  const [project, setProject] = useState<Project | null>(null)
  // On a cold load the browser may resolve the fragment before React mounts.
  // Let the browser handle subsequent links, including Back and Forward.
  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (!target || window.scrollY) return
    target.scrollIntoView?.({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="skip" href="#projects">Skip to projects</a>
      <Masthead />
      <main>
        <BoxOffice />
        <Work onSelect={setProject} />
        <About onSelect={setProject} />
      </main>
      <Contact />
      {project && <ProjectDialog project={project} onClose={() => setProject(null)} />}
    </>
  )
}
