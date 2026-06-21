import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useAllSkins, useCollections } from '../hooks/useSkins'
import SkinCard from '../components/SkinCard'
import RarityBadge from '../components/RarityBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { WEAPON_CLASSES, RARITY_META } from '../utils/constants'
import type { Skin, RarityId } from '../types'

const RARITY_ORDER: RarityId[] = [
  'rarity_ancient',
  'rarity_ancient_weapon',
  'rarity_contraband_weapon',
  'rarity_contraband',
  'rarity_legendary_weapon',
  'rarity_mythical_weapon',
  'rarity_rare_weapon',
  'rarity_uncommon_weapon',
  'rarity_common_weapon',
  'rarity_default',
]

export default function Collections() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [selectedWeapon, setSelectedWeapon] = useState('All')
  const [selectedRarity, setSelectedRarity] = useState<string>(searchParams.get('rarity') ?? 'All')
  const [expandedCollection, setExpandedCollection] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'collections' | 'all'>('collections')

  const { data: collections, isLoading: loadingCollections } = useCollections()
  const { data: allSkins, isLoading: loadingSkins } = useAllSkins()

  const filtered = useMemo(() => {
    if (!allSkins) return []
    return allSkins.filter((s) => {
      const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase())
      const matchWeapon = selectedWeapon === 'All' || s.weapon.name === selectedWeapon
      const matchRarity = selectedRarity === 'All' || s.rarity.id === selectedRarity
      return matchSearch && matchWeapon && matchRarity
    })
  }, [allSkins, search, selectedWeapon, selectedRarity])

  const skinsByCollection = useMemo(() => {
    if (!collections || !filtered) return {}
    const skinById = new Map(filtered.map((s) => [s.id, s]))
    const map: Record<string, { collection: typeof collections[number]; skins: Skin[] }> = {}
    for (const col of collections) {
      if (!col.contains?.length) continue
      const skins = col.contains.flatMap((c) => {
        const s = skinById.get(c.id)
        return s ? [s] : []
      })
      if (skins.length > 0) map[col.id] = { collection: col, skins }
    }
    return map
  }, [collections, filtered])

  if (loadingSkins || loadingCollections) return <LoadingSpinner label="Loading skin database…" />

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cs-subtle" size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter skins…"
              className="w-full bg-cs-surface border border-cs-border rounded-lg pl-9 pr-3 py-2 text-sm text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60"
            />
          </div>

          {/* View toggle */}
          <div className="flex rounded-lg border border-cs-border overflow-hidden">
            <button
              onClick={() => setViewMode('collections')}
              className={`px-3 py-2 text-xs font-medium transition-colors ${viewMode === 'collections' ? 'bg-cs-orange text-white' : 'text-cs-subtle hover:text-cs-text'}`}
            >
              By Collection
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-3 py-2 text-xs font-medium transition-colors ${viewMode === 'all' ? 'bg-cs-orange text-white' : 'text-cs-subtle hover:text-cs-text'}`}
            >
              All Skins
            </button>
          </div>
        </div>

        {/* Rarity filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedRarity('All')}
            className={`text-xs px-2.5 py-1 rounded transition-colors ${selectedRarity === 'All' ? 'bg-cs-orange text-white' : 'text-cs-subtle hover:text-cs-text bg-cs-surface border border-cs-border'}`}
          >
            All
          </button>
          {RARITY_ORDER.map((id) => {
            const meta = RARITY_META[id]
            if (!meta) return null
            return (
              <button
                key={id}
                onClick={() => setSelectedRarity(id)}
                className="text-xs px-2.5 py-1 rounded transition-all"
                style={{
                  background: selectedRarity === id ? meta.color : `${meta.color}18`,
                  color: selectedRarity === id ? '#0a0a0c' : meta.color,
                  border: `1px solid ${meta.color}44`,
                }}
              >
                {meta.label}
              </button>
            )
          })}
        </div>

        {/* Weapon class filter */}
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setSelectedWeapon('All')}
            className={`text-xs px-2 py-0.5 rounded ${selectedWeapon === 'All' ? 'bg-cs-orange text-white' : 'text-cs-subtle bg-cs-surface border border-cs-border hover:text-cs-text'}`}
          >
            All Weapons
          </button>
          {Object.entries(WEAPON_CLASSES).map(([cls, weapons]) => (
            <button
              key={cls}
              onClick={() => setSelectedWeapon(weapons.includes(selectedWeapon) ? 'All' : weapons[0])}
              className={`text-xs px-2 py-0.5 rounded ${weapons.includes(selectedWeapon) ? 'bg-cs-blue/20 text-cs-blue border border-cs-blue/40' : 'text-cs-subtle bg-cs-surface border border-cs-border hover:text-cs-text'}`}
            >
              {cls}
            </button>
          ))}
        </div>

        <div className="text-xs text-cs-subtle">{filtered.length} skins</div>
      </div>

      {/* Content */}
      {viewMode === 'all' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filtered.slice(0, 120).map((s) => <SkinCard key={s.id} skin={s} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {Object.values(skinsByCollection).map(({ collection, skins }) => {
            const expanded = expandedCollection === collection.id
            const sorted = [...skins].sort((a, b) => {
              return RARITY_ORDER.indexOf(a.rarity.id as RarityId) - RARITY_ORDER.indexOf(b.rarity.id as RarityId)
            })

            return (
              <div key={collection.id} className="bg-cs-card border border-cs-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedCollection(expanded ? null : collection.id)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-cs-muted/20 transition-colors"
                >
                  {collection.image && (
                    <img src={collection.image} alt={collection.name} className="w-10 h-10 object-contain rounded" />
                  )}
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-cs-text text-sm">{collection.name}</div>
                    <div className="text-xs text-cs-subtle">{skins.length} skins</div>
                  </div>
                  <div className="flex gap-1 flex-wrap justify-end max-w-xs">
                    {RARITY_ORDER.filter((r) => skins.some((s) => s.rarity.id === r)).slice(0, 4).map((r) => (
                      <RarityBadge key={r} rarityId={r} size="sm" showLabel={false} />
                    ))}
                  </div>
                  {expanded ? <ChevronUp size={16} className="text-cs-subtle" /> : <ChevronDown size={16} className="text-cs-subtle" />}
                </button>

                {expanded && (
                  <div className="px-4 pb-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {sorted.map((s) => <SkinCard key={s.id} skin={s} />)}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
