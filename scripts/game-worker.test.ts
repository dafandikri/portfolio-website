import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { expect, it, vi } from 'vitest'

function worker() {
  const origin = 'https://portfolio.example'
  const listeners: Record<string, (event: unknown) => void> = {}
  const network = vi.fn(async () => new Response('Online', { status: 404 }))
  const match = vi.fn(async (path: string) => new Response('Cached ' + path))
  const remove = vi.fn()
  const addAll = vi.fn()
  const game = ['/climb', '/assets/game.js']
  runInNewContext(readFileSync('scripts/game-worker.js', 'utf8'), {
    GAME_CACHE: 'ea-climb-current', GAME_FILES: game, URL, fetch: network,
    Request: class extends Request {
      constructor(url: string, init: RequestInit) { super(new URL(url, origin), init) }
    },
    self: {
      location: { origin }, clients: { claim: vi.fn() }, skipWaiting: vi.fn(),
      addEventListener(type: string, listener: (event: unknown) => void) { listeners[type] = listener },
    },
    caches: {
      open: () => ({ addAll }), match, delete: remove,
      keys: () => ['another-app', 'ea-climb-old', 'ea-climb-current'],
    },
  })

  function dispatch(type: string, path = '/', mode = 'navigate', method = 'GET') {
    const wait = vi.fn<(promise: Promise<Response>) => void>()
    listeners[type]!({ request: { url: new URL(path, origin).href, mode, method }, respondWith: wait, waitUntil: wait })
    return wait.mock.calls[0]?.[0]
  }
  return { dispatch, network, match, remove, addAll }
}

it('installs only the supplied game files and prunes only prior game caches', async () => {
  const { dispatch, addAll, remove } = worker()
  await dispatch('install')
  expect(addAll.mock.calls[0]![0].map((request: Request) => new URL(request.url).pathname))
    .toEqual(['/climb', '/assets/game.js'])
  expect(addAll.mock.calls[0]![0].map((request: Request) => request.cache)).toEqual(['reload', 'force-cache'])
  await dispatch('activate')
  expect(remove).toHaveBeenCalledExactlyOnceWith('ea-climb-old')
})

it('preserves real HTTP responses and serves the game when navigation fails offline', async () => {
  const { dispatch, network, match } = worker()
  expect((await dispatch('fetch', '/lost'))?.status).toBe(404)
  expect(match).not.toHaveBeenCalled()
  network.mockRejectedValueOnce(new Error('Offline'))
  expect(await (await dispatch('fetch'))?.text()).toBe('Cached /climb')
  expect(await (await dispatch('fetch', '/assets/game.js', 'cors'))?.text()).toBe('Cached /assets/game.js')
  expect(network).toHaveBeenCalledTimes(2)
})

it('leaves scores, videos, third-party requests and writes alone', () => {
  const { dispatch, network, match } = worker()
  expect(dispatch('fetch', '/api/scores')).toBeUndefined()
  expect(dispatch('fetch', '/montage.mp4', 'no-cors')).toBeUndefined()
  expect(dispatch('fetch', 'https://external.example/')).toBeUndefined()
  expect(dispatch('fetch', '/climb', 'navigate', 'POST')).toBeUndefined()
  expect(network).not.toHaveBeenCalled()
  expect(match).not.toHaveBeenCalled()
})
