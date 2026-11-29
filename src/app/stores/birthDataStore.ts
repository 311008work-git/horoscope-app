import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type {
  BirthData,
  BirthDate,
  BirthLocation,
  BirthTime,
} from '@/features/birth-data/models/birthData'
import {
  loadBirthData,
  removeBirthData,
  saveBirthData,
} from '@/features/birth-data/storage/birthDataStorage'

const defaultBirthDate = (): BirthDate => ({ year: 2000, month: 1, day: 1 })
const defaultBirthTime = (): BirthTime => ({ hour: 12, minute: 0 })

export const useBirthDataStore = defineStore('birthData', () => {
  const birthDate = ref<BirthDate>(defaultBirthDate())
  const birthTime = ref<BirthTime>(defaultBirthTime())
  const isBirthTimeUnknown = ref(false)
  const location = ref<BirthLocation | null>(null)
  const shouldSave = ref(false)
  const hasSavedData = ref(false)
  const storageNotice = ref<string | null>(null)

  const birthData = computed<BirthData>(() => ({
    birthDate: { ...birthDate.value },
    birthTime: isBirthTimeUnknown.value ? null : { ...birthTime.value },
    isBirthTimeUnknown: isBirthTimeUnknown.value,
    location: location.value ? { ...location.value } : null,
  }))

  function resetForm() {
    birthDate.value = defaultBirthDate()
    birthTime.value = defaultBirthTime()
    isBirthTimeUnknown.value = false
    location.value = null
    shouldSave.value = false
  }

  function applyBirthData(data: BirthData) {
    birthDate.value = { ...data.birthDate }
    birthTime.value = data.birthTime ? { ...data.birthTime } : defaultBirthTime()
    isBirthTimeUnknown.value = data.isBirthTimeUnknown
    location.value = data.location ? { ...data.location } : null
  }

  function restoreSavedData() {
    const result = loadBirthData()

    if (result.status === 'loaded') {
      applyBirthData(result.value.data)
      shouldSave.value = true
      hasSavedData.value = true
      storageNotice.value = 'この端末に保存されていた出生情報を読み込みました。'
      return
    }

    hasSavedData.value = false

    if (result.status === 'invalid') {
      resetForm()
      storageNotice.value = '保存されていた入力情報を読み込めなかったため、初期状態に戻しました。'
    } else if (result.status === 'unavailable') {
      storageNotice.value = 'このブラウザでは出生情報を保存できません。'
    }
  }

  function persistCurrentData() {
    const saved = saveBirthData(birthData.value)
    if (saved) hasSavedData.value = true
    storageNotice.value = saved
      ? '出生情報をこの端末に保存しました。'
      : '出生情報をこの端末に保存できませんでした。'
    return saved
  }

  function discardSavedData() {
    const removed = removeBirthData()
    if (removed) {
      hasSavedData.value = false
      storageNotice.value = null
    } else {
      storageNotice.value = '保存データを削除できませんでした。もう一度削除するか、ブラウザのサイトデータ設定から削除してください。'
    }
    return removed
  }

  function deleteSavedData() {
    const removed = removeBirthData()

    if (removed) {
      resetForm()
      hasSavedData.value = false
      storageNotice.value = 'この端末に保存されていた出生情報を削除しました。'
    } else {
      storageNotice.value = '保存データを削除できませんでした。'
    }

    return removed
  }

  function clearStorageNotice() {
    storageNotice.value = null
  }

  return {
    birthDate,
    birthTime,
    isBirthTimeUnknown,
    location,
    shouldSave,
    hasSavedData,
    storageNotice,
    birthData,
    restoreSavedData,
    persistCurrentData,
    discardSavedData,
    deleteSavedData,
    clearStorageNotice,
  }
})
