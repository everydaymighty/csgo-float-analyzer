import { Link } from 'react-router-dom'
import RarityBadge from './RarityBadge'
import { RARITY_META } from '../utils/constants'
import type { Skin } from '../types'

interface SkinCardProps {
  skin: Skin
  showFloat?: number
  compact?: boolean
}

export default function SkinCard({ skin, showFloat, compact = false }: SkinCardProps) {
  const meta = RARITY_META[skin.rarity.id] ?? RARITY_META['rarity_default']

  return (
    <Link
      to={`/skin/${encodeURIComponent(skin.id)}`}
      className={`group block rounded-lg overflow-hidden border transition-all duration-200 hover:scale-[1.02] hover:-translate-y-0.5 ${meta.glowClass}`}
      style={{
        background: '#16161e',
        borderColor: `${skin.rarity.color}33`,
      }}
    >
      {/* Image area */}
      <div
        className="relative overflow-hidden flex items-center justify-center"
        style={{
          height: compact ? 80 : 120,
          background: `linear-gradient(135deg, ${skin.rarity.color}08, #16161e)`,
        }}
      >
        <img
          src={skin.image}
          alt={skin.name}
          className="object-contain transition-transform duration-300 group-hover:scale-110 drop-shadow-lg"
          style={{ maxHeight: compact ? 72 : 110, maxWidth: '90%' }}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none'
          }}
        />

        {/* Stattrak indicator */}
        {skin.stattrak && (
          <span className="absolute top-1 left-1 text-[9px] bg-orange-500/80 text-white px-1 py-0.5 rounded font-mono font-bold">
            ST
          </span>
        )}

        {/* Float marker overlay */}
        {showFloat !== undefined && (
          <div className="absolute bottom-1 right-1 bg-black/70 rounded px-1.5 py-0.5 text-[9px] font-mono text-cs-text">
            {showFloat.toFixed(6)}
          </div>
        )}
      </div>

      {/* Info */}
      <div className={`p-2 ${compact ? 'py-1.5' : 'p-3'}`}>
        <div className="text-[11px] text-cs-subtle truncate">{skin.weapon.name}</div>
        <div className={`font-semibold text-cs-text truncate ${compact ? 'text-xs' : 'text-sm'}`}>
          {skin.pattern?.name ?? skin.name}
        </div>

        {!compact && (
          <div className="mt-2 flex items-center justify-between">
            <RarityBadge rarityId={skin.rarity.id} size="sm" showLabel={false} />
            <div className="text-[10px] font-mono text-cs-subtle">
              {skin.min_float.toFixed(2)} – {skin.max_float.toFixed(2)}
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}
