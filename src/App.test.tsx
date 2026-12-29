import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { projectsData } from './data/projects'
import { timeline } from './data/timeline'
import { contact } from './data/contact'
import App from './App'

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.restoreAllMocks()
})

describe('Portfolio', () => {
  it('shows the introduction and real destinations immediately, without requiring scrolling', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Erdafa Andikri')
    for (const link of within(screen.getByRole('navigation')).getAllByRole('link')) {
      expect(document.querySelector(link.getAttribute('href')!)).toBeInTheDocument()
    }
    for (const route of contact) {
      expect(document.querySelector(`a[href="${route.href}"]`)).toBeInTheDocument()
    }
    expect(document.querySelector('[autoplay], canvas')).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shuffles the film frames with Enter, Space and click, without moving focus', async () => {
    const user = userEvent.setup()
    render(<App />)
    const stack = screen.getByRole('button', { name: 'Show next photograph' })
    stack.focus()
    expect(stack).toHaveTextContent('photo 1 of 3')
    await user.keyboard('{Enter}')
    expect(stack).toHaveTextContent('photo 2 of 3')
    await user.keyboard(' ')
    expect(stack).toHaveTextContent('photo 3 of 3')
    await user.click(stack)
    expect(stack).toHaveTextContent('photo 1 of 3')
    expect(stack).toHaveFocus()
  })

  it('opens both featured walkthroughs and text-only archive entries', async () => {
    const user = userEvent.setup()
    render(<App />)
    const work = screen.getByRole('region', { name: 'Selected work' })
    for (const project of projectsData.filter(p => p.featured)) {
      const trigger = within(work).getByText(project.subtitle).closest('button')!
      expect(trigger.querySelector('img')).toHaveAttribute('src')
    }
    await user.click(screen.getByText('Bursawatch'))
    const dialog = screen.getByRole('dialog', { name: 'Bursawatch' })
    expect(dialog.querySelector('video')).toHaveAttribute('preload', 'none')
    await user.click(screen.getByText('Project details'))
    expect(within(dialog).getByRole('list')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Close project' }))
    await user.click(screen.getByText('Project archive'))
    await user.click(screen.getByText('JagaRaga'))
    expect(screen.getByRole('dialog', { name: 'JagaRaga' })).toHaveTextContent('Live site unavailable')
  })

  it('plays the silent reel on request and resets it on dismissal', async () => {
    const user = userEvent.setup()
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    render(<App />)
    expect(play).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Watch reel' }))
    expect(play).toHaveBeenCalledOnce()
    const dialog = screen.getByRole('dialog', { name: 'Selected work reel' })
    const video = dialog.querySelector('video')!
    expect(video).toHaveAttribute('preload', 'none')
    video.currentTime = 7
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(pause).toHaveBeenCalledOnce()
    expect(video.currentTime).toBe(0)
    expect(dialog).not.toHaveAttribute('open')
  })

  it('supports legacy section links, team credits and navigation from an award to its project', async () => {
    window.history.replaceState(null, '', '#experience')
    const user = userEvent.setup()
    render(<App />)
    const experience = document.getElementById('experience')!
    expect(experience).toHaveAttribute('open')
    expect(within(experience).getAllByRole('article')).toHaveLength(timeline.length)
    act(() => {
      window.history.replaceState(null, '', '#awards')
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(document.getElementById('awards')).toHaveAttribute('open')
    await user.click(screen.getAllByText('Team and reflection')[0]!)
    expect(screen.getByRole('link', { name: /I Made Indra/ })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'View Talk-Active' }))
    expect(screen.getByRole('dialog', { name: 'Talk-Active' })).toBeVisible()
  })
})
