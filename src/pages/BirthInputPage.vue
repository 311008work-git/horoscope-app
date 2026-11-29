<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import { useBirthDataStore } from '@/app/stores/birthDataStore'
import BirthDateField from '@/features/birth-data/components/BirthDateField.vue'
import BirthLocationField from '@/features/birth-data/components/BirthLocationField.vue'
import BirthTimeField from '@/features/birth-data/components/BirthTimeField.vue'
import LocalStorageSection from '@/features/birth-data/components/LocalStorageSection.vue'
import { birthDataSchema } from '@/features/birth-data/validation/birthDataSchema'
import PageShell from '@/shared/components/PageShell.vue'

type FieldErrors = Partial<Record<'birthDate' | 'birthTime' | 'location', string>>

const router = useRouter()
const formElement = ref<HTMLFormElement | null>(null)
const birthDataStore = useBirthDataStore()
const {
  birthDate,
  birthTime,
  isBirthTimeUnknown,
  location,
  shouldSave,
  hasSavedData,
  storageNotice,
  birthData,
} = storeToRefs(birthDataStore)

const errors = reactive<FieldErrors>({})

function clearErrors() {
  delete errors.birthDate
  delete errors.birthTime
  delete errors.location
}

function errorGroup(path: PropertyKey | undefined) {
  if (path === 'birthDate') return 'birthDate'
  if (path === 'birthTime') return 'birthTime'
  if (path === 'location') return 'location'
  return null
}

async function submitForm() {
  clearErrors()
  const result = birthDataSchema.safeParse(birthData.value)

  if (!result.success) {
    for (const issue of result.error.issues) {
      const group = errorGroup(issue.path[0])
      if (group && !errors[group]) errors[group] = issue.message
    }

    await nextTick()
    const firstError = formElement.value?.querySelector<HTMLElement>('[role="alert"]')
    firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    firstError?.closest('fieldset')?.querySelector<HTMLElement>('select, input, a, button')?.focus()
    return
  }

  if (shouldSave.value) {
    birthDataStore.persistCurrentData()
  } else {
    if (hasSavedData.value && !birthDataStore.discardSavedData()) return
  }

  await router.push('/reading')
}

function deleteStoredData() {
  clearErrors()
  birthDataStore.deleteSavedData()
}
</script>

<template>
  <PageShell
    eyebrow="HOROSCOPE"
    title="出生情報を入力"
    description="あなたのホロスコープを作成するための情報を入力します。"
  >
    <form ref="formElement" novalidate @submit.prevent="submitForm">
      <BirthDateField v-model="birthDate" :error="errors.birthDate" />
      <BirthTimeField
        v-model:is-unknown="isBirthTimeUnknown"
        v-model:time="birthTime"
        :error="errors.birthTime"
      />
      <BirthLocationField v-model="location" :error="errors.location" />
      <LocalStorageSection
        v-model="shouldSave"
        :has-saved-data="hasSavedData"
        :notice="storageNotice"
        @delete="deleteStoredData"
      />

      <button class="primary-button" type="submit">ホロスコープを見る</button>
    </form>
  </PageShell>
</template>
