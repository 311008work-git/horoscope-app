import { describe, expect, it } from 'vitest'
import { locationLabels } from './locationCandidate'

describe('出生地候補の表示名', () => {
  it('同名候補でも地域情報を失わない', () => {
    const first = locationLabels({ displayName: '大阪市, 日本' })
    const second = locationLabels({ displayName: '大阪市, 堺市, 日本' })
    expect(first.title).toBe(second.title)
    expect(first.detail).toBe('大阪市, 日本')
    expect(second.detail).toBe('大阪市, 堺市, 日本')
  })
  it('海外の同名都市も地域と国で区別できる', () => {
    expect(locationLabels({ displayName: 'Paris, Texas, United States' })).toEqual({
      title: 'Paris', detail: 'Paris, Texas, United States',
    })
  })
  it('補足のない地名は重複表示しない', () => {
    expect(locationLabels({ displayName: '  新宿区  ' })).toEqual({ title: '新宿区', detail: '' })
  })
})
