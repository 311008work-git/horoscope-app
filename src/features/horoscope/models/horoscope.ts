export type PlanetId =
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

export type ZodiacSignId =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces'

export type AxisId = 'ascendant' | 'midheaven'

export type AspectType =
  | 'conjunction'
  | 'sextile'
  | 'square'
  | 'trine'
  | 'opposition'

export type AspectPlacement = {
  id: string
  type: AspectType
  firstPlanetId: PlanetId
  secondPlanetId: PlanetId
  exactAngle: number
  actualAngle: number
  orb: number
}

export type PlanetPlacement = {
  id: PlanetId
  name: string
  symbol: string
  color: string
  longitude: number
  zodiacSign: ZodiacSignId
  degreeInSign: number
  houseNumber: number | null
  isRetrograde: boolean
}

export type HousePlacement = {
  houseNumber: number
  cuspLongitude: number
}

export type HoroscopeData = {
  planets: PlanetPlacement[]
  aspects: AspectPlacement[]
  houses: HousePlacement[]
  ascendant: number | null
  midheaven: number | null
  calculation?: {
    source: 'mock' | 'swiss-ephemeris'
    timeZone: string | null
    isBirthTimeEstimated: boolean
    localTimeStatus: 'exact' | 'ambiguous' | 'nonexistent' | null
  }
}
