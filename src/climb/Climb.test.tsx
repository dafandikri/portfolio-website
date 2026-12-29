import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Climb from './Climb'

const key = (key: string) => fireEvent.keyDown(window, { key })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const wait = () => act(() => { vi.advanceTimersByTime(5000) })
const best = () => localStorage.getItem('ea.climb.best')

beforeEach(() => {
  vi.useFakeTimers()
  const scores = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => scores.get(key) ?? null,
    setItem: (key: string, value: string) => scores.set(key, value),
  })
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('keeps the best climb local through a pause, timeout, retry and reload', () => {
  const { unmount } = render(<Climb missing />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404')
  fireEvent.click(screen.getByRole('checkbox', { name: 'Public scores' }))
  wait()
  key('ArrowLeft')
  key('ArrowUp')
  key('ArrowRight')
  expect(best()).toBe('3')
  click('Pause climb')
  wait()
  key('ArrowUp')
  expect(screen.getByText('Paused')).toBeVisible()
  click('Resume')
  wait()
  expect(screen.getByText('3 holds', { selector: '.finish span' })).toBeVisible()
  click('Climb again')
  click('Left gold hold')
  click('Right')
  expect(screen.getByText('1 hold', { selector: '.finish span' })).toBeVisible()
  expect(best()).toBe('3')
  unmount()
  render(<Climb missing={false} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Jakarta Climb$/)
  expect(screen.getByText('3').parentElement).toHaveTextContent('Best 3')
  expect(screen.getByRole('checkbox', { name: 'Public scores' })).not.toBeChecked()
  expect(fetch).toHaveBeenCalledTimes(2)
  for (const [,options] of vi.mocked(fetch).mock.calls) expect(options?.method).toBe('GET')
})

it('pauses the clock on scoreboard focus and ignores game shortcuts there', () => {
  render(<Climb missing={false} />)
  click('Left')
  const sharing = screen.getByRole('checkbox', { name: 'Public scores' })
  fireEvent.focus(sharing)
  fireEvent.keyDown(sharing, { key: ' ' })
  fireEvent.keyDown(sharing, { key: 'ArrowUp' })
  wait()
  expect(best()).toBe('1')
  click('Resume')
  click('Up')
  expect(best()).toBe('2')
  expect(fetch).toHaveBeenCalledOnce()
  expect(fetch).toHaveBeenCalledWith('/api/scores', expect.objectContaining({ method: 'GET' }))
})

it('leaves arrow keys to the portfolio until the footer wall is visible', () => {
  render(<Climb missing={false} embedded />)
  const wall = screen.getByRole('region', { name: 'Bouldering game' })
  const bounds = vi.spyOn(wall, 'getBoundingClientRect')
  bounds.mockReturnValue(new DOMRect(0, window.innerHeight - 80, 300, 400))
  expect(key('ArrowLeft')).toBe(true)
  expect(best()).toBeNull()
  bounds.mockReturnValue(new DOMRect(0, 80, 300, 400))
  expect(key('ArrowLeft')).toBe(false)
  expect(best()).toBe('1')
})

it('keeps all four gyms in the Jakarta streetscape and celebrates a new best', () => {
  render(<Climb missing={false} embedded />)
  expect(screen.queryByRole('main')).toBeNull()
  expect(screen.getByRole('img', { name: /Monas.*Alpine Outpost.*Boulder Planet.*Dreamstone.*Indoclimb/ })).toBeVisible()
  for (let i = 0; i < 10; i++) fireEvent.click(screen.getByRole('button', { name: /gold hold/ }))
  expect(screen.getByText(/10 holds!/)).toBeVisible()
  wait()
  expect(screen.getByText(/New best/)).toBeVisible()
  expect(best()).toBe('10')
})
