import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectAwardsProgress } from './components/scenes/gateMotion'
import { sceneTop, visibleSection } from './sceneNavigation'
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

  it('keeps the monogram on its own and reveals the phone shortcut only after scrolling', () => {
    const { container } = render(<App />)
    const button = screen.getByRole('button', { name: 'Scenes' })
    expect(container.querySelector('.opening-credit')?.textContent).toBe('EA')
    expect(button).not.toHaveAttribute('data-scrolled')
    vi.stubGlobal('scrollY', 110)
    fireEvent.scroll(window)
    expect(button).toHaveAttribute('data-scrolled')
    vi.stubGlobal('scrollY', 0)
    fireEvent.scroll(window)
    expect(button).not.toHaveAttribute('data-scrolled')
  })

  it('marks the visible chapter even after the user scrolls away from a link', () => {
    const { container } = render(<App />)
    const dialog = container.querySelector('dialog')!
    dialog.showModal = () => { dialog.open = true }
    vi.spyOn(container.querySelector('#contact')!, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 12, 390, 844))
    fireEvent.click(screen.getByRole('button', { name: 'Scenes' }))
    expect(within(dialog).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'location')
    expect(dialog.querySelectorAll('[aria-current]')).toHaveLength(1)
    expect(within(dialog).getByRole('link', { name: /Résumé/ })).toHaveAttribute('href', expect.stringMatching(/\.pdf$/))
  })

  it.each(['wheel', 'touchstart', 'pointerdown', 'keydown'])('yields the intro to %s without changing history', (type) => {
    stubMatchMedia(false)
    render(<App />)
    fireEvent.click(screen.getByRole('link', { name: 'Continue to experience' }))
    expect(document.documentElement).toHaveAttribute('data-playing-intro')
    fireEvent(window, new Event(type))
    expect(document.documentElement).not.toHaveAttribute('data-playing-intro')
    expect(location.hash).toBe('')
  })

  it('plays the arrow transition before changing history and focusing the destination', async () => {
    stubMatchMedia(false)
    const { container } = render(<App />)
    const slot = container.querySelector('[data-deferred-scene="experience"]')!
    vi.spyOn(slot, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 2400, 1200, 800))
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    const start = performance.now()
    fireEvent.click(screen.getByRole('link', { name: 'Continue to experience' }))
    act(() => raf.mock.lastCall![0](start + 1350))
    const top = (vi.mocked(window.scrollTo).mock.lastCall?.[0] as ScrollToOptions).top!
    expect(top).toBeGreaterThan(0)
    expect(top).toBeLessThan(2400)
    const finish = raf.mock.lastCall![0]
    raf.mockRestore()
    act(() => finish(start + 3000))
    expect(document.documentElement).not.toHaveAttribute('data-playing-intro')
    expect(location.hash).toBe('#experience')
    await waitFor(() => expect(document.getElementById('experience')).toHaveFocus())
  })

  it('skips the intro when reduced motion is requested', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('link', { name: 'Continue to experience' }))
    expect(document.documentElement).not.toHaveAttribute('data-playing-intro')
    expect(location.hash).toBe('#experience')
    await waitFor(() => expect(document.getElementById('experience')).toHaveFocus())
  })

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
    vi.spyOn(gate, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, -300, 1200, 1800))
    expect(visibleSection()).toBe('projects')
    container.querySelector('.gate__stage')!.classList.add('is-awards')
    expect(visibleSection()).toBe('awards')
  })
})
