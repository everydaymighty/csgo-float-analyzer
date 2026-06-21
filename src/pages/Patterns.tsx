import { useState, useMemo } from 'react'
import {
  getCaseHardenedInfo,
  getFadePercentage,
  getFadeTier,
  getMarbleFadePattern,
  getDopplerPhase,
  DOPPLER_PHASE_DATA,
  getTigerToothPattern,
  type DopplerPhase,
} from '../utils/patternRarity'
import { CASE_HARDENED_SEEDS } from '../utils/constants'

type Tab = 'case_hardened' | 'fade' | 'marble_fade' | 'doppler' | 'tiger'

const TABS: { id: Tab; label: string }[] = [
  { id: 'case_hardened', label: 'Case Hardened' },
  { id: 'fade',          label: 'Fade'          },
  { id: 'marble_fade',   label: 'Marble Fade'   },
  { id: 'doppler',       label: 'Doppler'        },
  { id: 'tiger',         label: 'Tiger Tooth'    },
]

const CH_WEAPONS = ['AK-47', 'Karambit', 'Butterfly Knife', 'M9 Bayonet']
const DOPPLER_WEAPONS = ['Karambit', 'M9 Bayonet', 'Butterfly Knife', 'Bayonet', 'Flip Knife', 'Gut Knife']
const FADE_WEAPONS = ['Karambit', 'M9 Bayonet', 'AWP', 'Five-SeveN', 'Flip Knife']
const TIGER_WEAPONS = ['Karambit', 'M9 Bayonet', 'Butterfly Knife']

function getSeedColor(tab: Tab, seed: number, weapon: string, isGamma: boolean): string {
  if (tab === 'case_hardened') {
    const info = getCaseHardenedInfo(weapon, seed)
    return info.tierColor
  }
  if (tab === 'fade') {
    const pct = getFadePercentage(seed, weapon)
    const tier = getFadeTier(pct)
    return tier.color
  }
  if (tab === 'marble_fade') {
    return getMarbleFadePattern(seed).color
  }
  if (tab === 'doppler') {
    const phase = getDopplerPhase(seed, isGamma)
    return DOPPLER_PHASE_DATA[phase].color
  }
  if (tab === 'tiger') {
    return getTigerToothPattern(seed).color
  }
  return '#444'
}

function getSeedLabel(tab: Tab, seed: number, weapon: string, isGamma: boolean): string {
  if (tab === 'case_hardened') return getCaseHardenedInfo(weapon, seed).tier
  if (tab === 'fade') { const p = getFadePercentage(seed, weapon); return getFadeTier(p).tier }
  if (tab === 'marble_fade') return getMarbleFadePattern(seed).pattern
  if (tab === 'doppler') return getDopplerPhase(seed, isGamma)
  if (tab === 'tiger') return getTigerToothPattern(seed).label
  return ''
}

export default function Patterns() {
  const [tab, setTab] = useState<Tab>('case_hardened')
  const [selectedSeed, setSelectedSeed] = useState(387)
  const [weapon, setWeapon] = useState('AK-47')
  const [isGamma, setIsGamma] = useState(false)
  const [seedInput, setSeedInput] = useState('387')

  const weapons =
    tab === 'case_hardened' ? CH_WEAPONS :
    tab === 'doppler' ? DOPPLER_WEAPONS :
    tab === 'fade' ? FADE_WEAPONS :
    tab === 'tiger' ? TIGER_WEAPONS :
    ['Karambit', 'M9 Bayonet', 'Butterfly Knife']

  // Precompute all 1000 seed colors
  const seedColors = useMemo(() => {
    return Array.from({ length: 1000 }, (_, i) => getSeedColor(tab, i, weapon, isGamma))
  }, [tab, weapon, isGamma])

  function handleTabChange(t: Tab) {
    setTab(t)
    const defaultWeapon =
      t === 'case_hardened' ? 'AK-47' :
      t === 'doppler' ? 'Karambit' :
      t === 'fade' ? 'Karambit' :
      t === 'tiger' ? 'Karambit' : 'Karambit'
    setWeapon(defaultWeapon)
  }

  function commitSeedInput() {
    const n = parseInt(seedInput)
    if (!isNaN(n) && n >= 0 && n <= 999) setSelectedSeed(n)
  }

  const selectedColor = getSeedColor(tab, selectedSeed, weapon, isGamma)
  const selectedLabel = getSeedLabel(tab, selectedSeed, weapon, isGamma)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-cs-text">Pattern Viewer</h1>
        <p className="text-cs-subtle text-sm mt-1">All 1000 paint seeds visualized. Click any cell to inspect.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-cs-card border border-cs-border rounded-xl p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTabChange(t.id)}
            className={`flex-1 px-2 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-cs-orange text-white' : 'text-cs-subtle hover:text-cs-text'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-cs-subtle">Weapon</label>
          <select
            value={weapon}
            onChange={(e) => setWeapon(e.target.value)}
            className="bg-cs-surface border border-cs-border rounded-lg px-3 py-1.5 text-sm text-cs-text focus:outline-none focus:border-cs-orange/60"
          >
            {weapons.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>

        {tab === 'doppler' && (
          <label className="flex items-center gap-2 text-sm text-cs-subtle cursor-pointer">
            <input
              type="checkbox"
              checked={isGamma}
              onChange={(e) => setIsGamma(e.target.checked)}
              className="accent-cs-orange"
            />
            Gamma Doppler
          </label>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <label className="text-xs text-cs-subtle">Jump to seed</label>
          <input
            type="number"
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
            onBlur={commitSeedInput}
            onKeyDown={(e) => e.key === 'Enter' && commitSeedInput()}
            min={0}
            max={999}
            className="w-20 bg-cs-surface border border-cs-border rounded-lg px-2 py-1.5 text-sm font-mono text-cs-text focus:outline-none focus:border-cs-orange/60"
          />
        </div>
      </div>

      {/* Main layout: grid + detail side by side */}
      <div className="flex gap-4 items-start">
        {/* Seed grid */}
        <div className="bg-cs-card border border-cs-border rounded-xl p-3 flex-1 min-w-0">
          <div className="text-[10px] text-cs-subtle mb-2">Seeds 0–999 — click to inspect</div>
          <div
            className="grid gap-px"
            style={{ gridTemplateColumns: 'repeat(40, 1fr)' }}
          >
            {seedColors.map((color, seed) => (
              <button
                key={seed}
                onClick={() => { setSelectedSeed(seed); setSeedInput(String(seed)) }}
                title={`Seed #${seed}`}
                className="aspect-square rounded-sm transition-transform hover:scale-150 hover:z-10 relative"
                style={{
                  background: color,
                  opacity: seed === selectedSeed ? 1 : 0.75,
                  outline: seed === selectedSeed ? `2px solid white` : 'none',
                  outlineOffset: '1px',
                }}
              />
            ))}
          </div>

          {/* Legend */}
          <Legend tab={tab} weapon={weapon} isGamma={isGamma} />
        </div>

        {/* Detail panel */}
        <div className="w-72 shrink-0 space-y-3">
          {/* Selected seed result */}
          <div
            className="rounded-xl p-5"
            style={{ background: `${selectedColor}12`, border: `1px solid ${selectedColor}40` }}
          >
            <div className="text-[10px] uppercase tracking-wider font-semibold mb-1" style={{ color: selectedColor }}>
              Seed #{selectedSeed}
            </div>
            <div className="text-2xl font-bold mb-1" style={{ color: selectedColor }}>
              {selectedLabel}
            </div>
            <DetailBody tab={tab} seed={selectedSeed} weapon={weapon} isGamma={isGamma} color={selectedColor} />
          </div>

          {/* Notable seeds for this weapon */}
          <NotableSeeds tab={tab} weapon={weapon} selectedSeed={selectedSeed} onSelect={(s) => { setSelectedSeed(s); setSeedInput(String(s)) }} />
        </div>
      </div>
    </div>
  )
}

function DetailBody({ tab, seed, weapon, isGamma, color }: { tab: Tab; seed: number; weapon: string; isGamma: boolean; color: string }) {
  if (tab === 'case_hardened') {
    const info = getCaseHardenedInfo(weapon, seed)
    return (
      <div className="space-y-1 mt-2">
        <p className="text-xs text-cs-subtle">{info.description}</p>
        {info.estimatedMultiplier > 1 && (
          <p className="text-xs font-mono" style={{ color }}>~{info.estimatedMultiplier}× price multiplier</p>
        )}
      </div>
    )
  }
  if (tab === 'fade') {
    const pct = getFadePercentage(seed, weapon)
    const tier = getFadeTier(pct)
    return (
      <div className="space-y-2 mt-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-3 rounded-full overflow-hidden bg-cs-surface">
            <div className="h-full rounded-full" style={{
              width: `${pct}%`,
              background: 'linear-gradient(to right, #4a9eff, #a855f7, #f97316)',
            }} />
          </div>
          <span className="text-sm font-bold font-mono" style={{ color }}>{pct}%</span>
        </div>
        <p className="text-xs text-cs-subtle">{tier.tier}</p>
        {tier.mult > 1 && <p className="text-xs font-mono" style={{ color }}>~{tier.mult}× multiplier</p>}
      </div>
    )
  }
  if (tab === 'marble_fade') {
    const mf = getMarbleFadePattern(seed)
    return (
      <div className="space-y-1 mt-2">
        <p className="text-xs text-cs-subtle">{mf.description}</p>
        {mf.mult > 1 && <p className="text-xs font-mono" style={{ color }}>~{mf.mult}× multiplier</p>}
      </div>
    )
  }
  if (tab === 'doppler') {
    const phase = getDopplerPhase(seed, isGamma)
    const d = DOPPLER_PHASE_DATA[phase]
    return (
      <div className="space-y-1 mt-2">
        <p className="text-xs text-cs-subtle">{d.description}</p>
        {d.mult > 1 && <p className="text-xs font-mono" style={{ color }}>~{d.mult}× multiplier</p>}
      </div>
    )
  }
  if (tab === 'tiger') {
    const p = getTigerToothPattern(seed)
    return (
      <div className="mt-2">
        {p.mult > 1 && <p className="text-xs font-mono" style={{ color }}>~{p.mult}× multiplier</p>}
      </div>
    )
  }
  return null
}

function Legend({ tab, weapon, isGamma }: { tab: Tab; weapon: string; isGamma: boolean }) {
  const entries = useMemo(() => {
    if (tab === 'case_hardened') {
      return [
        { color: '#4a9eff', label: 'Blue Gem'   },
        { color: '#6ab0ff', label: 'High Blue'  },
        { color: '#82a8e0', label: 'Mid Blue'   },
        { color: '#b0b0b0', label: 'Standard'   },
      ]
    }
    if (tab === 'fade') {
      return [
        { color: '#ffd700', label: '100% Full Fade' },
        { color: '#e4ae39', label: '97–99%'         },
        { color: '#eb4b4b', label: '93–97%'         },
        { color: '#8847ff', label: '88–93%'         },
        { color: '#4b69ff', label: '80–88%'         },
      ]
    }
    if (tab === 'marble_fade') {
      return [
        { color: '#ffd700', label: 'Fire & Ice' },
        { color: '#f97316', label: 'Fire'        },
        { color: '#60a5fa', label: 'Ice'         },
        { color: '#b0b0b0', label: 'Standard'    },
      ]
    }
    if (tab === 'doppler') {
      const phases = isGamma
        ? ['Emerald', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'] as DopplerPhase[]
        : ['Black Pearl', 'Ruby', 'Sapphire', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'] as DopplerPhase[]
      return phases.map((p) => ({ color: DOPPLER_PHASE_DATA[p].color, label: p }))
    }
    if (tab === 'tiger') {
      return [
        { color: '#e4ae39', label: 'Max Stripes'  },
        { color: '#f97316', label: 'High Stripes' },
        { color: '#b0b0b0', label: 'Standard'     },
      ]
    }
    return []
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, weapon, isGamma])

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 pt-3 border-t border-cs-border">
      {entries.map((e) => (
        <div key={e.label} className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm" style={{ background: e.color }} />
          <span className="text-[10px] text-cs-subtle">{e.label}</span>
        </div>
      ))}
    </div>
  )
}

function NotableSeeds({ tab, weapon, selectedSeed, onSelect }: {
  tab: Tab; weapon: string; selectedSeed: number; onSelect: (s: number) => void
}) {
  const seeds = useMemo(() => {
    if (tab === 'case_hardened') {
      return (CASE_HARDENED_SEEDS[weapon] ?? []).map((s) => ({
        seed: s.seed, label: s.tier, color: s.color, sub: `~${s.mult}×`,
      }))
    }
    if (tab === 'doppler') {
      // Show special phase seeds
      return [
        { seed: 0,   label: 'Black Pearl', color: DOPPLER_PHASE_DATA['Black Pearl'].color, sub: '~25×' },
        { seed: 1,   label: 'Ruby',        color: DOPPLER_PHASE_DATA['Ruby'].color,        sub: '~15×' },
        { seed: 6,   label: 'Sapphire',    color: DOPPLER_PHASE_DATA['Sapphire'].color,    sub: '~20×' },
      ]
    }
    if (tab === 'marble_fade') {
      return [412, 784, 521, 63, 225].map((s) => ({
        seed: s, label: 'Fire & Ice', color: '#ffd700', sub: '~30×',
      }))
    }
    if (tab === 'fade') {
      // Seeds near max fade
      return [995, 994, 993, 992, 991].map((s) => {
        const pct = getFadePercentage(s, weapon)
        const tier = getFadeTier(pct)
        return { seed: s, label: `${pct}%`, color: tier.color, sub: `~${tier.mult}×` }
      })
    }
    return []
  }, [tab, weapon])

  if (seeds.length === 0) return null

  return (
    <div className="bg-cs-card border border-cs-border rounded-xl p-4">
      <div className="text-xs font-semibold text-cs-text mb-2">Notable Seeds</div>
      <div className="space-y-1.5">
        {seeds.map(({ seed, label, color, sub }) => (
          <button
            key={seed}
            onClick={() => onSelect(seed)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all hover:bg-cs-muted/30 text-left"
            style={{
              background: seed === selectedSeed ? `${color}15` : '#16161e',
              border: `1px solid ${seed === selectedSeed ? color : '#24242f'}55`,
            }}
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
              <span className="font-mono text-xs text-cs-text">#{seed}</span>
              <span className="text-xs font-semibold" style={{ color }}>{label}</span>
            </div>
            <span className="text-[10px] text-cs-subtle font-mono">{sub}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
