import { init } from 'browser-geo-tz'

export type TimeZoneResolver = {
  resolve(latitude: number, longitude: number): Promise<string>
}

const dataBaseUrl = `${import.meta.env.BASE_URL}timezone-data/`
const resolver = init(
  `${dataBaseUrl}timezones-1970.geojson.geo.dat`,
  `${dataBaseUrl}timezones-1970.geojson.index.json`,
)

/**
 * 緯度・経度からIANAタイムゾーンを取得します。
 * 境界データはpublic/timezone-dataから配信し、座標を外部サービスへ送りません。
 */
export class BrowserTimeZoneResolver implements TimeZoneResolver {
  async resolve(latitude: number, longitude: number) {
    const candidates = await resolver.find(latitude, longitude)
    const timeZone = candidates[0]
    if (!timeZone) throw new Error('Timezone could not be resolved.')
    return timeZone
  }
}
