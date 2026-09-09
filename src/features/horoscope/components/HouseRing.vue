<script setup lang="ts">
import { computed } from 'vue'

import type { HousePlacement } from '@/features/horoscope/models/horoscope'
import {
  annularSectorPath,
  polarPoint,
  positiveAngularSpan,
} from '@/features/horoscope/utils/chartGeometry'

const props = defineProps<{
  houses: HousePlacement[]
  angleOffset: number
  selectedHouseNumber: number | null
}>()

const emit = defineEmits<{
  select: [houseNumber: number]
}>()

const houseGeometry = computed(() =>
  props.houses.map((house, index) => {
    const nextHouse = props.houses[(index + 1) % props.houses.length]!
    const span = positiveAngularSpan(house.cuspLongitude, nextHouse.cuspLongitude)
    const startAngle = house.cuspLongitude + props.angleOffset

    return {
      ...house,
      startAngle,
      endAngle: startAngle + span,
      middleAngle: startAngle + span / 2,
    }
  }),
)

const segments = computed(() =>
  houseGeometry.value.map((house) => ({
    ...house,
    path: annularSectorPath(house.startAngle, house.endAngle, 54, 144),
  })),
)

function handleKeydown(event: KeyboardEvent, houseNumber: number) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('select', houseNumber)
  }
}

const lines = computed(() =>
  props.houses.map((house) => ({
    ...house,
    inner: polarPoint(house.cuspLongitude + props.angleOffset, 54),
    outer: polarPoint(house.cuspLongitude + props.angleOffset, 144),
  })),
)

const labels = computed(() =>
  houseGeometry.value.map((house) => ({
    ...house,
    point: polarPoint(house.middleAngle, 66),
  })),
)
</script>

<template>
  <g class="house-ring">
    <path
      v-for="segment in segments"
      :key="`house-segment-${segment.houseNumber}`"
      class="house-segment"
      :class="{ 'is-selected': selectedHouseNumber === segment.houseNumber }"
      :d="segment.path"
      aria-hidden="true"
      @click="emit('select', segment.houseNumber)"
    />
    <circle cx="200" cy="200" r="54" />
    <circle cx="200" cy="200" r="144" />
    <line
      v-for="line in lines"
      :key="`house-line-${line.houseNumber}`"
      :x1="line.inner.x"
      :y1="line.inner.y"
      :x2="line.outer.x"
      :y2="line.outer.y"
    />
    <g
      v-for="label in labels"
      :key="`house-label-${label.houseNumber}`"
      class="house-label"
      :class="{ 'is-selected': selectedHouseNumber === label.houseNumber }"
      role="button"
      tabindex="0"
      :aria-pressed="selectedHouseNumber === label.houseNumber"
      :aria-label="`第${label.houseNumber}ハウスの総合解説を表示`"
      :transform="`translate(${label.point.x} ${label.point.y})`"
      @click="emit('select', label.houseNumber)"
      @keydown="handleKeydown($event, label.houseNumber)"
    >
      <circle class="house-label-hit" r="12" />
      <text text-anchor="middle" dominant-baseline="central">{{ label.houseNumber }}</text>
    </g>
  </g>
</template>
