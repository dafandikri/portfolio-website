import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountScrollMotion } from './scrollMotion'

let unmount: ReturnType<typeof mountScrollMotion>
let remeasure: () => void
const media = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }

beforeEach(() => {
  vi.useFakeTimers()
  media.matches = false
  media.addEventListener.mockClear()
  vi.stubGlobal('matchMedia', () => media)
  vi.stubGlobal('innerHeight', 1000)
  vi.stubGlobal('scrollY', 0)
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { remeasure = callback }
    observe() {}
    disconnect() {}
  })
})

afterEach(() => {
  unmount?.()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function block(name: string, top: number, height: number) {
  const node = document.createElement('div')
  document.body.append(node)
  node.className = name
  Object.defineProperties(node, {
    offsetTop: { value: top, configurable: true },
    offsetHeight: { value: height },
  })
  return node
}

function scroll(y: number) {
  vi.stubGlobal('scrollY', y)
  window.dispatchEvent(new Event('scroll'))
  vi.advanceTimersToNextFrame()
}

describe('shared scroll motion', () => {
  it('reverses the three About color reveals exactly and remaps after layout changes', () => {
    const about = block('about', 1200, 1400)
    const delays = () => ['--pink', '--yellow', '--blue'].map(key => about.style.getPropertyValue(key))
    unmount = mountScrollMotion()
    expect(delays()).toEqual(['0ms', '0ms', '0ms'])
    scroll(480)
    expect(delays()).toEqual(['-609ms', '-500ms', '-400ms'])
    scroll(1000)
    expect(delays()).toEqual(['-1000ms', '-1000ms', '-1000ms'])
    scroll(480)
    expect(delays()).toEqual(['-609ms', '-500ms', '-400ms'])
    Object.defineProperty(about, 'offsetTop', { value: 1500 })
    remeasure()
    expect(delays()).toEqual(['0ms', '0ms', '0ms'])
  })

  it('tracks heading grips, the photo fan and exit motion and stops for reduced motion', () => {
    const grip = block('grip', 1000, 100)
    const album = block('album', 1000, 400)
    const billing = block('billing', 200, 200)
    unmount = mountScrollMotion()
    scroll(300)
    expect(grip.style.getPropertyValue('--seek')).toBe('-606ms')
    expect(album.style.getPropertyValue('--fan')).toBe('-369ms')
    expect(billing.style.getPropertyValue('--seek')).toBe('-500ms')
    const sync = media.addEventListener.mock.calls[0]![1]
    media.matches = true
    sync()
    scroll(900)
    expect(grip.style.getPropertyValue('--seek')).toBe('')
    expect(album.style.getPropertyValue('--fan')).toBe('')
    media.matches = false
    sync()
    expect(grip.style.getPropertyValue('--seek')).toBe('-1000ms')
    unmount?.()
    unmount = undefined
    scroll(300)
    expect(grip.style.getPropertyValue('--seek')).toBe('')
  })

  it('measures the lazy game even if its placeholder does not change height', async () => {
    const footer = block('climb--footer', 1000, 400)
    footer.id = 'climb'
    unmount = mountScrollMotion()
    const wall = block('crag', 1000, 400)
    footer.append(wall)
    await Promise.resolve()
    scroll(132)
    expect(wall.style.getPropertyValue('--seek')).toBe('-500ms')
  })
})
