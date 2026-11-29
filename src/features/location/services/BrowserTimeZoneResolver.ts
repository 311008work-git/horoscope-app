import { init } from 'browser-geo-tz'

export type TimeZoneResolver = {
  resolve(latitude: number, longitude: number): Promise<string>
}

const dataBaseUrl = `${import.meta.env.BASE_URL}timezone-data/`
// Include response body downloads in the deadline, not just response headers.
async function loadData<T>(url: string, read: (response: Response) => Promise<T>, headers?: HeadersInit): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(url, { headers, signal: controller.signal })
    if (!response.ok) throw new Error('Timezone data unavailable')
    return await read(response)
  } finally { clearTimeout(timer) }
}
function createResolver() { return init(
  (start, end) => loadData(`${dataBaseUrl}timezones-1970.geojson.geo.dat`, async (response) => {
    const buffer = await response.arrayBuffer()
    return response.status === 200 ? buffer.slice(start, end + 1) : buffer
  }, { Range: `bytes=${start}-${end}` }),
  () => loadData(`${dataBaseUrl}timezones-1970.geojson.index.json`, (response) => response.json()),
) }
let resolver = createResolver()

/**
 * 緯度・経度からIANAタイムゾーンを取得します。
 * 境界データはpublic/timezone-dataから配信し、座標を外部サービスへ送りません。
 */
export class BrowserTimeZoneResolver implements TimeZoneResolver {
  async resolve(latitude: number, longitude: number) {
    let candidates: string[]
    try { candidates = await resolver.find(latitude, longitude) }
    catch (error) {
      // browser-geo-tz caches its initial request, including a rejected promise.
      resolver = createResolver()
      throw error
    }
    const timeZone = candidates[0]
    if (!timeZone) throw new Error('Timezone could not be resolved.')
    return timeZone
  }
}
