<script setup lang="ts">
import type { BirthTime } from '@/features/birth-data/models/birthData'

const props = defineProps<{
  error?: string
}>()

const time = defineModel<BirthTime>('time', { required: true })
const isUnknown = defineModel<boolean>('isUnknown', { required: true })

const hours = Array.from({ length: 24 }, (_, index) => index)
const minutes = Array.from({ length: 60 }, (_, index) => index)

function updatePart(part: keyof BirthTime, event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  time.value = { ...time.value, [part]: value }
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}
</script>

<template>
  <fieldset class="form-section" :aria-describedby="props.error ? 'birth-time-error' : undefined">
    <legend>出生時間</legend>
    <div class="select-row select-row--time" :class="{ 'is-disabled': isUnknown }">
      <label>
        <span class="sr-only">時</span>
        <select :disabled="isUnknown" :value="time.hour" @change="updatePart('hour', $event)">
          <option v-for="hour in hours" :key="hour" :value="hour">{{ pad(hour) }}時</option>
        </select>
      </label>

      <span aria-hidden="true">:</span>

      <label>
        <span class="sr-only">分</span>
        <select :disabled="isUnknown" :value="time.minute" @change="updatePart('minute', $event)">
          <option v-for="minute in minutes" :key="minute" :value="minute">
            {{ pad(minute) }}分
          </option>
        </select>
      </label>
    </div>

    <label class="checkbox-field">
      <input v-model="isUnknown" type="checkbox" />
      <span>出生時間が分からない</span>
    </label>

    <p v-if="isUnknown" class="field-note">
      正午で計算する参考結果です。ASC・MC・ハウスは出生時間によって大きく変わります。
    </p>

    <p v-if="props.error" id="birth-time-error" class="field-error" role="alert">
      {{ props.error }}
    </p>
  </fieldset>
</template>
