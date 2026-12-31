import { useLayoutEffect } from 'react'
import About, { Contact } from './components/About'
import BoxOffice, { Masthead } from './components/BoxOffice'
import ProjectDialog from './components/ProjectDialog'
import Work from './components/Work'
import { usePortfolioLinks } from './links'
import { mountScrollMotion } from './scrollMotion'

export default function App() {
  const { project, select, close, disclosures } = usePortfolioLinks()
  useLayoutEffect(mountScrollMotion, [])

  return (
    <>
      <a className="skip" href="#projects">Skip to projects</a>
      <Masthead />
      <main>
        <BoxOffice />
        <Work onSelect={select} />
        <About onSelect={select} disclosures={disclosures} />
      </main>
      <Contact />
      {project && <ProjectDialog key={project.title} project={project} onClose={close} />}
    </>
  )
}
