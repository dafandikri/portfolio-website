// A very short, filtered noise burst, like a palm hitting a resin hold.
// Nothing is fetched and the context only starts on a user gesture.
let audio: AudioContext | undefined
let chalk: AudioBuffer | undefined
export function enableAudio(on: boolean) {
  if (!on) {
    void audio?.close()
    audio = undefined
    return
  }
  if (!window.AudioContext) return
  audio = new AudioContext()
  chalk = audio.createBuffer(1, Math.ceil(audio.sampleRate * .13), audio.sampleRate)
  const samples = chalk.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1
  tap()
}

export function tap(delay = 0, pitch = 680) {
  if (!audio || !chalk) return
  const noise = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  const start = audio.currentTime + delay
  noise.buffer = chalk
  filter.frequency.setValueAtTime(pitch, start)
  filter.frequency.exponentialRampToValueAtTime(115, start + .1)
  filter.Q.value = 3
  gain.gain.setValueAtTime(.32, start)
  gain.gain.exponentialRampToValueAtTime(.001, start + .12)
  noise.connect(filter).connect(gain).connect(audio.destination)
  noise.start(start)
}
