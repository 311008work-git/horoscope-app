import type { BirthData } from '@/features/birth-data/models/birthData'
import type { HoroscopeCalculator } from '@/features/horoscope/calculators/HoroscopeCalculator'
import { calculateAspects } from '@/features/horoscope/calculators/calculateAspects'
import { planetDefinitions } from '@/features/horoscope/definitions/planetDefinitions'
import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import type { HoroscopeData, ZodiacSignId } from '@/features/horoscope/models/horoscope'

function normalizeDegree(value: number) {
  return ((value % 360) + 360) % 360
}

function hashString(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function createRandom(seed: number) {
  let value = seed
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function zodiacSignFromLongitude(longitude: number): ZodiacSignId {
  return zodiacDefinitions[Math.floor(normalizeDegree(longitude) / 30)]!.id
}

function houseFromLongitude(longitude: number, ascendant: number) {
  return Math.floor(normalizeDegree(longitude - ascendant) / 30) + 1
}

function seedSource(birthData: BirthData) {
  const time = birthData.birthTime ?? { hour: 12, minute: 0 }
  const location = birthData.location

  return [
    birthData.birthDate.year,
    birthData.birthDate.month,
    birthData.birthDate.day,
    time.hour,
    time.minute,
    location?.latitude.toFixed(4) ?? '0',
    location?.longitude.toFixed(4) ?? '0',
  ].join('|')
}

export class MockHoroscopeCalculator implements HoroscopeCalculator {
  calculate(birthData: BirthData): HoroscopeData {
    if (!birthData.location) {
      throw new Error('A birth location is required to generate a horoscope.')
    }

    const random = createRandom(hashString(seedSource(birthData)))
    const ascendant = normalizeDegree(random() * 360)
    const midheaven = normalizeDegree(ascendant + 90)

    const houses = Array.from({ length: 12 }, (_, index) => ({
      houseNumber: index + 1,
      cuspLongitude: normalizeDegree(ascendant + index * 30),
    }))

    const planets = planetDefinitions.map((planet, index) => {
      const longitude = normalizeDegree(random() * 360 + index * 19.7)
      return {
        ...planet,
        longitude,
        zodiacSign: zodiacSignFromLongitude(longitude),
        degreeInSign: longitude % 30,
        houseNumber: houseFromLongitude(longitude, ascendant),
        isRetrograde: planet.id !== 'sun' && planet.id !== 'moon' && random() < 0.28,
      }
    })

    return {
      planets,
      aspects: calculateAspects(planets),
      houses,
      ascendant,
      midheaven,
      calculation: {
        source: 'mock',
        timeZone: birthData.location.timeZone,
        isBirthTimeEstimated: birthData.isBirthTimeUnknown,
        localTimeStatus: null,
      },
    }
  }
}
