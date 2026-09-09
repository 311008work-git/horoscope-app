import { describe, expect, it } from 'vitest'

import { birthDataSchema } from './birthDataSchema'

const validData = {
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

describe('birthDataSchema', () => {
  it('正しい出生情報を受け付ける', () => {
    expect(birthDataSchema.safeParse(validData).success).toBe(true)
  })

  it('出生地がない情報を拒否する', () => {
    expect(birthDataSchema.safeParse({ ...validData, location: null }).success).toBe(false)
  })

  it('存在しない日付を拒否する', () => {
    const result = birthDataSchema.safeParse({
      ...validData,
      birthDate: { year: 2000, month: 2, day: 30 },
    })
    expect(result.success).toBe(false)
  })

  it('未来の日付を拒否する', () => {
    const nextYear = new Date().getFullYear() + 1
    const result = birthDataSchema.safeParse({
      ...validData,
      birthDate: { year: nextYear, month: 1, day: 1 },
    })
    expect(result.success).toBe(false)
  })

  it('出生時間が不明なら時刻なしを受け付ける', () => {
    const result = birthDataSchema.safeParse({
      ...validData,
      birthTime: null,
      isBirthTimeUnknown: true,
    })
    expect(result.success).toBe(true)
  })
})
