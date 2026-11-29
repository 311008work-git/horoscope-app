import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useBirthDataStore } from './birthDataStore'
import { loadBirthData } from '@/features/birth-data/storage/birthDataStorage'

describe('出生情報の保存失敗', () => {
  let storage: { getItem: ReturnType<typeof vi.fn>; setItem: ReturnType<typeof vi.fn>; removeItem: ReturnType<typeof vi.fn> }
  beforeEach(() => {
    setActivePinia(createPinia())
    storage = { getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn() }
    vi.stubGlobal('window', { localStorage: storage })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('新しい端末では保存は明示的に選ぶ', () => {
    expect(useBirthDataStore().shouldSave).toBe(false)
  })
  it('削除・上書き失敗時も既存保存の存在を保持する', () => {
    const store = useBirthDataStore()
    store.hasSavedData = true
    storage.removeItem.mockImplementation(() => { throw new Error('blocked') })
    expect(store.discardSavedData()).toBe(false)
    expect(store.hasSavedData).toBe(true)
    storage.setItem.mockImplementation(() => { throw new Error('quota') })
    expect(store.persistCurrentData()).toBe(false)
    expect(store.hasSavedData).toBe(true)
    storage.removeItem.mockReset()
    expect(store.discardSavedData()).toBe(true)
    expect(store.hasSavedData).toBe(false)
    expect(store.storageNotice).toBeNull()
  })
  it('壊れたJSONを除去し、保存不可という誤った判定にしない', () => {
    storage.getItem.mockReturnValue('{broken')
    expect(loadBirthData()).toEqual({ status: 'invalid' })
    expect(storage.removeItem).toHaveBeenCalledOnce()
  })
})
