<script setup lang="ts">
import { computed } from 'vue'

import type { PlanetId, PlanetPlacement } from '@/features/horoscope/models/horoscope'
import { angularDistance, polarPoint } from '@/features/horoscope/utils/chartGeometry'

const props = defineProps<{
  planets: PlanetPlacement[]
  selectedPlanetId: PlanetId | null
  angleOffset: number
}>()

const emit = defineEmits<{
  select: [planetId: PlanetId]
}>()

const markers = computed(() => {
  const placed: Array<{ longitude: number; radius: number }> = []

  return [...props.planets]
    .sort((first, second) => first.longitude - second.longitude)
    .map((planet) => {
      let radius = 119

      while (
        placed.some(
          (marker) =>
            angularDistance(marker.longitude, planet.longitude) < 9 &&
            Math.abs(marker.radius - radius) < 12,
        ) &&
        radius > 78
      ) {
        radius -= 18
      }

      placed.push({ longitude: planet.longitude, radius })
      return { ...planet, point: polarPoint(planet.longitude + props.angleOffset, radius) }
    })
})

function handleKeydown(event: KeyboardEvent, planetId: PlanetId) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('select', planetId)
  }
}
</script>

<template>
  <g class="planet-markers">
    <g
      v-for="planet in markers"
      :key="planet.id"
      class="planet-marker"
      :class="{ 'is-selected': selectedPlanetId === planet.id }"
      role="button"
      tabindex="0"
      :aria-pressed="selectedPlanetId === planet.id"
      :aria-label="`${planet.name}、${planet.degreeInSign.toFixed(1)}度、第${planet.houseNumber}ハウス${planet.isRetrograde ? '、逆行' : ''}`"
      :transform="`translate(${planet.point.x} ${planet.point.y})`"
      :style="{ color: planet.color }"
      @click="emit('select', planet.id)"
      @keydown="handleKeydown($event, planet.id)"
    >
      <circle class="planet-hit-area" r="22" />
      <circle
        v-if="selectedPlanetId === planet.id"
        class="planet-selection-ripple"
        r="14"
        aria-hidden="true"
      />
      <circle class="planet-marker-background" r="14" />
      <text text-anchor="middle" dominant-baseline="central">{{ planet.symbol }}</text>
      <text v-if="planet.isRetrograde" class="retrograde-label" x="11" y="-9">R</text>
    </g>
  </g>
</template>
