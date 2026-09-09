import { describe, expect, it } from 'vitest'

import { convertLocalBirthTimeToUtc } from './zonedBirthTime'

describe('convertLocalBirthTimeToUtc', () => {
  it('東京の現地正午をUTCへ変換する', () => {
    expect(
      convertLocalBirthTimeToUtc(
        { year: 2000, month: 1, day: 1 },
        { hour: 12, minute: 0 },
        'Asia/Tokyo',
      ),
    ).toMatchObject({
      year: 2000,
      month: 1,
      day: 1,
      hour: 3,
      minute: 0,
      localTimeStatus: 'exact',
    })
  })

  it('過去のサマータイムを反映する', () => {
    const result = convertLocalBirthTimeToUtc(
      { year: 2000, month: 7, day: 1 },
      { hour: 12, minute: 0 },
      'America/New_York',
    )
    expect(result.hour).toBe(16)
  })

  it('時計を戻す際の重複時刻を検出する', () => {
    const result = convertLocalBirthTimeToUtc(
      { year: 2024, month: 11, day: 3 },
      { hour: 1, minute: 30 },
      'America/New_York',
    )
    expect(result.localTimeStatus).toBe('ambiguous')
  })

  it('時計を進める際の存在しない時刻を検出する', () => {
    const result = convertLocalBirthTimeToUtc(
      { year: 2024, month: 3, day: 10 },
      { hour: 2, minute: 30 },
      'America/New_York',
    )
    expect(result.localTimeStatus).toBe('nonexistent')
  })
})
