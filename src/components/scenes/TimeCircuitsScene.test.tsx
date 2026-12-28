import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fullTitle, timeline } from '../../data/timeline'
import { stubIntersectionObserver, stubMatchMedia } from '../../test/setup'
import TimeCircuitsScene from './TimeCircuitsScene'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  stubMatchMedia(false)
})

describe('TimeCircuitsScene', () => {
  it('lays out the full timeline on mount and defers only the hoverboard until visible', async () => {
    const observers = stubIntersectionObserver()
    const { container } = render(<TimeCircuitsScene />)
    const scene = container.querySelector('.scene--circuits')!

    expect(screen.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible()
    expect(screen.getByText('Select a role to set the destination')).toBeVisible()
    expect(container.querySelectorAll('.deck__card')).toHaveLength(timeline.length)
    expect(container.querySelector('.circuits')).toBeVisible()
    expect(container.querySelector('.circuits-scene__hoverboard3d')).toBeNull()
    expect(observers[0]?.rootMargin).toBe('0px 0px -12%')

    act(() => observers[0]?.trigger(scene, true, 1))
    // Importing the 3D module for the first time can exceed the default
    // one-second query timeout when the full suite runs in parallel.
    const hoverboardCanvas = await screen.findByRole(
      'button', { name: 'Nudge the hoverboard flight path' }, { timeout: 10000 },
    )
    expect(hoverboardCanvas).toHaveAttribute('data-renderer', 'three')
    expect(hoverboardCanvas).toHaveAttribute('role', 'button')
    expect(hoverboardCanvas).toHaveAttribute('aria-label', 'Nudge the hoverboard flight path')
    expect(hoverboardCanvas).toHaveAttribute('tabindex', '0')
    const credit = container.querySelector('.circuits-scene__credit') as HTMLElement
    expect(credit).toHaveAttribute('aria-hidden', 'true')
    expect(credit.querySelector('button')).toHaveAttribute('aria-label', 'Hoverboard model credit')
    expect(credit.querySelector('button')).toHaveAttribute('aria-expanded', 'false')
    expect(credit).toHaveTextContent('Onamani')
    expect(credit.querySelector('a[rel~="license"]')).not.toBeNull()
  }, 15000)

  it('leaves the interactive timeline available without the model on static layouts', () => {
    stubMatchMedia(true)
    const observers = stubIntersectionObserver()
    const { container } = render(<TimeCircuitsScene />)
    act(() => observers[0]?.trigger(container.querySelector('.scene--circuits')!, true, 1))

    expect(container.querySelector('.circuits-scene__hoverboard3d')).toBeNull()
    expect(screen.getByRole('button', { pressed: true })).toBeVisible()
  })

  it('deals one card per role, each reachable as a button', () => {
    render(<TimeCircuitsScene />)

    for (const stop of timeline) {
      expect(screen.getByRole('button', { name: fullTitle(stop.entry) })).toBeVisible()
    }
  })

  it('punches the chosen card into the destination readout', () => {
    const { container } = render(<TimeCircuitsScene />)

    // A role that is not the default, so the change is actually observable.
    const target = timeline[2]!
    const card = screen.getByRole('button', { name: fullTitle(target.entry) })
    act(() => card.click())

    const destination = container.querySelector('.circuits__row--destination')!
    expect(destination.querySelector(`[data-display="${target.year}"]`)).not.toBeNull()
  })

  it('reveals an offscreen story without scrolling the selected role out of view', async () => {
    const { container } = render(<TimeCircuitsScene />)
    const card = screen.getByRole('button', { name: fullTitle(timeline[2]!.entry) })
    const story = container.querySelector('#experience-detail')!
    const scrollBy = vi.fn()
    vi.stubGlobal('scrollBy', scrollBy)
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 200, 100, 160))
    vi.spyOn(story, 'getBoundingClientRect')
      .mockReturnValueOnce(new DOMRect(0, innerHeight, 300, 260))
      .mockReturnValue(new DOMRect(0, 300, 300, 160))

    fireEvent.click(card)
    await new Promise(requestAnimationFrame)
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ top: 132 }))
    fireEvent.click(card)
    await new Promise(requestAnimationFrame)
    expect(scrollBy).toHaveBeenCalledTimes(1)
  })

  it('keeps focus, the selected card and its story together during keyboard navigation', () => {
    const { container } = render(<TimeCircuitsScene />)

    const current = screen.getByRole('button', { pressed: true })
    expect(current).toHaveAccessibleName(fullTitle(timeline[0]!.entry))
    current.focus()
    fireEvent.keyDown(current, { key: 'ArrowLeft' })

    const previous = timeline[1]!.entry
    const card = screen.getByRole('button', { pressed: true, name: fullTitle(previous) })
    expect(card).toHaveFocus()
    expect(current).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('heading', { level: 3, name: previous.role })).toBeVisible()
    const story = container.querySelector('#experience-detail')!
    expect(story).toHaveTextContent(previous.company!.name)
    expect(story).toHaveTextContent(previous.date)
    expect(story).toHaveTextContent(previous.description)

    fireEvent.keyDown(card, { key: 'Home' })
    const oldest = screen.getByRole('button', { name: fullTitle(timeline.at(-1)!.entry) })
    expect(oldest).toHaveFocus()
    fireEvent.keyDown(oldest, { key: 'End' })
    expect(current).toHaveFocus()
    expect(current).toHaveAttribute('aria-pressed', 'true')
  })
})
