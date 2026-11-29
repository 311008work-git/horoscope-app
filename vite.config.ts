import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

function swissEphemerisAssets(): Plugin {
  return {
    name: 'swiss-ephemeris-assets',
    enforce: 'pre',
    transform(code, id) {
      const normalizedId = id.replaceAll('\\', '/')
      if (!normalizedId.includes('swisseph-wasm') || !normalizedId.endsWith('/src/swisseph.js')) {
        return
      }

      return code.replace(
        "return new URL('../wasm/' + path, import.meta.url).href;",
        "return import.meta.env.BASE_URL + 'swisseph/' + path;",
      )
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: mode === 'github-pages' ? '/horoscope-app/' : '/',
  plugins: [swissEphemerisAssets(), vue()],
  assetsInclude: ['**/*.wasm', '**/*.data'],
  optimizeDeps: {
    exclude: ['swisseph-wasm'],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))
