import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NominatimGeocodingProvider } from './NominatimGeocodingProvider'

const result = [{ osm_id: 1, osm_type: 'node', display_name: 'Test location',
  lat: '35', lon: '139', address: { country: 'Japan' } }]
describe('地名検索のリクエスト制御', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    vi.useFakeTimers()
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify(result)))
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
  it('同時呼び出しを1.1秒以上空け、APIのサブパスを保持する', async () => {
    const provider = new NominatimGeocodingProvider('https://example.test/nominatim/')
    const first = provider.search('東京')
    const second = provider.search('大阪')
    await vi.advanceTimersByTimeAsync(0)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0]![0])).toContain('/nominatim/search?')
    await vi.advanceTimersByTimeAsync(1099)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    await Promise.all([first, second])
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('待機中の取消は送信せず、次の検索を止めない', async () => {
    const provider = new NominatimGeocodingProvider()
    await provider.search('東京')
    const controller = new AbortController()
    const cancelled = expect(provider.search('大阪', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    await vi.advanceTimersByTimeAsync(0)
    controller.abort()
    await cancelled
    const next = provider.search('京都')
    await vi.advanceTimersByTimeAsync(1100)
    await next
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('キャッシュの書換えを防ぎ、不正な座標を拒否する', async () => {
    const provider = new NominatimGeocodingProvider()
    const first = await provider.search('東京')
    first[0]!.latitude = -10
    expect((await provider.search('東京'))[0]!.latitude).toBe(35)
    expect(fetchMock).toHaveBeenCalledOnce()
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify([{ ...result[0], lat: 'NaN' }])))
    const invalid = expect(provider.search('不正')).rejects.toThrow()
    await vi.advanceTimersByTimeAsync(1100)
    await invalid
  })
})
