import type { LocationCandidate } from '@/features/location/models/locationCandidate'
import type { GeocodingProvider } from '@/features/location/services/GeocodingProvider'

type NominatimResult = {
  osm_id: number
  osm_type: string
  display_name: string
  lat: string
  lon: string
  address?: {
    city?: string
    town?: string
    village?: string
    municipality?: string
    county?: string
    state?: string
    country?: string
  }
}

const DEFAULT_BASE_URL = 'https://nominatim.openstreetmap.org'
const MINIMUM_REQUEST_INTERVAL = 1100

export class NominatimGeocodingProvider implements GeocodingProvider {
  private readonly baseUrl = import.meta.env.VITE_GEOCODING_BASE_URL ?? DEFAULT_BASE_URL
  private readonly cache = new Map<string, LocationCandidate[]>()
  private lastRequestAt = 0

  async search(query: string, signal?: AbortSignal): Promise<LocationCandidate[]> {
    const normalizedQuery = query.trim().replace(/\s+/g, ' ')
    const cacheKey = normalizedQuery.toLocaleLowerCase('ja')
    const cached = this.cache.get(cacheKey)
    if (cached) return cached.map((candidate) => ({ ...candidate }))

    const elapsed = Date.now() - this.lastRequestAt
    if (elapsed < MINIMUM_REQUEST_INTERVAL) {
      await new Promise<void>((resolve) => setTimeout(resolve, MINIMUM_REQUEST_INTERVAL - elapsed))
    }

    const url = new URL('/search', this.baseUrl)
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('q', normalizedQuery)
    url.searchParams.set('limit', '5')
    url.searchParams.set('addressdetails', '1')
    url.searchParams.set('accept-language', 'ja')

    this.lastRequestAt = Date.now()
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal,
    })

    if (!response.ok) {
      throw new Error(`Geocoding request failed with status ${response.status}.`)
    }

    const results = (await response.json()) as NominatimResult[]
    const candidates = results
      .map((result): LocationCandidate | null => {
        const latitude = Number(result.lat)
        const longitude = Number(result.lon)
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null

        const address = result.address
        return {
          id: `${result.osm_type}:${result.osm_id}`,
          displayName: result.display_name,
          city:
            address?.city ??
            address?.town ??
            address?.village ??
            address?.municipality ??
            address?.county ??
            null,
          region: address?.state ?? null,
          country: address?.country ?? '',
          latitude,
          longitude,
          timeZone: null,
        }
      })
      .filter((candidate): candidate is LocationCandidate => candidate !== null)

    this.cache.set(cacheKey, candidates)
    return candidates.map((candidate) => ({ ...candidate }))
  }
}
