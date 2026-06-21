import axios from 'axios'
import { CSGO_API_BASE } from '../utils/constants'
import type { Skin, Collection } from '../types'

const cache: Record<string, unknown> = {}

async function fetchCached<T>(url: string): Promise<T> {
  if (cache[url]) return cache[url] as T
  const res = await axios.get<T>(url)
  cache[url] = res.data
  return res.data
}

export async function fetchAllSkins(): Promise<Skin[]> {
  return fetchCached<Skin[]>(`${CSGO_API_BASE}/skins.json`)
}

export async function fetchAllCollections(): Promise<Collection[]> {
  return fetchCached<Collection[]>(`${CSGO_API_BASE}/collections.json`)
}

export async function fetchSkinById(id: string): Promise<Skin | undefined> {
  const skins = await fetchAllSkins()
  return skins.find((s) => s.id === id)
}

export async function searchSkins(query: string): Promise<Skin[]> {
  const skins = await fetchAllSkins()
  const q = query.toLowerCase().trim()
  if (!q) return []
  return skins.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.weapon.name.toLowerCase().includes(q) ||
      (s.pattern?.name.toLowerCase().includes(q) ?? false),
  ).slice(0, 60)
}

export async function fetchSkinsByWeapon(weaponName: string): Promise<Skin[]> {
  const skins = await fetchAllSkins()
  return skins.filter((s) => s.weapon.name === weaponName)
}

export async function fetchSkinsByCollection(collectionId: string): Promise<Skin[]> {
  const skins = await fetchAllSkins()
  return skins.filter((s) => s.collections.some((c) => c.id === collectionId))
}

export async function fetchSkinsByRarity(rarityId: string): Promise<Skin[]> {
  const skins = await fetchAllSkins()
  return skins.filter((s) => s.rarity.id === rarityId)
}
