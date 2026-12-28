import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectAwardsProgress } from './components/scenes/gateMotion'
import { sceneTop } from './sceneNavigation'
import { stubIntersectionObserver, stubMatchMedia } from './test/setup'
import App from './App'

beforeEach(() => {
  stubIntersectionObserver()
  stubMatchMedia(true)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  stubMatchMedia(false)
})

describe('Scene links', () => {
  it('opens an award permalink even before the gate enters the viewport', async () => {
    history.replaceState(null, '', '#awards')
    const { container } = render(<App />)
    await waitFor(() => expect(document.getElementById('awards')).toHaveFocus(), { timeout: 10000 })
    expect(screen.getByRole('heading', { name: 'Favorite Finalist' })).toBeVisible()
    expect(container.querySelector('.gate__canvas')).toBeNull()
    expect(container.querySelector('.gate__projects')).not.toHaveAttribute('inert')

    // A history traversal should also move keyboard focus to the new chapter.
    act(() => {
      history.replaceState(null, '', '#experience')
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(document.getElementById('experience')).toHaveFocus()
  }, 15000)

  it('sets the URL and moves focus when a scene is chosen from the menu', async () => {
    const { container } = render(<App />)
    const dialog = container.querySelector('dialog')!
    dialog.showModal = () => { dialog.open = true }
    dialog.close = () => { dialog.open = false }
    const menu = screen.getByRole('button', { name: 'Scenes' })
    fireEvent.click(menu)
    expect(dialog).toBeVisible()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close scenes' }))
    expect(dialog).not.toBeVisible()
    fireEvent.click(menu)
    fireEvent.click(within(dialog).getByRole('link', { name: 'Projects' }))
    expect(dialog).not.toBeVisible()
    expect(location.hash).toBe('#projects')
    await waitFor(() => expect(document.getElementById('projects')).toHaveFocus(), { timeout: 10000 })
    expect(screen.getByRole('link', { name: 'Continue to experience' })).toHaveAttribute('href', '#experience')
  }, 15000)

  it('lands inside the interactive portions of a sticky stage before the project cards exist', () => {
    const { container } = render(
      <section className="scene--gate">
        <div className="gate__stage" style={{ position: 'sticky' }}>
          <div id="awards" />
        </div>
      </section>,
    )
    const gate = container.querySelector('.scene--gate')!
    Object.defineProperty(gate, 'offsetHeight', { value: innerHeight + 1000 })
    const first = projectAwardsProgress(sceneTop('projects')! / 1000)
    const second = projectAwardsProgress(sceneTop('awards')! / 1000)
    expect(first.gate).toBeGreaterThan(0.6)
    expect(first.archive).toBe(0)
    expect(second.archive).toBeGreaterThan(0.9)
    expect(sceneTop('contact')).toBeNull()
  })
})
