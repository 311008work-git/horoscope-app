import type { LocationCandidate } from '@/features/location/models/locationCandidate'
import type { GeocodingProvider } from '@/features/location/services/GeocodingProvider'
import { z } from 'zod'

const DEFAULT_BASE_URL = 'https://nominatim.openstreetmap.org'
const MINIMUM_REQUEST_INTERVAL = 1100
const responseSchema = z.array(z.object({
  osm_id: z.number(),
  osm_type: z.string(),
  display_name: z.string().min(1),
  lat: z.string().min(1).transform(Number).pipe(z.number().min(-90).max(90)),
  lon: z.string().min(1).transform(Number).pipe(z.number().min(-180).max(180)),
  address: z.object({
    city: z.string().optional(), town: z.string().optional(),
    village: z.string().optional(), municipality: z.string().optional(),
    county: z.string().optional(), state: z.string().optional(), country: z.string().optional(),
  }).optional(),
}))

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal?.throwIfAborted()
    const cancel = () => { clearTimeout(timer); reject(signal?.reason) }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel)
      resolve()
    }, ms)
    signal?.addEventListener('abort', cancel, { once: true })
  })
}

export class NominatimGeocodingProvider implements GeocodingProvider {
  constructor(private readonly baseUrl = import.meta.env.VITE_GEOCODING_BASE_URL ?? DEFAULT_BASE_URL) {}
  private readonly cache = new Map<string, LocationCandidate[]>()
  private lastRequestAt = -Infinity
  private queue: Promise<unknown> = Promise.resolve()

  async search(query: string, signal?: AbortSignal): Promise<LocationCandidate[]> {
    const task = this.queue.then(() => this.performSearch(query, signal))
    this.queue = task.catch(() => undefined)
    return task
  }

  private async performSearch(query: string, signal?: AbortSignal): Promise<LocationCandidate[]> {
    signal?.throwIfAborted()
    const normalizedQuery = query.trim().replace(/\s+/g, ' ')
    const cacheKey = normalizedQuery.toLocaleLowerCase('ja')
    const cached = this.cache.get(cacheKey)
    if (cached) return cached.map((candidate) => ({ ...candidate }))

    const elapsed = Date.now() - this.lastRequestAt
    if (elapsed < MINIMUM_REQUEST_INTERVAL) {
      await delay(MINIMUM_REQUEST_INTERVAL - elapsed, signal)
    }

    signal?.throwIfAborted()
    const url = new URL('search', this.baseUrl.replace(/\/+$/, '') + '/')
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('q', normalizedQuery)
    url.searchParams.set('limit', '5')
    url.searchParams.set('addressdetails', '1')
    url.searchParams.set('accept-language', 'ja')

    this.lastRequestAt = Date.now()
    const controller = new AbortController()
    const abort = () => controller.abort(signal?.reason)
    signal?.addEventListener('abort', abort, { once: true })
    const timeout = setTimeout(() => controller.abort(new DOMException('Search timed out', 'TimeoutError')), 15000)
    let raw: unknown
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal })
      if (!response.ok) throw new Error('Geocoding service unavailable')
      raw = await response.json()
    } finally {
      clearTimeout(timeout)
      signal?.removeEventListener('abort', abort)
    }

    signal?.throwIfAborted()
    const results = responseSchema.parse(raw)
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
    if (this.cache.size > 30) this.cache.delete(this.cache.keys().next().value!)
    return candidates.map((candidate) => ({ ...candidate }))
  }
}

// Keep the rate limit and cache across navigation within this browser tab.
export const geocodingProvider = new NominatimGeocodingProvider()
