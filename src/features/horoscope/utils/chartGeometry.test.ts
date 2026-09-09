import { describe, expect, it } from 'vitest'

import { annularSectorPath, positiveAngularSpan } from './chartGeometry'

describe('chartGeometry', () => {
  it('不均等なハウス境界の角度差を計算する', () => {
    expect(positiveAngularSpan(18, 52)).toBe(34)
    expect(positiveAngularSpan(52, 79)).toBe(27)
  })

  it('360度をまたぐ第12ハウスの角度差を計算する', () => {
    expect(positiveAngularSpan(341, 18)).toBe(37)
  })

  it('指定した境界角度を扇形パスへ反映する', () => {
    const path = annularSectorPath(10, 47, 54, 144)
    expect(path).toContain('A 144 144 0 0 1')
    expect(path).toContain('A 54 54 0 0 0')
  })
})
