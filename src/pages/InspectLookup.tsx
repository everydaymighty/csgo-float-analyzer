import { useState } from 'react'
import { Search, ExternalLink, AlertTriangle, Copy, Check } from 'lucide-react'
import axios from 'axios'
import FloatBar from '../components/FloatBar'
import LoadingSpinner from '../components/LoadingSpinner'
import { analyzeFloat, formatFloat, countLeadingZeros, getFloatGrade } from '../utils/floatRarity'
import { WEAR_RANGES } from '../utils/constants'
import {
  detectPatternSystem,
  getCaseHardenedInfo,
  getFadePercentage,
  getFadeTier,
  getMarbleFadePattern,
  getDopplerPhase,
  DOPPLER_PHASE_DATA,
} from '../utils/patternRarity'

interface ItemInfo {
  floatvalue: number
  paintindex: number
  paintseed: number
  killeatervalue: number | null
  customname: string | null
  stickers: Array<{ sticker_id: number; slot: number; icon_url: string; name: string; wear: number | null }>
  imageurl: string
  weapon_type: string
  item_name: string
  rarity_name: string
  quality_name: string
  wear_name: string
  full_item_name: string
  min: number
  max: number
  origin_name: string
  defindex: number
}

const EXAMPLE_LINKS = [
  'steam://rungame/730/76561202255233023/+csgo_econ_action_preview%20S76561198084749846A31699475680D14374001097084898840',
]

async function lookupInspectLink(url: string): Promise<ItemInfo> {
  const res = await axios.get<{ iteminfo: ItemInfo }>('/float-lookup-api/', { params: { url } })
  return res.data.iteminfo
}

function getPatternBlock(item: ItemInfo): React.ReactNode {
  const patternMap: Record<number, string> = {
    // common pattern-based skins by paint_index
  }
  const patternName = patternMap[item.paintindex] ?? ''
  const system = detectPatternSystem(patternName) ??
    (item.item_name.toLowerCase().includes('case hardened') ? 'case_hardened' :
     item.item_name.toLowerCase().includes('fade') && !item.item_name.toLowerCase().includes('marble') ? 'fade' :
     item.item_name.toLowerCase().includes('marble fade') ? 'marble_fade' :
     item.item_name.toLowerCase().includes('doppler') ? 'doppler' : null)

  if (!system) return null

  const seed = item.paintseed

  if (system === 'case_hardened') {
    const info = getCaseHardenedInfo(item.weapon_type, seed)
    return <PatternBlock label="Case Hardened" color={info.tierColor}>
      <p className="text-sm">Tier: <span className="font-semibold" style={{ color: info.tierColor }}>{info.tier}</span></p>
      <p className="text-xs text-cs-subtle mt-1">{info.description}</p>
      <p className="text-xs text-cs-subtle">Est. multiplier: <span className="text-cs-text">~{info.estimatedMultiplier}×</span></p>
    </PatternBlock>
  }
  if (system === 'fade') {
    const pct = getFadePercentage(seed, item.weapon_type)
    const tier = getFadeTier(pct)
    return <PatternBlock label="Fade" color={tier.color}>
      <p className="text-sm">~<span className="font-bold" style={{ color: tier.color }}>{pct}% Fade</span></p>
      <p className="text-xs text-cs-subtle">{tier.tier} · ~{tier.mult}× multiplier</p>
    </PatternBlock>
  }
  if (system === 'marble_fade') {
    const mf = getMarbleFadePattern(seed)
    return <PatternBlock label="Marble Fade" color={mf.color}>
      <p className="text-sm font-semibold" style={{ color: mf.color }}>{mf.pattern}</p>
      <p className="text-xs text-cs-subtle mt-1">{mf.description}</p>
    </PatternBlock>
  }
  if (system === 'doppler') {
    const phase = getDopplerPhase(seed)
    const phaseData = DOPPLER_PHASE_DATA[phase]
    return <PatternBlock label="Doppler" color={phaseData.color}>
      <p className="text-sm font-semibold" style={{ color: phaseData.color }}>{phase}</p>
      <p className="text-xs text-cs-subtle mt-1">{phaseData.description}</p>
    </PatternBlock>
  }
  return null
}

function PatternBlock({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg p-4" style={{ background: `${color}12`, border: `1px solid ${color}30` }}>
      <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color }}>{label}</div>
      {children}
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button onClick={copy} className="text-cs-subtle hover:text-cs-orange transition-colors p-1">
      {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
    </button>
  )
}

export default function InspectLookup() {
  const [input, setInput] = useState('')
  const [item, setItem] = useState<ItemInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLookup() {
    const url = input.trim()
    if (!url) return
    setLoading(true)
    setError(null)
    setItem(null)
    try {
      const result = await lookupInspectLink(url)
      setItem(result)
    } catch (e: unknown) {
      const msg = axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Lookup failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const analysis = item ? analyzeFloat(item.floatvalue, item.min, item.max) : null
  const activeWear = item ? WEAR_RANGES.find((w) => item.floatvalue >= w.min && item.floatvalue < w.max) ?? WEAR_RANGES[4] : null
  const patternBlock = item ? getPatternBlock(item) : null
  const leadingZeros = item ? countLeadingZeros(item.floatvalue) : 0
  const grade = item ? getFloatGrade(item.floatvalue) : ''

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-cs-text">Float Analyzer</h1>
        <p className="text-cs-subtle text-sm mt-1">Paste a CS2 inspect link to get float value, pattern, and rarity data.</p>
      </div>

      {/* Input */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cs-subtle" size={16} />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
              placeholder="steam://rungame/730/…"
              className="w-full bg-cs-surface border border-cs-border rounded-lg pl-10 pr-4 py-2.5 text-sm font-mono text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60 transition-colors"
            />
          </div>
          <button
            onClick={handleLookup}
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-cs-orange text-white rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-cs-orange/90 transition-colors"
          >
            Analyze
          </button>
        </div>

        <p className="text-[11px] text-cs-subtle">
          Right-click any CS2 item → Inspect in Game → copy the link from your browser or Steam.
        </p>

        {/* Example */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-cs-subtle">Example:</span>
          <button
            onClick={() => setInput(EXAMPLE_LINKS[0])}
            className="text-[11px] text-cs-orange hover:underline font-mono truncate max-w-xs"
          >
            {EXAMPLE_LINKS[0].slice(0, 60)}…
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && <LoadingSpinner label="Looking up float data…" />}

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm flex items-center gap-2">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {/* Result */}
      {item && analysis && activeWear && (
        <div className="space-y-4">
          {/* Item header */}
          <div
            className="rounded-2xl p-5 flex flex-col sm:flex-row gap-5 items-center"
            style={{ background: 'linear-gradient(135deg, #ffffff08, #16161e)', border: '1px solid #24242f' }}
          >
            <img
              src={item.imageurl}
              alt={item.full_item_name}
              className="h-32 object-contain drop-shadow-2xl"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
            <div className="flex-1 text-center sm:text-left">
              <div className="text-cs-subtle text-sm">{item.weapon_type}</div>
              <h2 className="text-xl font-bold text-cs-text">{item.item_name}</h2>
              <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
                <span
                  className="text-xs px-2 py-0.5 rounded font-mono"
                  style={{
                    background: `${activeWear.color}22`,
                    color: activeWear.color,
                    border: `1px solid ${activeWear.color}55`,
                  }}
                >
                  {item.wear_name}
                </span>
                {item.killeatervalue !== null && (
                  <span className="text-xs px-2 py-0.5 rounded font-mono bg-orange-500/20 text-orange-400 border border-orange-500/30">
                    StatTrak™ {item.killeatervalue.toLocaleString()}
                  </span>
                )}
                {item.customname && (
                  <span className="text-xs px-2 py-0.5 rounded font-mono bg-cs-muted text-cs-subtle border border-cs-border">
                    "{item.customname}"
                  </span>
                )}
              </div>
              <div className="text-xs text-cs-subtle mt-1">{item.rarity_name} · {item.origin_name}</div>
            </div>
          </div>

          {/* Float analysis */}
          <div className="bg-cs-card border border-cs-border rounded-xl p-5 space-y-4">
            <h3 className="font-semibold text-cs-text">Float Analysis</h3>

            <FloatBar float={item.floatvalue} minFloat={item.min} maxFloat={item.max} />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatBox label="Float Value" value={formatFloat(item.floatvalue, 8)} mono />
              <StatBox label="Wear" value={activeWear.code} color={activeWear.color} />
              <StatBox label="Rarity Score" value={`${analysis.rarityScore}/100`} sub={analysis.label} color={
                analysis.rarityScore >= 85 ? '#ffd700' : analysis.rarityScore >= 70 ? '#eb4b4b' : undefined
              } />
              <StatBox label="Percentile" value={`${analysis.percentileOverall.toFixed(1)}%`} sub="in skin range" />
            </div>

            {analysis.isAnomalous && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm">
                <AlertTriangle size={16} className="anomaly-pulse shrink-0" />
                <span><strong>Anomalous Float!</strong> {analysis.anomalyType} — top 1% rarest range for this skin.</span>
              </div>
            )}

            {leadingZeros >= 2 && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-cs-blue/10 border border-cs-blue/30 text-cs-blue text-sm">
                <span className="font-mono font-bold">{grade}</span>
                <span>— {leadingZeros} leading zeros</span>
              </div>
            )}

            {/* Full float with copy */}
            <div className="flex items-center gap-2 bg-cs-surface rounded-lg px-3 py-2">
              <span className="font-mono text-xs text-cs-text flex-1">{item.floatvalue.toFixed(20)}</span>
              <CopyButton text={item.floatvalue.toString()} />
            </div>
          </div>

          {/* Paint seed + pattern */}
          <div className="bg-cs-card border border-cs-border rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-cs-text">Pattern</h3>
            <div className="grid grid-cols-3 gap-3">
              <StatBox label="Paint Seed" value={String(item.paintseed)} mono />
              <StatBox label="Paint Index" value={String(item.paintindex)} mono />
              <StatBox label="Float Range" value={`${item.min.toFixed(2)} – ${item.max.toFixed(2)}`} mono />
            </div>
            {patternBlock && <div className="mt-2">{patternBlock}</div>}
          </div>

          {/* Stickers */}
          {item.stickers.length > 0 && (
            <div className="bg-cs-card border border-cs-border rounded-xl p-5">
              <h3 className="font-semibold text-cs-text mb-3">Stickers ({item.stickers.length})</h3>
              <div className="flex flex-wrap gap-3">
                {item.stickers.map((s) => (
                  <div key={s.slot} className="flex flex-col items-center gap-1">
                    <div className="w-16 h-16 bg-cs-surface rounded-lg flex items-center justify-center p-1.5">
                      <img
                        src={`https://community.fastly.steamstatic.com/economy/image/${s.icon_url}`}
                        alt={s.name}
                        className="w-full h-full object-contain"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                    </div>
                    <span className="text-[9px] text-cs-subtle text-center max-w-16 truncate">{s.name}</span>
                    {s.wear !== null && s.wear > 0 && (
                      <span className="text-[9px] font-mono text-cs-subtle">{(s.wear * 100).toFixed(0)}% worn</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CSFloat link */}
          <div className="flex justify-end">
            <a
              href={`https://csfloat.com/search?market_hash_name=${encodeURIComponent(item.full_item_name)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-cs-subtle hover:text-cs-orange transition-colors"
            >
              <ExternalLink size={14} />
              Find similar on CSFloat
            </a>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!item && !loading && !error && (
        <div className="text-center py-16 text-cs-subtle">
          <Search size={36} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Paste an inspect link above to analyze a skin's float and pattern.</p>
        </div>
      )}
    </div>
  )
}

function StatBox({
  label, value, color, mono, sub,
}: {
  label: string; value: string; color?: string; mono?: boolean; sub?: string
}) {
  return (
    <div className="bg-cs-surface rounded-lg p-3 text-center">
      <div className="text-[10px] text-cs-subtle uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-sm font-bold ${mono ? 'font-mono' : ''}`} style={{ color: color ?? '#e8e8f0' }}>{value}</div>
      {sub && <div className="text-[10px] text-cs-subtle mt-0.5">{sub}</div>}
    </div>
  )
}
