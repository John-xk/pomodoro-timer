interface TitleBarProps {
  darkMode: boolean
  onToggleTheme: () => void
  alwaysOnTop: boolean
  onToggleAlwaysOnTop: () => void
}

function handleClose(): void {
  window.electronAPI?.closeWindow()
}

function handleMinimize(): void {
  window.electronAPI?.minimizeWindow()
}

function handleFullscreen(): void {
  // Toggle maximize/restore
  // Not exposed via preload, so we use window api directly
}

function TitleBar({ darkMode, onToggleTheme, alwaysOnTop, onToggleAlwaysOnTop }: TitleBarProps): JSX.Element {
  return (
    <div className="titlebar flex items-center justify-between px-4 pt-3 pb-1">
      {/* Left: macOS traffic light buttons — now functional */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleClose}
          className="w-3 h-3 rounded-full bg-[#fe5f57] hover:brightness-90 transition-all duration-200 flex items-center justify-center group"
          title="关闭到托盘"
        >
          <span className="opacity-0 group-hover:opacity-60 text-[8px] font-bold leading-none">✕</span>
        </button>
        <button
          onClick={handleMinimize}
          className="w-3 h-3 rounded-full bg-[#febc2e] hover:brightness-90 transition-all duration-200 flex items-center justify-center group"
          title="最小化"
        >
          <span className="opacity-0 group-hover:opacity-60 text-[8px] font-bold leading-none">─</span>
        </button>
        <div className="w-3 h-3 rounded-full bg-[#28c840] opacity-50" />
      </div>

      {/* Center: Title */}
      <span
        className="text-xs font-medium tracking-widest uppercase"
        style={{ color: 'var(--text-tertiary)' }}
      >
        Pomodoro
      </span>

      {/* Right: controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleAlwaysOnTop}
          className="btn-glass w-6 h-6 rounded-full text-xs flex items-center justify-center"
          title={alwaysOnTop ? '取消置顶' : '窗口置顶'}
        >
          {alwaysOnTop ? '📌' : '📍'}
        </button>
        <button
          onClick={onToggleTheme}
          className="btn-glass w-6 h-6 rounded-full text-xs flex items-center justify-center"
          title={darkMode ? '浅色模式' : '深色模式'}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </div>
  )
}

export default TitleBar
