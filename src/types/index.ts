export type WearTier = 'Factory New' | 'Minimal Wear' | 'Field-Tested' | 'Well-Worn' | 'Battle-Scarred'
export type WearCode = 'FN' | 'MW' | 'FT' | 'WW' | 'BS'

export type RarityId =
  | 'rarity_default'
  | 'rarity_common_weapon'
  | 'rarity_uncommon_weapon'
  | 'rarity_rare_weapon'
  | 'rarity_mythical_weapon'
  | 'rarity_legendary_weapon'
  | 'rarity_ancient_weapon'
  | 'rarity_ancient'
  | 'rarity_contraband'
  | 'rarity_contraband_weapon'

export interface Rarity {
  id: RarityId
  name: string
  color: string
}

export interface Weapon {
  id: string
  name: string
}

export interface WearImage {
  wear_rating: number
  image: string
}

export interface Collection {
  id: string
  name: string
  image: string
  contains?: Array<{ id: string; name: string; rarity: { id: string; name: string; color: string }; image: string }>
}

export interface Skin {
  id: string
  name: string
  description: string
  weapon: Weapon
  category: { id: string; name: string }
  pattern: { id: string; name: string } | null
  min_float: number
  max_float: number
  rarity: Rarity
  stattrak: boolean
  souvenir: boolean
  paint_index: number | null
  wears: WearImage[]
  collections: Collection[]
  crates: { id: string; name: string; image: string }[]
  image: string
}

export interface CSFloatListing {
  id: string
  market_hash_name: string
  item: {
    asset_id: string
    def_index: number
    paint_index: number
    paint_seed: number
    float_value: number
    icon_url: string
    d_param: string
    is_stattrak: boolean
    is_souvenir: boolean
    rarity: number
    quality: number
    market_hash_name: string
    wear_name: string
    description: string
    collection: string
    stickers: CSFloatSticker[]
    tradable: number
    min_float?: number
    max_float?: number
  }
  price: number
  type: 'buy_now' | 'auction'
  seller: {
    steam_id?: string
    username: string
    avatar: string
    stall_public: boolean
    online?: boolean
    flags?: { verified: boolean; steam_banned: boolean }
  }
  reference?: {
    base_price: number
    predicted_price: number
    quantity: number
    last_updated: string
  }
  created_at: string
  expires_at: string
}

export interface CSFloatSticker {
  sticker_id: number
  slot: number
  icon_url: string
  name: string
  wear: number | null
}

export interface SteamPriceData {
  success: boolean
  lowest_price?: string
  median_price?: string
  volume?: string
}

export interface FloatAnalysis {
  float: number
  wear: WearTier
  wearCode: WearCode
  percentileInWear: number
  percentileOverall: number
  rarityScore: number
  isAnomalous: boolean
  anomalyType: string | null
  label: string
}

export interface PatternInfo {
  seed: number
  tier: string
  tierColor: string
  description: string
  estimatedMultiplier: number
}

export interface GreyBaseSkin {
  name: string
  market_hash_name: string
  weapon: string
  pattern_type: string
  interesting_ranges: { label: string; min: number; max: number; note: string }[]
  notable_seeds: { seed: number; label: string; description: string }[]
}
