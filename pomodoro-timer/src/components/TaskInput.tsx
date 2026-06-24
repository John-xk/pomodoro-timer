interface TaskInputProps {
  task: string
  status: 'idle' | 'running' | 'paused'
  onChange: (task: string) => void
}

function TaskInput({ task, status, onChange }: TaskInputProps): JSX.Element {
  const isIdle = status === 'idle'

  return (
    <div className="w-full max-w-[280px]">
      {isIdle ? (
        /* ── Input field (only visible when idle) ── */
        <div className="relative">
          <input
            type="text"
            value={task}
            onChange={(e) => onChange(e.target.value)}
            placeholder="🍅 这个番茄要做什么？"
            maxLength={60}
            className="w-full px-4 py-2.5 text-sm text-center rounded-xl border-none outline-none transition-all duration-300"
            style={{
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              border: '1.5px solid var(--frost-border)',
              fontFamily: 'inherit'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--accent-work)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--frost-border)'
            }}
          />
        </div>
      ) : task ? (
        /* ── Task banner (visible when running/paused) ── */
        <div
          className="px-4 py-2.5 text-center rounded-xl animate-slide-up"
          style={{
            background: 'var(--tab-bg)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--frost-border)'
          }}
        >
          <div className="text-[10px] font-medium uppercase tracking-wider mb-0.5"
            style={{ color: 'var(--text-tertiary)' }}>
            🎯 当前任务
          </div>
          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {task}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default TaskInput
