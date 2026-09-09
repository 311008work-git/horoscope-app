<script setup lang="ts">
import { RouterLink } from 'vue-router'

import type { BirthLocation } from '@/features/birth-data/models/birthData'

const props = defineProps<{
  error?: string
}>()

const model = defineModel<BirthLocation | null>({ required: true })
</script>

<template>
  <fieldset class="form-section" :aria-describedby="props.error ? 'birth-location-error' : undefined">
    <legend>出生地</legend>
    <div v-if="model" class="location-summary">
      <div>
        <strong>
          {{ [model.region, model.city].filter(Boolean).join(' ') || model.displayName.split(',')[0] }}
        </strong>
      </div>
      <dl>
        <div>
          <dt>緯度</dt>
          <dd>{{ model.latitude.toFixed(4) }}</dd>
        </div>
        <div>
          <dt>経度</dt>
          <dd>{{ model.longitude.toFixed(4) }}</dd>
        </div>
      </dl>
    </div>

    <RouterLink class="secondary-link location-link" to="/location">
      {{ model ? '出生地を変更する' : '出生地を検索する' }}
    </RouterLink>

    <p v-if="props.error" id="birth-location-error" class="field-error" role="alert">
      {{ props.error }}
    </p>
  </fieldset>
</template>
