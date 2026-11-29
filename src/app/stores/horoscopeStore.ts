import { ref } from 'vue'
import { defineStore } from 'pinia'
import { birthDataSchema } from '@/features/birth-data/validation/birthDataSchema'
import { UserFacingError } from '@/shared/errors'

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
export const GENERATION_TIMEOUT_MS = 30000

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

  calculatorPromise = calculatorPromise.catch((error) => {
    calculatorPromise = null
    throw error
  })
  return calculatorPromise
}

export const useHoroscopeStore = defineStore('horoscope', () => {
  const chart = ref<HoroscopeData | null>(null)
  const generationError = ref<string | null>(null)
  const isGenerating = ref(false)
  const inputKey = ref<string | null>(null)
  let generationId = 0
  let cancelPending: (() => void) | null = null
  const selectedPlanetId = ref<PlanetId | null>(null)
  const selectedZodiacId = ref<ZodiacSignId | null>(null)
  const selectedHouseNumber = ref<number | null>(null)
  const selectedAxisId = ref<AxisId | null>(null)
  const selectedAspectId = ref<string | null>(null)

  async function generate(birthData: BirthData) {
    cancelPending?.()
    const requestId = ++generationId
    let timer: ReturnType<typeof setTimeout> | undefined
    const interrupted = new Promise<never>((_resolve, reject) => {
      cancelPending = () => reject(new Error('Generation cancelled'))
      timer = setTimeout(() => reject(new UserFacingError('計算に時間がかかりすぎています。通信状態を確認し、もう一度お試しください。')), GENERATION_TIMEOUT_MS)
    })
    const input = JSON.parse(JSON.stringify(birthData)) as BirthData
    chart.value = null
    inputKey.value = null
    clearSelection()
    isGenerating.value = true
    generationError.value = null

    try {
      const validated = birthDataSchema.safeParse(input)
      if (!validated.success) throw new UserFacingError('出生情報を確認してください。日付・時間・出生地が必要です。')
      const calculation = (async () => {
        const calculator = await getCalculator()
        if (requestId !== generationId) throw new Error('Generation cancelled')
        return calculator.calculate(validated.data)
      })()
      const result = await Promise.race([calculation, interrupted])
      if (requestId !== generationId) return null
      chart.value = result
      inputKey.value = JSON.stringify(input)
      selectedPlanetId.value = null
      selectedZodiacId.value = null
      selectedHouseNumber.value = null
      selectedAxisId.value = null
      selectedAspectId.value = null
      return chart.value
    } catch (error) {
      if (requestId !== generationId) return null
      // A pending module download must not be reused forever after a timeout.
      calculatorPromise = null
      chart.value = null
      selectedPlanetId.value = null
      selectedZodiacId.value = null
      selectedHouseNumber.value = null
      selectedAxisId.value = null
      selectedAspectId.value = null
      generationError.value = error instanceof UserFacingError
        ? error.message
        : '計算データの読み込み、またはチャートの計算に失敗しました。通信状態を確認してもう一度お試しください。'
      return null
    } finally {
      clearTimeout(timer)
      if (requestId === generationId) {
        cancelPending = null
        isGenerating.value = false
      }
    }
  }

  function matchesInput(data: BirthData) {
    return chart.value !== null && inputKey.value === JSON.stringify(data)
  }
  function cancelGeneration() {
    generationId += 1
    cancelPending?.()
    cancelPending = null
    isGenerating.value = false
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
    isGenerating,
    matchesInput,
    cancelGeneration,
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
