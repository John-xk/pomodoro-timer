interface ControlsProps {
  status: 'idle' | 'running' | 'paused'
  onStart: () => void
  onPause: () => void
  onReset: () => void
  onSkip: () => void
}

function Controls({ status, onStart, onPause, onReset, onSkip }: ControlsProps): JSX.Element {
  const isRunning = status === 'running'

  const handleMainClick = (): void => {
    if (isRunning) onPause()
    else onStart()
  }

  const mainLabel = isRunning ? '暂停' : status === 'paused' ? '继续' : '开始'

  return (
    <div className="flex items-center justify-center gap-5">
      {/* Reset */}
      <button onClick={onReset} className="btn-secondary" title="重置">
        ↺
      </button>

      {/* Start / Pause */}
      <button
        onClick={handleMainClick}
        className={`btn-start ${isRunning || status === 'paused' ? 'is-paused' : ''}`}
      >
        {mainLabel}
      </button>

      {/* Skip */}
      <button onClick={onSkip} className="btn-secondary" title="跳过">
        ⏭
      </button>
    </div>
  )
}

export default Controls
