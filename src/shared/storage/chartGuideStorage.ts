const KEY = 'horoscope-app.chart-guide-seen'
let seenInMemory = false
export function hasSeenChartGuide() {
  try { return seenInMemory || window.localStorage.getItem(KEY) === 'true' }
  catch { return seenInMemory }
}
export function markChartGuideSeen() {
  seenInMemory = true
  try { window.localStorage.setItem(KEY, 'true') } catch { /* Memory fallback. */ }
}
