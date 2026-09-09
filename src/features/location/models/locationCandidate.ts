export type LocationCandidate = {
  id: string
  displayName: string
  city: string | null
  region: string | null
  country: string
  latitude: number
  longitude: number
  timeZone: string | null
}
