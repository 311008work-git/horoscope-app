import { z } from 'zod'
import type { LocationCandidate } from '@/features/location/models/locationCandidate'
import type { GeocodingProvider } from '@/features/location/services/GeocodingProvider'
import { UserFacingError } from '@/shared/errors'

const featureSchema = z.object({
  id: z.string(),
  text: z.string(),
  place_name: z.string(),
  center: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
})
const responseSchema = z.object({ features: z.array(featureSchema) })

export class MapTilerGeocodingProvider implements GeocodingProvider {
  private nextRequestAt = 0
  constructor(private readonly apiKey = import.meta.env.VITE_MAPTILER_API_KEY?.trim() ?? '') {}

  async search(query: string, signal?: AbortSignal): Promise<LocationCandidate[]> {
    signal?.throwIfAborted()
    if (!this.apiKey) throw new UserFacingError('地図サービスの設定がありません。管理者にお問い合わせください。')
    const normalized = query.trim()
    if (normalized.length < 2 || normalized.length > 200) {
      throw new UserFacingError('地名は2文字以上200文字以内で入力してください。')
    }
    if (Date.now() < this.nextRequestAt) {
      throw new UserFacingError('検索が続いています。少し待ってから検索してください。')
    }
    this.nextRequestAt = Date.now() + 1000
    const url = new URL('https://api.maptiler.com/geocoding/' + encodeURIComponent(normalized) + '.json')
    url.searchParams.set('key', this.apiKey)
    url.searchParams.set('language', 'ja')
    url.searchParams.set('limit', '5')
    url.searchParams.set('autocomplete', 'false')
    const controller = new AbortController()
    const abort = () => controller.abort(signal?.reason)
    signal?.addEventListener('abort', abort, { once: true })
    const timeout = setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch(url, { signal: controller.signal })
      if (response.status === 429) {
        this.nextRequestAt = Date.now() + 60000
        throw new UserFacingError('地名検索が一時的に制限されています。時間をおいてお試しください。無料枠の上限に達している場合は、枠が回復するまで利用できません。')
      }
      if (response.status === 401 || response.status === 403) {
        throw new UserFacingError('地図サービスを利用できません。APIキー・利用元の許可設定・利用上限を確認してください。')
      }
      if (!response.ok) throw new Error('Geocoding unavailable')
      const result = responseSchema.parse(await response.json())
      signal?.throwIfAborted()
      return result.features.map((feature) => ({
        id: feature.id,
        displayName: feature.place_name,
        city: null,
        region: null,
        country: '',
        latitude: feature.center[1],
        longitude: feature.center[0],
        timeZone: null,
      }))
    } catch (error) {
      if (signal?.aborted) throw signal.reason
      if (error instanceof UserFacingError) throw error
      throw new UserFacingError('地名を検索できませんでした。通信状態を確認し、時間をおいてお試しください。')
    } finally {
      clearTimeout(timeout)
      signal?.removeEventListener('abort', abort)
    }
  }
}

// The cooldown is per tab; provider-side quotas are the account-wide limit.
export const geocodingProvider = new MapTilerGeocodingProvider()
