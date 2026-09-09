<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  type MapMouseEvent,
  type StyleSpecification,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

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

const tileUrl = import.meta.env.VITE_MAP_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

const mapStyle: StyleSpecification = {
  version: 8,
  sources: {
    openStreetMap: {
      type: 'raster',
      tiles: [tileUrl],
      tileSize: 256,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
    },
  },
  layers: [
    {
      id: 'openStreetMap',
      type: 'raster',
      source: 'openStreetMap',
    },
  ],
}

function setMarker(location: LocationCandidate, animate: boolean) {
  if (!map) return

  const coordinates: [number, number] = [location.longitude, location.latitude]
  if (!marker) {
    marker = new Marker({ color: '#6875b5' }).setLngLat(coordinates).addTo(map)
  } else {
    marker.setLngLat(coordinates)
  }

  if (animate) {
    map.flyTo({ center: coordinates, zoom: Math.max(map.getZoom(), 11), essential: true })
  } else {
    map.setCenter(coordinates)
    map.setZoom(Math.max(map.getZoom(), 11))
  }
}

function handleMapClick(event: MapMouseEvent) {
  if (!props.selectedLocation) return
  emit('updateCoordinates', {
    latitude: event.lngLat.lat,
    longitude: event.lngLat.lng,
  })
}

onMounted(() => {
  if (!mapContainer.value) return

  map = new MapLibreMap({
    container: mapContainer.value,
    style: mapStyle,
    center: [138, 36],
    zoom: 4,
    attributionControl: { compact: true },
  })
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  map.on('click', handleMapClick)

  if (props.selectedLocation) {
    map.once('load', () => setMarker(props.selectedLocation!, false))
  }
})

watch(
  () => props.selectedLocation,
  (location) => {
    if (location) setMarker(location, true)
  },
)

onBeforeUnmount(() => {
  map?.off('click', handleMapClick)
  marker?.remove()
  map?.remove()
  marker = null
  map = null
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
    <div ref="mapContainer" class="location-map" aria-label="出生地を確認する地図" />
  </section>
</template>
