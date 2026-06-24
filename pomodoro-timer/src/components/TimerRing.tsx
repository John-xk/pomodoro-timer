const CIRCUMFERENCE = 2 * Math.PI * 104 // r=104 → 653.45

interface TimerRingProps {
  remaining: number
  total: number
  isBreak: boolean
  isPaused: boolean
}

function TimerRing({ remaining, total, isBreak, isPaused }: TimerRingProps): JSX.Element {
  const fraction = total > 0 ? remaining / total : 1
  const offset = CIRCUMFERENCE * (1 - fraction)

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <div className="ring-container animate-elastic">
      <svg className="ring-svg" viewBox="0 0 220 220">
        {/* Background ring */}
        <circle cx="110" cy="110" r="104" className="ring-bg" />
        {/* Progress ring */}
        <circle
          cx="110"
          cy="110"
          r="104"
          className={`ring-progress ${isBreak ? 'break' : ''}`}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className={`timer-display ${isPaused ? 'paused' : ''}`}>
        {timeStr}
      </div>
    </div>
  )
}

export default TimerRing
