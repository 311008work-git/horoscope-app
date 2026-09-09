export type BirthDate = {
  year: number
  month: number
  day: number
}

export type BirthTime = {
  hour: number
  minute: number
}

export type BirthLocation = {
  displayName: string
  city: string | null
  region: string | null
  country: string
  latitude: number
  longitude: number
  timeZone: string | null
}

export type BirthData = {
  birthDate: BirthDate
  birthTime: BirthTime | null
  isBirthTimeUnknown: boolean
  location: BirthLocation | null
}
