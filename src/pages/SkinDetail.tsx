import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import { ArrowLeft, ExternalLink, AlertTriangle } from 'lucide-react'
import { useAllSkins, useCSFloatListings, useSteamPrice } from '../hooks/useSkins'
import FloatBar from '../components/FloatBar'
import RarityBadge, { RarityScoreBadge } from '../components/RarityBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { WEAR_RANGES } from '../utils/constants'
import { analyzeFloat, formatFloat, countLeadingZeros, getRarityColor } from '../utils/floatRarity'
import { detectPatternSystem, getCaseHardenedInfo, getFadePercentage, getFadeTier, getMarbleFadePattern, getDopplerPhase, DOPPLER_PHASE_DATA } from '../utils/patternRarity'
import { buildMarketHashName } from '../services/steamMarket'
import type { RarityId, WearTier } from '../types'

const WEAR_LIST: WearTier[] = ['Factory New', 'Minimal Wear', 'Field-Tested', 'Well-Worn', 'Battle-Scarred']

export default function SkinDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: allSkins, isLoading } = useAllSkins()
  const skin = allSkins?.find((s) => s.id === decodeURIComponent(id ?? ''))

  const [selectedWear, setSelectedWear] = useState<WearTier>('Factory New')
  const [customFloat, setCustomFloat] = useState('')

  const marketName = skin
    ? buildMarketHashName(skin.weapon.name, skin.pattern?.name ?? skin.name, selectedWear)
    : ''

  const { data: listings, isFetching: listingsFetching, error: listingsError } = useCSFloatListings(
    { market_hash_name: marketName, limit: 20, sort_by: 'float', order: 'asc' },
    !!skin,
  )

  const { data: steamPrice } = useSteamPrice(marketName, !!skin)

  if (isLoading) return <LoadingSpinner label="Loading skin data…" />
  if (!skin) return (
    <div className="text-center py-20">
      <p className="text-cs-subtle">Skin not found.</p>
      <Link to="/" className="text-cs-orange text-sm mt-2 inline-block">← Back to Home</Link>
    </div>
  )

  const patternSystem = skin.pattern ? detectPatternSystem(skin.pattern.id) : null

  const floatToAnalyze = customFloat ? parseFloat(customFloat) : skin.min_float + 0.001
  const analysis = analyzeFloat(floatToAnalyze, skin.min_float, skin.max_float)

  // Pattern info
  let patternBlock: React.ReactNode = null
  if (skin.paint_index !== null && patternSystem) {
    const seedExample = 500 // default example seed
    if (patternSystem === 'case_hardened') {
      const info = getCaseHardenedInfo(skin.weapon.name, seedExample)
      patternBlock = (
        <PatternBlock label="Case Hardened" color={info.tierColor}>
          <p className="text-sm">Tier: <span className="font-semibold" style={{ color: info.tierColor }}>{info.tier}</span></p>
          <p className="text-xs text-cs-subtle mt-1">{info.description}</p>
          <p className="text-xs text-cs-subtle">Est. multiplier: <span className="text-cs-text">~{info.estimatedMultiplier}×</span></p>
        </PatternBlock>
      )
    } else if (patternSystem === 'fade') {
      const pct = getFadePercentage(seedExample, skin.weapon.name)
      const tier = getFadeTier(pct)
      patternBlock = (
        <PatternBlock label="Fade" color={tier.color}>
          <p className="text-sm">~<span className="font-bold" style={{ color: tier.color }}>{pct}% Fade</span></p>
          <p className="text-xs text-cs-subtle">{tier.tier} · ~{tier.mult}× multiplier</p>
        </PatternBlock>
      )
    } else if (patternSystem === 'marble_fade') {
      const mf = getMarbleFadePattern(seedExample)
      patternBlock = (
        <PatternBlock label="Marble Fade" color={mf.color}>
          <p className="text-sm font-semibold" style={{ color: mf.color }}>{mf.pattern}</p>
          <p className="text-xs text-cs-subtle mt-1">{mf.description}</p>
          <p className="text-xs text-cs-subtle">Est. multiplier: ~{mf.mult}×</p>
        </PatternBlock>
      )
    } else if (patternSystem === 'doppler') {
      const phase = getDopplerPhase(seedExample)
      const phaseData = DOPPLER_PHASE_DATA[phase]
      patternBlock = (
        <PatternBlock label="Doppler" color={phaseData.color}>
          <p className="text-sm font-semibold" style={{ color: phaseData.color }}>{phase}</p>
          <p className="text-xs text-cs-subtle mt-1">{phaseData.description}</p>
          <p className="text-xs text-cs-subtle">Est. multiplier: ~{phaseData.mult}×</p>
        </PatternBlock>
      )
    }
  }

  const availableWears = WEAR_LIST.filter((w) => {
    const wr = WEAR_RANGES.find((r) => r.label === w)!
    return skin.max_float > wr.min && skin.min_float < wr.max
  })

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link to="/collections" className="inline-flex items-center gap-1 text-cs-subtle text-sm hover:text-cs-text transition-colors">
        <ArrowLeft size={14} />Back to Collections
      </Link>

      {/* Header */}
      <div
        className="rounded-2xl p-6 flex flex-col sm:flex-row gap-6 items-center"
        style={{ background: `linear-gradient(135deg, ${skin.rarity.color}12, #16161e)`, border: `1px solid ${skin.rarity.color}30` }}
      >
        <img src={skin.image} alt={skin.name} className="h-36 object-contain drop-shadow-2xl" />
        <div className="flex-1 text-center sm:text-left">
          <div className="text-cs-subtle text-sm">{skin.weapon.name}</div>
          <h1 className="text-2xl font-bold text-cs-text">{skin.pattern?.name ?? skin.name}</h1>
          <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
            <RarityBadge rarityId={skin.rarity.id as RarityId} />
            {skin.stattrak && (
              <span className="text-xs px-2 py-1 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30 font-mono">StatTrak™</span>
            )}
            {skin.souvenir && (
              <span className="text-xs px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 font-mono">Souvenir</span>
            )}
          </div>
          <p className="text-cs-subtle text-sm mt-3 max-w-md line-clamp-3">{skin.description}</p>
        </div>

        {/* Float range summary */}
        <div className="bg-cs-surface/60 rounded-xl p-4 text-center min-w-36">
          <div className="text-xs text-cs-subtle uppercase tracking-wider mb-2">Float Range</div>
          <div className="font-mono text-lg font-bold text-cs-text">{skin.min_float.toFixed(2)}</div>
          <div className="text-cs-subtle text-xs">to</div>
          <div className="font-mono text-lg font-bold text-cs-text">{skin.max_float.toFixed(2)}</div>
          {steamPrice?.lowest_price && (
            <div className="mt-3 pt-3 border-t border-cs-border">
              <div className="text-xs text-cs-subtle">Lowest</div>
              <div className="text-cs-gold font-bold text-sm">{steamPrice.lowest_price}</div>
            </div>
          )}
        </div>
      </div>

      {/* Float Analysis */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-cs-text">Float Analyzer</h2>

        <div className="flex flex-wrap gap-2">
          <input
            type="number"
            min={skin.min_float}
            max={skin.max_float}
            step="0.000001"
            value={customFloat}
            onChange={(e) => setCustomFloat(e.target.value)}
            placeholder={`Enter float (${skin.min_float}–${skin.max_float})`}
            className="flex-1 min-w-48 bg-cs-surface border border-cs-border rounded-lg px-3 py-2 text-sm font-mono text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60"
          />
        </div>

        <FloatBar float={floatToAnalyze} minFloat={skin.min_float} maxFloat={skin.max_float} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
          <StatBox label="Wear" value={analysis.wearCode} color={WEAR_RANGES.find(w => w.code === analysis.wearCode)?.color ?? '#fff'} />
          <StatBox label="Float" value={formatFloat(floatToAnalyze, 8)} mono />
          <StatBox
            label="Rarity Score"
            value={`${analysis.rarityScore}/100`}
            color={getRarityColor(analysis.rarityScore)}
          />
          <StatBox
            label="Percentile (Overall)"
            value={`${analysis.percentileOverall.toFixed(1)}%`}
            sub="within skin range"
          />
        </div>

        {analysis.isAnomalous && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm">
            <AlertTriangle size={16} className="anomaly-pulse shrink-0" />
            <span><strong>Anomalous Float!</strong> {analysis.anomalyType} — this is in the top 1% rarest range for this skin.</span>
          </div>
        )}

        {floatToAnalyze < 0.01 && (
          <div className="text-xs text-cs-subtle font-mono">
            Leading zeros: {countLeadingZeros(floatToAnalyze)} — Grade: {
              countLeadingZeros(floatToAnalyze) >= 4 ? '🏆 S-Tier' :
              countLeadingZeros(floatToAnalyze) >= 3 ? 'A-Tier' : 'B-Tier'
            }
          </div>
        )}
      </div>

      {/* Pattern info */}
      {patternBlock && (
        <div className="bg-cs-card border border-cs-border rounded-xl p-5">
          <h2 className="font-semibold text-cs-text mb-3">Pattern System</h2>
          {patternBlock}
          <p className="text-xs text-cs-subtle mt-3">
            Note: Pattern rarity shown for seed #500 as an example. Actual pattern depends on the item's paint_seed.
            Check the <Link to="/patterns" className="text-cs-orange hover:underline">Pattern Viewer</Link> for full seed grids.
          </p>
        </div>
      )}

      {/* Wear selector + CSFloat listings */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-semibold text-cs-text">CSFloat Listings</h2>
          <div className="flex gap-1">
            {availableWears.map((w) => {
              const wr = WEAR_RANGES.find((r) => r.label === w)!
              return (
                <button
                  key={w}
                  onClick={() => setSelectedWear(w)}
                  className="text-xs px-2.5 py-1 rounded font-mono transition-all"
                  style={{
                    background: selectedWear === w ? wr.color : `${wr.color}18`,
                    color: selectedWear === w ? '#0a0a0c' : wr.color,
                    border: `1px solid ${wr.color}44`,
                    fontWeight: selectedWear === w ? 700 : 400,
                  }}
                >
                  {wr.code}
                </button>
              )
            })}
          </div>
        </div>

        {listingsFetching && <LoadingSpinner size="sm" label="Fetching listings…" />}

        {listingsError && (
          <div className="text-sm text-cs-subtle py-4 text-center">
            {String(listingsError).includes('API key')
              ? <span>No CSFloat API key — <Link to="/settings" className="text-cs-orange hover:underline">add one in Settings</Link></span>
              : 'Failed to load listings. Check your API key or rate limits.'
            }
          </div>
        )}

        {listings && listings.data.length > 0 && (
          <div className="space-y-2">
            {listings.data.map((listing) => (
              <ListingRow key={listing.id} listing={listing} />
            ))}
          </div>
        )}

        {listings && listings.data.length === 0 && (
          <p className="text-cs-subtle text-sm text-center py-4">No listings found for {selectedWear}.</p>
        )}
      </div>
    </div>
  )
}

function StatBox({ label, value, color, mono, sub }: { label: string; value: string; color?: string; mono?: boolean; sub?: string }) {
  return (
    <div className="bg-cs-surface rounded-lg p-3 text-center">
      <div className="text-[10px] text-cs-subtle uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-sm font-bold ${mono ? 'font-mono' : ''}`} style={{ color: color ?? '#e8e8f0' }}>{value}</div>
      {sub && <div className="text-[10px] text-cs-subtle mt-0.5">{sub}</div>}
    </div>
  )
}

function PatternBlock({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg p-4" style={{ background: `${color}12`, border: `1px solid ${color}30` }}>
      <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color }}>{label}</div>
      {children}
    </div>
  )
}

function ListingRow({ listing }: { listing: import('../types').CSFloatListing }) {
  const float = listing.item.float_value
  const analysis = analyzeFloat(float, 0, 1)
  const price = (listing.price / 100).toFixed(2)

  return (
    <div className="flex items-center gap-3 bg-cs-surface rounded-lg p-3 hover:bg-cs-muted/30 transition-colors">
      <div className="flex-1 font-mono text-sm text-cs-text">{float.toFixed(10)}</div>
      <div className="text-xs text-cs-subtle">Seed: {listing.item.paint_seed}</div>
      <RarityScoreBadge score={analysis.rarityScore} />
      <div className="font-bold text-cs-gold text-sm">${price}</div>
      <a
        href={`https://csfloat.com/item/${listing.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-cs-subtle hover:text-cs-orange transition-colors"
      >
        <ExternalLink size={14} />
      </a>
    </div>
  )
}
