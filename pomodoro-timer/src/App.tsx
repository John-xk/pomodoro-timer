import { useState, useCallback, useEffect, useRef } from 'react'
import TitleBar from './components/TitleBar'
import ModeTabs from './components/ModeTabs'
import TimerRing from './components/TimerRing'
import Controls from './components/Controls'
import Settings from './components/Settings'
import TaskInput from './components/TaskInput'
import { useTimer } from './hooks/useTimer'
import { requestNotificationPermission } from './utils/notification'
import { fetchQuote, type Quote } from './utils/quotes'
import { playAmbient, stopAmbient } from './utils/noise'
import type { AmbientMode } from './utils/noise'

function App(): JSX.Element {
  // ── Timer hook ────────────────────────────────────
  const {
    state,
    settings,
    isBreak,
    task,
    setTask,
    encouragement,
    clearEncouragement,
    toggle,
    reset,
    skip,
    switchMode,
    updateSettings,
    settingsOpen,
    setSettingsOpen
  } = useTimer()

  // ── Theme & window controls ──────────────────────
  const [darkMode, setDarkMode] = useState(false)

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev
      document.documentElement.classList.toggle('dark', next)
      return next
    })
  }, [])

  const [alwaysOnTop, setAlwaysOnTop] = useState(false)
  const toggleAlwaysOnTop = useCallback(() => {
    const newVal = !alwaysOnTop
    setAlwaysOnTop(newVal)
    window.electronAPI?.toggleAlwaysOnTop().catch(() => {})
  }, [alwaysOnTop])

  // ── Ambient sound ─────────────────────────────
  const [ambientMode, setAmbientMode] = useState<AmbientMode>('off')

  const handleAmbientChange = useCallback((mode: AmbientMode) => {
    if (mode === ambientMode && mode !== 'off') {
      // Same mode clicked again → turn off
      setAmbientMode('off')
      stopAmbient()
    } else if (mode === 'off') {
      setAmbientMode('off')
      stopAmbient()
    } else {
      setAmbientMode(mode)
      playAmbient(mode)
    }
  }, [ambientMode])

  // Request notification permission
  useState(() => requestNotificationPermission())

  // ── Tray action listener ──────────────────────────
  useEffect(() => {
    window.electronAPI?.onTrayAction((action: string) => {
      switch (action) {
        case 'toggle': toggle(); break
        case 'reset': reset(); break
      }
    })
  }, [toggle, reset])

  // ── Inspirational quotes ──────────────────────────
  const [quote, setQuote] = useState<Quote>({
    text: '千里之行，始于足下。',
    author: '老子'
  })

  useEffect(() => {
    const load = async (): Promise<void> => {
      const q = await fetchQuote()
      if (q?.text) setQuote(q)
    }
    load()
    const id = setInterval(load, 600_000) // every 10 min
    return () => clearInterval(id)
  }, [])

  // ── Settings handler ─────────────────────────────
  const handleSettingsChange = useCallback(
    (field: string, value: number) => {
      const s = { ...settings }
      switch (field) {
        case 'work':
          s.work = Math.max(60, Math.min(7200, value * 60))
          break
        case 'shortBreak':
          s.shortBreak = Math.max(60, Math.min(3600, value * 60))
          break
        case 'longBreak':
          s.longBreak = Math.max(60, Math.min(7200, value * 60))
          break
        case 'volume':
          s.volume = Math.max(0, Math.min(100, value))
          break
      }
      updateSettings(s)
    },
    [settings, updateSettings]
  )

  // ── Encouragement toast auto-dismiss ─────────────
  useEffect(() => {
    if (encouragement) {
      const id = setTimeout(clearEncouragement, 5000)
      return () => clearTimeout(id)
    }
  }, [encouragement, clearEncouragement])

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: `linear-gradient(145deg, var(--bg-start) 0%, var(--bg-end) 100%)`
      }}
    >
      {/* ── Encouragement Toast ─────────────────────── */}
      <div className={`toast-container ${encouragement ? 'show' : ''}`}>
        {encouragement}
      </div>

      {/* ── Title Bar ──────────────────────────────── */}
      <TitleBar
        darkMode={darkMode}
        onToggleTheme={toggleTheme}
        alwaysOnTop={alwaysOnTop}
        onToggleAlwaysOnTop={toggleAlwaysOnTop}
      />

      {/* ── Quote Banner ───────────────────────────── */}
      <div
        className="px-6 py-1.5 text-center animate-fade-in"
        style={{ color: 'var(--text-tertiary)' }}
      >
        <span className="text-[10px] leading-tight block italic">
          "{quote.text}"
        </span>
        <span className="text-[9px] block opacity-60 mt-0.5">
          — {quote.author}
        </span>
      </div>

      {/* ── Main Content ───────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-start px-6 pt-2 pb-6 gap-3">
        {/* Mode Tabs */}
        <div className="w-full max-w-[280px] animate-slide-up animate-stagger-1">
          <ModeTabs currentMode={state.mode} onSelect={switchMode} />
        </div>

        {/* Timer Ring */}
        <div className="animate-slide-up animate-stagger-2">
          <TimerRing
            remaining={state.remaining}
            total={state.total}
            isBreak={isBreak}
            isPaused={state.status === 'paused'}
          />
        </div>

        {/* Task Input / Current Task Banner */}
        <div className="w-full max-w-[280px] animate-slide-up animate-stagger-3">
          <TaskInput
            task={task}
            status={state.status}
            onChange={setTask}
          />
        </div>

        {/* Controls */}
        <div className="animate-slide-up animate-stagger-4">
          <Controls
            status={state.status}
            onStart={toggle}
            onPause={toggle}
            onReset={reset}
            onSkip={skip}
          />
        </div>

        {/* Stats */}
        <div className="stats-badge animate-fade-in">
          <span>🍅</span>
          <span className="count">{state.workSessions}</span>
          <span>今日完成</span>
        </div>

        {/* Settings */}
        <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <Settings
            workMinutes={Math.round(settings.work / 60)}
            shortBreakMinutes={Math.round(settings.shortBreak / 60)}
            longBreakMinutes={Math.round(settings.longBreak / 60)}
            volume={settings.volume}
            isOpen={settingsOpen}
            onToggle={() => setSettingsOpen((v) => !v)}
            onChange={handleSettingsChange}
            ambientMode={ambientMode}
            onAmbientChange={handleAmbientChange}
          />
        </div>
      </div>
    </div>
  )
}

export default App
