import foley from '../assets/touch.mp3'

// The first intentional gesture unlocks Web Audio on iOS. Reuse the context
// across replays and mute changes, even after an interruption.
let context: AudioContext | undefined
let effects: GainNode | undefined
let enabled: boolean | undefined
const listeners = new Set<() => void>()

export const soundEnabled = () => enabled === true
export const effectsAllowed = () => enabled !== false
export function subscribeSound(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function unlock() {
  try {
    if (!window.AudioContext) return
    context ??= new AudioContext({ latencyHint: 'interactive' })
    if (context.state !== 'running') void context.resume().catch(() => {})
    return context
  } catch { return undefined }
}

// Share in-flight decodes. A failed load can recover on the next gesture.
const clips = new Map<string, Promise<AudioBuffer>>()
export function decode(ctx: AudioContext, url: string) {
  let buffer = clips.get(url)
  if (!buffer) {
    buffer = fetch(url).then(response => {
      if (!response.ok) throw new Error('Missing audio')
      return response.arrayBuffer()
    }).then(bytes => ctx.decodeAudioData(bytes))
    clips.set(url, buffer)
    void buffer.catch(() => clips.delete(url))
  }
  return buffer
}

export function enableAudio(on: boolean) {
  enabled = on
  if (on) {
    const ctx = unlock()
    if (ctx && !effects) {
      effects = ctx.createGain()
      effects.connect(ctx.destination)
    }
    if (ctx) void decode(ctx, foley)
  }
  if (effects && context) effects.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, .008)
  for (const notify of listeners) notify()
}

// One stereo file holds all the cuts, each separated by a short silent guard.
// Shuffle without adjacent repeats, keeping pitch variation small enough
// that a second strike still sounds like the same material.
const previous = new Map<number, number>()
function choose(group: number, count: number) {
  const last = previous.get(group)
  const pick = Math.floor(Math.random() * (last === undefined ? count : count - 1))
  const index = last !== undefined && pick >= last ? pick + 1 : pick
  previous.set(group, index)
  return index
}

function play(offset: number, length: number, level: number, pan = 0, rate = 1) {
  const ctx = context
  const output = effects
  if (!ctx || !enabled || !output || document.hidden) return
  const time = performance.now()
  void decode(ctx, foley).then(buffer => {
    // Discard stale impacts if the first fetch was slow.
    if (!enabled || document.hidden || performance.now() - time > 320) return
    const player = ctx.createBufferSource()
    const gain = ctx.createGain()
    player.buffer = buffer
    player.playbackRate.value = rate * (.965 + .07 * Math.random())
    gain.gain.value = level * (.9 + .1 * Math.random())
    if (ctx.createStereoPanner && pan) {
      const position = ctx.createStereoPanner()
      position.pan.value = pan
      player.connect(position).connect(gain)
    } else player.connect(gain)
    gain.connect(output)
    player.start(0, offset, length)
  }).catch(() => { /* Silent playback is fine offline. */ })
}

export function palm(lane: number) {
  play(choose(0, 10) * .3, .26, .54, (lane - 1) * .32)
}

export function tap() {
  play(choose(0, 10) * .3, .26, .32)
}

export function flip() {
  play(6 + choose(6, 3) * .7, .66, .5)
}

export function swish(reverse = false) {
  play(8.1, .66, .17, reverse ? -.17 : .17, reverse ? 1.12 : .97)
}

export function grill() {
  play(8.8, 2.56, .3, .36)
}

export function impact(force: number, cascade = false, pan = 0) {
  // A wide scatter under the first strike, then individual knocks at the
  // contact points. Heavy holds land a little lower and louder.
  if (cascade) play(11.4 + choose(11, 3), .96, .55, pan * .25)
  play(3 + choose(3, 6) * .5, .46, .38 + force * .4, pan, 1.07 - force * .14)
}

// Short musical accents are reserved for the arcade.
export function tone(hz: number, delay = 0, length = .14, volume = .06, end = hz) {
  const ctx = context
  if (!ctx || !enabled || !effects || document.hidden) return
  const time = ctx.currentTime + delay
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(volume, time + .005)
  gain.gain.exponentialRampToValueAtTime(.0001, time + length)
  const voice = ctx.createOscillator()
  voice.frequency.setValueAtTime(hz, time)
  voice.frequency.exponentialRampToValueAtTime(end, time + length)
  voice.connect(gain).connect(effects)
  voice.start(time)
  voice.stop(time + length)
}
