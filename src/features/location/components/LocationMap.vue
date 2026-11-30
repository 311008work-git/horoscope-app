<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type MapMouseEvent,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

// Bundle the worker AND its imports; ?url alone copies an unresolved shared module import.
setWorkerUrl(mapWorkerUrl)

import type { LocationCandidate } from '@/features/location/models/locationCandidate'

const props = defineProps<{
  selectedLocation: LocationCandidate | null
}>()

const emit = defineEmits<{
  updateCoordinates: [coordinates: { latitude: number; longitude: number }]
}>()

const mapContainer = ref<HTMLDivElement | null>(null)
let map: MapLibreMap | null = null
let marker: Marker | null = null
let loadTimeout: ReturnType<typeof setTimeout> | undefined

const apiKey = import.meta.env.VITE_MAPTILER_API_KEY?.trim() ?? ''
const mapError = ref('')
const isRetrying = ref(false)
const mapStyle = 'https://api.maptiler.com/maps/streets-v4/style.json?key=' + encodeURIComponent(apiKey)

function setMarker(location: LocationCandidate, animate: boolean) {
  if (!map) return

  const coordinates: [number, number] = [location.longitude, location.latitude]
  if (!marker) {
    marker = new Marker({ color: '#6875b5' }).setLngLat(coordinates).addTo(map)
  } else {
    marker.setLngLat(coordinates)
  }

  if (animate) {
    map.flyTo({ center: coordinates, zoom: Math.max(map.getZoom(), 11) })
  } else {
    map.setCenter(coordinates)
    map.setZoom(Math.max(map.getZoom(), 11))
  }
}

function handleMapClick(event: MapMouseEvent) {
  if (!props.selectedLocation) return
  emit('updateCoordinates', {
    latitude: event.lngLat.lat,
    longitude: ((event.lngLat.lng + 180) % 360 + 360) % 360 - 180,
  })
}

function removeMap() {
  clearTimeout(loadTimeout)
  marker?.remove()
  marker = null
  map?.remove()
  map = null
}

function initializeMap(retry = false) {
  if (!mapContainer.value) return
  if (!apiKey) {
    mapError.value = '地図サービスの設定がありません。管理者にお問い合わせください。'
    return
  }

  const center = map?.getCenter().toArray() as [number, number] | undefined
  const zoom = map?.getZoom()
  removeMap()
  isRetrying.value = retry
  let failed = false

  try {
  const currentMap = new MapLibreMap({
    container: mapContainer.value,
    style: mapStyle,
    center: center ?? [138, 36],
    zoom: zoom ?? 4,
    attributionControl: { compact: false },
  })
  map = currentMap
  loadTimeout = setTimeout(() => {
    if (map !== currentMap) return
    isRetrying.value = false
    mapError.value = '地図の読み込みに時間がかかっています。通信状態を確認し、再読み込みをお試しください。'
  }, 20000)
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  map.on('click', handleMapClick)
  map.on('error', () => {
    if (map !== currentMap) return
    failed = true
    clearTimeout(loadTimeout)
    isRetrying.value = false
    // Do not expose provider errors: their URLs can contain the API key.
    mapError.value = '地図の一部または全部を読み込めませんでした。通信状態・APIキーの利用元設定・利用上限を確認してください。'
  })
  // Idle alone is not proof of recovery: failed tile requests can also settle.
  // Only a fresh attempt with no errors may dismiss the previous warning.
  map.once('idle', () => {
    if (map !== currentMap) return
    isRetrying.value = false
    if (!failed && currentMap.isStyleLoaded() && currentMap.areTilesLoaded()) {
      clearTimeout(loadTimeout)
      mapError.value = ''
    }
  })

  if (props.selectedLocation) {
    if (retry) {
      marker = new Marker({ color: '#6875b5' })
        .setLngLat([props.selectedLocation.longitude, props.selectedLocation.latitude])
        .addTo(map)
    } else {
      map.once('load', () => { if (map === currentMap && props.selectedLocation) setMarker(props.selectedLocation, false) })
    }
  }
  } catch {
    isRetrying.value = false
    removeMap()
    mapError.value = '地図を表示できませんでした。WebGLに対応したブラウザでお試しください。'
  }
}

onMounted(() => initializeMap())

watch(
  () => props.selectedLocation,
  (location) => {
    if (location) setMarker(location, true)
    else {
      marker?.remove()
      marker = null
    }
  },
)

onBeforeUnmount(() => {
  removeMap()
})
</script>

<template>
  <section class="map-section" aria-labelledby="map-heading">
    <div class="map-heading-row">
      <div>
        <h2 id="map-heading">地図で位置を確認</h2>
        <p>候補選択後、地図をタップするとピンを移動できます。</p>
      </div>
    </div>
    <p v-if="mapError" class="field-error" role="alert">{{ mapError }}</p>
    <div v-if="mapError && apiKey" class="map-retry">
      <button type="button" @click="initializeMap(true)">
        {{ isRetrying ? 'もう一度読み込み直す' : '地図を再読み込み' }}
      </button>
      <span v-if="isRetrying" role="status">地図を読み込み中です…</span>
    </div>
    <div class="map-frame">
      <div ref="mapContainer" class="location-map" aria-label="出生地を確認する地図" />
      <a v-if="apiKey" class="maptiler-logo" href="https://www.maptiler.com/" target="_blank" rel="noopener">
        <img src="https://api.maptiler.com/resources/logo.svg" alt="MapTiler" width="100" height="30" />
      </a>
    </div>
  </section>
</template>

<style scoped>
.map-frame { position: relative; }
.map-retry { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
.maptiler-logo { position: absolute; bottom: 32px; left: 8px; z-index: 2; background: white; border-radius: 4px; padding: 2px 4px; }
.maptiler-logo img { display: block; }
</style>
