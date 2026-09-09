import type { BirthData } from '@/features/birth-data/models/birthData'
import type { HoroscopeData } from '@/features/horoscope/models/horoscope'

export interface HoroscopeCalculator {
  calculate(birthData: BirthData): HoroscopeData | Promise<HoroscopeData>
}
