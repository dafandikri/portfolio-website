import { useEffect, useState } from 'react'
import { decode, enableAudio, effectsAllowed, impact, palm, soundEnabled, tone, unlock } from '../components/soundEffects'
import theme from './jakarta.mp3'
import engine from './bajaj.mp3'

function sample(file: string, volume: number, loop = false, offset = 0) {
  const ctx = unlock()
  if (!ctx) return
  let stopped = false
  const bus = ctx.createGain()
  const player = ctx.createBufferSource()
  void decode(ctx, file).then(buffer => {
    if (stopped || document.hidden || offset >= buffer.duration) return
    player.buffer = buffer
    player.loop = loop
    const t = ctx.currentTime
    bus.gain.value = 0
    bus.gain.setTargetAtTime(volume, t, .05)
    if (loop || !ctx.createStereoPanner) player.connect(bus)
    else {
      const pan = ctx.createStereoPanner()
      pan.pan.setValueAtTime(-.65 + 1.3 * offset / buffer.duration, t)
      pan.pan.linearRampToValueAtTime(.65, t + buffer.duration - offset)
      player.connect(pan).connect(bus)
    }
    bus.connect(ctx.destination)
    player.start(0, offset)
  }).catch(() => { /* Gameplay never depends on audio availability. */ })
  return () => {
    stopped = true
    if (!player.buffer) return
    bus.gain.setTargetAtTime(0, ctx.currentTime, .025)
    player.stop(ctx.currentTime + .14)
  }
}

export function passBy(offset = 0) {
  if (soundEnabled()) return sample(engine, .22, false, offset)
}

const musicKey = 'ea.climb.music'
export function useMusic(active: boolean) {
  const [music, setMusic] = useState(() => {
    try { return localStorage.getItem(musicKey) !== 'off' } catch { return true }
  })
  useEffect(() => {
    if (music && active) return sample(theme, .29, true)
  }, [active, music])

  function toggleMusic() {
    if (!music) unlock()
    try { localStorage.setItem(musicKey, music ? 'off' : 'on') } catch { /* Session only. */ }
    setMusic(!music)
  }

  function begin() {
    if (effectsAllowed()) enableAudio(true)
    else if (music) unlock()
  }
  return { music, toggleMusic, begin }
}

export function grab(lane: number, score: number) {
  palm(lane)
  if (!(score % 5)) {
    tone(1046, .07)
    tone(1318, .145, .25)
  }
}

export function finish(record: boolean) {
  impact(.45)
  if (record) [659, 784, 1046, 1318].forEach((hz, i) => tone(hz, .21 + .07 * i, .32))
}
