import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { GENERATION_TIMEOUT_MS, useHoroscopeStore } from './horoscopeStore'
import type { BirthData } from '@/features/birth-data/models/birthData'
import type { HoroscopeData } from '@/features/horoscope/models/horoscope'

const { calculate } = vi.hoisted(() => ({ calculate: vi.fn() }))
vi.mock('@/features/horoscope/calculators/SwissEphemerisCalculator', () => ({
  SwissEphemerisCalculator: class { calculate = calculate },
}))
vi.mock('@/features/location/services/BrowserTimeZoneResolver', () => ({
  BrowserTimeZoneResolver: class {},
}))
const input = (): BirthData => ({
  birthDate: { year: 2000, month: 1, day: 1 },
  birthTime: { hour: 12, minute: 0 }, isBirthTimeUnknown: false,
  location: { displayName: 'テスト地点', city: null, region: null, country: '日本',
    latitude: 35, longitude: 139, timeZone: 'Asia/Tokyo' },
})
const chart = (): HoroscopeData => ({ planets: [], aspects: [], houses: [], ascendant: 1, midheaven: 2 })

describe('鑑定の入力と結果の整合性', () => {
  beforeEach(() => { setActivePinia(createPinia()); calculate.mockReset() })
  afterEach(() => vi.useRealTimers())
  it('時間切れ後に再試行でき、遅れて届いた結果を採用しない', async () => {
    vi.useFakeTimers()
    let finishOld!: (data: HoroscopeData) => void
    calculate.mockReturnValueOnce(new Promise<HoroscopeData>((resolve) => { finishOld = resolve }))
    const store = useHoroscopeStore()
    const pending = store.generate(input())
    await vi.advanceTimersByTimeAsync(GENERATION_TIMEOUT_MS)
    expect(await pending).toBeNull()
    expect(store.isGenerating).toBe(false)
    expect(store.generationError).toContain('時間がかかりすぎ')
    calculate.mockResolvedValueOnce({ ...chart(), ascendant: 42 })
    await store.generate(input())
    finishOld(chart())
    await vi.advanceTimersByTimeAsync(0)
    expect(store.chart?.ascendant).toBe(42)
    expect(store.generationError).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('中止時に未完了の計算を待たずに終了し、タイマーを解除する', async () => {
    vi.useFakeTimers()
    calculate.mockReturnValueOnce(new Promise(() => {}))
    const store = useHoroscopeStore()
    const pending = store.generate(input())
    await vi.advanceTimersByTimeAsync(0)
    store.cancelGeneration()
    expect(await pending).toBeNull()
    expect(store.isGenerating).toBe(false)
    expect(store.generationError).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('入力中の変更で進行中の計算条件を変えず、古い結果を識別する', async () => {
    const store = useHoroscopeStore()
    const data = input()
    calculate.mockResolvedValue(chart())
    const pending = store.generate(data)
    data.birthDate.day = 2
    await pending
    expect(calculate.mock.calls[0]![0].birthDate.day).toBe(1)
    expect(store.matchesInput(data)).toBe(false)
    expect(store.matchesInput(input())).toBe(true)
  })
  it('古い計算が遅れて終わっても新しい結果を上書きしない', async () => {
    let finishOld!: (data: HoroscopeData) => void
    calculate.mockReturnValueOnce(new Promise<HoroscopeData>((resolve) => { finishOld = resolve }))
    const store = useHoroscopeStore()
    const old = store.generate(input())
    await vi.waitFor(() => expect(calculate).toHaveBeenCalledOnce())
    const newer = input()
    newer.birthDate.day = 2
    calculate.mockResolvedValueOnce({ ...chart(), ascendant: 20 })
    await store.generate(newer)
    finishOld(chart())
    expect(await old).toBeNull()
    expect(store.chart?.ascendant).toBe(20)
    expect(store.matchesInput(newer)).toBe(true)
  })
  it('離脱した計算を破棄し、通信失敗後は再試行できる', async () => {
    let finish!: (data: HoroscopeData) => void
    calculate.mockReturnValueOnce(new Promise<HoroscopeData>((resolve) => { finish = resolve }))
    const store = useHoroscopeStore()
    const pending = store.generate(input())
    await vi.waitFor(() => expect(calculate).toHaveBeenCalledOnce())
    store.cancelGeneration()
    finish(chart())
    expect(await pending).toBeNull()
    expect(store.chart).toBeNull()
    calculate.mockRejectedValueOnce(new Error('network details must not leak'))
    await store.generate(input())
    expect(store.generationError).toContain('通信状態')
    expect(store.generationError).not.toContain('network details')
    calculate.mockResolvedValueOnce(chart())
    expect(await store.generate(input())).not.toBeNull()
    expect(store.generationError).toBeNull()
  })
})
