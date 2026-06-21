import { RARITY_META } from '../utils/constants'
import type { RarityId } from '../types'

interface RarityBadgeProps {
  rarityId: RarityId
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export default function RarityBadge({ rarityId, size = 'md', showLabel = true }: RarityBadgeProps) {
  const meta = RARITY_META[rarityId] ?? RARITY_META['rarity_default']

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5',
    md: 'text-xs px-2 py-1',
    lg: 'text-sm px-3 py-1.5',
  }

  return (
    <span
      className={`inline-flex items-center rounded font-semibold font-mono tracking-wide ${sizes[size]}`}
      style={{
        background: `${meta.color}22`,
        color: meta.color,
        border: `1px solid ${meta.color}55`,
      }}
    >
      {showLabel ? meta.label : meta.short}
    </span>
  )
}

interface RarityScoreBadgeProps {
  score: number
  label?: string
}

export function RarityScoreBadge({ score, label }: RarityScoreBadgeProps) {
  const color =
    score >= 95 ? '#ffd700' :
    score >= 85 ? '#e4ae39' :
    score >= 70 ? '#eb4b4b' :
    score >= 50 ? '#8847ff' :
    score >= 30 ? '#4b69ff' : '#5e98d9'

  return (
    <span
      className="inline-flex items-center gap-1 rounded font-mono text-xs px-2 py-1 font-bold"
      style={{ background: `${color}22`, color, border: `1px solid ${color}55` }}
    >
      {score}/100
      {label && <span className="font-normal opacity-80">{label}</span>}
    </span>
  )
}
