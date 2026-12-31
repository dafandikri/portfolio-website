import { afterEach, expect, it, vi } from 'vitest'
import * as audio from '../soundEffects'
import * as physics from './physics'
import { mountHolds } from './render'
import { makeRenderer } from './renderer'

vi.mock('./renderer', () => ({ makeRenderer: vi.fn() }))

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('replays the scroll drop with fresh sound, skips duplicate poses and rebuilds on resize', () => {
  vi.useFakeTimers()
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('innerHeight', 1000)
  const render = vi.fn()
  const resize = vi.fn()
  vi.mocked(makeRenderer).mockImplementation(canvas => {
    Object.defineProperties(canvas, { clientWidth: { value: 600 }, clientHeight: { value: 800 } })
    canvas.getBoundingClientRect = () => new DOMRect(0, 0, 600, 800)
    return { domElement: canvas, render, setDrawingBufferSize: resize, dispose() {} }
  })
  const record = vi.spyOn(physics, 'recordDrop')
  const impact = vi.spyOn(audio, 'impact').mockImplementation(() => {})
  document.body.innerHTML = '<section class="intro"><div><div class="holds"></div></div></section><div id="projects"></div>'
  const root = document.querySelector<HTMLElement>('.holds')!
  for (const x of [60, 200, 460]) {
    const grip = document.createElement('button')
    grip.getBoundingClientRect = () => new DOMRect(x, 320 - scrollY, 80, 80)
    root.append(grip)
  }
  Object.defineProperty(document.getElementById('projects'), 'offsetTop', { value: 1032 })
  const scroll = (y: number) => {
    vi.stubGlobal('scrollY', y)
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersToNextFrame()
  }
  unmount = mountHolds(root)
  scroll(500)
  const intro = document.querySelector<HTMLElement>('.intro')!
  const before = intro.style.translate
  render.mockClear()
  scroll(500.1)
  expect(intro.style.translate).not.toBe(before)
  expect(render).not.toHaveBeenCalled()
  scroll(0)
  scroll(500)
  expect(record).toHaveBeenCalledOnce()
  expect(impact).toHaveBeenCalledTimes(2)
  expect(render).toHaveBeenCalledTimes(2)
  expect(resize).toHaveBeenCalledOnce()
  scroll(0)
  const drop = vi.spyOn(physics, 'makeDrop')
  root.querySelector('button')!.click()
  vi.advanceTimersByTime(1800)
  expect(drop.mock.calls[0]?.[2]).toBe(Math.random)
  scroll(500)
  expect(drop).toHaveBeenCalledOnce()
  vi.stubGlobal('devicePixelRatio', 2)
  window.dispatchEvent(new Event('resize'))
  expect(record).toHaveBeenCalledTimes(2)
  expect(resize).toHaveBeenLastCalledWith(600, 800, 1.35)
})
