<script setup lang="ts">
import { computed } from 'vue'

import type { AspectPlacement, PlanetPlacement } from '@/features/horoscope/models/horoscope'
import { polarPoint } from '@/features/horoscope/utils/chartGeometry'

const props = defineProps<{
  aspects: AspectPlacement[]
  planets: PlanetPlacement[]
  angleOffset: number
  selectedAspectId: string | null
}>()

const emit = defineEmits<{
  select: [aspectId: string]
}>()

const lineColors: Record<AspectPlacement['type'], string> = {
  conjunction: '#9a6cb3',
  sextile: '#42a6b8',
  square: '#dd6d72',
  trine: '#4f9d78',
  opposition: '#d05d83',
}

const lines = computed(() =>
  props.aspects.flatMap((aspect) => {
    const first = props.planets.find((planet) => planet.id === aspect.firstPlanetId)
    const second = props.planets.find((planet) => planet.id === aspect.secondPlanetId)
    if (!first || !second) return []

    return [{
      ...aspect,
      first,
      second,
      start: polarPoint(first.longitude + props.angleOffset, 48),
      end: polarPoint(second.longitude + props.angleOffset, 48),
      color: lineColors[aspect.type],
    }]
  }),
)
</script>

<template>
  <g class="aspect-lines">
    <g
      v-for="line in lines"
      :key="line.id"
      class="aspect-line"
      :class="{ 'is-selected': selectedAspectId === line.id }"
      role="button"
      tabindex="0"
      :aria-pressed="selectedAspectId === line.id"
      :aria-label="`${line.first.name}と${line.second.name}のアスペクト、オーブ${line.orb.toFixed(1)}度`"
      @click="emit('select', line.id)"
      @keydown.enter.prevent="emit('select', line.id)"
      @keydown.space.prevent="emit('select', line.id)"
    >
      <line
        class="aspect-line-hit"
        :x1="line.start.x"
        :y1="line.start.y"
        :x2="line.end.x"
        :y2="line.end.y"
      />
      <line
        class="aspect-line-visible"
        :x1="line.start.x"
        :y1="line.start.y"
        :x2="line.end.x"
        :y2="line.end.y"
        :style="{ stroke: line.color }"
      />
    </g>
  </g>
</template>
