import type { BirthData } from '@/features/birth-data/models/birthData'
import { convertLocalBirthTimeToUtc } from '@/features/birth-data/time/zonedBirthTime'
import type { HoroscopeCalculator } from '@/features/horoscope/calculators/HoroscopeCalculator'
import { calculateAspects } from '@/features/horoscope/calculators/calculateAspects'
import { calculateSwissEphemeris } from '@/features/horoscope/calculators/SwissEphemerisEngine'
import { planetDefinitions } from '@/features/horoscope/definitions/planetDefinitions'
import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import type { HoroscopeData, ZodiacSignId } from '@/features/horoscope/models/horoscope'
import type { TimeZoneResolver } from '@/features/location/services/BrowserTimeZoneResolver'

function normalizeDegree(value: number) {
  return ((value % 360) + 360) % 360
}

function zodiacSignFromLongitude(longitude: number): ZodiacSignId {
  return zodiacDefinitions[Math.floor(normalizeDegree(longitude) / 30)]!.id
}

function houseFromLongitude(longitude: number, cusps: number[]) {
  for (let index = 0; index < cusps.length; index += 1) {
    const start = cusps[index]!
    const end = cusps[(index + 1) % cusps.length]!
    const span = normalizeDegree(end - start)
    const position = normalizeDegree(longitude - start)
    if (position < span) return index + 1
  }
  return 12
}

export class SwissEphemerisCalculator implements HoroscopeCalculator {
  constructor(private readonly timeZoneResolver: TimeZoneResolver) {}

  async calculate(birthData: BirthData): Promise<HoroscopeData> {
    if (!birthData.location) throw new Error('A birth location is required.')

    const timeZone =
      birthData.location.timeZone ??
      (await this.timeZoneResolver.resolve(
        birthData.location.latitude,
        birthData.location.longitude,
      ))
    const localTime = birthData.isBirthTimeUnknown ? { hour: 12, minute: 0 } : birthData.birthTime!
    const utc = convertLocalBirthTimeToUtc(birthData.birthDate, localTime, timeZone)
    const result = await calculateSwissEphemeris({
      utc,
      latitude: birthData.location.latitude,
      longitude: birthData.location.longitude,
    })
    const houses = result.houseCusps.map((cuspLongitude, index) => ({
      houseNumber: index + 1,
      cuspLongitude,
    }))
    const planets = result.planets.map((planet) => {
      const definition = planetDefinitions.find((item) => item.id === planet.id)!
      return {
        ...definition,
        longitude: planet.longitude,
        zodiacSign: zodiacSignFromLongitude(planet.longitude),
        degreeInSign: normalizeDegree(planet.longitude) % 30,
        houseNumber: houseFromLongitude(planet.longitude, result.houseCusps),
        isRetrograde: planet.longitudeSpeed < 0,
      }
    })

    return {
      planets,
      aspects: calculateAspects(planets),
      houses,
      ascendant: result.ascendant,
      midheaven: result.midheaven,
      calculation: {
        source: 'swiss-ephemeris',
        timeZone,
        isBirthTimeEstimated: birthData.isBirthTimeUnknown,
        localTimeStatus: utc.localTimeStatus,
      },
    }
  }
}
