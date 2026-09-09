import { describe, expect, it } from 'vitest'

import type { BirthData } from '@/features/birth-data/models/birthData'
import { SwissEphemerisCalculator } from '@/features/horoscope/calculators/SwissEphemerisCalculator'
import { generateNatalReading } from '@/features/horoscope/readings/generateNatalReading'

const cases: Array<{
  label: string
  birthData: BirthData
  expectedStatus: 'exact' | 'ambiguous' | 'nonexistent'
}> = [
  {
    label: '1960年・東京',
    expectedStatus: 'exact',
    birthData: {
      birthDate: { year: 1960, month: 1, day: 1 },
      birthTime: { hour: 0, minute: 0 },
      isBirthTimeUnknown: false,
      location: {
        displayName: '東京都', city: '新宿区', region: '東京都', country: '日本',
        latitude: 35.6938, longitude: 139.7034, timeZone: 'Asia/Tokyo',
      },
    },
  },
  {
    label: '夏時間・ニューヨーク',
    expectedStatus: 'exact',
    birthData: {
      birthDate: { year: 2000, month: 7, day: 1 },
      birthTime: { hour: 12, minute: 30 },
      isBirthTimeUnknown: false,
      location: {
        displayName: 'New York', city: 'New York', region: 'New York', country: 'United States',
        latitude: 40.7128, longitude: -74.006, timeZone: 'America/New_York',
      },
    },
  },
  {
    label: '夏時間の重複時刻',
    expectedStatus: 'ambiguous',
    birthData: {
      birthDate: { year: 2024, month: 11, day: 3 },
      birthTime: { hour: 1, minute: 30 },
      isBirthTimeUnknown: false,
      location: {
        displayName: 'New York', city: 'New York', region: 'New York', country: 'United States',
        latitude: 40.7128, longitude: -74.006, timeZone: 'America/New_York',
      },
    },
  },
  {
    label: '夏時間の存在しない時刻',
    expectedStatus: 'nonexistent',
    birthData: {
      birthDate: { year: 2024, month: 3, day: 10 },
      birthTime: { hour: 2, minute: 30 },
      isBirthTimeUnknown: false,
      location: {
        displayName: 'New York', city: 'New York', region: 'New York', country: 'United States',
        latitude: 40.7128, longitude: -74.006, timeZone: 'America/New_York',
      },
    },
  },
  {
    label: '出生時間不明・シドニー',
    expectedStatus: 'exact',
    birthData: {
      birthDate: { year: 2026, month: 1, day: 1 },
      birthTime: null,
      isBirthTimeUnknown: true,
      location: {
        displayName: 'Sydney', city: 'Sydney', region: 'New South Wales', country: 'Australia',
        latitude: -33.8688, longitude: 151.2093, timeZone: 'Australia/Sydney',
      },
    },
  },
]

describe('SwissEphemerisCalculatorの代表パターン', () => {
  const calculator = new SwissEphemerisCalculator({
    resolve: async () => {
      throw new Error('テストデータにはタイムゾーンを指定します。')
    },
  })

  it.each(cases)('$labelでチャートと総合鑑定を欠落なく生成する', async ({ birthData, expectedStatus }) => {
    const chart = await calculator.calculate(birthData)
    const reading = generateNatalReading(chart)
    const allText = [reading.summary, ...reading.sections.map((section) => section.body)].join(' ')

    expect(chart.planets).toHaveLength(10)
    expect(chart.houses).toHaveLength(12)
    expect(chart.planets.every((planet) => Number.isFinite(planet.longitude))).toBe(true)
    expect(chart.houses.every((house) => Number.isFinite(house.cuspLongitude))).toBe(true)
    expect(chart.calculation?.localTimeStatus).toBe(expectedStatus)
    expect(chart.calculation?.isBirthTimeEstimated).toBe(birthData.isBirthTimeUnknown)
    expect(reading.sections).toHaveLength(5)
    expect(allText).not.toMatch(/undefined|null|NaN/)
  })
})
