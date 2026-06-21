import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, TrendingUp, Activity, Layers } from 'lucide-react'
import { useSearch, useAllSkins } from '../hooks/useSkins'
import SkinCard from '../components/SkinCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { RARITY_META } from '../utils/constants'

const QUICK_LINKS = [
  { label: 'Browse Collections', to: '/collections', icon: Layers, desc: 'All CS:GO skin collections' },
  { label: 'Float Analyzer',     to: '/analyzer',   icon: Activity, desc: 'Analyze any float value' },
  { label: 'Pattern Viewer',     to: '/patterns',   icon: Layers,   desc: 'CH, Fade, Doppler & more' },
  { label: 'Anomaly Finder',     to: '/anomalies',  icon: TrendingUp, desc: 'Extreme floats on market' },
]

export default function Home() {
  const [query, setQuery] = useState('')
  const { data: results, isFetching } = useSearch(query)
  const { data: allSkins } = useAllSkins()
  const navigate = useNavigate()

  const featuredRarities = ['rarity_ancient_weapon', 'rarity_legendary_weapon', 'rarity_mythical_weapon'] as const
  const featured = allSkins
    ?.filter((s) => featuredRarities.includes(s.rarity.id as typeof featuredRarities[number]))
    .slice(0, 12) ?? []

  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold text-cs-text mb-2">
          Float<span className="text-cs-orange">Lens</span>
        </h1>
        <p className="text-cs-subtle text-lg mb-8">
          CS:GO skin float analysis · pattern rarity · anomaly detection
        </p>

        {/* Search bar */}
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-subtle" size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skins, weapons, patterns…"
            className="w-full bg-cs-card border border-cs-border rounded-xl pl-11 pr-4 py-3.5 text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60 transition-colors text-sm"
          />
          {isFetching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-cs-border border-t-cs-orange animate-spin" />
          )}
        </div>
      </div>

      {/* Search results */}
      {query.length > 1 && (
        <div>
          <h2 className="text-sm font-semibold text-cs-subtle uppercase tracking-wider mb-3">
            Results for "{query}"
          </h2>
          {isFetching ? (
            <LoadingSpinner size="sm" />
          ) : results && results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {results.slice(0, 12).map((s) => <SkinCard key={s.id} skin={s} compact />)}
            </div>
          ) : (
            <p className="text-cs-subtle text-sm text-center py-4">No skins found for "{query}"</p>
          )}
        </div>
      )}

      {/* Quick links */}
      {!query && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {QUICK_LINKS.map(({ label, to, icon: Icon, desc }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="bg-cs-card border border-cs-border rounded-xl p-4 text-left hover:border-cs-orange/40 hover:bg-cs-muted/30 transition-all group"
              >
                <Icon size={20} className="text-cs-orange mb-2" />
                <div className="font-semibold text-cs-text text-sm">{label}</div>
                <div className="text-cs-subtle text-xs mt-0.5">{desc}</div>
              </button>
            ))}
          </div>

          {/* Rarity legend */}
          <div>
            <h2 className="text-sm font-semibold text-cs-subtle uppercase tracking-wider mb-3">Rarity Tiers</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(RARITY_META).filter(([id]) => !id.includes('default')).map(([id, meta]) => (
                <button
                  key={id}
                  onClick={() => navigate(`/collections?rarity=${id}`)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105"
                  style={{ background: `${meta.color}18`, color: meta.color, border: `1px solid ${meta.color}40` }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ background: meta.color }} />
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          {/* Featured skins */}
          {featured.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-cs-subtle uppercase tracking-wider mb-3">Featured Skins</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {featured.map((s) => <SkinCard key={s.id} skin={s} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
