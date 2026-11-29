import SwissEph from 'swisseph-wasm'
import { UserFacingError } from '@/shared/errors'

export type RealPlanetId =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'

export type UtcBirthMoment = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second?: number
}

export type RealCalculationInput = {
  utc: UtcBirthMoment
  latitude: number
  longitude: number
}

export type RealCalculationResult = {
  julianDay: number
  planets: Array<{
    id: RealPlanetId
    longitude: number
    longitudeSpeed: number
  }>
  houseCusps: number[]
  ascendant: number
  midheaven: number
}

/**
 * Swiss Ephemerisを使用して天体位置・ハウス・ASC・MCを計算します。
 * 入力日時には、出生地の現地時刻から変換済みのUTCを渡します。
 */
export async function calculateSwissEphemeris(
  input: RealCalculationInput,
): Promise<RealCalculationResult> {
  if (!Number.isFinite(input.latitude) || !Number.isFinite(input.longitude) ||
      Math.abs(input.latitude) > 90 || Math.abs(input.longitude) > 180) {
    throw new UserFacingError('出生地の緯度・経度を確認してください。')
  }
  const swe = new SwissEph()
  await swe.initSwissEph()

  try {
    const utcHour =
      input.utc.hour + input.utc.minute / 60 + (input.utc.second ?? 0) / 3600
    const julianDay = swe.julday(
      input.utc.year,
      input.utc.month,
      input.utc.day,
      utcHour,
    )
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED
    const bodies: Array<[RealPlanetId, number]> = [
      ['sun', swe.SE_SUN],
      ['moon', swe.SE_MOON],
      ['mercury', swe.SE_MERCURY],
      ['venus', swe.SE_VENUS],
      ['mars', swe.SE_MARS],
      ['jupiter', swe.SE_JUPITER],
      ['saturn', swe.SE_SATURN],
      ['uranus', swe.SE_URANUS],
      ['neptune', swe.SE_NEPTUNE],
      ['pluto', swe.SE_PLUTO],
    ]

    const planets = bodies.map(([id, body]) => {
      const position = swe.calc_ut(julianDay, body, flags)
      return {
        id,
        longitude: position[0]!,
        longitudeSpeed: position[3]!,
      }
    })
    // swe_houses returns an error plus fallback cusps beyond the polar circle.
    // The npm wrapper discards that return code: do not label fallback data as Placidus.
    const obliquity = swe.calc_ut(julianDay, -1, 0)[0]!
    if (Math.abs(input.latitude) >= 90 - obliquity) {
      throw new UserFacingError('この高緯度の出生地では、現在のハウス方式（プラシーダス）を計算できません。別のハウス方式への対応が必要です。')
    }
    const houses = swe.houses(julianDay, input.latitude, input.longitude, 'P')
    if (!planets.every((planet) => Number.isFinite(planet.longitude) && Number.isFinite(planet.longitudeSpeed)) ||
        ![...houses.cusps, ...houses.ascmc].every(Number.isFinite)) {
      throw new UserFacingError('天体またはハウスの位置を計算できませんでした。入力条件を確認してください。')
    }

    return {
      julianDay,
      planets,
      houseCusps: Array.from(houses.cusps).slice(1, 13),
      ascendant: houses.ascmc[0]!,
      midheaven: houses.ascmc[1]!,
    }
  } finally {
    swe.close()
  }
}
