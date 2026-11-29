import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MapTilerGeocodingProvider } from './MapTilerGeocodingProvider'

const payload = { features: [{ id: 'place.test', text: '新宿区', place_name: '新宿区, 東京都, 日本', center: [139.7, 35.69] }] }
describe('MapTiler地名検索', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue(new Response(JSON.stringify(payload)))
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })
  it('日本語・ボタン検索を指定して座標を変換する', async () => {
    const results = await new MapTilerGeocodingProvider('test-key').search('東京都 新宿区')
    const url = new URL(String(fetchMock.mock.calls[0]![0]))
    expect(url.hostname).toBe('api.maptiler.com')
    expect(url.searchParams.get('language')).toBe('ja')
    expect(url.searchParams.get('autocomplete')).toBe('false')
    expect(results[0]).toMatchObject({ latitude: 35.69, longitude: 139.7, timeZone: null })
  })
  it('未設定なら外部通信しない', async () => {
    await expect(new MapTilerGeocodingProvider('').search('東京')).rejects.toThrow('設定')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it.each([401, 403, 429])('HTTP %sを利用者向けに説明する', async (status) => {
    fetchMock.mockResolvedValue(new Response('', { status }))
    await expect(new MapTilerGeocodingProvider('test-key').search('東京')).rejects.toThrow(/設定|制限/)
  })
  it('不正な座標は採用しない', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ features: [{ ...payload.features[0], center: [999, 35] }] })))
    await expect(new MapTilerGeocodingProvider('test-key').search('東京')).rejects.toThrow('検索できません')
  })
  it('取消済みなら通信しない', async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(new MapTilerGeocodingProvider('test-key').search('東京', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('連打を止め、制限応答後はクールダウンする', async () => {
    const provider = new MapTilerGeocodingProvider('test-key')
    fetchMock.mockResolvedValue(new Response('', { status: 429 }))
    await expect(provider.search('東京')).rejects.toThrow('制限')
    await expect(provider.search('大阪')).rejects.toThrow('少し待って')
    expect(fetchMock).toHaveBeenCalledOnce()
  })
})
