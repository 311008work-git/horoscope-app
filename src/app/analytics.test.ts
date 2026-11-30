import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'

const append = vi.fn()
let fakeWindow: Record<string, unknown>
beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('PROD', true)
  vi.stubEnv('VITE_ANALYTICS_ENABLED', 'true')
  vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-G02JRPFT21')
  fakeWindow = { location: { origin: 'https://311008work-git.github.io' } }
  vi.stubGlobal('window', fakeWindow)
  vi.stubGlobal('document', { cookie: '', createElement: () => ({}), head: { append } })
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() })
  append.mockClear()
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
describe('privacy-safe analytics', () => {
  it('does not load or queue analytics before consent or after rejection', async () => {
    const a = await import('./analytics')
    a.initializeAnalytics()
    a.trackPage('/location')
    a.trackAction('horoscope_generated')
    a.setAnalyticsConsent('denied')
    expect(append).not.toHaveBeenCalled()
    expect(fakeWindow.dataLayer).toBeUndefined()
  })
  it('uses fixed paths only and supports withdrawal and re-consent', async () => {
    const a = await import('./analytics')
    expect(a.pageParameters('/location?q=private')).toBeNull()
    a.trackPage('/horoscope')
    a.setAnalyticsConsent('granted')
    expect(append).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(fakeWindow.dataLayer)).toContain('page_view')
    a.setAnalyticsConsent('denied')
    a.trackAction('chart_shared')
    expect(fakeWindow.dataLayer).toEqual([])
    expect(fakeWindow['ga-disable-G-G02JRPFT21']).toBe(true)
    a.setAnalyticsConsent('granted')
    expect(fakeWindow['ga-disable-G-G02JRPFT21']).toBe(false)
    expect(append).toHaveBeenCalledTimes(1)
  })
  it('stays disabled on local hosts and when rollout flag is absent', async () => {
    fakeWindow.location = { origin: 'http://localhost:5173' }
    const a = await import('./analytics')
    a.setAnalyticsConsent('granted')
    expect(append).not.toHaveBeenCalled()
    expect(a.analyticsAvailable).toBe(false)
  })
  it('requires explicit deployment activation', async () => {
    vi.stubEnv('VITE_ANALYTICS_ENABLED', '')
    const a = await import('./analytics')
    a.setAnalyticsConsent('granted')
    expect(append).not.toHaveBeenCalled()
  })
})
