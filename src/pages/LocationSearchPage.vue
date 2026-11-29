<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { useBirthDataStore } from '@/app/stores/birthDataStore'
import LocationCandidateList from '@/features/location/components/LocationCandidateList.vue'
import LocationMap from '@/features/location/components/LocationMap.vue'
import LocationSearchForm from '@/features/location/components/LocationSearchForm.vue'
import SelectedLocationCard from '@/features/location/components/SelectedLocationCard.vue'
import type { LocationCandidate } from '@/features/location/models/locationCandidate'
import { geocodingProvider } from '@/features/location/services/providers/MapTilerGeocodingProvider'
import { UserFacingError } from '@/shared/errors'
import PageShell from '@/shared/components/PageShell.vue'

const router = useRouter()
const birthDataStore = useBirthDataStore()

const query = ref('')
const candidates = ref<LocationCandidate[]>([])
const selectedLocation = ref<LocationCandidate | null>(
  birthDataStore.location ? { ...birthDataStore.location, id: 'saved-location' } : null,
)
const originalCoordinates = ref<{ latitude: number; longitude: number } | null>(
  selectedLocation.value
    ? {
        latitude: selectedLocation.value.latitude,
        longitude: selectedLocation.value.longitude,
      }
    : null,
)
const isLoading = ref(false)
const searchError = ref<string | null>(null)
const hasSearched = ref(false)
let activeRequest: AbortController | null = null

function resetSearch() {
  activeRequest?.abort()
  activeRequest = null
  isLoading.value = false
  candidates.value = []
  selectedLocation.value = null
  originalCoordinates.value = null
  searchError.value = null
  hasSearched.value = false
}
watch(query, resetSearch, { flush: 'sync' })

const canResetPosition = computed(() => {
  if (!selectedLocation.value || !originalCoordinates.value) return false
  return (
    selectedLocation.value.latitude !== originalCoordinates.value.latitude ||
    selectedLocation.value.longitude !== originalCoordinates.value.longitude
  )
})

async function searchLocations() {
  const normalizedQuery = query.value.trim()
  resetSearch()
  searchError.value = null
  hasSearched.value = false

  if (normalizedQuery.length < 2) {
    searchError.value = '地名を2文字以上入力してください。'
    return
  }

  activeRequest?.abort()
  activeRequest = new AbortController()
  const request = activeRequest
  isLoading.value = true

  try {
    const results = await geocodingProvider.search(normalizedQuery, request.signal)
    if (activeRequest !== request) return
    candidates.value = results
    hasSearched.value = true
    if (candidates.value.length === 0) {
      searchError.value = '候補が見つかりませんでした。都道府県や国名を加えてお試しください。'
    }
  } catch (error) {
    if (activeRequest !== request) return
    if (error instanceof DOMException && error.name === 'AbortError') return
    searchError.value = error instanceof UserFacingError ? error.message : '地名を検索できませんでした。時間をおいてもう一度お試しください。'
  } finally {
    if (activeRequest === request) isLoading.value = false
  }
}

function selectCandidate(candidate: LocationCandidate) {
  selectedLocation.value = { ...candidate }
  originalCoordinates.value = {
    latitude: candidate.latitude,
    longitude: candidate.longitude,
  }
}

function updateCoordinates(coordinates: { latitude: number; longitude: number }) {
  if (!selectedLocation.value) return
  selectedLocation.value = { ...selectedLocation.value, ...coordinates, timeZone: null }
}

function resetPosition() {
  if (!selectedLocation.value || !originalCoordinates.value) return
  selectedLocation.value = { ...selectedLocation.value, ...originalCoordinates.value, timeZone: null }
}

async function confirmLocation() {
  if (!selectedLocation.value) return

  birthDataStore.location = {
    displayName: selectedLocation.value.displayName,
    city: selectedLocation.value.city,
    region: selectedLocation.value.region,
    country: selectedLocation.value.country,
    latitude: selectedLocation.value.latitude,
    longitude: selectedLocation.value.longitude,
    timeZone: selectedLocation.value.timeZone,
  }
  await router.push('/')
}

onBeforeUnmount(() => activeRequest?.abort())
</script>

<template>
  <PageShell
    eyebrow="LOCATION"
    title="出生地を選択"
    description="地名を検索し、地図上で出生地点を確認します。"
  >
    <RouterLink class="back-link" to="/">← 入力画面へ戻る</RouterLink>

    <LocationSearchForm v-model="query" :is-loading="isLoading" @search="searchLocations" />

    <p v-if="searchError" class="field-error location-search-error" role="alert">
      {{ searchError }}
    </p>
    <p v-else-if="hasSearched" class="search-result-count" role="status">
      {{ candidates.length }}件の候補が見つかりました。
    </p>

    <LocationCandidateList
      :candidates="candidates"
      :selected-id="selectedLocation?.id"
      @select="selectCandidate"
    />

    <LocationMap
      :selected-location="selectedLocation"
      @update-coordinates="updateCoordinates"
    />

    <SelectedLocationCard
      v-if="selectedLocation"
      :location="selectedLocation"
      :can-reset="canResetPosition"
      @reset="resetPosition"
      @confirm="confirmLocation"
    />

    <p class="map-policy-note">
      地名検索と地図データ：
      <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">© MapTiler</a> ／
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        © OpenStreetMap contributors
      </a>
      。検索はボタンを押したときだけ行います。
    </p>
  </PageShell>
</template>
