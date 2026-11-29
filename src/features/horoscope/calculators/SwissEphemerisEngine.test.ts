import { describe, expect, it } from 'vitest'

import { calculateSwissEphemeris } from './SwissEphemerisEngine'

describe('calculateSwissEphemeris', () => {
  it.each([69.65, -69.65])('高緯度%sで別方式のハウスを黙って返さない', async (latitude) => {
    await expect(calculateSwissEphemeris({
      utc: { year: 2000, month: 1, day: 1, hour: 3, minute: 0 },
      latitude, longitude: 18.96,
    })).rejects.toThrow('プラシーダス')
  })
  it('新宿のサンプル日時から天体とプラシーダスハウスを計算する', async () => {
    const result = await calculateSwissEphemeris({
      utc: { year: 2000, month: 1, day: 1, hour: 3, minute: 0 },
      latitude: 35.6938,
      longitude: 139.7034,
    })

    expect(result.planets).toHaveLength(10)
    expect(result.planets.every((planet) => Number.isFinite(planet.longitudeSpeed))).toBe(true)
    expect(result.houseCusps).toHaveLength(12)
    expect(result.planets.find((planet) => planet.id === 'sun')?.longitude).toBeCloseTo(
      279.986638,
      5,
    )
    expect(result.ascendant).toBeCloseTo(23.002936, 5)
    expect(result.midheaven).toBeCloseTo(283.617863, 5)
    expect(result.planets.some((planet) => planet.longitudeSpeed < 0)).toBe(true)
  })
})
