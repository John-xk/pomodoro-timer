// ── Web Audio API 白噪音 / 环境音 ─────────────────

let audioCtx: AudioContext | null = null

type NoiseState = {
  source: AudioBufferSourceNode | null
  gain: GainNode | null
  filter: BiquadFilterNode | null
  lfo: OscillatorNode | null
}

let state: NoiseState = { source: null, gain: null, filter: null, lfo: null }

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

/** Generate pink noise buffer (3dB/oct rolloff — sounds natural) */
function createPinkNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const sampleRate = ctx.sampleRate
  const length = sampleRate * duration
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)

  // Pink noise: 3 dB/octave rolloff using Paul Kellet's refined method
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.96900 * b2 + white * 0.1538520
    b3 = 0.86650 * b3 + white * 0.3104856
    b4 = 0.55000 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.0168980
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }

  return buffer
}

export type AmbientMode = 'off' | 'whitenoise' | 'rain' | 'ocean'

const MODE_LABELS: Record<AmbientMode, string> = {
  off: '🔇 关闭',
  whitenoise: '🤍 白噪音',
  rain: '🌧️ 雨声',
  ocean: '🌊 海浪'
}

export function getAmbientModes(): [AmbientMode, string][] {
  return (Object.entries(MODE_LABELS) as [AmbientMode, string][])
}

export function getCurrentModeLabel(mode: AmbientMode): string {
  return MODE_LABELS[mode]
}

export function playAmbient(mode: AmbientMode): void {
  stopAmbient()
  if (mode === 'off') return

  const ctx = getCtx()
  const now = ctx.currentTime

  // Create noise source
  const buffer = createPinkNoiseBuffer(ctx, 30) // 30s loop
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true

  // Master gain
  const masterGain = ctx.createGain()
  masterGain.gain.value = 0

  // Filter
  const filter = ctx.createBiquadFilter()

  // Connect: source → filter → masterGain → destination
  source.connect(filter)
  filter.connect(masterGain)
  masterGain.connect(ctx.destination)

  source.start()

  // Configure based on mode
  switch (mode) {
    case 'whitenoise': {
      filter.type = 'lowpass'
      filter.frequency.value = 8000
      filter.Q.value = 0.5
      masterGain.gain.linearRampToValueAtTime(0.08, now + 0.5)
      break
    }

    case 'rain': {
      filter.type = 'bandpass'
      filter.frequency.value = 1200
      filter.Q.value = 1.2
      masterGain.gain.linearRampToValueAtTime(0.12, now + 0.5)

      // LFO for rain modulation
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.3
      lfoGain.gain.value = 400
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()
      state.lfo = lfo
      break
    }

    case 'ocean': {
      filter.type = 'lowpass'
      filter.frequency.value = 600
      filter.Q.value = 0.8
      masterGain.gain.linearRampToValueAtTime(0.10, now + 0.5)

      // LFO for wave modulation (slow)
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.type = 'sine'
      lfo.frequency.value = 0.08
      lfoGain.gain.value = 0.04
      lfo.connect(lfoGain)
      lfoGain.connect(masterGain.gain)
      lfo.start()
      state.lfo = lfo
      break
    }
  }

  state = { source, gain: masterGain, filter, lfo }
}

export function stopAmbient(): void {
  try {
    state.source?.stop()
    state.source?.disconnect()
  } catch { /* already stopped */ }
  try { state.lfo?.stop() } catch { /* already stopped */ }
  state = { source: null, gain: null, filter: null, lfo: null }
}
