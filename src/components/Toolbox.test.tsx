import { render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { stubIntersectionObserver, stubMatchMedia } from '../test/setup'
import Toolbox from './Toolbox'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  stubMatchMedia(false)
})

function mount(reduce = false) {
  vi.useFakeTimers()
  stubMatchMedia(reduce)
  const watchers = stubIntersectionObserver()
  const { container, unmount } = render(<Toolbox />)
  const root = container.firstElementChild!
  const logo = root.querySelector('img')!
  const watcher = watchers.find(item => item.observed.has(root))!
  const visible = (value: boolean) => watcher.trigger(root, value)
  visible(true)
  return { root, logo, visible, unmount }
}

it('keeps aligned marks drifting, accelerates down, reverses up and settles back into motion', () => {
  const { root, logo } = mount()
  function advance(y: number) {
    vi.stubGlobal('scrollY', y)
    vi.advanceTimersByTime(128)
    const transform = logo.style.transform
    expect(root.querySelector('svg')!.style.transform).toBe(transform)
    expect(root.querySelector('input')!.style.transform).toBe('')
    return Number.parseFloat(transform.split('(')[1]!)
  }
  const start = advance(0)
  const idle = advance(0)
  expect(idle).toBeGreaterThan(start)
  const faster = advance(180)
  expect(faster - idle).toBeGreaterThan((idle - start) * 2)
  const up = advance(0)
  expect(advance(0)).toBeLessThan(up)
  vi.advanceTimersByTime(1800)
  const resting = logo.style.transform
  advance(0)
  expect(logo.style.transform).not.toBe(resting)
})

it('uses horizontal position to realign the wave when columns wrap', () => {
  const { root, logo } = mount()
  const other = root.querySelectorAll('img')[5]!
  root.getBoundingClientRect = () => new DOMRect(0, 0, 900, 200)
  let x = 300
  other.parentElement!.getBoundingClientRect = () => new DOMRect(x, 0, 60, 70)
  window.dispatchEvent(new Event('resize'))
  vi.advanceTimersByTime(32)
  expect(other.style.transform).not.toBe(logo.style.transform)
  x = 0
  window.dispatchEvent(new Event('resize'))
  vi.advanceTimersByTime(32)
  expect(other.style.transform).toBe(logo.style.transform)
})

it('sleeps out of view, resumes on entry and releases its frame on unmount', () => {
  const { logo, visible, unmount } = mount()
  vi.advanceTimersByTime(80)
  visible(false)
  const resting = logo.style.transform
  vi.advanceTimersByTime(160)
  expect(logo.style.transform).toBe(resting)
  visible(true)
  vi.advanceTimersByTime(80)
  expect(logo.style.transform).not.toBe(resting)
  unmount()
  expect(vi.getTimerCount()).toBe(0)
})

it('leaves icons still under reduced motion', () => {
  const { logo } = mount(true)
  vi.advanceTimersByTime(160)
  expect(logo.style.transform).toBe('')
  expect(vi.getTimerCount()).toBe(0)
})
