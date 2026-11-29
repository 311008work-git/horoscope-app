<script setup lang="ts">
import type { LocationCandidate } from '@/features/location/models/locationCandidate'
import { locationLabels } from '@/features/location/models/locationCandidate'

defineProps<{
  location: LocationCandidate
  canReset: boolean
}>()

const emit = defineEmits<{
  reset: []
  confirm: []
}>()
</script>

<template>
  <section class="selected-location-card" aria-labelledby="selected-location-heading">
    <div>
      <p class="selected-location-label">選択中の場所</p>
      <h2 id="selected-location-heading">{{ locationLabels(location).title }}</h2>
      <p v-if="locationLabels(location).detail">{{ locationLabels(location).detail }}</p>
    </div>

    <dl>
      <div>
        <dt>緯度</dt>
        <dd>{{ location.latitude.toFixed(5) }}</dd>
      </div>
      <div>
        <dt>経度</dt>
        <dd>{{ location.longitude.toFixed(5) }}</dd>
      </div>
    </dl>

    <button v-if="canReset" class="text-button" type="button" @click="emit('reset')">
      候補の位置に戻す
    </button>
    <button class="primary-button" type="button" @click="emit('confirm')">この場所を選択する</button>
  </section>
</template>
