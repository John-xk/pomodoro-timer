import { useState, useRef, useCallback, useEffect } from 'react'
import { playChime, playTick } from '../utils/audio'
import { notify, requestNotificationPermission } from '../utils/notification'
import {
  type TimerSettings,
  loadSettings,
  saveSettings,
  loadHistory,
  saveHistory,
  getToday
} from '../utils/storage'
import { getSessionMessage } from '../utils/encouragements'

// ── Types ──────────────────────────────────────────
export type Mode = 'work' | 'shortBreak' | 'longBreak'
export type Status = 'idle' | 'running' | 'paused'

export interface TimerState {
  mode: Mode
  status: Status
  remaining: number   // seconds
  total: number       // seconds for current mode
  workSessions: number
  today: string
}

export interface UseTimerReturn {
  state: TimerState
  settings: TimerSettings
  isBreak: boolean
  task: string
  setTask: (t: string) => void
  encouragement: string | null
  clearEncouragement: () => void
  start: () => void
  pause: () => void
  toggle: () => void
  reset: () => void
  skip: () => void
  switchMode: (mode: Mode) => void
  updateSettings: (s: TimerSettings) => void
  setSettingsOpen: (open: boolean) => void
  settingsOpen: boolean
}

// ── Helpers ────────────────────────────────────────
function getModeSeconds(mode: Mode, settings: TimerSettings): number {
  switch (mode) {
    case 'work': return settings.work
    case 'shortBreak': return settings.shortBreak
    case 'longBreak': return settings.longBreak
  }
}

// ── Hook ───────────────────────────────────────────
export function useTimer(): UseTimerReturn {
  const [settings, setSettingsState] = useState<TimerSettings>(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const todayRef = useRef(getToday())

  // Load history
  const [history, setHistory] = useState<Record<string, number>>(loadHistory)
  const historyRef = useRef(history)
  historyRef.current = history

  const currentSessions = history[todayRef.current] || 0

  const [task, setTask] = useState('')
  const [encouragement, setEncouragement] = useState<string | null>(null)

  const [state, setState] = useState<TimerState>({
    mode: 'work',
    status: 'idle',
    remaining: getModeSeconds('work', settings),
    total: getModeSeconds('work', settings),
    workSessions: currentSessions,
    today: todayRef.current
  })

  // Refs for timer internals (mutable, not rendered)
  const accumulatedRef = useRef(0)      // ms accumulated before current resume
  const resumeTimestampRef = useRef(0)  // performance.now() on last resume
  const intervalRef = useRef<ReturnType<typeof setInterval>>()
  const stateRef = useRef(state)
  const settingsRef = useRef(settings)
  const isBreakRef = useRef(false)

  // Keep refs in sync
  stateRef.current = state
  settingsRef.current = settings
  isBreakRef.current = state.mode !== 'work'

  // ── Cleanup ──────────────────────────────────────
  const clearTimer = useCallback(() => {
    if (intervalRef.current !== undefined) {
      clearInterval(intervalRef.current)
      intervalRef.current = undefined
    }
  }, [])

  // ── Persist history ──────────────────────────────
  const persistSession = useCallback(() => {
    const today = getToday()
    const hist = { ...historyRef.current }
    hist[today] = (hist[today] || 0) + 1
    setHistory(hist)
    saveHistory(hist)
  }, [])

  // ── Notifications ────────────────────────────────
  const finishSession = useCallback(() => {
    clearTimer()
    accumulatedRef.current = 0
    resumeTimestampRef.current = 0

    // Determine next mode based on current mode
    const currentMode = stateRef.current.mode

    if (currentMode === 'work') {
      // Completed a work session - increment count
      const today = getToday()
      const hist = { ...historyRef.current }
      hist[today] = (hist[today] || 0) + 1
      setHistory(hist)
      saveHistory(hist)

      const sessionsToday = hist[today]
      const nextMode: Mode = sessionsToday % 4 === 0 ? 'longBreak' : 'shortBreak'

      playChime(settingsRef.current.volume)
      notify('🍅 番茄完成！', '太棒了，休息一下吧～')

      // Show encouragement
      setEncouragement(getSessionMessage(sessionsToday))

      setState((prev) => ({
        ...prev,
        mode: nextMode,
        status: 'idle',
        remaining: getModeSeconds(nextMode, settingsRef.current),
        total: getModeSeconds(nextMode, settingsRef.current),
        workSessions: sessionsToday,
        today
      }))
      window.electronAPI?.updateTrayMode(nextMode)
    } else {
      // Break finished - go back to work
      const label = currentMode === 'shortBreak' ? '短休息' : '长休息'
      playChime(settingsRef.current.volume)
      notify('⏰ 休息结束', `${label}时间到，开始新的番茄吧！`)

      setState((prev) => ({
        ...prev,
        mode: 'work',
        status: 'idle',
        remaining: getModeSeconds('work', settingsRef.current),
        total: getModeSeconds('work', settingsRef.current)
      }))
      window.electronAPI?.updateTrayMode('work')
    }
  }, [clearTimer])

  // ── Timer tick ───────────────────────────────────
  const tick = useCallback(() => {
    const now = performance.now()
    const elapsedSinceResume = now - resumeTimestampRef.current
    const totalElapsedMs = accumulatedRef.current + elapsedSinceResume
    const totalSec = stateRef.current.total
    const remainingMs = totalSec * 1000 - totalElapsedMs

    if (remainingMs <= 0) {
      finishSession()
      return
    }

    const remainingSec = Math.ceil(remainingMs / 1000)

    // Tick sound in last 5 seconds
    if (remainingSec <= 5 && remainingSec > 0 && stateRef.current.mode === 'work') {
      playTick(settingsRef.current.volume)
    }

    // Update remaining on screen
    setState((prev) => prev.remaining !== remainingSec
      ? { ...prev, remaining: remainingSec }
      : prev
    )

    // Update tray
    const mins = Math.floor(remainingSec / 60)
    const secs = remainingSec % 60
    window.electronAPI?.updateTray(
      `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    )
  }, [finishSession])

  // ── Controls ─────────────────────────────────────
  const start = useCallback(() => {
    if (stateRef.current.status === 'running') return

    // Request notification permission on first start
    requestNotificationPermission()

    resumeTimestampRef.current = performance.now()
    setState((prev) => {
      if (prev.status === 'idle') {
        // Reset accumulated when starting fresh
        accumulatedRef.current = 0
      }
      return { ...prev, status: 'running' }
    })

    // Start ticker at ~200ms for smooth display
    intervalRef.current = setInterval(tick, 200)
  }, [tick])

  const pause = useCallback(() => {
    if (stateRef.current.status !== 'running') return

    clearTimer()
    // Accumulate elapsed time since last resume
    accumulatedRef.current += performance.now() - resumeTimestampRef.current
    resumeTimestampRef.current = 0

    setState((prev) => ({ ...prev, status: 'paused' }))
  }, [clearTimer])

  const toggle = useCallback(() => {
    if (stateRef.current.status === 'running') {
      pause()
    } else {
      start()
    }
  }, [start, pause])

  const reset = useCallback(() => {
    clearTimer()
    accumulatedRef.current = 0
    resumeTimestampRef.current = 0

    const mode = stateRef.current.mode
    const total = getModeSeconds(mode, settingsRef.current)
    setState((prev) => ({
      ...prev,
      status: 'idle',
      remaining: total,
      total
    }))
  }, [clearTimer])

  const skip = useCallback(() => {
    finishSession()
  }, [finishSession])

  const switchMode = useCallback((mode: Mode) => {
    clearTimer()
    accumulatedRef.current = 0
    resumeTimestampRef.current = 0

    const total = getModeSeconds(mode, settingsRef.current)
    setState((prev) => ({
      ...prev,
      mode,
      status: 'idle',
      remaining: total,
      total
    }))
    window.electronAPI?.updateTrayMode(mode)
  }, [clearTimer])

  const updateSettings = useCallback((s: TimerSettings) => {
    setSettingsState(s)
    settingsRef.current = s
    saveSettings(s)

    // If idle, update remaining to reflect new duration
    if (stateRef.current.status === 'idle') {
      const total = getModeSeconds(stateRef.current.mode, s)
      setState((prev) => ({
        ...prev,
        remaining: total,
        total
      }))
    }
  }, [])

  // ── Keyboard shortcuts ──────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          toggle()
          break
        case 'KeyR':
          reset()
          break
        case 'KeyS':
          skip()
          break
        case 'Digit1':
          switchMode('work')
          break
        case 'Digit2':
          switchMode('shortBreak')
          break
        case 'Digit3':
          switchMode('longBreak')
          break
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [toggle, reset, skip, switchMode])

  // ── Midnight rollover ────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      const today = getToday()
      if (today !== todayRef.current) {
        todayRef.current = today
        const hist = loadHistory()
        setHistory(hist)
        setState((prev) => ({
          ...prev,
          today,
          workSessions: hist[today] || 0
        }))
      }
    }, 60_000)
    return () => clearInterval(id)
  }, [])

  // ── Cleanup on unmount ──────────────────────────
  useEffect(() => {
    return () => clearTimer()
  }, [clearTimer])

  const clearEncouragement = useCallback(() => setEncouragement(null), [])

  return {
    state,
    settings,
    isBreak: state.mode !== 'work',
    task,
    setTask,
    encouragement,
    clearEncouragement,
    start,
    pause,
    toggle,
    reset,
    skip,
    switchMode,
    updateSettings,
    settingsOpen,
    setSettingsOpen
  }
}
