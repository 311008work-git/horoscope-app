<script setup lang="ts">
import { computed } from 'vue'

import HouseRing from '@/features/horoscope/components/HouseRing.vue'
import AspectLines from '@/features/horoscope/components/AspectLines.vue'
import PlanetMarkers from '@/features/horoscope/components/PlanetMarkers.vue'
import ZodiacRing from '@/features/horoscope/components/ZodiacRing.vue'
import type {
  AxisId,
  HoroscopeData,
  PlanetId,
  ZodiacSignId,
} from '@/features/horoscope/models/horoscope'
import { polarPoint } from '@/features/horoscope/utils/chartGeometry'

const props = defineProps<{
  chart: HoroscopeData
  selectedPlanetId: PlanetId | null
  selectedZodiacId: ZodiacSignId | null
  selectedHouseNumber: number | null
  selectedAxisId: AxisId | null
  selectedAspectId: string | null
}>()

const emit = defineEmits<{
  selectPlanet: [planetId: PlanetId]
  selectZodiac: [zodiacId: ZodiacSignId]
  selectHouse: [houseNumber: number]
  selectAxis: [axisId: AxisId]
  selectAspect: [aspectId: string]
}>()

const angleOffset = computed(() => (props.chart.ascendant === null ? 0 : -props.chart.ascendant))
const ascendantPoint = computed(() =>
  props.chart.ascendant === null
    ? null
    : polarPoint(props.chart.ascendant + angleOffset.value, 184),
)
const midheavenPoint = computed(() =>
  props.chart.midheaven === null
    ? null
    : polarPoint(props.chart.midheaven + angleOffset.value, 184),
)
</script>

<template>
  <div class="horoscope-chart">
    <svg
      viewBox="0 0 400 400"
      role="group"
      aria-labelledby="chart-title chart-description"
    >
      <title id="chart-title">ホロスコープチャート</title>
      <desc id="chart-description">12星座、12ハウス、主要10天体を表示したホロスコープチャート</desc>
      <ZodiacRing
        :angle-offset="angleOffset"
        :selected-zodiac-id="selectedZodiacId"
        @select="emit('selectZodiac', $event)"
      />
      <HouseRing
        :houses="chart.houses"
        :angle-offset="angleOffset"
        :selected-house-number="selectedHouseNumber"
        @select="emit('selectHouse', $event)"
      />
      <AspectLines
        :aspects="chart.aspects"
        :planets="chart.planets"
        :angle-offset="angleOffset"
        :selected-aspect-id="selectedAspectId"
        @select="emit('selectAspect', $event)"
      />
      <PlanetMarkers
        :planets="chart.planets"
        :selected-planet-id="selectedPlanetId"
        :angle-offset="angleOffset"
        @select="emit('selectPlanet', $event)"
      />

      <g
        v-if="ascendantPoint"
        class="axis-label"
        :class="{ 'is-selected': selectedAxisId === 'ascendant' }"
        role="button"
        tabindex="0"
        :aria-pressed="selectedAxisId === 'ascendant'"
        aria-label="ASC（アセンダント）の解説を表示"
        @click="emit('selectAxis', 'ascendant')"
        @keydown.enter.prevent="emit('selectAxis', 'ascendant')"
        @keydown.space.prevent="emit('selectAxis', 'ascendant')"
      >
        <circle
          v-if="selectedAxisId === 'ascendant'"
          class="axis-selection-ripple"
          :cx="ascendantPoint.x"
          :cy="ascendantPoint.y"
          r="14"
          aria-hidden="true"
        />
        <circle :cx="ascendantPoint.x" :cy="ascendantPoint.y" r="14" />
        <text
          :x="ascendantPoint.x"
          :y="ascendantPoint.y"
          text-anchor="middle"
          dominant-baseline="central"
        >
          ASC
        </text>
      </g>
      <g
        v-if="midheavenPoint"
        class="axis-label axis-label--mc"
        :class="{ 'is-selected': selectedAxisId === 'midheaven' }"
        role="button"
        tabindex="0"
        :aria-pressed="selectedAxisId === 'midheaven'"
        aria-label="MC（ミッドヘブン）の解説を表示"
        @click="emit('selectAxis', 'midheaven')"
        @keydown.enter.prevent="emit('selectAxis', 'midheaven')"
        @keydown.space.prevent="emit('selectAxis', 'midheaven')"
      >
        <circle
          v-if="selectedAxisId === 'midheaven'"
          class="axis-selection-ripple"
          :cx="midheavenPoint.x"
          :cy="midheavenPoint.y"
          r="14"
          aria-hidden="true"
        />
        <circle :cx="midheavenPoint.x" :cy="midheavenPoint.y" r="14" />
        <text
          :x="midheavenPoint.x"
          :y="midheavenPoint.y"
          text-anchor="middle"
          dominant-baseline="central"
        >
          MC
        </text>
      </g>
    </svg>
  </div>
</template>
