<script setup lang="ts">
import { computed, watch } from 'vue'

import type { BirthDate } from '@/features/birth-data/models/birthData'

const props = defineProps<{
  error?: string
}>()

const model = defineModel<BirthDate>({ required: true })

const currentYear = new Date().getFullYear()
const years = Array.from({ length: currentYear - 1960 + 1 }, (_, index) => 1960 + index)
const months = Array.from({ length: 12 }, (_, index) => index + 1)

const daysInMonth = computed(() => new Date(model.value.year, model.value.month, 0).getDate())
const days = computed(() => Array.from({ length: daysInMonth.value }, (_, index) => index + 1))

watch(
  () => [model.value.year, model.value.month],
  () => {
    if (model.value.day > daysInMonth.value) {
      model.value = { ...model.value, day: daysInMonth.value }
    }
  },
)

function updatePart(part: keyof BirthDate, event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  model.value = { ...model.value, [part]: value }
}
</script>

<template>
  <fieldset class="form-section" :aria-describedby="props.error ? 'birth-date-error' : undefined">
    <legend>生年月日</legend>
    <div class="select-row select-row--date">
      <label>
        <span class="sr-only">年</span>
        <select :value="model.year" @change="updatePart('year', $event)">
          <option v-for="year in years" :key="year" :value="year">{{ year }}年</option>
        </select>
      </label>

      <label>
        <span class="sr-only">月</span>
        <select :value="model.month" @change="updatePart('month', $event)">
          <option v-for="month in months" :key="month" :value="month">{{ month }}月</option>
        </select>
      </label>

      <label>
        <span class="sr-only">日</span>
        <select :value="model.day" @change="updatePart('day', $event)">
          <option v-for="day in days" :key="day" :value="day">{{ day }}日</option>
        </select>
      </label>
    </div>

    <p v-if="props.error" id="birth-date-error" class="field-error" role="alert">
      {{ props.error }}
    </p>
  </fieldset>
</template>
