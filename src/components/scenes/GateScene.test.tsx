import { act, cleanup, render, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubIntersectionObserver } from '../../test/setup'
import GateScene from './GateScene'

vi.mock('./gateModel', () => ({
  createGateModel: () => ({ ready: false, dispose: vi.fn() }),
}))

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('GateScene', () => {
  it('settles after one roar and replays it on the return trip even without WebGL', () => {
    vi.useFakeTimers()
    const observers = stubIntersectionObserver()
    const { container } = render(<GateScene />)
    const gate = container.querySelector<HTMLElement>('.scene--gate')!
    const observer = observers.find((candidate) => candidate.observed.has(gate))!
    const rect = vi.spyOn(gate, 'getBoundingClientRect')
    const scrollTo = (progress: number) => {
      rect.mockReturnValue(new DOMRect(0, -6000 * progress, 1240, window.innerHeight + 6000))
      act(() => {
        window.dispatchEvent(new Event('scroll'))
        vi.advanceTimersByTime(50)
      })
    }

    act(() => observer.trigger(gate, true))
    scrollTo(0.06)
    expect(gate.style.getPropertyValue('--roar-loop')).toBe('running')
    act(() => vi.advanceTimersByTime(1500))
    expect(gate.style.getPropertyValue('--roar-loop')).toBe('paused')
    expect(gate.style.getPropertyValue('--roar-strength')).toBe('0.000')
    scrollTo(0.16)
    scrollTo(0.06)
    expect(gate.style.getPropertyValue('--roar-loop')).toBe('running')
    scrollTo(0)
    expect(gate.style.getPropertyValue('--roar-loop')).toBe('paused')
  })

  it('avoids a CSS dinosaur mascot and carries the nearby roar as pressure waves', () => {
    stubIntersectionObserver()
    const { container } = render(<GateScene />)

    expect(container.querySelector('.gate__rex')).toBeNull()
    expect(container.querySelector('.gate__rex-shape')).toBeNull()
    expect(container.querySelector('.gate__roar')).not.toBeNull()
    expect(container.querySelectorAll('.gate__echo')).toHaveLength(3)
  })

  it('keeps the info control fixed while its CC attribution opens in a separate panel', () => {
    stubIntersectionObserver()
    const { container } = render(<GateScene />)

    const credit = container.querySelector('.gate__credit') as HTMLElement
    const trigger = credit.querySelector('button')
    const panel = credit.querySelector('.gate__credit-panel')

    expect(trigger).toHaveAttribute('aria-label', 'Gate model credit')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(panel).not.toBeNull()
    expect(trigger?.nextElementSibling).toBe(panel)
    expect(within(credit).getByText('Gate model attribution')).toBeInTheDocument()
    expect(within(credit).getByText(/Mathzilla5335/)).toBeInTheDocument()
    expect(within(credit).getByText(/PBR maps resized/)).toBeInTheDocument()
    expect(credit.querySelector('a[rel~="license"]')).not.toBeNull()
  })
})

describe('awards inside the stage', () => {
  it('lets a direct visit skip the model and reverse from awards into projects', async () => {
    const observers = stubIntersectionObserver()
    const { container } = render(<GateScene />)
    const gate = container.querySelector<HTMLElement>('.scene--gate')!
    const book = container.querySelector<HTMLElement>('#awards')!
    const observer = observers.find((item) => item.observed.has(gate))!
    const travel = 6000
    const rect = vi.spyOn(gate, 'getBoundingClientRect')
    const at = (position: number) => {
      rect.mockReturnValue(new DOMRect(0, -position * travel, 1240, window.innerHeight + travel))
    }
    // The instant the cover lands, arrows and links must already work.
    at(0.901)
    act(() => observer.trigger(gate, true))
    await waitFor(() => expect(book).toHaveAttribute('aria-hidden', 'false'))
    expect(container.querySelector('.gate__projects')).toHaveAttribute('inert')
    expect(gate.style.getPropertyValue('--book-open-angle')).toBe('-180.00deg')

    at(0.30)
    act(() => window.dispatchEvent(new Event('scroll')))
    await waitFor(() => expect(book).toHaveAttribute('aria-hidden', 'true'))
    expect(container.querySelector('.gate__projects')).not.toHaveAttribute('inert')
    expect(container.querySelector('#projects')).toBeInTheDocument()
    expect(gate.style.getPropertyValue('--archive-progress')).toBe('0.0000')
  })

  it('never renders more leaves at once than a single viewport holds', () => {
    const { container } = render(<GateScene />)

    const stage = container.querySelector('.gate__stage')
    const archive = container.querySelector('.scene--archive')
    expect(archive).not.toBeNull()
    // The awards live inside the pinned stage on purpose: the tear reveals them
    // in place rather than the visitor scrolling to a section underneath.
    expect(stage?.contains(archive as Node)).toBe(true)

    // That is only safe because the spread is paginated. A tall spread in a
    // fixed-height stage is what silently clipped a second award out of reach
    // before, with nothing in the subtree able to scroll.
    expect(container.querySelectorAll('.x-book__leaf').length).toBeLessThanOrEqual(2)
  })
})
