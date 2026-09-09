import { describe, expect, it } from 'vitest'

import type { BirthData } from '@/features/birth-data/models/birthData'
import { MockHoroscopeCalculator } from './MockHoroscopeCalculator'

const birthData: BirthData = {
  birthDate: { year: 2000, month: 1, day: 1 },
  birthTime: { hour: 12, minute: 0 },
  isBirthTimeUnknown: false,
  location: {
    displayName: '東京都新宿区',
    city: '新宿区',
    region: '東京都',
    country: '日本',
    latitude: 35.6938,
    longitude: 139.7034,
    timeZone: 'Asia/Tokyo',
  },
}

describe('MockHoroscopeCalculator', () => {
  const calculator = new MockHoroscopeCalculator()

  it('同じ出生情報から常に同じチャートを生成する', () => {
    expect(calculator.calculate(birthData)).toEqual(calculator.calculate(birthData))
  })

  it('入力が変わるとチャートも変化する', () => {
    const changed = {
      ...birthData,
      birthDate: { ...birthData.birthDate, year: 2001 },
    }

    expect(calculator.calculate(changed)).not.toEqual(calculator.calculate(birthData))
  })

  it('12ハウスと10天体を有効な範囲で生成する', () => {
    const result = calculator.calculate(birthData)

    expect(result.houses).toHaveLength(12)
    expect(result.planets).toHaveLength(10)
    result.planets.forEach((planet) => {
      expect(planet.longitude).toBeGreaterThanOrEqual(0)
      expect(planet.longitude).toBeLessThan(360)
      expect(planet.houseNumber).toBeGreaterThanOrEqual(1)
      expect(planet.houseNumber).toBeLessThanOrEqual(12)
      expect(typeof planet.isRetrograde).toBe('boolean')
    })
    expect(result.planets.find((planet) => planet.id === 'sun')?.isRetrograde).toBe(false)
    expect(result.planets.find((planet) => planet.id === 'moon')?.isRetrograde).toBe(false)
  })

  it('出生時間が不明でも安定した仮チャートを生成する', () => {
    const unknownTime = {
      ...birthData,
      birthTime: null,
      isBirthTimeUnknown: true,
    }

    expect(calculator.calculate(unknownTime)).toEqual(calculator.calculate(unknownTime))
  })

  it('出生地がない場合は生成しない', () => {
    expect(() => calculator.calculate({ ...birthData, location: null })).toThrow()
  })
})
