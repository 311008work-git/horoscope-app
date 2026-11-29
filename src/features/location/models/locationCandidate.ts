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

/** Keep the provider's full label: truncating it loses same-name place context. */
export function locationLabels(location: Pick<LocationCandidate, 'displayName'>) {
  const fullName = location.displayName.trim()
  const title = fullName.split(',')[0]?.trim() || fullName
  return { title, detail: fullName === title ? '' : fullName }
}
