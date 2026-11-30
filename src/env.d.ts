/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GA_MEASUREMENT_ID?: string
  readonly VITE_ANALYTICS_ENABLED?: string
  readonly VITE_MAPTILER_API_KEY?: string
  readonly VITE_GEOCODING_BASE_URL?: string
  readonly VITE_MAP_TILE_URL?: string
  readonly VITE_HOROSCOPE_CALCULATOR?: 'real' | 'mock'
  readonly VITE_SOURCE_CODE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
