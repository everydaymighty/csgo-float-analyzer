import { useQuery } from '@tanstack/react-query'
import { fetchAllSkins, fetchAllCollections, searchSkins, fetchSkinsByWeapon } from '../services/skinApi'
import { fetchListings } from '../services/csfloat'
import { fetchSteamPrice } from '../services/steamMarket'
import type { ListingsParams } from '../services/csfloat'

export function useAllSkins() {
  return useQuery({
    queryKey: ['skins'],
    queryFn: fetchAllSkins,
    staleTime: 10 * 60 * 1000,
  })
}

export function useCollections() {
  return useQuery({
    queryKey: ['collections'],
    queryFn: fetchAllCollections,
    staleTime: 10 * 60 * 1000,
  })
}

export function useSearch(query: string) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => searchSkins(query),
    enabled: query.length > 1,
    staleTime: 2 * 60 * 1000,
  })
}

export function useSkinsByWeapon(weaponName: string) {
  return useQuery({
    queryKey: ['skinsByWeapon', weaponName],
    queryFn: () => fetchSkinsByWeapon(weaponName),
    enabled: !!weaponName,
    staleTime: 10 * 60 * 1000,
  })
}

export function useCSFloatListings(params: ListingsParams, enabled = true) {
  return useQuery({
    queryKey: ['csfloat', params],
    queryFn: () => fetchListings(params),
    enabled: enabled && !!params.market_hash_name,
    staleTime: 60 * 1000,
    retry: 1,
  })
}

export function useSteamPrice(marketHashName: string, enabled = true) {
  return useQuery({
    queryKey: ['steamPrice', marketHashName],
    queryFn: () => fetchSteamPrice(marketHashName),
    enabled: enabled && !!marketHashName,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })
}
