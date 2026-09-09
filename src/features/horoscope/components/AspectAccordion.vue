<script setup lang="ts">
import { computed } from 'vue'

import { aspectInterpretations } from '@/features/horoscope/interpretations/aspectInterpretations'
import type { AspectPlacement, PlanetPlacement } from '@/features/horoscope/models/horoscope'

const props = defineProps<{
  aspects: AspectPlacement[]
  planets: PlanetPlacement[]
  selectedAspectId: string | null
}>()

const emit = defineEmits<{
  select: [aspectId: string]
}>()

const items = computed(() =>
  props.aspects.flatMap((aspect) => {
    const first = props.planets.find((planet) => planet.id === aspect.firstPlanetId)
    const second = props.planets.find((planet) => planet.id === aspect.secondPlanetId)
    if (!first || !second) return []

    return [{ ...aspect, first, second, interpretation: aspectInterpretations[aspect.type] }]
  }),
)

const aspectOrder: AspectPlacement['type'][] = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
]

const groups = computed(() =>
  aspectOrder.flatMap((type) => {
    const groupItems = items.value.filter((item) => item.type === type)
    if (groupItems.length === 0) return []

    return [{
      type,
      interpretation: aspectInterpretations[type],
      items: groupItems,
    }]
  }),
)
</script>

<template>
  <details class="aspect-accordion">
    <summary>
      <span>
        <strong>アスペクト一覧</strong>
        <small>天体同士の関係</small>
      </span>
      <span class="aspect-count">{{ items.length }}</span>
    </summary>

    <div class="aspect-groups">
      <details v-for="group in groups" :key="group.type" class="aspect-group">
        <summary>
          <span class="aspect-group-symbol">{{ group.interpretation.symbol }}</span>
          <span class="aspect-group-name">{{ group.interpretation.name }}</span>
          <span class="aspect-group-count">{{ group.items.length }}</span>
        </summary>

        <div class="aspect-list">
          <button
            v-for="item in group.items"
            :key="item.id"
            class="aspect-list-item"
            :class="{ 'is-selected': selectedAspectId === item.id }"
            type="button"
            :aria-pressed="selectedAspectId === item.id"
            @click="emit('select', item.id)"
          >
            <span class="aspect-list-symbol">{{ item.interpretation.symbol }}</span>
            <span class="aspect-list-planets">
              <strong>{{ item.first.name }} × {{ item.second.name }}</strong>
              <small>{{ item.interpretation.name }}</small>
            </span>
            <span class="aspect-list-orb">{{ item.orb.toFixed(1) }}°</span>
          </button>
        </div>
      </details>

      <p v-if="groups.length === 0" class="aspect-empty">
        設定したオーブ内に主要アスペクトはありません。
      </p>
    </div>
  </details>
</template>
