// ── localStorage 持久化 ────────────────────────────

export interface TimerSettings {
  work: number       // seconds
  shortBreak: number // seconds
  longBreak: number  // seconds
  volume: number     // 0-100
}

const SETTINGS_KEY = 'pomodoro_settings'
const HISTORY_KEY = 'pomodoro_history'

export const DEFAULT_SETTINGS: TimerSettings = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
  volume: 70
}

export function loadSettings(): TimerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const s = JSON.parse(raw) as Partial<TimerSettings>
      return {
        work: s.work ?? DEFAULT_SETTINGS.work,
        shortBreak: s.shortBreak ?? DEFAULT_SETTINGS.shortBreak,
        longBreak: s.longBreak ?? DEFAULT_SETTINGS.longBreak,
        volume: s.volume ?? DEFAULT_SETTINGS.volume
      }
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS }
}

export function saveSettings(settings: TimerSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function getToday(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function loadHistory(): Record<string, number> {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (raw) return JSON.parse(raw) as Record<string, number>
  } catch {
    // ignore
  }
  return {}
}

export function saveHistory(history: Record<string, number>): void {
  // Keep only last 30 days
  const keys = Object.keys(history).sort()
  while (keys.length > 30) {
    const key = keys.shift()!
    delete history[key]
  }
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}
