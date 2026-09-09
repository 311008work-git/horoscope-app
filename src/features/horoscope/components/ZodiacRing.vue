<script setup lang="ts">
import { computed } from 'vue'

import { zodiacDefinitions } from '@/features/horoscope/definitions/zodiacDefinitions'
import type { ZodiacSignId } from '@/features/horoscope/models/horoscope'
import { polarPoint } from '@/features/horoscope/utils/chartGeometry'

const props = defineProps<{
  angleOffset: number
  selectedZodiacId: ZodiacSignId | null
}>()

const emit = defineEmits<{
  select: [zodiacId: ZodiacSignId]
}>()

function handleKeydown(event: KeyboardEvent, zodiacId: ZodiacSignId) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('select', zodiacId)
  }
}

const boundaryLines = computed(() =>
  zodiacDefinitions.map((_, index) => ({
    inner: polarPoint(index * 30 + props.angleOffset, 146),
    outer: polarPoint(index * 30 + props.angleOffset, 184),
  })),
)

const labels = computed(() =>
  zodiacDefinitions.map((sign, index) => ({
    ...sign,
    point: polarPoint(index * 30 + props.angleOffset + 15, 165),
  })),
)
</script>

<template>
  <g class="zodiac-ring">
    <circle cx="200" cy="200" r="184" />
    <circle cx="200" cy="200" r="146" />
    <line
      v-for="(line, index) in boundaryLines"
      :key="`zodiac-line-${index}`"
      :x1="line.inner.x"
      :y1="line.inner.y"
      :x2="line.outer.x"
      :y2="line.outer.y"
    />
    <g
      v-for="label in labels"
      :key="label.id"
      class="zodiac-marker"
      :class="{ 'is-selected': selectedZodiacId === label.id }"
      role="button"
      tabindex="0"
      :aria-pressed="selectedZodiacId === label.id"
      :aria-label="`${label.name}の解説を表示`"
      :transform="`translate(${label.point.x} ${label.point.y})`"
      @click="emit('select', label.id)"
      @keydown="handleKeydown($event, label.id)"
    >
      <circle class="zodiac-hit-area" r="18" />
      <circle class="zodiac-marker-background" r="15" />
      <text text-anchor="middle" dominant-baseline="central">{{ label.symbol }}</text>
    </g>
  </g>
</template>
