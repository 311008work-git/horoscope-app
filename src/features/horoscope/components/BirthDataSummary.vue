<script setup lang="ts">
import { computed } from 'vue'

import type { BirthData } from '@/features/birth-data/models/birthData'

const props = defineProps<{
  birthData: BirthData
}>()

const dateText = computed(() => {
  const { year, month, day } = props.birthData.birthDate
  return `${year}年${month}月${day}日`
})

const timeText = computed(() => {
  if (props.birthData.isBirthTimeUnknown || !props.birthData.birthTime) return '出生時間不明'
  const { hour, minute } = props.birthData.birthTime
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
})

const locationText = computed(() => {
  const location = props.birthData.location
  if (!location) return ''
  return [location.region, location.city].filter(Boolean).join(' ') || location.displayName.split(',')[0]
})
</script>

<template>
  <dl class="birth-summary">
    <div>
      <dt>生年月日</dt>
      <dd>{{ dateText }}</dd>
    </div>
    <div>
      <dt>出生時間</dt>
      <dd>{{ timeText }}</dd>
    </div>
    <div>
      <dt>出生地</dt>
      <dd>{{ locationText }}</dd>
    </div>
  </dl>
</template>
