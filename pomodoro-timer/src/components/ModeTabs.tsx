const MODES = [
  { key: 'work', label: '🍅 专注' },
  { key: 'shortBreak', label: '☕ 短休' },
  { key: 'longBreak', label: '🌿 长休' }
] as const

interface ModeTabsProps {
  currentMode: string
  onSelect: (mode: string) => void
}

function ModeTabs({ currentMode, onSelect }: ModeTabsProps): JSX.Element {
  return (
    <div className="mode-tabs">
      {MODES.map((mode) => (
        <button
          key={mode.key}
          onClick={() => onSelect(mode.key)}
          className={`mode-tab ${
            currentMode === mode.key ? 'active' : ''
          } ${currentMode === mode.key && mode.key !== 'work' ? 'break-mode' : ''}`}
        >
          {mode.label}
        </button>
      ))}
    </div>
  )
}

export default ModeTabs
