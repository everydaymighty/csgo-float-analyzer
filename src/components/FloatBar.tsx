import { WEAR_RANGES } from '../utils/constants'
import { getWearFromFloat } from '../utils/floatRarity'

interface FloatBarProps {
  float: number
  minFloat: number
  maxFloat: number
  showLabels?: boolean
  height?: number
  compact?: boolean
}

export default function FloatBar({ float, minFloat, maxFloat, showLabels = true, height, compact = false }: FloatBarProps) {
  const resolvedHeight = height ?? (compact ? 5 : 10)
  const { code } = getWearFromFloat(float)
  const markerPercent = ((float - 0) / 1) * 100

  return (
    <div className="w-full">
      {showLabels && (
        <div className="flex justify-between text-xs text-cs-subtle mb-1 font-mono">
          <span>{minFloat.toFixed(2)}</span>
          <span className="font-semibold text-cs-text">{float.toFixed(10)}</span>
          <span>{maxFloat.toFixed(2)}</span>
        </div>
      )}

      <div className="relative w-full rounded-full overflow-hidden" style={{ height: resolvedHeight }}>
        {/* Full gradient bar */}
        <div className="absolute inset-0 float-bar-gradient opacity-30" />

        {/* Achievable range highlight */}
        <div
          className="absolute top-0 bottom-0 float-bar-gradient opacity-80"
          style={{
            left: `${minFloat * 100}%`,
            width: `${(maxFloat - minFloat) * 100}%`,
          }}
        />

        {/* Float position marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg z-10"
          style={{ left: `${markerPercent}%`, transform: 'translateX(-50%)' }}
        />
      </div>

      {showLabels && (
        <div className="flex mt-1.5 gap-1 flex-wrap">
          {WEAR_RANGES.map((w) => {
            const active = w.code === code
            const inRange = maxFloat > w.min && minFloat < w.max
            return (
              <span
                key={w.code}
                className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium transition-all"
                style={{
                  background: active ? w.color : inRange ? `${w.color}22` : '#1a1a1f',
                  color: active ? '#0a0a0c' : inRange ? w.color : '#444',
                  border: `1px solid ${active ? w.color : inRange ? `${w.color}44` : '#222'}`,
                }}
              >
                {w.code}
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}
