<script setup lang="ts">
import type { LocationCandidate } from '@/features/location/models/locationCandidate'

defineProps<{
  candidates: LocationCandidate[]
  selectedId?: string
}>()

const emit = defineEmits<{
  select: [candidate: LocationCandidate]
}>()
</script>

<template>
  <section v-if="candidates.length" class="candidate-section" aria-labelledby="candidate-heading">
    <h2 id="candidate-heading">検索候補</h2>
    <ul class="candidate-list">
      <li v-for="candidate in candidates" :key="candidate.id">
        <button
          type="button"
          :class="{ 'is-selected': selectedId === candidate.id }"
          :aria-pressed="selectedId === candidate.id"
          @click="emit('select', candidate)"
        >
          <strong>{{ candidate.city ?? candidate.displayName.split(',')[0] }}</strong>
          <span>{{ [candidate.region, candidate.city].filter(Boolean).join('・') }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>
