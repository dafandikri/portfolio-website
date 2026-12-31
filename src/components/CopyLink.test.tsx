import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import CopyLink from './CopyLink'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('copies a root permalink by keyboard and announces success', async () => {
  const user = userEvent.setup()
  render(<CopyLink href="#projects/monara" label="Monara" />)
  const button = screen.getByRole('button', { name: 'Copy link to Monara' })
  await user.tab()
  expect(button).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(await navigator.clipboard.readText()).toBe(location.origin + '/#projects/monara')
  expect(screen.getByRole('status')).toHaveTextContent('Link copied')
})

it('clears the confirmation two seconds after the most recent copy', async () => {
  userEvent.setup()
  vi.useFakeTimers()
  render(<CopyLink href="#contact" label="Contact" />)
  const copy = () => act(async () => { fireEvent.click(screen.getByRole('button')) })
  await copy()
  act(() => vi.advanceTimersByTime(1500))
  await copy()
  act(() => vi.advanceTimersByTime(500))
  expect(screen.getByRole('status')).toHaveTextContent('Link copied')
  act(() => vi.advanceTimersByTime(1500))
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('copies a site path on touch and keeps feedback local to the chosen link', async () => {
  const user = userEvent.setup()
  render(<><CopyLink href="/climb" label="Jakarta Climb" /><CopyLink href="#contact" label="Contact" /></>)
  const target = screen.getByRole('button', { name: 'Copy link to Jakarta Climb' })
  await user.pointer({ keys: '[TouchA]', target })
  expect(await navigator.clipboard.readText()).toBe(location.origin + '/climb')
  expect(screen.getAllByText('Link copied')).toHaveLength(1)
})

it('offers the full link for manual copying if permission is denied', async () => {
  const user = userEvent.setup()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
  const prompt = vi.spyOn(window, 'prompt').mockReturnValue(null)
  render(<CopyLink href="#awards/ristek" label="RISTEK" />)
  await user.click(screen.getByRole('button'))
  expect(prompt).toHaveBeenCalledWith('Copy link to RISTEK', location.origin + '/#awards/ristek')
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})
