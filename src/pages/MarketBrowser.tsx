import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ExternalLink, Search, TrendingDown, TrendingUp, RefreshCw } from 'lucide-react'
import { fetchListings } from '../services/csfloat'
import FloatBar from '../components/FloatBar'
import { RarityScoreBadge } from '../components/RarityBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { analyzeFloat, formatFloat } from '../utils/floatRarity'
import { WEAR_RANGES } from '../utils/constants'
import type { CSFloatListing } from '../types'

type SortMode = 'float_asc' | 'float_desc' | 'price_asc' | 'price_desc'

const POPULAR_SKINS = [
  'AK-47 | Redline (Field-Tested)',
  'AWP | Asiimov (Field-Tested)',
  'M4A4 | Howl (Field-Tested)',
  'AK-47 | Case Hardened (Battle-Scarred)',
  'Karambit | Fade (Factory New)',
  'Desert Eagle | Blaze (Factory New)',
  'AK-47 | Fire Serpent (Field-Tested)',
  'AWP | Dragon Lore (Field-Tested)',
]

export default function MarketBrowser() {
  const [skinName, setSkinName] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('float_asc')
  const [floatMin, setFloatMin] = useState('')
  const [floatMax, setFloatMax] = useState('')

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ['anomalies', submitted, sortMode, floatMin, floatMax],
    queryFn: () =>
      fetchListings({
        market_hash_name: submitted,
        sort_by: sortMode.startsWith('float') ? 'float' : 'price',
        order: sortMode.endsWith('asc') ? 'asc' : 'desc',
        limit: 30,
        ...(floatMin ? { min_float: parseFloat(floatMin) } : {}),
        ...(floatMax ? { max_float: parseFloat(floatMax) } : {}),
      }),
    enabled: !!submitted,
    staleTime: 60_000,
    retry: 1,
  })

  function handleSearch() {
    setSubmitted(skinName.trim())
  }

  const anomalousListings = data?.data.filter((l) => {
    const a = analyzeFloat(l.item.float_value, 0, 1)
    return a.rarityScore >= 50
  }) ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-cs-text">Anomaly Finder</h1>
        <p className="text-cs-subtle text-sm mt-1">Find listings with extreme float values on the CSFloat market.</p>
      </div>

      {/* Filters */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-4 space-y-3">
        {/* Skin search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cs-subtle" size={16} />
            <input
              type="text"
              value={skinName}
              onChange={(e) => setSkinName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="AK-47 | Redline (Field-Tested)"
              className="w-full bg-cs-surface border border-cs-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!skinName.trim()}
            className="px-4 py-2.5 bg-cs-orange text-white rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-cs-orange/90 transition-colors"
          >
            Search
          </button>
        </div>

        {/* Sort + float range */}
        <div className="flex flex-wrap gap-3">
          <div className="flex rounded-lg border border-cs-border overflow-hidden">
            {(
              [
                { mode: 'float_asc'  as SortMode, label: 'Lowest Float',  icon: TrendingDown },
                { mode: 'float_desc' as SortMode, label: 'Highest Float', icon: TrendingUp  },
                { mode: 'price_asc'  as SortMode, label: 'Lowest Price',  icon: TrendingDown },
                { mode: 'price_desc' as SortMode, label: 'Highest Price', icon: TrendingUp  },
              ] as { mode: SortMode; label: string; icon: typeof TrendingDown }[]
            ).map(({ mode, label, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setSortMode(mode)}
                className={`flex items-center gap-1 px-3 py-2 text-xs font-medium transition-colors ${
                  sortMode === mode ? 'bg-cs-orange text-white' : 'text-cs-subtle hover:text-cs-text'
                }`}
              >
                <Icon size={12} />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              value={floatMin}
              onChange={(e) => setFloatMin(e.target.value)}
              placeholder="Min float"
              step="0.01"
              min="0"
              max="1"
              className="w-28 bg-cs-surface border border-cs-border rounded-lg px-3 py-2 text-xs text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60"
            />
            <span className="text-cs-subtle text-xs">–</span>
            <input
              type="number"
              value={floatMax}
              onChange={(e) => setFloatMax(e.target.value)}
              placeholder="Max float"
              step="0.01"
              min="0"
              max="1"
              className="w-28 bg-cs-surface border border-cs-border rounded-lg px-3 py-2 text-xs text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60"
            />
          </div>

          {submitted && (
            <button
              onClick={() => void refetch()}
              className="flex items-center gap-1 px-3 py-2 text-xs text-cs-subtle hover:text-cs-text border border-cs-border rounded-lg transition-colors"
            >
              <RefreshCw size={12} />
              Refresh
            </button>
          )}
        </div>

        {/* Quick picks */}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[11px] text-cs-subtle self-center">Quick:</span>
          {POPULAR_SKINS.map((s) => (
            <button
              key={s}
              onClick={() => { setSkinName(s); setSubmitted(s) }}
              className="text-[11px] px-2 py-1 rounded bg-cs-surface border border-cs-border text-cs-subtle hover:text-cs-text hover:border-cs-orange/40 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isFetching && <LoadingSpinner label="Fetching listings from CSFloat…" />}

      {/* Error */}
      {error && !isFetching && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm flex items-center gap-2">
          <AlertTriangle size={16} />
          {String(error).includes('API key')
            ? 'No CSFloat API key — go to Settings to add one.'
            : 'Failed to load listings. Check your API key or try again.'}
        </div>
      )}

      {/* Results */}
      {data && !isFetching && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-cs-subtle">
              {data.count} listings · showing {data.data.length}
              {anomalousListings.length > 0 && (
                <span className="ml-2 text-yellow-400">· {anomalousListings.length} anomalous</span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {data.data.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          {data.data.length === 0 && (
            <div className="text-center py-12 text-cs-subtle text-sm">
              No listings found. Try a different skin name or float range.
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!submitted && !isFetching && (
        <div className="text-center py-16 text-cs-subtle">
          <AlertTriangle size={36} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Search for a skin to find listings with extreme float values.</p>
        </div>
      )}
    </div>
  )
}

function ListingCard({ listing }: { listing: CSFloatListing }) {
  const float = listing.item.float_value
  const analysis = analyzeFloat(float, listing.item.min_float ?? 0, listing.item.max_float ?? 1)
  const wear = WEAR_RANGES.find((w) => float >= w.min && float < w.max) ?? WEAR_RANGES[4]
  const price = (listing.price / 100).toFixed(2)
  const isAnomalous = analysis.rarityScore >= 70

  return (
    <div
      className={`bg-cs-card border rounded-xl p-4 hover:bg-cs-muted/10 transition-colors ${
        isAnomalous ? 'border-yellow-500/30' : 'border-cs-border'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Image */}
        <div className="w-20 h-16 bg-cs-surface rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
          {listing.item.icon_url ? (
            <img
              src={`https://community.fastly.steamstatic.com/economy/image/${listing.item.icon_url}`}
              alt={listing.item.market_hash_name}
              className="w-full h-full object-contain p-1"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
          ) : (
            <div className="text-cs-muted text-xs">No img</div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-cs-text truncate">
                {listing.item.is_stattrak && (
                  <span className="text-orange-400 mr-1">StatTrak™</span>
                )}
                {listing.item.market_hash_name}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                  style={{ background: `${wear.color}22`, color: wear.color, border: `1px solid ${wear.color}44` }}
                >
                  {wear.code}
                </span>
                <span className="text-[10px] text-cs-subtle font-mono">Seed: {listing.item.paint_seed}</span>
                {isAnomalous && (
                  <span className="flex items-center gap-1 text-[10px] text-yellow-400">
                    <AlertTriangle size={10} className="anomaly-pulse" />
                    Anomalous
                  </span>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-lg font-bold text-cs-gold">${price}</div>
              {listing.reference?.predicted_price && (
                <div className="text-[10px] text-cs-subtle">
                  ref ${(listing.reference.predicted_price / 100).toFixed(2)}
                </div>
              )}
            </div>
          </div>

          {/* Float bar */}
          <FloatBar
            float={float}
            minFloat={listing.item.min_float ?? 0}
            maxFloat={listing.item.max_float ?? 1}
            showLabels={false}
            compact
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-cs-text">{formatFloat(float, 10)}</span>
              <RarityScoreBadge score={analysis.rarityScore} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-cs-subtle truncate max-w-24">
                {listing.seller.username}
              </span>
              <a
                href={`https://csfloat.com/item/${listing.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cs-subtle hover:text-cs-orange transition-colors"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Stickers */}
      {listing.item.stickers?.length > 0 && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-cs-border/50">
          {listing.item.stickers.map((s) => (
            <div key={s.slot} className="w-8 h-8 bg-cs-surface rounded p-0.5" title={s.name}>
              <img
                src={`https://community.fastly.steamstatic.com/economy/image/${s.icon_url}`}
                alt={s.name}
                className="w-full h-full object-contain"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
