// ── Web Audio API 音效 ─────────────────────────────

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  // Resume if suspended (browsers require user gesture)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

/** 番茄完成/休息结束的和弦提示音 */
export function playChime(volume: number): void {
  if (volume <= 0) return
  try {
    const ctx = getCtx()
    const now = ctx.currentTime
    const vol = (volume / 100) * 0.3

    function tone(freq: number, start: number, dur: number): void {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(vol, now + start)
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + start)
      osc.stop(now + start + dur)
    }

    // C5-E5-G5-C6 arpeggio — pleasant chime
    tone(523.25, 0, 0.35)
    tone(659.25, 0.1, 0.35)
    tone(783.99, 0.2, 0.35)
    tone(1046.5, 0.3, 0.55)
  } catch {
    // audio not available
  }
}

/** 最后 5 秒的滴答提示音 */
export function playTick(volume: number): void {
  if (volume <= 0) return
  try {
    const ctx = getCtx()
    const now = ctx.currentTime
    const vol = (volume / 100) * 0.08
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.setValueAtTime(vol, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.05)
  } catch {
    // audio not available
  }
}
