import type { LocationCandidate } from '@/features/location/models/locationCandidate'

export interface GeocodingProvider {
  search(query: string, signal?: AbortSignal): Promise<LocationCandidate[]>
}
