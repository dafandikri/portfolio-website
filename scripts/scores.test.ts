import { mkdtempSync, rmSync } from 'node:fs'
import { createServer, request as httpRequest } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import api, { handleScores, maxSubmissions, retentionSeconds, windowSeconds } from '../api/scores'
import { localStore, scoreMiddleware } from './local-scores'

const origin = 'https://portfolio.example'
const payload = { name: '  A\u0301yo 2._-山  ', score: 4, share: true }
const player = { name: 'Áyo 2._-山', score: 4 }
const url = origin + '/api/scores'
let directory: string
let file: string

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'score-test-'))
  file = join(directory, 'scores.sqlite')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  rmSync(directory, { recursive: true, force: true })
})

function makeRequest(method: string, cookie = '', data: unknown = payload) {
  return new Request(url, {
    method, headers: { cookie, origin, 'Content-Type': 'application/json' },
    body: method === 'POST' ? JSON.stringify(data) : undefined,
  })
}
function request(method: string, cookie = '', data: unknown = payload) {
  return handleScores(makeRequest(method, cookie, data), localStore(file))
}
function getCookie(res: Response) {
  return res.headers.get('set-cookie')!.split(';')[0]!
}

function streamedDelete(body: ReadableStream<Uint8Array>) {
  const init = { method: 'DELETE', headers: { origin, 'transfer-encoding': 'chunked' }, body, duplex: 'half' }
  return new Request(url, init)
}

describe('Score sharing', () => {
  it('publishes only with consent, keeps the best across requests and revokes it on deletion', async () => {
    const initial = await request('GET')
    expect(initial.headers.get('cache-control')).toContain('no-store')
    expect(initial.headers.has('set-cookie')).toBe(false)
    expect(await initial.json()).toEqual({ scores: [], personal: null })
    const shared = await request('POST')
    expect(shared.headers.get('set-cookie')).toMatch(/^climber=[a-f0-9]{64}; Max-Age=7776000; Path=\/api\/scores; HttpOnly; SameSite=Strict; Secure$/)
    const session = getCookie(shared)
    expect(await shared.json()).toEqual({ scores: [{ ...player, mine: true }], personal: player })
    const others = await request('GET', 'climber=bad')
    expect(await others.json()).toEqual({ scores: [{ ...player, mine: false }], personal: null })

    await Promise.all([8, 90, 6].map(score => request('POST', session, { ...payload, score })))
    const changed = await request('POST', session, { ...payload, name: 'Me' })
    const renamed = { name: 'Me', score: 90 }
    expect(await changed.json()).toEqual({ scores: [{ ...renamed, mine: true }], personal: renamed })
    expect((await (await request('GET', session)).json()).personal).toEqual(renamed)
    await request('DELETE', 'climber=bad')
    const deleted = await request('DELETE', session)
    expect(deleted.headers.get('set-cookie')).toContain('Max-Age=0')
    expect(await deleted.json()).toEqual({ scores: [], personal: null })
    expect(await (await request('GET', session)).json()).toEqual({ scores: [], personal: null })
  })

  it('accepts zero-byte DELETE streams with or without request framing', async () => {
    const store = localStore(file)
    const framing: Record<string, string>[] = [{}, { 'content-length': '0' }, { 'transfer-encoding': 'chunked' }]
    for (const headers of framing) {
      const cookie = getCookie(await request('POST'))
      const remove = new Request(url, { method: 'DELETE', headers: { origin, cookie, ...headers }, body: '' })
      expect(remove.body).not.toBeNull()
      const response = await handleScores(remove, store)
      expect(response.status).toBe(200)
      expect(response.headers.get('set-cookie')).toContain('Max-Age=0')
      expect(await response.json()).toEqual({ scores: [], personal: null })
    }
  })

  it('rejects actual DELETE payloads before storage, including bytes after an empty chunk', async () => {
    const store = vi.fn()
    const remove = new Request(url, { method: 'DELETE', headers: { origin }, body: 'data' })
    expect(remove.headers.has('content-length')).toBe(false)
    expect((await handleScores(remove, store)).status).toBe(400)
    const cancel = vi.fn()
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array())
        controller.enqueue(Uint8Array.of(42))
      },
      cancel,
    })
    expect((await handleScores(streamedDelete(body), store)).status).toBe(400)
    expect(cancel).toHaveBeenCalledOnce()
    expect(store).not.toHaveBeenCalled()
  })

  it('bounds both the wait and the number of reads for unfinished DELETE streams', async () => {
    const store = vi.fn()
    const cancel = vi.fn()
    vi.useFakeTimers()
    try {
      const stalled = streamedDelete(new ReadableStream<Uint8Array>({ cancel }))
      const response = handleScores(stalled, store)
      await vi.advanceTimersByTimeAsync(1100)
      expect((await response).status).toBe(400)
      expect(cancel).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
    const emptyChunks = new ReadableStream<Uint8Array>({
      pull(controller) { controller.enqueue(new Uint8Array()) },
      cancel,
    })
    expect((await handleScores(streamedDelete(emptyChunks), store)).status).toBe(400)
    expect(cancel).toHaveBeenCalledTimes(2)
    expect(store).not.toHaveBeenCalled()
  })

  it('keeps GET read-only and rejects declared payloads on GET and DELETE', async () => {
    const store = vi.fn(async () => [[], null])
    for (const method of ['GET', 'DELETE']) {
      const req = makeRequest(method)
      req.headers.set('content-length', '3')
      expect((await handleScores(req, store)).status).toBe(400)
    }
    const get = makeRequest('GET')
    get.headers.set('transfer-encoding', 'chunked')
    expect((await handleScores(get, store)).status).toBe(400)
    expect(store).not.toHaveBeenCalled()
    get.headers.delete('transfer-encoding')
    get.headers.set('content-length', '0')
    expect((await handleScores(get, store)).status).toBe(200)
    expect(store).toHaveBeenCalledWith('', { method: 'GET' })
  })

  it('expires each best and its owner cookie 90 days after the last successful share', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(0)
    const age = retentionSeconds * 1000
    const a = getCookie(await request('POST'))
    const b = getCookie(await request('POST'))
    clock.mockReturnValue(age / 2)
    const renewed = await request('POST', a, { ...payload, score: 1 })
    expect(getCookie(renewed)).toBe(a)
    expect(renewed.headers.get('set-cookie')).toContain('Max-Age=7776000')
    clock.mockReturnValue(age - 1000)
    const seen = await request('GET', b)
    expect(seen.headers.has('set-cookie')).toBe(false)
    expect((await seen.json()).scores).toHaveLength(2)
    clock.mockReturnValue(age)
    expect(await (await request('GET', b)).json()).toEqual({ scores: [{ ...player, mine: false }], personal: null })
    clock.mockReturnValue(age * 1.5)
    const fresh = await request('POST', a, { ...payload, score: 2 })
    expect((await fresh.json()).personal.score).toBe(2)
  })

  it('returns ten ranked players and a private personal result for players off the board', async () => {
    const first = getCookie(await request('POST', '', { ...payload, name: 'First', score: 1 }))
    for (let score = 2; score <= 11; score++) await request('POST', '', { ...payload, score })
    const result = await (await request('GET', first)).json()
    expect(result.personal).toEqual({ name: 'First', score: 1 })
    expect(result.scores).toEqual(Array.from({ length: 10 }, (_, i) => ({
      name: player.name, score: 11 - i, mine: false,
    })))
    expect(await (await request('GET')).text()).not.toContain('First')
  })

  it('expires the rate limit, scopes it per player, and keeps deletion available', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1000)
    const cookie = getCookie(await request('POST'))
    for (let i = 1; i < maxSubmissions; i++) expect((await request('POST', cookie)).status).toBe(200)
    const limited = await request('POST', cookie)
    expect(limited.status).toBe(429)
    expect(limited.headers.get('retry-after')).toBe(String(windowSeconds))
    expect((await request('POST')).status).toBe(200)
    clock.mockReturnValue(1000 + windowSeconds * 1000)
    expect((await request('POST', cookie)).status).toBe(200)
    for (let i = 0; i < maxSubmissions; i++) await request('POST', cookie)
    expect((await request('DELETE', cookie)).status).toBe(200)
  })

  it('bounds names, scores, consent and request size before reaching storage', async () => {
    for (const change of [
      { name: '' }, { name: '  ' }, { name: 'a'.repeat(17) }, { name: '<a>' }, { name: 'a\nb' },
      { score: 0 }, { score: 10000 }, { score: 3.5 }, { score: '4' }, { share: undefined },
      { share: false }, { share: 1 }, { id: 'x' },
    ]) {
      const response = await request('POST', '', { ...payload, ...change })
      expect(response.status).toBe(400)
      expect(response.headers.has('set-cookie')).toBe(false)
    }
    const invalid = makeRequest('POST')
    invalid.headers.set('content-type', 'text/plain')
    expect((await api.fetch(invalid)).status).toBe(415)
    const huge = makeRequest('POST')
    huge.headers.set('content-length', '513')
    expect((await api.fetch(huge)).status).toBe(413)
    expect((await request('POST', '', 'a'.repeat(999))).status).toBe(413)
    const malformed = new Request(url, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: '{' })
    expect((await api.fetch(malformed)).status).toBe(400)
    expect((await request('PUT')).status).toBe(405)
    expect((await (await request('GET')).json()).scores).toHaveLength(0)
    expect((await request('POST', '', { ...payload, name: '山'.repeat(16), score: 9999 })).status).toBe(200)
  })

  it('rejects cross-origin writes and missing Origin', async () => {
    for (const method of ['POST', 'DELETE']) {
      const write = makeRequest(method)
      write.headers.set('origin', 'https://other.example')
      expect((await api.fetch(write)).status).toBe(403)
      write.headers.delete('origin')
      expect((await api.fetch(write)).status).toBe(403)
    }
  })
})

describe('Vercel store', () => {
  it('uses one Redis script and never exposes credentials or player IDs in the response', async () => {
    vi.stubEnv('KV_REST_API_URL', 'https://db.example')
    vi.stubEnv('KV_REST_API_TOKEN', 'test-token')
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      Response.json({ result: [[['Ada', 10, 1]], ['Ada', 10]] }),
    )
    vi.stubGlobal('fetch', fetch)
    const response = await api.fetch(makeRequest('POST', '', { ...payload, score: 10, name: 'Ada' }))
    expect(await response.json()).toEqual({ scores: [{ name: 'Ada', score: 10, mine: true }], personal: { name: 'Ada', score: 10 } })
    expect(fetch).toHaveBeenCalledTimes(1)
    const [endpoint, options] = fetch.mock.calls[0]!
    expect(endpoint).toBe('https://db.example')
    expect(options!.headers).toMatchObject({ Authorization: 'Bearer test-token' })
    const command = JSON.parse(String(options!.body))
    expect(command[0]).toBe('EVAL')
    expect(command.slice(-4)).toEqual(['POST', expect.stringMatching(/^[a-f0-9]{64}$/), 'Ada', 10])
    expect(getCookie(response)).not.toContain(command.at(-3))
  })

  it('fails closed on missing credentials and storage or protocol errors', async () => {
    for (const key of ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) {
      vi.stubEnv(key, '')
    }
    const fetch = vi.fn<typeof globalThis.fetch>()
    vi.stubGlobal('fetch', fetch)
    expect((await api.fetch(makeRequest('GET'))).status).toBe(503)
    expect(fetch).not.toHaveBeenCalled()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://db.example')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-token')
    fetch.mockRejectedValueOnce(new Error('private diagnostic'))
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ error: 'private diagnostic' }))
      .mockResolvedValueOnce(Response.json({ result: 'limited' }))
    for (let i = 0; i < 3; i++) {
      const response = await api.fetch(makeRequest('POST'))
      expect(response.status).toBe(503)
      expect(response.headers.has('set-cookie')).toBe(false)
      expect(await response.json()).toEqual({ error: 503 })
    }
    expect((await api.fetch(makeRequest('POST'))).status).toBe(429)
  })
})

it('serves real HTTP requests in the Vite middleware without intercepting the app', async () => {
  const middleware = scoreMiddleware(file)
  const server = createServer((req, res) => middleware(req, res, () => res.end('app')))
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Missing loopback address')
    const root = `http://127.0.0.1:${address.port}`
    const path = root + '/api/scores'
    expect(await (await fetch(root + '/404')).text()).toBe('app')
    const shared = await fetch(path, {
      method: 'POST', body: JSON.stringify(payload), headers: { origin: root, 'content-type': 'application/json' },
    })
    expect(shared.status).toBe(200)
    expect(shared.headers.get('set-cookie')).not.toContain('Secure')
    const headers = { origin: root, cookie: getCookie(shared) }
    expect((await (await fetch(path, { headers })).json()).personal).toEqual(player)
    const chunkedDelete = (payload: string) => new Promise<number | undefined>((resolve, reject) => {
      const req = httpRequest(path, { method: 'DELETE', headers: { ...headers, 'transfer-encoding': 'chunked' } }, response => {
        response.resume()
        resolve(response.statusCode)
      })
      req.on('error', reject)
      req.end(payload)
    })
    expect(await chunkedDelete('data')).toBe(400)
    expect((await (await fetch(path, { headers })).json()).personal).toEqual(player)
    expect(await chunkedDelete('')).toBe(200)
    expect(await (await fetch(path, { headers })).json()).toEqual({ scores: [], personal: null })
    expect(await (await fetch(path, { method: 'DELETE', headers })).json()).toEqual({ scores: [], personal: null })
  } finally {
    server.close()
  }
})
