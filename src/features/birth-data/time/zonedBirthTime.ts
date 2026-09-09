import { Temporal } from '@js-temporal/polyfill'

import type { BirthDate, BirthTime } from '@/features/birth-data/models/birthData'

export type LocalTimeStatus = 'exact' | 'ambiguous' | 'nonexistent'

export type UtcBirthTime = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
  timeZone: string
  localTimeStatus: LocalTimeStatus
}

export function convertLocalBirthTimeToUtc(
  birthDate: BirthDate,
  birthTime: BirthTime,
  timeZone: string,
): UtcBirthTime {
  const plainDateTime = Temporal.PlainDateTime.from({
    year: birthDate.year,
    month: birthDate.month,
    day: birthDate.day,
    hour: birthTime.hour,
    minute: birthTime.minute,
  })
  const earlier = plainDateTime.toZonedDateTime(timeZone, { disambiguation: 'earlier' })
  const later = plainDateTime.toZonedDateTime(timeZone, { disambiguation: 'later' })
  const compatible = plainDateTime.toZonedDateTime(timeZone, {
    disambiguation: 'compatible',
  })
  const possibilitiesDiffer = earlier.epochNanoseconds !== later.epochNanoseconds
  const bothPreserveLocalTime =
    earlier.toPlainDateTime().equals(plainDateTime) &&
    later.toPlainDateTime().equals(plainDateTime)
  const localTimeStatus: LocalTimeStatus = !possibilitiesDiffer
    ? 'exact'
    : bothPreserveLocalTime
      ? 'ambiguous'
      : 'nonexistent'
  const utc = compatible.withTimeZone('UTC')

  return {
    year: utc.year,
    month: utc.month,
    day: utc.day,
    hour: utc.hour,
    minute: utc.minute,
    second: utc.second,
    timeZone,
    localTimeStatus,
  }
}
