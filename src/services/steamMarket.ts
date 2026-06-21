import axios from 'axios'
import { STEAM_API_BASE } from '../utils/constants'
import type { SteamPriceData } from '../types'

const priceCache: Record<string, { data: SteamPriceData; fetchedAt: number }> = {}
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

export async function fetchSteamPrice(marketHashName: string): Promise<SteamPriceData> {
  const cached = priceCache[marketHashName]
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) return cached.data

  try {
    const res = await axios.get<SteamPriceData>(
      `${STEAM_API_BASE}/market/priceoverview/`,
      {
        params: {
          appid: 730,
          currency: 1,
          market_hash_name: marketHashName,
        },
      },
    )
    const data = res.data
    priceCache[marketHashName] = { data, fetchedAt: Date.now() }
    return data
  } catch {
    return { success: false }
  }
}

export function wearToMarketSuffix(wear: string): string {
  const map: Record<string, string> = {
    'Factory New':    '(Factory New)',
    'Minimal Wear':   '(Minimal Wear)',
    'Field-Tested':   '(Field-Tested)',
    'Well-Worn':      '(Well-Worn)',
    'Battle-Scarred': '(Battle-Scarred)',
  }
  return map[wear] ?? ''
}

export function buildMarketHashName(weaponName: string, skinName: string, wear: string): string {
  const suffix = wearToMarketSuffix(wear)
  return `${weaponName} | ${skinName} ${suffix}`.trim()
}
