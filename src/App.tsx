import { useState } from 'react'
import About, { Contact } from './components/About'
import BoxOffice, { Masthead } from './components/BoxOffice'
import ProjectDialog from './components/ProjectDialog'
import Work from './components/Work'
import type { Project } from './data/schema'

export default function App() {
  const [project, setProject] = useState<Project | null>(null)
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
