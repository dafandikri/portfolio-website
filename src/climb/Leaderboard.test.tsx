import { StrictMode } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Leaderboard from './Leaderboard'

const empty = () => Response.json({ scores: [], personal: null })
const shared = (score: number, name = 'Gecko-123') => {
  const personal = { name, score }
  return Response.json({ scores: [{ ...personal, mine: true }], personal })
}
const button = (name: string) => screen.getByRole('button', { name })
const toggle = () => screen.getByRole('checkbox', { name: 'Public scores' })

beforeEach(() => {
  const settings = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => settings.get(key) ?? null,
    setItem: (key: string, value: string) => settings.set(key, value),
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('reads the board immediately and submits only completed new runs, never a stored private record', async () => {
  const request = vi.fn().mockResolvedValueOnce(empty()).mockResolvedValueOnce(shared(6)).mockResolvedValueOnce(shared(9))
  vi.stubGlobal('fetch', request)
  const show = (result?: number) => <StrictMode><Leaderboard best={77} result={result} /></StrictMode>
  const { rerender } = render(show())
  expect(await screen.findByText(/first climber/)).toBeVisible()
  expect(request).toHaveBeenCalledOnce()
  expect(request).toHaveBeenCalledWith('/api/scores', expect.objectContaining({ method: 'GET' }))
  expect(toggle()).toHaveAccessibleDescription(/Your best posts as [A-Za-z]+-\d{3} and stays until removed/)
  rerender(show(0))
  expect(request).toHaveBeenCalledOnce()
  rerender(show(6))
  expect(await screen.findByRole('listitem')).toHaveTextContent('Gecko-123 You')
  expect(toggle()).toHaveAccessibleDescription(/Gecko-123 and stays until removed\. Turn this off to remove it\. You’ll need this browser’s cookie\./)
  expect(JSON.parse(request.mock.calls[1]![1].body)).toEqual({ name: expect.stringMatching(/^[A-Za-z]+-\d{3}$/), score: 6, share: true })
  rerender(show(6))
  rerender(show())
  rerender(show(3))
  expect(request).toHaveBeenCalledTimes(2)
  rerender(show(9))
  await waitFor(() => expect(screen.getByRole('listitem')).toHaveTextContent('9 holds'))
  expect(request).toHaveBeenCalledTimes(3)
  expect(request).toHaveBeenLastCalledWith('/api/scores', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ name: 'Gecko-123', score: 9, share: true }),
  }))
})

it('shows a confirmed rank at the wall even when the score is below the first four rows', async () => {
  const user = userEvent.setup()
  const feedback = vi.fn()
  let finish!: (response: Response) => void
  const request = vi.fn().mockResolvedValueOnce(empty())
    .mockReturnValueOnce(new Promise<Response>(resolve => { finish = resolve }))
    .mockResolvedValueOnce(empty())
  vi.stubGlobal('fetch', request)
  const { rerender } = render(<Leaderboard best={12} onFeedback={feedback} />)
  await screen.findByText(/first climber/)
  rerender(<Leaderboard best={12} result={5} onFeedback={feedback} />)
  expect(feedback).toHaveBeenLastCalledWith('Saving score…')
  const personal = { name: 'Falcon', score: 5 }
  const scores = Array.from({ length: 6 }, (_, i) => ({ name: 'Climber', score: 15 - i, mine: false }))
  scores.push({ ...personal, mine: true })
  await act(async () => finish(Response.json({ scores, personal })))
  expect(feedback).toHaveBeenLastCalledWith('Rank #7 · Best 5 holds')
  const list = screen.getByRole('list')
  Object.defineProperty(list, 'clientHeight', { value: 136 })
  list.scrollBy = vi.fn()
  await user.click(button('Higher scores'))
  expect(list.scrollBy).toHaveBeenCalledWith({ top: -136 })
  await user.click(button('Lower scores'))
  expect(list.scrollBy).toHaveBeenCalledWith({ top: 136 })
  await user.click(toggle())
  expect(feedback).toHaveBeenLastCalledWith('Private climb')
  expect(request.mock.calls.at(-1)?.[1]).toMatchObject({ method: 'DELETE', keepalive: true })
})

it('validates nickname edits and preserves the public score even after clearing the local record', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockResolvedValueOnce(shared(6)).mockResolvedValueOnce(shared(6, 'José-山'))
  vi.stubGlobal('fetch', request)
  render(<Leaderboard best={0} />)
  await user.click(await screen.findByRole('button', { name: 'Edit name' }))
  const field = screen.getByRole('textbox', { name: 'Nickname' })
  await user.type(field, '@')
  expect(field).toBeInvalid()
  expect(button('Save')).toBeDisabled()
  await user.clear(field)
  await user.type(field, ' Jose\u0301-山 ')
  expect(request).toHaveBeenCalledOnce()
  await user.click(button('Save'))
  expect(request).toHaveBeenLastCalledWith('/api/scores', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ name: 'José-山', score: 6, share: true }),
  }))
  expect(await screen.findByRole('listitem')).toHaveTextContent('José-山 You')
  expect(screen.queryByRole('textbox')).toBeNull()
})

it('keeps a pre-game opt-out after reload and does not share private results on re-enabling', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockImplementation(async () => empty())
  vi.stubGlobal('fetch', request)
  const first = render(<Leaderboard best={0} />)
  await screen.findByText(/first climber/)
  await user.click(toggle())
  first.rerender(<Leaderboard best={10} result={10} />)
  first.unmount()
  const { rerender } = render(<Leaderboard best={10} />)
  await screen.findByText(/first climber/)
  expect(toggle()).not.toBeChecked()
  expect(toggle()).toHaveAccessibleDescription('New scores stay on this device.')
  rerender(<Leaderboard best={10} result={2} />)
  await user.click(toggle())
  expect(request).toHaveBeenCalledTimes(2)
  expect(request.mock.calls.every(([, options]) => options.method === 'GET')).toBe(true)
})

it('removes an entry outside the top ten when sharing is disabled', async () => {
  const user = userEvent.setup()
  const scores = Array.from({ length: 10 }, (_, i) => ({ name: 'Climber', score: 22 - i, mine: false }))
  const request = vi.fn().mockResolvedValueOnce(Response.json({ scores, personal: { name: 'E', score: 8 } }))
    .mockResolvedValueOnce(Response.json({ scores, personal: null }))
  vi.stubGlobal('fetch', request)
  render(<Leaderboard best={0} />)
  expect(await screen.findAllByRole('listitem')).toHaveLength(10)
  expect(screen.getByText('8 holds')).toBeVisible()
  await user.click(toggle())
  expect(request).toHaveBeenLastCalledWith('/api/scores', expect.objectContaining({ method: 'DELETE' }))
  expect(screen.queryByText('E')).toBeNull()
  expect(screen.getAllByRole('listitem')).toHaveLength(10)
})

it('queues removal behind a pending submission, with no duplicate POSTs', async () => {
  const user = userEvent.setup()
  let complete!: (response: Response) => void
  const request = vi.fn().mockResolvedValueOnce(empty())
    .mockReturnValueOnce(new Promise<Response>(resolve => { complete = resolve }))
    .mockResolvedValueOnce(empty())
  vi.stubGlobal('fetch', request)
  const { rerender } = render(<Leaderboard best={0} />)
  await screen.findByText(/first climber/)
  rerender(<Leaderboard best={3} result={3} />)
  await user.click(toggle())
  expect(request).toHaveBeenCalledTimes(2)
  await act(async () => complete(shared(3)))
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'POST', 'DELETE'])
  expect(screen.queryByRole('listitem')).toBeNull()
  expect(toggle()).not.toBeChecked()
})

it('shows the local record offline and reports a rate-limited update without retry loops', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockRejectedValueOnce(new TypeError('Offline')).mockResolvedValueOnce(empty())
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
  vi.stubGlobal('fetch', request)
  const { rerender } = render(<Leaderboard best={1} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('offline')
  expect(screen.getByText(/Your best · 1 hold/)).toBeVisible()
  await user.click(button('Retry'))
  await screen.findByText(/first climber/)
  rerender(<Leaderboard best={3} result={3} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('minute')
  expect(request).toHaveBeenCalledTimes(3)
  expect(screen.queryByRole('list')).toBeNull()
})

it('refreshes visible scores and clears the timer on unmount', async () => {
  vi.useFakeTimers()
  const request = vi.fn().mockResolvedValueOnce(empty()).mockResolvedValueOnce(shared(3))
  vi.stubGlobal('fetch', request)
  const { unmount } = render(<Leaderboard best={0} />)
  await act(async () => vi.advanceTimersByTimeAsync(30000))
  expect(screen.getByRole('listitem')).toHaveTextContent('3 holds')
  unmount()
  await act(async () => vi.advanceTimersByTimeAsync(60000))
  expect(request).toHaveBeenCalledTimes(2)
})

it('pauses idle reads, then refreshes once when someone returns to the game', async () => {
  vi.useFakeTimers()
  const request = vi.fn().mockImplementation(async () => empty())
  vi.stubGlobal('fetch', request)
  render(<Leaderboard best={0} />)
  await act(async () => vi.advanceTimersByTimeAsync(120000))
  const reads = request.mock.calls.length
  await act(async () => vi.advanceTimersByTimeAsync(600000))
  expect(request).toHaveBeenCalledTimes(reads)
  await act(async () => {
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('pointerdown'))
  })
  expect(request).toHaveBeenCalledTimes(reads + 1)
})

it('does not queue a run during an outage or reveal it after reconnecting', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockRejectedValueOnce(new TypeError('Offline')).mockResolvedValueOnce(empty())
  vi.stubGlobal('fetch', request)
  const { rerender } = render(<Leaderboard best={0} />)
  await screen.findByRole('alert')
  rerender(<Leaderboard best={8} result={8} />)
  await user.click(button('Retry'))
  await screen.findByText(/first climber/)
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'GET'])
})

it('retries a failed removal and stays private after reconnecting', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockResolvedValueOnce(shared(5)).mockRejectedValueOnce(new TypeError('Offline'))
    .mockResolvedValueOnce(shared(5)).mockResolvedValueOnce(empty())
  vi.stubGlobal('fetch', request)
  render(<Leaderboard best={5} />)
  await screen.findByRole('listitem')
  await user.click(toggle())
  expect(await screen.findByRole('alert')).toHaveTextContent('may still be public')
  await user.click(button('Retry'))
  await screen.findByText(/first climber/)
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'DELETE', 'GET', 'DELETE'])
  expect(toggle()).not.toBeChecked()
})

it('preserves a failed score through a background read and retries only the completed run', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockResolvedValueOnce(empty()).mockRejectedValueOnce(new TypeError('Network'))
    .mockResolvedValueOnce(empty()).mockResolvedValueOnce(shared(4))
  vi.stubGlobal('fetch', request)
  const { rerender } = render(<Leaderboard best={80} />)
  await screen.findByText(/first climber/)
  rerender(<Leaderboard best={80} result={4} />)
  await screen.findByRole('alert')
  await act(async () => { window.dispatchEvent(new Event('online')) })
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'POST', 'GET'])
  await user.click(button('Retry'))
  expect(await screen.findByRole('listitem')).toHaveTextContent('4 holds')
  expect(request.mock.calls[3]![1].body).toBe(request.mock.calls[1]![1].body)
  expect(screen.queryByRole('alert')).toBeNull()
})

it('does not retry a failed nickname edit after the player cancels it', async () => {
  const user = userEvent.setup()
  const request = vi.fn().mockResolvedValueOnce(shared(5)).mockRejectedValueOnce(new TypeError('Network'))
    .mockResolvedValueOnce(shared(5))
  vi.stubGlobal('fetch', request)
  render(<Leaderboard best={6} />)
  await user.click(await screen.findByRole('button', { name: 'Edit name' }))
  await user.type(screen.getByRole('textbox'), 'xyz')
  await user.click(button('Save'))
  expect(await screen.findByRole('alert')).toHaveTextContent('nickname')
  await user.click(button('Cancel'))
  await act(async () => { window.dispatchEvent(new Event('online')) })
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(screen.getByRole('listitem')).toHaveTextContent('Gecko-123 You')
  expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'POST', 'GET'])
})
