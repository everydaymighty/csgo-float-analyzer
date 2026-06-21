import { WEAR_RANGES } from './constants'
import type { FloatAnalysis, WearTier, WearCode } from '../types'

export function getWearFromFloat(float: number): { wear: WearTier; code: WearCode; color: string } {
  for (const w of WEAR_RANGES) {
    if (float >= w.min && float < w.max) {
      return { wear: w.label, code: w.code, color: w.color }
    }
  }
  // Exactly 1.0 = BS
  return { wear: 'Battle-Scarred', code: 'BS', color: '#ef4444' }
}

// Returns 0–100: where this float sits within all achievable floats for this skin
export function getOverallPercentile(float: number, minFloat: number, maxFloat: number): number {
  if (maxFloat <= minFloat) return 50
  return ((float - minFloat) / (maxFloat - minFloat)) * 100
}

// Returns 0–100: position within the wear tier the float lands in
export function getWearPercentile(float: number, minFloat: number, maxFloat: number): number {
  const { code } = getWearFromFloat(float)
  const wearRange = WEAR_RANGES.find((w) => w.code === code)!

  const effectiveMin = Math.max(minFloat, wearRange.min)
  const effectiveMax = Math.min(maxFloat, wearRange.max)

  if (effectiveMax <= effectiveMin) return 50
  return ((float - effectiveMin) / (effectiveMax - effectiveMin)) * 100
}

// 0–100 rarity score (higher = rarer). Peaks at both ends of the float range.
export function getRarityScore(float: number, minFloat: number, maxFloat: number): number {
  const overall = getOverallPercentile(float, minFloat, maxFloat) / 100

  // Parabolic rarity: 0% or 100% percentile → score 100; 50% → score 0
  const distFromEdge = Math.min(overall, 1 - overall)
  const score = Math.round((1 - distFromEdge * 2) ** 3 * 100)
  return Math.max(0, Math.min(100, score))
}

export function getRarityLabel(score: number): string {
  if (score >= 95) return 'Legendary'
  if (score >= 85) return 'Extraordinary'
  if (score >= 70) return 'Very Rare'
  if (score >= 50) return 'Rare'
  if (score >= 30) return 'Uncommon'
  return 'Common'
}

export function getRarityColor(score: number): string {
  if (score >= 95) return '#ffd700'
  if (score >= 85) return '#e4ae39'
  if (score >= 70) return '#eb4b4b'
  if (score >= 50) return '#8847ff'
  if (score >= 30) return '#4b69ff'
  return '#5e98d9'
}

export function isAnomalousFloat(float: number, minFloat: number, maxFloat: number): boolean {
  const range = maxFloat - minFloat
  if (range === 0) return false
  const relPos = (float - minFloat) / range
  return relPos < 0.01 || relPos > 0.99
}

export function getAnomalyType(float: number, minFloat: number, maxFloat: number): string | null {
  const range = maxFloat - minFloat
  if (range === 0) return null
  const relPos = (float - minFloat) / range
  if (relPos < 0.005) return 'Low-Tier Record'
  if (relPos < 0.01) return 'Near-Minimum Float'
  if (relPos > 0.995) return 'High-Tier Record'
  if (relPos > 0.99) return 'Near-Maximum Float'
  return null
}

export function analyzeFloat(
  float: number,
  minFloat: number,
  maxFloat: number,
): FloatAnalysis {
  const { wear, code, color: _c } = getWearFromFloat(float)
  const percentileInWear = getWearPercentile(float, minFloat, maxFloat)
  const percentileOverall = getOverallPercentile(float, minFloat, maxFloat)
  const rarityScore = getRarityScore(float, minFloat, maxFloat)
  const isAnomalous = isAnomalousFloat(float, minFloat, maxFloat)
  const anomalyType = getAnomalyType(float, minFloat, maxFloat)
  const label = getRarityLabel(rarityScore)

  return {
    float,
    wear,
    wearCode: code,
    percentileInWear,
    percentileOverall,
    rarityScore,
    isAnomalous,
    anomalyType,
    label,
  }
}

export function formatFloat(float: number, decimals = 10): string {
  return float.toFixed(decimals)
}

export function getFloatGrade(float: number): string {
  const decimals = float.toString().replace('0.', '').replace(/0+$/, '')
  if (decimals.startsWith('0000')) return 'S-Tier'
  if (decimals.startsWith('000')) return 'A-Tier'
  if (decimals.startsWith('00')) return 'B-Tier'
  return 'Standard'
}

// How many decimal zeros follow the decimal point (higher = more impressive for low floats)
export function countLeadingZeros(float: number): number {
  if (float === 0) return Infinity
  const str = float.toFixed(20).replace('0.', '')
  let count = 0
  for (const ch of str) {
    if (ch === '0') count++
    else break
  }
  return count
}
