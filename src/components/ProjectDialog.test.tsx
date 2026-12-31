import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { projectsData } from '../data/projects'
import ProjectDialog from './ProjectDialog'

function openProject(image: string) {
  const project = projectsData.find((entry) => (image ? entry.image === image : entry.title === 'JagaRaga'))!
  const onClose = vi.fn()
  const { unmount } = render(
    <StrictMode>
      <ProjectDialog project={project} onClose={onClose} />
    </StrictMode>,
  )
  const dialog = screen.getByRole('dialog', { name: project.title })
  return { dialog, project, onClose, unmount }
}

describe('ProjectDialog', () => {
  it('shows the project evidence, readable technology names and both Bursawatch recordings', () => {
    const { dialog, project } = openProject('bursawatch_project')
    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveTextContent(project.description)
    for (const feature of project.features) expect(dialog).toHaveTextContent(feature)
    expect([...dialog.querySelectorAll('.project-dialog__tool')].map(node => node.textContent))
      .toEqual(['Next.js', 'TypeScript', 'React', 'Supabase', 'Python', 'FastAPI'])
    expect(screen.getByRole('link', { name: /Open Bursawatch/ })).toHaveAttribute('href', project.liveLink)
    expect(screen.queryByRole('link', { name: /Source code/ })).toBeNull()
    expect(screen.getByText('Jakarta AI Connect').closest('a')).toHaveAttribute('href', expect.stringContaining('vritimes.com'))
    expect(dialog.querySelector('.evidence')).toBeNull()
    const video = dialog.querySelector('video')
    expect(video).toHaveAttribute('src', '/bursawatch-walkthrough.mp4')
    expect(video).toHaveAttribute('preload', 'none')
    expect(video).toHaveAttribute('controls')
    expect(video).not.toHaveAttribute('autoplay')
    expect(screen.getByRole('link', { name: /HD launch film/ })).toHaveAttribute('href', '/bursawatch-launch.mp4')
  })

  it('loads Praya’s original Monara narration on demand and keeps a direct fallback', () => {
    const { dialog, unmount } = openProject('monara_project')
    expect(dialog.querySelector('video')).toBeNull()
    const player = screen.getByTitle('Monara demo narrated by Praya')
    expect(player).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/NkF_SbO0Zng?playsinline=1&rel=0')
    expect(player).toHaveAttribute('loading', 'lazy')
    expect(screen.getByText('Watch on YouTube')).toHaveAttribute('href', 'https://youtu.be/NkF_SbO0Zng')
    expect(screen.getByText('My contributions')).toHaveAttribute('href', expect.stringContaining('author=dafandikri'))
    unmount()
    expect(player).not.toBeInTheDocument()
  })

  it('uses the full video when there is no alternative and identifies private deployments', () => {
    const { dialog } = openProject('sira_project')
    expect(dialog.querySelector('video')).toHaveAttribute('src', '/sira-promo-2k-60fps.mp4')
    expect(dialog).toHaveTextContent('Private deployment')
    expect(dialog.querySelectorAll('a[href*="bluegreen-deployment-erdafa"]')).toHaveLength(1)
    expect(dialog.querySelector('a[href="#"]')).toBeNull()
    expect(screen.queryByRole('link', { name: /Source code/ })).toBeNull()
  })

  it('keeps the archived recording distinct from the current Interbio website', () => {
    const { project } = openProject('interbio_project')
    expect(screen.getByText('2024 walkthrough')).toBeVisible()
    expect(screen.getByRole('link', { name: /Current Interbio site/ })).toHaveAttribute('href', project.liveLink)
  })

  it('supports a full-size still in place of a walkthrough', () => {
    const { dialog } = openProject('talkactive_project')
    expect(screen.getByText('Finalist list').closest('a')).toHaveAttribute('href', expect.stringContaining('cs.ui.ac.id'))
    expect(dialog.querySelector('.evidence')).toBeNull()
    const image = screen.getByRole('img', { name: /Talk-Active rehearsal workspace/ })
    expect(screen.getByRole('link', { name: /Full image/ })).toHaveAttribute('href', image.getAttribute('src'))
    expect(dialog.querySelector('video')).toBeNull()
  })

  it('omits missing media and unavailable destinations for earlier projects', () => {
    const { dialog } = openProject('')
    expect(dialog).toHaveTextContent('Live site unavailable')
    expect(dialog.querySelector('figure, a')).toBeNull()
  })

  it('dismisses on the close button, native Escape cancellation or the backdrop, never content clicks', () => {
    const { dialog, onClose, unmount } = openProject('boulder_project')
    fireEvent.click(screen.getByRole('heading', { name: 'Boulder Coach' }))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Close project' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(onClose).toHaveBeenCalledTimes(2)
    fireEvent.click(dialog)
    expect(onClose).toHaveBeenCalledTimes(3)
    unmount()
    expect(dialog).not.toHaveAttribute('open')
  })
})
