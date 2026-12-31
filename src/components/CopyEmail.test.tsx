import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import CopyEmail from './CopyEmail'

const address = 'hello@example.com'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('copies the displayed address by keyboard and announces success', async () => {
  const user = userEvent.setup()
  render(<CopyEmail address={address} />)
  const button = screen.getByRole('button', { name: 'Copy email address ' + address })
  await user.tab()
  expect(button).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(await navigator.clipboard.readText()).toBe(address)
  expect(screen.getByRole('status')).toHaveTextContent('Email copied')
})

it('clears the confirmation two seconds after the most recent copy', async () => {
  userEvent.setup()
  vi.useFakeTimers()
  render(<CopyEmail address={address} />)
  const copy = () => act(async () => { fireEvent.click(screen.getByRole('button')) })
  await copy()
  act(() => vi.advanceTimersByTime(1500))
  await copy()
  act(() => vi.advanceTimersByTime(500))
  expect(screen.getByRole('status')).toHaveTextContent('Email copied')
  act(() => vi.advanceTimersByTime(1500))
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('keeps feedback local to the tapped email address', async () => {
  const user = userEvent.setup()
  render(<><CopyEmail address={address} /><CopyEmail address={address} /></>)
  const target = screen.getAllByRole('button')[0]!
  await user.pointer({ keys: '[TouchA]', target })
  expect(await navigator.clipboard.readText()).toBe(address)
  expect(screen.getAllByText('Email copied')).toHaveLength(1)
})

it('offers the address for manual copying if permission is denied', async () => {
  const user = userEvent.setup()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('Denied', 'NotAllowedError'))
  const prompt = vi.spyOn(window, 'prompt').mockReturnValue(null)
  render(<CopyEmail address={address} />)
  await user.click(screen.getByRole('button'))
  expect(prompt).toHaveBeenCalledWith('Copy email address', address)
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})
