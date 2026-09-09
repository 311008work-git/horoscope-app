import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { BirthData } from '@/features/birth-data/models/birthData'
import { MockHoroscopeCalculator } from '@/features/horoscope/calculators/MockHoroscopeCalculator'
import type { HoroscopeCalculator } from '@/features/horoscope/calculators/HoroscopeCalculator'
import type {
  AxisId,
  HoroscopeData,
  PlanetId,
  ZodiacSignId,
} from '@/features/horoscope/models/horoscope'

let calculatorPromise: Promise<HoroscopeCalculator> | null = null

function getCalculator() {
  if (calculatorPromise) return calculatorPromise

  calculatorPromise = import.meta.env.VITE_HOROSCOPE_CALCULATOR === 'mock'
    ? Promise.resolve(new MockHoroscopeCalculator())
    : Promise.all([
        import('@/features/horoscope/calculators/SwissEphemerisCalculator'),
        import('@/features/location/services/BrowserTimeZoneResolver'),
      ]).then(
        ([{ SwissEphemerisCalculator }, { BrowserTimeZoneResolver }]) =>
          new SwissEphemerisCalculator(new BrowserTimeZoneResolver()),
      )

  return calculatorPromise
}

export const useHoroscopeStore = defineStore('horoscope', () => {
  const chart = ref<HoroscopeData | null>(null)
  const generationError = ref<string | null>(null)
  const selectedPlanetId = ref<PlanetId | null>(null)
  const selectedZodiacId = ref<ZodiacSignId | null>(null)
  const selectedHouseNumber = ref<number | null>(null)
  const selectedAxisId = ref<AxisId | null>(null)
  const selectedAspectId = ref<string | null>(null)

  async function generate(birthData: BirthData) {
    generationError.value = null

    try {
      const calculator = await getCalculator()
      chart.value = await calculator.calculate(birthData)
      selectedPlanetId.value = null
      selectedZodiacId.value = null
      selectedHouseNumber.value = null
      selectedAxisId.value = null
      selectedAspectId.value = null
      return chart.value
    } catch {
      chart.value = null
      selectedPlanetId.value = null
      selectedZodiacId.value = null
      selectedHouseNumber.value = null
      selectedAxisId.value = null
      selectedAspectId.value = null
      generationError.value = 'チャートを生成できませんでした。入力内容を確認してください。'
      return null
    }
  }

  function selectPlanet(planetId: PlanetId) {
    selectedPlanetId.value = planetId
    selectedZodiacId.value = null
    selectedHouseNumber.value = null
    selectedAxisId.value = null
    selectedAspectId.value = null
  }

  function selectZodiac(zodiacId: ZodiacSignId) {
    selectedZodiacId.value = zodiacId
    selectedPlanetId.value = null
    selectedHouseNumber.value = null
    selectedAxisId.value = null
    selectedAspectId.value = null
  }

  function selectHouse(houseNumber: number) {
    selectedHouseNumber.value = houseNumber
    selectedPlanetId.value = null
    selectedZodiacId.value = null
    selectedAxisId.value = null
    selectedAspectId.value = null
  }

  function selectAxis(axisId: AxisId) {
    selectedAxisId.value = axisId
    selectedPlanetId.value = null
    selectedZodiacId.value = null
    selectedHouseNumber.value = null
    selectedAspectId.value = null
  }

  function selectAspect(aspectId: string) {
    selectedAspectId.value = aspectId
    selectedPlanetId.value = null
    selectedZodiacId.value = null
    selectedHouseNumber.value = null
    selectedAxisId.value = null
  }

  function clearSelection() {
    selectedPlanetId.value = null
    selectedZodiacId.value = null
    selectedHouseNumber.value = null
    selectedAxisId.value = null
    selectedAspectId.value = null
  }

  return {
    chart,
    generationError,
    selectedPlanetId,
    selectedZodiacId,
    selectedHouseNumber,
    selectedAxisId,
    selectedAspectId,
    generate,
    selectPlanet,
    selectZodiac,
    selectHouse,
    selectAxis,
    selectAspect,
    clearSelection,
  }
})
