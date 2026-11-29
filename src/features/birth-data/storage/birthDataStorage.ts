import { z } from 'zod'

import type { BirthData } from '@/features/birth-data/models/birthData'
import { birthDataSchema } from '@/features/birth-data/validation/birthDataSchema'

export const BIRTH_DATA_STORAGE_KEY = 'horoscope-app.birth-data'

const storedBirthDataSchema = z.object({
  version: z.literal(1),
  savedAt: z.string().datetime(),
  data: birthDataSchema,
})

type StoredBirthData = {
  version: 1
  savedAt: string
  data: BirthData
}

export type LoadBirthDataResult =
  | { status: 'empty' }
  | { status: 'loaded'; value: StoredBirthData }
  | { status: 'invalid' }
  | { status: 'unavailable' }

export function loadBirthData(): LoadBirthDataResult {
  try {
    const storedValue = window.localStorage.getItem(BIRTH_DATA_STORAGE_KEY)
    if (storedValue === null) return { status: 'empty' }

    let parsed: unknown
    try { parsed = JSON.parse(storedValue) }
    catch {
      window.localStorage.removeItem(BIRTH_DATA_STORAGE_KEY)
      return { status: 'invalid' }
    }
    const result = storedBirthDataSchema.safeParse(parsed)
    if (!result.success) {
      window.localStorage.removeItem(BIRTH_DATA_STORAGE_KEY)
      return { status: 'invalid' }
    }

    return { status: 'loaded', value: result.data }
  } catch {
    return { status: 'unavailable' }
  }
}

export function saveBirthData(data: BirthData): boolean {
  try {
    const storedValue: StoredBirthData = {
      version: 1,
      savedAt: new Date().toISOString(),
      data,
    }
    window.localStorage.setItem(BIRTH_DATA_STORAGE_KEY, JSON.stringify(storedValue))
    return true
  } catch {
    return false
  }
}

export function removeBirthData(): boolean {
  try {
    window.localStorage.removeItem(BIRTH_DATA_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
