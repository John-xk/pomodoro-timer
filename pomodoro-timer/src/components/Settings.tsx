import type { AmbientMode } from '../utils/noise'
import { getCurrentModeLabel } from '../utils/noise'

interface SettingsProps {
  workMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  volume: number
  isOpen: boolean
  onToggle: () => void
  onChange: (field: string, value: number) => void
  ambientMode: AmbientMode
  onAmbientChange: (mode: AmbientMode) => void
}

const AMBIENT_OPTIONS: { mode: AmbientMode; emoji: string; label: string }[] = [
  { mode: 'off', emoji: '🔇', label: '关闭' },
  { mode: 'whitenoise', emoji: '🤍', label: '白噪音' },
  { mode: 'rain', emoji: '🌧️', label: '雨声' },
  { mode: 'ocean', emoji: '🌊', label: '海浪' }
]

function Settings({
  workMinutes,
  shortBreakMinutes,
  longBreakMinutes,
  volume,
  isOpen,
  onToggle,
  onChange,
  ambientMode,
  onAmbientChange
}: SettingsProps): JSX.Element {
  return (
    <div>
      <button onClick={onToggle} className="settings-toggle">
        {isOpen ? '✕ 关闭设置' : '⚙ 设置'}
      </button>

      <div className={`settings-panel ${isOpen ? 'open' : ''}`}>
        <div className="settings-inner">
          {/* ── Timer duration settings ── */}
          <div className="setting-row">
            <label>🍅 专注（分钟）</label>
            <input
              type="number"
              value={workMinutes}
              min={1}
              max={120}
              onChange={(e) => onChange('work', parseInt(e.target.value) || 25)}
            />
          </div>
          <div className="setting-row">
            <label>☕ 短休（分钟）</label>
            <input
              type="number"
              value={shortBreakMinutes}
              min={1}
              max={60}
              onChange={(e) => onChange('shortBreak', parseInt(e.target.value) || 5)}
            />
          </div>
          <div className="setting-row">
            <label>🌿 长休（分钟）</label>
            <input
              type="number"
              value={longBreakMinutes}
              min={1}
              max={120}
              onChange={(e) => onChange('longBreak', parseInt(e.target.value) || 15)}
            />
          </div>

          {/* ── Separator ── */}
          <div
            className="my-2.5"
            style={{ height: 1, background: 'var(--frost-border)' }}
          />

          {/* ── Volume ── */}
          <div className="setting-row">
            <label>🔔 音量</label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => onChange('volume', parseInt(e.target.value))}
                style={{ width: 100 }}
              />
              <span
                className="text-xs font-medium"
                style={{ color: 'var(--text-tertiary)', width: 32, textAlign: 'right' }}
              >
                {volume}%
              </span>
            </div>
          </div>

          {/* ── Ambient Sound ── */}
          <div className="mt-2">
            <div
              className="text-[11px] font-semibold mb-2 tracking-wide"
              style={{ color: 'var(--text-tertiary)' }}
            >
              🎵 环境音
            </div>
            <div className="ambient-grid">
              {AMBIENT_OPTIONS.map(({ mode, emoji, label }) => {
                const isActive = ambientMode === mode
                return (
                  <button
                    key={mode}
                    onClick={() => onAmbientChange(mode)}
                    className={`ambient-option ${isActive ? 'active' : ''}`}
                  >
                    <span className="text-base">{emoji}</span>
                    <span className="text-[11px] font-medium">{label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
