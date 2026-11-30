import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import router from './app/router'
import { useBirthDataStore } from './app/stores/birthDataStore'
import '@fontsource/zen-kaku-gothic-new/400.css'
import '@fontsource/zen-kaku-gothic-new/700.css'
import './shared/styles/base.css'
import { initializeAnalytics, trackPage } from './app/analytics'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
router.isReady().then(() => {
  trackPage(router.currentRoute.value.path)
  initializeAnalytics()
  router.afterEach((to, _from, failure) => { if (!failure) trackPage(to.path) })
})

useBirthDataStore(pinia).restoreSavedData()

app.mount('#app')
