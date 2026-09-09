import { describe, expect, it } from 'vitest'

import type { BirthData } from '@/features/birth-data/models/birthData'
import { MockHoroscopeCalculator } from '@/features/horoscope/calculators/MockHoroscopeCalculator'
import { generateNatalReading } from '@/features/horoscope/readings/generateNatalReading'

const birthData: BirthData = {
  birthDate: { year: 2000, month: 1, day: 1 },
  birthTime: { hour: 12, minute: 0 },
  isBirthTimeUnknown: false,
  location: {
    displayName: '東京都新宿区', city: '新宿区', region: '東京都', country: '日本',
    latitude: 35.6938, longitude: 139.7034, timeZone: 'Asia/Tokyo',
  },
}

describe('generateNatalReading', () => {
  it('チャートから5つの鑑定セクションを生成する', () => {
    const chart = new MockHoroscopeCalculator().calculate(birthData)
    const reading = generateNatalReading(chart)

    expect(reading.summary.length).toBeGreaterThan(30)
    expect(reading.sections).toHaveLength(5)
    expect(reading.sections.map((section) => section.id)).toEqual([
      'overview', 'inner-self', 'expression', 'direction', 'guidance',
    ])
    reading.sections.forEach((section) => {
      expect(section.body.length).toBeGreaterThan(40)
      expect(section.highlights.length).toBeGreaterThan(0)
      section.highlights.forEach((highlight) => {
        expect(highlight.label.length).toBeGreaterThan(0)
        expect(highlight.theme.length).toBeGreaterThan(10)
      })
    })
  })
})
