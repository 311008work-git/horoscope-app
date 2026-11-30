import { ref } from 'vue'

type Consent = 'granted' | 'denied' | null
type AnalyticsWindow = Window & { dataLayer?: unknown[]; [key: `ga-disable-${string}`]: boolean }
const id = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? ''
export const analyticsAvailable = import.meta.env.PROD && import.meta.env.VITE_ANALYTICS_ENABLED === 'true'
  && /^G-[A-Z0-9]+$/.test(id) && window.location.origin === 'https://311008work-git.github.io'
const storageKey = 'horoscope.analytics-consent.v1'
export const analyticsConsent = ref<Consent>(null)
export const analyticsSettingsOpen = ref(false)
const titles: Record<string, string> = {
  '/': '出生情報', '/location': '出生地', '/reading': '鑑定中',
  '/horoscope': '鑑定結果', '/about': 'このサイトについて', '/legal': 'プライバシー',
}
let path = '/'
let started = false
const target = window as unknown as AnalyticsWindow
function gtag(..._args: unknown[]) {
  // gtag expects Arguments objects, not ordinary arrays.
  ;(target.dataLayer ??= []).push(arguments)
}
export function pageParameters(route: string) {
  if (!Object.hasOwn(titles, route)) return null
  return { page_title: titles[route], page_location: `https://311008work-git.github.io/horoscope-app/#${route}`, page_referrer: '' }
}
function permitted() { return analyticsAvailable && analyticsConsent.value === 'granted' }
export function trackPage(route: string) {
  path = route
  const parameters = pageParameters(route)
  if (permitted() && parameters) gtag('event', 'page_view', parameters)
}
export function trackAction(name: 'horoscope_generated' | 'chart_shared' | 'chart_downloaded') {
  if (permitted() && ['horoscope_generated', 'chart_shared', 'chart_downloaded'].includes(name)) {
    gtag('event', name, pageParameters(path) ?? pageParameters('/'))
  }
}
function enable() {
  if (!analyticsAvailable) return
  target[`ga-disable-${id}`] = false
  // Repeat initialization if consent was withdrawn before the async tag loaded.
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('js', new Date())
  gtag('config', id, { send_page_view: false, allow_google_signals: false,
    allow_ad_personalization_signals: false, cookie_prefix: 'horoscope', cookie_domain: 'none',
    cookie_path: '/horoscope-app/', cookie_expires: 60 * 60 * 24 * 90,
    ...pageParameters(path) ?? pageParameters('/') })
  if (!started) {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    document.head.append(script)
    started = true
  }
  trackPage(path)
}
export function setAnalyticsConsent(consent: Exclude<Consent, null>) {
  analyticsConsent.value = consent
  try { localStorage.setItem(storageKey, consent) } catch { /* Session-only choice. */ }
  analyticsSettingsOpen.value = false
  if (consent === 'granted') enable()
  else {
    target[`ga-disable-${id}`] = true
    if (target.dataLayer) target.dataLayer.length = 0
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0] ?? ''
      if (name.startsWith('horoscope_ga')) document.cookie = `${name}=; Max-Age=0; Path=/horoscope-app/; SameSite=Lax; Secure`
    }
  }
}
export function initializeAnalytics() {
  if (!analyticsAvailable) return
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'granted' || saved === 'denied') analyticsConsent.value = saved
  } catch { /* No persistence available. */ }
  if (analyticsConsent.value === 'granted') enable()
  else analyticsSettingsOpen.value = analyticsConsent.value === null
}
