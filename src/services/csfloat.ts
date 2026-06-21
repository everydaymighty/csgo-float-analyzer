import axios from 'axios'
import { CSFLOAT_API_BASE } from '../utils/constants'
import type { CSFloatListing } from '../types'

const API_KEY_STORAGE = 'csfloat_api_key'

export function getApiKey(): string | null {
  return localStorage.getItem(API_KEY_STORAGE) || (import.meta.env.VITE_CSFLOAT_API_KEY as string | undefined) || null
}

export function setApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE, key)
}

export function clearApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE)
}

function headers() {
  const key = getApiKey()
  return key ? { Authorization: key } : {}
}

export interface ListingsParams {
  market_hash_name?: string
  min_float?: number
  max_float?: number
  min_price?: number
  max_price?: number
  type?: 'buy_now' | 'auction'
  sort_by?: 'price' | 'float' | 'created_at'
  order?: 'asc' | 'desc'
  limit?: number
  page?: number
  paint_seed?: number
}

export interface ListingsResponse {
  data: CSFloatListing[]
  count: number
}

export async function fetchListings(params: ListingsParams): Promise<ListingsResponse> {
  const key = getApiKey()
  if (!key) throw new Error('No CSFloat API key configured. Add your key in Settings.')

  const res = await axios.get<ListingsResponse>(`${CSFLOAT_API_BASE}/listings`, {
    params,
    headers: headers(),
  })
  return res.data
}

export async function fetchAnomalousListings(
  market_hash_name: string,
  minFloat: number,
  maxFloat: number,
  anomalyThreshold = 0.02,
): Promise<CSFloatListing[]> {
  const range = maxFloat - minFloat
  const lowMax = minFloat + range * anomalyThreshold
  const highMin = maxFloat - range * anomalyThreshold

  const [lowRes, highRes] = await Promise.allSettled([
    fetchListings({ market_hash_name, min_float: minFloat, max_float: lowMax, limit: 10, sort_by: 'float', order: 'asc' }),
    fetchListings({ market_hash_name, min_float: highMin, max_float: maxFloat, limit: 10, sort_by: 'float', order: 'desc' }),
  ])

  const results: CSFloatListing[] = []
  if (lowRes.status === 'fulfilled') results.push(...lowRes.value.data)
  if (highRes.status === 'fulfilled') results.push(...highRes.value.data)
  return results
}
