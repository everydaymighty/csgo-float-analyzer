import type { RarityId, GreyBaseSkin } from '../types'

export const WEAR_RANGES = [
  { code: 'FN' as const, label: 'Factory New',    min: 0.00, max: 0.07, color: '#22c55e' },
  { code: 'MW' as const, label: 'Minimal Wear',   min: 0.07, max: 0.15, color: '#86efac' },
  { code: 'FT' as const, label: 'Field-Tested',   min: 0.15, max: 0.37, color: '#fbbf24' },
  { code: 'WW' as const, label: 'Well-Worn',      min: 0.37, max: 0.44, color: '#f97316' },
  { code: 'BS' as const, label: 'Battle-Scarred', min: 0.44, max: 1.00, color: '#ef4444' },
] as const

export const RARITY_META: Record<RarityId, { label: string; color: string; short: string; glowClass: string }> = {
  rarity_default:          { label: 'Consumer Grade',   color: '#b0b0b0', short: 'CG',  glowClass: 'rarity-glow-consumer'   },
  rarity_common_weapon:    { label: 'Consumer Grade',   color: '#b0b0b0', short: 'CG',  glowClass: 'rarity-glow-consumer'   },
  rarity_uncommon_weapon:  { label: 'Industrial Grade', color: '#5e98d9', short: 'IG',  glowClass: 'rarity-glow-industrial' },
  rarity_rare_weapon:      { label: 'Mil-Spec Grade',   color: '#4b69ff', short: 'MS',  glowClass: 'rarity-glow-milspec'    },
  rarity_mythical_weapon:  { label: 'Restricted',       color: '#8847ff', short: 'R',   glowClass: 'rarity-glow-restricted' },
  rarity_legendary_weapon: { label: 'Classified',       color: '#d32ce6', short: 'CL',  glowClass: 'rarity-glow-classified' },
  rarity_ancient_weapon:   { label: 'Covert',           color: '#eb4b4b', short: 'CV',  glowClass: 'rarity-glow-covert'    },
  rarity_ancient:          { label: 'Extraordinary',    color: '#eb4b4b', short: 'EX',  glowClass: 'rarity-glow-covert'    },
  rarity_contraband:       { label: 'Contraband',       color: '#e4ae39', short: '★',   glowClass: 'rarity-glow-contraband' },
  rarity_contraband_weapon:{ label: 'Contraband',       color: '#e4ae39', short: '★',   glowClass: 'rarity-glow-contraband' },
}

export const WEAPON_CLASSES: Record<string, string[]> = {
  'Rifles':    ['AK-47','M4A4','M4A1-S','AWP','FAMAS','Galil AR','AUG','SG 553','SSG 08','G3SG1','SCAR-20'],
  'Pistols':   ['Desert Eagle','Glock-18','USP-S','P2000','Five-SeveN','Tec-9','CZ75-Auto','Dual Berettas','P250','R8 Revolver'],
  'SMGs':      ['MP9','MAC-10','MP7','MP5-SD','PP-Bizon','P90','UMP-45'],
  'Heavy':     ['Nova','XM1014','Sawed-Off','MAG-7','M249','Negev'],
  'Knives':    ['Karambit','M9 Bayonet','Butterfly Knife','Bayonet','Flip Knife','Gut Knife','Falchion Knife','Shadow Daggers','Bowie Knife','Ursus Knife','Navaja Knife','Stiletto Knife','Talon Knife','Classic Knife','Paracord Knife','Survival Knife','Nomad Knife','Skeleton Knife'],
  'Gloves':    ['Sport Gloves','Specialist Gloves','Moto Gloves','Bloodhound Gloves','Hand Wraps','Hydra Gloves','Driver Gloves','Broken Fang Gloves'],
}

// Pattern rarity data for key skins
export const CASE_HARDENED_SEEDS: Record<string, { seed: number; tier: string; color: string; mult: number }[]> = {
  'AK-47': [
    { seed: 387, tier: 'Blue Gem', color: '#4a9eff', mult: 500 },
    { seed: 955, tier: 'Blue Gem', color: '#4a9eff', mult: 480 },
    { seed: 670, tier: 'Blue Gem', color: '#4a9eff', mult: 450 },
    { seed: 321, tier: 'Blue Gem', color: '#4a9eff', mult: 400 },
    { seed: 179, tier: 'Blue Gem', color: '#4a9eff', mult: 380 },
    { seed: 661, tier: 'Scar Pattern', color: '#c0a030', mult: 150 },
    { seed: 817, tier: 'Tier 1 Blue', color: '#6ab0ff', mult: 80 },
    { seed: 760, tier: 'Tier 1 Blue', color: '#6ab0ff', mult: 75 },
  ],
  'Karambit': [
    { seed: 387, tier: 'Blue Gem', color: '#4a9eff', mult: 800 },
    { seed: 797, tier: 'Blue Gem', color: '#4a9eff', mult: 750 },
    { seed: 469, tier: 'Blue Gem', color: '#4a9eff', mult: 700 },
  ],
  'Butterfly Knife': [
    { seed: 555, tier: 'Blue Gem', color: '#4a9eff', mult: 600 },
    { seed: 363, tier: 'Blue Gem', color: '#4a9eff', mult: 580 },
  ],
  'M9 Bayonet': [
    { seed: 592, tier: 'Blue Gem', color: '#4a9eff', mult: 650 },
    { seed: 10,  tier: 'Blue Gem', color: '#4a9eff', mult: 620 },
  ],
}

export const DOPPLER_PHASES: Record<number, { phase: string; color: string; mult: number }> = {
  // Paint index determines doppler phase for knives - phase is determined by paint_seed
  // This is a rough approximation; actual phase is determined server-side
  // Phases 1-4 + special phases (Ruby, Sapphire, Black Pearl, Emerald)
}

export const FADE_WEAPONS = [
  'Karambit', 'M9 Bayonet', 'Bayonet', 'Flip Knife', 'Gut Knife',
  'Falchion Knife', 'Shadow Daggers', 'Bowie Knife', 'Ursus Knife',
  'Navaja Knife', 'Stiletto Knife', 'Talon Knife', 'AWP', 'Five-SeveN',
]

export const MARBLE_FADE_WEAPONS = [
  'Karambit', 'M9 Bayonet', 'Bayonet', 'Flip Knife', 'Gut Knife',
  'Falchion Knife', 'Shadow Daggers', 'Bowie Knife', 'Ursus Knife',
  'Stiletto Knife', 'Talon Knife',
]

// Consumer & Industrial Grade skins with interesting pattern/float behavior
export const GREY_BASE_SKINS: GreyBaseSkin[] = [
  {
    name: 'AK-47 | Safari Mesh',
    market_hash_name: 'AK-47 | Safari Mesh',
    weapon: 'AK-47',
    pattern_type: 'Mesh / Camo',
    interesting_ranges: [
      { label: 'Ultra Clean FN', min: 0.00, max: 0.01, note: 'Mesh is crisp and uniform — very little wear visible' },
      { label: 'Mid Wear Transition', min: 0.35, max: 0.40, note: 'Mesh begins to dissolve visually at this boundary' },
      { label: 'Max BS', min: 0.95, max: 1.00, note: 'Near fully worn — texture becomes abstract' },
    ],
    notable_seeds: [
      { seed: 0, label: 'Standard', description: 'Default mesh orientation' },
      { seed: 500, label: 'Offset Mesh', description: 'Mesh pattern shifted — noticeable on barrel' },
    ],
  },
  {
    name: 'AWP | Safari Mesh',
    market_hash_name: 'AWP | Safari Mesh',
    weapon: 'AWP',
    pattern_type: 'Mesh / Camo',
    interesting_ranges: [
      { label: 'Ultra Clean FN', min: 0.00, max: 0.01, note: 'Exceptional visual clarity on scope housing' },
      { label: 'Max BS', min: 0.92, max: 1.00, note: 'Scope housing heavily worn' },
    ],
    notable_seeds: [],
  },
  {
    name: 'AK-47 | Sand Dune',
    market_hash_name: 'AK-47 | Sand Dune (Field-Tested)',
    weapon: 'AK-47',
    pattern_type: 'Solid Tone',
    interesting_ranges: [
      { label: 'Low FT Boundary', min: 0.15, max: 0.17, note: 'Almost looks Minimal Wear despite FT designation' },
    ],
    notable_seeds: [],
  },
  {
    name: 'Glock-18 | Sand Dune',
    market_hash_name: 'Glock-18 | Sand Dune',
    weapon: 'Glock-18',
    pattern_type: 'Solid Tone',
    interesting_ranges: [
      { label: 'FN Range', min: 0.00, max: 0.07, note: 'Clean sandy tone — sought by collectors for base skin runs' },
    ],
    notable_seeds: [],
  },
  {
    name: 'M4A4 | Urban DDPAT',
    market_hash_name: 'M4A4 | Urban DDPAT',
    weapon: 'M4A4',
    pattern_type: 'DDPAT Digital',
    interesting_ranges: [
      { label: 'FN Camo Clarity', min: 0.00, max: 0.07, note: 'Digital camo pixels are sharp and defined' },
      { label: 'BS Pixel Blur', min: 0.70, max: 1.00, note: 'Pixels smear — interesting abstract look' },
    ],
    notable_seeds: [
      { seed: 700, label: 'Dense Pixel', description: 'DDPAT grid appears more tightly packed on receiver' },
    ],
  },
  {
    name: 'USP-S | Urban Hazard',
    market_hash_name: 'USP-S | Urban Hazard',
    weapon: 'USP-S',
    pattern_type: 'DDPAT Digital',
    interesting_ranges: [
      { label: 'FN Clean', min: 0.00, max: 0.07, note: 'One of the cleanest base-grade pistols at FN' },
    ],
    notable_seeds: [],
  },
  {
    name: 'P250 | Sand Dune',
    market_hash_name: 'P250 | Sand Dune',
    weapon: 'P250',
    pattern_type: 'Solid Tone',
    interesting_ranges: [
      { label: 'FN Range', min: 0.00, max: 0.07, note: 'Prized for base-skin completionist collections' },
    ],
    notable_seeds: [],
  },
]

export const CSGO_API_BASE = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en'
export const CSFLOAT_API_BASE = '/csfloat-api/api/v1'
export const STEAM_API_BASE = '/steam-api'
