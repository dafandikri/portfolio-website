import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.resetModules()
})

it('plays different recorded drops in the stereo field from one decode and respects mute', async () => {
  const starts = vi.fn()
  const positions: { value: number }[] = []
  const connect = (node: unknown) => node
  vi.stubGlobal('AudioContext', class {
    state = 'running'
    decodeAudioData = async () => ({})
    createGain = () => ({ gain: { setTargetAtTime: vi.fn() }, connect })
    createBufferSource = () => ({ playbackRate: {}, start: starts, connect })
    createStereoPanner() {
      const pan = { value: 0 }
      positions.push(pan)
      return { pan, connect }
    }
  })
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new ArrayBuffer(8))))
  vi.spyOn(Math, 'random').mockReturnValue(.5)
  const { impact, enableAudio, effectsAllowed } = await import('./soundEffects')
  impact(1)
  expect(fetch).not.toHaveBeenCalled()
  enableAudio(true)
  impact(1, true, -.6)
  impact(.4, false, .5)
  await vi.waitFor(() => expect(starts).toHaveBeenCalledTimes(3))
  expect(fetch).toHaveBeenCalledOnce()
  const [scatter, left, right] = starts.mock.calls
  expect(scatter![1]).toBeGreaterThan(11)
  expect(left![1]).not.toBe(right![1])
  expect(positions.map(p => p.value)).toEqual([-.15, -.6, .5])
  impact(1)
  enableAudio(false)
  expect(effectsAllowed()).toBe(false)
  await Promise.resolve()
  expect(starts).toHaveBeenCalledTimes(3)
})

it('retries a failed audio download without requiring a page reload', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(new ArrayBuffer(8))))
  const { decode } = await import('./soundEffects')
  const ctx = { decodeAudioData: vi.fn(async () => ({})) } as unknown as AudioContext
  await expect(decode(ctx, '/effect')).rejects.toThrow('Missing audio')
  await decode(ctx, '/effect')
  expect(ctx.decodeAudioData).toHaveBeenCalledOnce()
})
