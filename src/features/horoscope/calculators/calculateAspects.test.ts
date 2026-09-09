import { describe, expect, it } from 'vitest'

import { calculateAspects } from '@/features/horoscope/calculators/calculateAspects'
import type { PlanetPlacement } from '@/features/horoscope/models/horoscope'

function planet(id: PlanetPlacement['id'], longitude: number): PlanetPlacement {
  return {
    id,
    name: id,
    symbol: id,
    color: '#000',
    longitude,
    zodiacSign: 'aries',
    degreeInSign: longitude % 30,
    houseNumber: 1,
    isRetrograde: false,
  }
}

describe('calculateAspects', () => {
  it('主要5アスペクトをオーブ内で検出する', () => {
    const result = calculateAspects([
      planet('sun', 0),
      planet('moon', 7),
      planet('mercury', 62),
      planet('venus', 94),
      planet('mars', 124),
      planet('jupiter', 181),
    ])

    expect(result.map((aspect) => aspect.type)).toEqual(
      expect.arrayContaining(['conjunction', 'sextile', 'square', 'trine', 'opposition']),
    )
  })

  it('オーブ外の組み合わせは除外する', () => {
    expect(calculateAspects([planet('sun', 0), planet('moon', 49)])).toEqual([])
  })
})
